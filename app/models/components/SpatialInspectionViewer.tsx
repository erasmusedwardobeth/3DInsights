"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box, Crosshair, Grid2X2, Maximize2, RotateCcw, Sun, Moon, Layers3, Eye, EyeOff, Scan, Triangle, Info } from "lucide-react";

type Props = { model: { url: string; name?: string } };
type NodeEntry = { uuid: string; name: string; type: string; depth: number; object: THREE.Object3D };

function extensionOf(url: string) {
  const path = url.split(/[?#]/, 1)[0];
  return path.slice(path.lastIndexOf(".") + 1).toLowerCase();
}

function disposeTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.geometry && !geometries.has(mesh.geometry)) {
      geometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const list = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    list.forEach((material) => {
      if (materials.has(material)) return;
      materials.add(material);
      Object.values(material).forEach((value) => {
        if (value instanceof THREE.Texture && !textures.has(value)) {
          textures.add(value);
          value.dispose();
        }
      });
      material.dispose();
    });
  });
}

function flattenHierarchy(root: THREE.Object3D): NodeEntry[] {
  const entries: NodeEntry[] = [];
  const visit = (object: THREE.Object3D, depth: number) => {
    entries.push({
      uuid: object.uuid,
      name: object.name?.trim() || object.type,
      type: object.type,
      depth,
      object,
    });
    object.children.forEach((child) => visit(child, depth + 1));
  };
  visit(root, 0);
  return entries;
}

export default function SpatialInspectionViewer({ model }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const rootRef = useRef<THREE.Object3D | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const selectionRef = useRef<THREE.BoxHelper | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [nodes, setNodes] = useState<NodeEntry[]>([]);
  const [selectedUuid, setSelectedUuid] = useState("");
  const [showHierarchy, setShowHierarchy] = useState(true);
  const [showProperties, setShowProperties] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [dark, setDark] = useState(false);
  const [showHidden, setShowHidden] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const selectedNode = nodes.find((node) => node.uuid === selectedUuid) ?? null;
  const selectedObject = selectedNode?.object ?? null;
  const meshCount = useMemo(() => nodes.filter((node) => node.object instanceof THREE.Mesh).length, [nodes]);
  const triangleCount = useMemo(() => nodes.reduce((total, node) => {
    const mesh = node.object as THREE.Mesh;
    if (!(mesh instanceof THREE.Mesh) || !mesh.geometry) return total;
    const index = mesh.geometry.index;
    const position = mesh.geometry.getAttribute("position");
    return total + (index ? index.count : position?.count ?? 0) / 3;
  }, 0), [nodes]);

  const fitCamera = useCallback(() => {
    const root = rootRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!root || !camera || !controls) return;
    root.updateWorldMatrix(true, true);
    const bounds = new THREE.Box3().setFromObject(root);
    if (bounds.isEmpty()) return;
    const sphere = bounds.getBoundingSphere(new THREE.Sphere());
    const radius = Math.max(sphere.radius, 0.001);
    const verticalHalfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * Math.max(camera.aspect, 0.01));
    const limitingHalfFov = Math.min(verticalHalfFov, horizontalHalfFov);
    const distance = (radius / Math.sin(limitingHalfFov)) * 1.35;
    controls.target.copy(sphere.center);
    camera.position.copy(sphere.center).add(new THREE.Vector3(1, 0.75, 1).normalize().multiplyScalar(distance));
    camera.near = Math.max(radius / 10000, 0.001);
    camera.far = Math.max(distance + radius * 100, 1000);
    controls.minDistance = Math.max(radius / 1000, 0.001);
    controls.maxDistance = Math.max(distance * 30, 100);
    camera.updateProjectionMatrix();
    controls.update();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setStatus("loading");
    setProgress(null);
    setError("");
    setNodes([]);
    setSelectedUuid("");
    const extension = extensionOf(model.url);
    if (!["glb", "gltf", "obj", "fbx"].includes(extension)) {
      setStatus("error");
      setError("Unsupported model format. Use GLB, GLTF, OBJ or FBX.");
      return;
    }

    let disposed = false;
    let loadedRoot: THREE.Object3D | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let controls: OrbitControls | null = null;
    let onCanvasKeyDown: ((event: KeyboardEvent) => void) | null = null;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f6f4);
    sceneRef.current = scene;

    try {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 10000);
      camera.position.set(4, 3, 4);
      cameraRef.current = camera;

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xffffff, 0x64736e, 2));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(5, 8, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xd8f1ea, 0.8);
      fill.position.set(-5, 2, -4);
      scene.add(fill);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.075;
      controls.enablePan = true;
      controls.screenSpacePanning = true;
      controls.autoRotate = false;
      controls.autoRotateSpeed = 1.1;
      controlsRef.current = controls;
      renderer.domElement.tabIndex = 0;
      renderer.domElement.setAttribute("aria-label", "Interactive 3D viewport. Use arrow keys to orbit, plus and minus to zoom, and R to frame the model.");
      onCanvasKeyDown = (event: KeyboardEvent) => {
        const activeControls = controls;
        const activeCamera = cameraRef.current;
        if (!activeControls || !activeCamera) return;
        const step = 0.09;
        const offset = activeCamera.position.clone().sub(activeControls.target);
        const spherical = new THREE.Spherical().setFromVector3(offset);
        let handled = true;
        switch (event.key) {
          case "ArrowLeft": spherical.theta += step; break;
          case "ArrowRight": spherical.theta -= step; break;
          case "ArrowUp": spherical.phi = Math.max(0.01, spherical.phi - step); break;
          case "ArrowDown": spherical.phi = Math.min(Math.PI - 0.01, spherical.phi + step); break;
          case "+":
          case "=": spherical.radius = Math.max(activeControls.minDistance, spherical.radius / 1.15); break;
          case "-":
          case "_": spherical.radius = Math.min(activeControls.maxDistance, spherical.radius * 1.15); break;
          case "r":
          case "R": fitCamera(); break;
          default: handled = false;
        }
        if (handled) {
          event.preventDefault();
          if (event.key !== "r" && event.key !== "R") {
            activeCamera.position.copy(activeControls.target).add(new THREE.Vector3().setFromSpherical(spherical));
          }
          activeControls.update();
        }
      };
      renderer.domElement.addEventListener("keydown", onCanvasKeyDown);

      const resize = () => {
        if (disposed || !renderer) return;
        const w = Math.max(host.clientWidth, 1);
        const h = Math.max(host.clientHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      const onLoad = (object: THREE.Object3D) => {
        if (disposed) { disposeTree(object); return; }
        loadedRoot = object;
        rootRef.current = object;
        scene.add(object);
        const hierarchy = flattenHierarchy(object);
        setNodes(hierarchy);
        setSelectedUuid(object.uuid);
        fitCamera();
        setStatus("ready");
        setProgress(100);
      };
      const onProgress = (event: ProgressEvent<EventTarget>) => {
        if (!disposed && event.lengthComputable && event.total > 0) {
          setProgress(Math.min(100, Math.round(event.loaded / event.total * 100)));
        }
      };
      const onError = (reason: unknown) => {
        if (disposed) return;
        console.error("3D model load failed", reason);
        setError("This model could not be loaded. Verify that its asset and dependent files are available.");
        setStatus("error");
      };

      const manager = new THREE.LoadingManager();
      if (extension === "glb" || extension === "gltf") new GLTFLoader(manager).load(model.url, (gltf) => onLoad(gltf.scene), onProgress, onError);
      else if (extension === "obj") new OBJLoader(manager).load(model.url, onLoad, onProgress, onError);
      else new FBXLoader(manager).load(model.url, onLoad, onProgress, onError);

      renderer.setAnimationLoop(() => {
        controls?.update();
        renderer?.render(scene, camera);
      });
    } catch (reason) {
      console.error("3D viewer initialization failed", reason);
      setError("WebGL could not initialize. Try a browser with hardware acceleration enabled.");
      setStatus("error");
    }

    return () => {
      disposed = true;
      resizeObserver?.disconnect();
      if (onCanvasKeyDown && renderer) renderer.domElement.removeEventListener("keydown", onCanvasKeyDown);
      controls?.dispose();
      renderer?.setAnimationLoop(null);
      if (loadedRoot) {
        scene.remove(loadedRoot);
        disposeTree(loadedRoot);
      }
      if (selectionRef.current) {
        selectionRef.current.geometry.dispose();
        (selectionRef.current.material as THREE.Material).dispose();
      }
      gridRef.current?.geometry.dispose();
      (gridRef.current?.material as THREE.Material | undefined)?.dispose();
      renderer?.renderLists.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentElement === host) host.removeChild(renderer.domElement);
      sceneRef.current = null;
      cameraRef.current = null;
      controlsRef.current = null;
      rootRef.current = null;
      gridRef.current = null;
      selectionRef.current = null;
    };
  }, [model.url, fitCamera, retryCount]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (scene) scene.background = new THREE.Color(dark ? 0x111b1a : 0xf1f6f4);
  }, [dark]);

  useEffect(() => {
    if (controlsRef.current) controlsRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !rootRef.current) return;
    if (showGrid && !gridRef.current) {
      const bounds = new THREE.Box3().setFromObject(rootRef.current);
      const sphere = bounds.getBoundingSphere(new THREE.Sphere());
      const gridSize = Math.max(sphere.radius * 4, 1);
      const helper = new THREE.GridHelper(gridSize, 20, 0x7b9d92, 0xcbd9d4);
      helper.position.y = bounds.getCenter(new THREE.Vector3()).y;
      gridRef.current = helper;
      scene.add(helper);
    } else if (!showGrid && gridRef.current) {
      scene.remove(gridRef.current);
      gridRef.current.geometry.dispose();
      (gridRef.current.material as THREE.Material).dispose();
      gridRef.current = null;
    }
  }, [showGrid, nodes]);

  useEffect(() => {
    nodes.forEach(({ object }) => {
      const mesh = object as THREE.Mesh;
      if (!(mesh instanceof THREE.Mesh)) return;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        if (material && "wireframe" in material) (material as THREE.MeshBasicMaterial).wireframe = wireframe;
      });
    });
  }, [wireframe, nodes]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (selectionRef.current) {
      scene.remove(selectionRef.current);
      selectionRef.current.geometry.dispose();
      (selectionRef.current.material as THREE.Material).dispose();
      selectionRef.current = null;
    }
    if (selectedObject && selectedObject !== rootRef.current) {
      const helper = new THREE.BoxHelper(selectedObject, 0x0d9488);
      selectionRef.current = helper;
      scene.add(helper);
    }
  }, [selectedUuid, selectedObject]);

  const toggleVisibility = (object: THREE.Object3D) => {
    object.visible = !object.visible;
    setNodes((current) => [...current]);
  };

  const properties = selectedObject ? (() => {
    const mesh = selectedObject as THREE.Mesh;
    const geometry = mesh instanceof THREE.Mesh ? mesh.geometry : null;
    const material = mesh instanceof THREE.Mesh ? mesh.material : null;
    const materialName = Array.isArray(material) ? material.map((item) => item.name || item.type).join(", ") : material?.name || material?.type || "—";
    return {
      name: selectedObject.name || selectedObject.type,
      type: selectedObject.type,
      visible: selectedObject.visible,
      children: selectedObject.children.length,
      position: selectedObject.position.toArray().map((value) => value.toFixed(3)).join(", "),
      rotation: [selectedObject.rotation.x, selectedObject.rotation.y, selectedObject.rotation.z].map((value) => THREE.MathUtils.radToDeg(value).toFixed(1) + "°").join(", "),
      scale: selectedObject.scale.toArray().map((value) => value.toFixed(3)).join(", "),
      vertices: geometry?.getAttribute("position")?.count ?? null,
      faces: geometry ? Math.round((geometry.index?.count ?? geometry.getAttribute("position")?.count ?? 0) / 3) : null,
      material: materialName,
    };
  })() : null;

  return (
    <section className="spatial-inspector" aria-label="3D model inspection workspace">
      <div className="spatial-toolbar" role="toolbar" aria-label="3D inspection controls">
        <div className="spatial-toolbar-group">
          <button type="button" onClick={fitCamera} disabled={status !== "ready"} title="Frame model" aria-label="Frame model"><Maximize2 size={16} /></button>
          <button type="button" onClick={() => { const c = controlsRef.current; if (c) { c.reset(); fitCamera(); } }} disabled={status !== "ready"} title="Reset camera" aria-label="Reset camera"><RotateCcw size={16} /></button>
          <button type="button" onClick={() => setAutoRotate((value) => !value)} aria-pressed={autoRotate} title="Toggle auto-rotate" aria-label="Toggle auto-rotate"><RotateCcw size={16} className={autoRotate ? "animate-spin" : ""} /></button>
          <button type="button" onClick={() => setShowGrid((value) => !value)} aria-pressed={showGrid} title="Toggle reference grid" aria-label="Toggle reference grid"><Grid2X2 size={16} /></button>
          <button type="button" onClick={() => setWireframe((value) => !value)} aria-pressed={wireframe} title="Toggle wireframe" aria-label="Toggle wireframe"><Triangle size={16} /></button>
          <button type="button" onClick={() => setDark((value) => !value)} aria-pressed={dark} title="Toggle viewport theme" aria-label="Toggle viewport theme">{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
        </div>
        <div className="spatial-toolbar-group spatial-toolbar-panels">
          <button type="button" onClick={() => setShowHierarchy((value) => !value)} aria-pressed={showHierarchy} title="Toggle hierarchy" aria-label="Toggle hierarchy"><Layers3 size={16} /></button>
          <button type="button" onClick={() => setShowProperties((value) => !value)} aria-pressed={showProperties} title="Toggle properties" aria-label="Toggle properties"><Info size={16} /></button>
        </div>
      </div>

      <div className="spatial-workbench">
        {showHierarchy && (
          <aside className="spatial-panel spatial-hierarchy" aria-label="Model hierarchy">
            <div className="spatial-panel-heading"><span>Scene hierarchy</span><span>{nodes.length}</span></div>
            <div className="spatial-tree">
              {nodes.filter((node) => showHidden || node.object.visible).map((node) => (
                <div key={node.uuid} className={"spatial-tree-row" + (selectedUuid === node.uuid ? " is-selected" : "")}>
                  <button type="button" className="spatial-tree-select" style={{ paddingLeft: 10 + node.depth * 13 }} onClick={() => setSelectedUuid(node.uuid)} aria-pressed={selectedUuid === node.uuid}>
                    <Box size={13} aria-hidden="true" />
                    <span title={node.name}>{node.name}</span>
                  </button>
                  <button type="button" className="spatial-tree-visibility" onClick={() => toggleVisibility(node.object)} aria-label={node.object.visible ? "Hide " + node.name : "Show " + node.name}>
                    {node.object.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                </div>
              ))}
              {nodes.length === 0 && <p className="spatial-empty">Hierarchy appears when the model loads.</p>}
            </div>
            <label className="spatial-show-hidden"><input type="checkbox" checked={showHidden} onChange={(event) => setShowHidden(event.target.checked)} /> Show hidden objects</label>
          </aside>
        )}

        <div className={"spatial-viewport" + (dark ? " is-dark" : "")}>
          <div className="spatial-viewport-label"><span className="spatial-live-dot" /> {status === "ready" ? "MODEL READY" : status === "loading" ? "LOADING MODEL" : "VIEWER ERROR"}</div>
          <div className="spatial-canvas" ref={hostRef} />
          {status === "loading" && <div className="spatial-state"><div className="spatial-spinner" /><strong>Preparing spatial model</strong><span>{progress === null ? "Loading geometry and materials…" : progress + "% loaded"}</span></div>}
          {status === "error" && <div className="spatial-state spatial-error" role="alert"><strong>Unable to display this model</strong><span>{error}</span><button type="button" onClick={() => setRetryCount((count) => count + 1)}>Retry model loading</button></div>}
          <div className="spatial-viewport-help"><Crosshair size={13} /> Drag to orbit <span>·</span> Scroll to zoom <span>·</span> Right-drag to pan <span>·</span> Keyboard: arrows / + / − / R</div>
          {status === "ready" && <div className="spatial-model-stats"><span>{meshCount} meshes</span><span>{Math.round(triangleCount).toLocaleString()} triangles</span></div>}
        </div>

        {showProperties && (
          <aside className="spatial-panel spatial-properties" aria-label="Selected object properties">
            <div className="spatial-panel-heading"><span>Inspector</span><span>OBJECT</span></div>
            {properties ? (
              <div className="spatial-properties-content">
                <div className="spatial-selected-object"><div className="spatial-object-icon"><Scan size={17} /></div><div><strong>{properties.name}</strong><span>{properties.type}</span></div></div>
                <h3>Transform</h3>
                <dl>
                  <div><dt>Position</dt><dd>{properties.position}</dd></div>
                  <div><dt>Rotation</dt><dd>{properties.rotation}</dd></div>
                  <div><dt>Scale</dt><dd>{properties.scale}</dd></div>
                </dl>
                <h3>Geometry</h3>
                <dl>
                  <div><dt>Vertices</dt><dd>{properties.vertices?.toLocaleString() ?? "—"}</dd></div>
                  <div><dt>Faces</dt><dd>{properties.faces?.toLocaleString() ?? "—"}</dd></div>
                  <div><dt>Children</dt><dd>{properties.children}</dd></div>
                </dl>
                <h3>Material</h3>
                <dl><div><dt>Type</dt><dd>{properties.material}</dd></div></dl>
                <div className="spatial-visibility-state"><span>Visibility</span><strong>{properties.visible ? "Visible" : "Hidden"}</strong></div>
              </div>
            ) : <p className="spatial-empty">Select an object to inspect its properties.</p>}
          </aside>
        )}
      </div>
    </section>
  );
}

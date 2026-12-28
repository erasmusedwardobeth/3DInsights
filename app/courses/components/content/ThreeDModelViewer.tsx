"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface ThreeDModelViewerProps {
  model: {
    url: string;
  };
}

const backgroundColors = {
  white: 0xffffff,
  grey: 0x808080,
  black: 0x000000,
  intermediate: 0x404040,
} as const;

type BackgroundColorKey = keyof typeof backgroundColors;

function getFileExtension(url: string): string | undefined {
  // Strip query strings and fragments without relying on window (this component
  // can still be server-rendered before its client effects run).
  const pathname = url.split(/[?#]/, 1)[0];
  const filename = pathname.split("/").pop() ?? "";
  const dot = filename.lastIndexOf(".");
  return dot >= 0 ? filename.slice(dot + 1).toLowerCase() : undefined;
}

function disposeObject3D(root: THREE.Object3D): void {
  const disposedTextures = new Set<THREE.Texture>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedGeometries = new Set<THREE.BufferGeometry>();

  const disposeNestedTextures = (value: unknown, seen = new WeakSet<object>()) => {
    if (value instanceof THREE.Texture) {
      if (!disposedTextures.has(value)) {
        disposedTextures.add(value);
        value.dispose();
      }
      return;
    }
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      value.forEach((item) => disposeNestedTextures(item, seen));
    } else {
      Object.values(value).forEach((item) => disposeNestedTextures(item, seen));
    }
  };

  root.traverse((object) => {
    const mesh = object as THREE.Mesh;

    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      disposedGeometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }

    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];

    materials.forEach((material) => {
      if (disposedMaterials.has(material)) return;
      disposedMaterials.add(material);
      disposeNestedTextures(material);
      if ("uniforms" in material) {
        disposeNestedTextures((material as THREE.ShaderMaterial).uniforms);
      }
      material.dispose();
    });

    const skinnedMesh = object as THREE.SkinnedMesh;
    disposeNestedTextures(skinnedMesh.skeleton?.boneTexture);
  });
}

const ThreeDModelViewer: React.FC<ThreeDModelViewerProps> = ({ model }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const backgroundColorRef = useRef<BackgroundColorKey>("white");
  const [backgroundColor, setBackgroundColor] =
    useState<BackgroundColorKey>("white");
  const [loadState, setLoadState] = useState<{
    url: string;
    status: "loading" | "loaded" | "error";
    progress: number | null;
    error: string | null;
  }>({
    url: model.url,
    status: "loading",
    progress: null,
    error: null,
  });
  const extension = getFileExtension(model.url);
  const supportedFormat = ["glb", "gltf", "obj", "fbx"].includes(extension ?? "");
  const formatError = supportedFormat
    ? null
    : extension
      ? `Unsupported model format: .${extension}`
      : "The model URL does not contain a supported file extension.";
  const currentLoadState =
    loadState.url === model.url
      ? loadState
      : { url: model.url, status: "loading" as const, progress: null, error: null };
  const error = formatError ?? currentLoadState.error;

  useEffect(() => {
    backgroundColorRef.current = backgroundColor;
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(
        backgroundColors[backgroundColor]
      );
    }
  }, [backgroundColor]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (!["glb", "gltf", "obj", "fbx"].includes(getFileExtension(model.url) ?? "")) {
      return;
    }

    let disposed = false;
    let loadedObject: THREE.Object3D | null = null;
    let controls: OrbitControls | null = null;
    let onControlsStart: (() => void) | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let hasUserInteracted = false;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(
      backgroundColors[backgroundColorRef.current]
    );
    sceneRef.current = scene;

    try {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
      camera.position.set(0, 0, 5);

      const webglRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer = webglRenderer;
      webglRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      webglRenderer.setSize(width, height);
      container.appendChild(webglRenderer.domElement);

      scene.add(new THREE.AmbientLight(0x404040));
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      directionalLight.position.set(5, 5, 5);
      scene.add(directionalLight);

      const orbitControls = new OrbitControls(camera, renderer.domElement);
      controls = orbitControls;
      orbitControls.enableDamping = true;
      orbitControls.dampingFactor = 0.08;
      orbitControls.enableZoom = true;
      orbitControls.enablePan = true;

      const fitToObject = (object: THREE.Object3D, preserveView: boolean) => {
        object.updateWorldMatrix(true, true);
        const bounds = new THREE.Box3().setFromObject(object);
        if (bounds.isEmpty()) return;

        const sphere = bounds.getBoundingSphere(new THREE.Sphere());
        const radius = Math.max(sphere.radius, 0.001);
        const verticalFov = THREE.MathUtils.degToRad(camera.fov);
        const horizontalFov = 2 * Math.atan(
          Math.tan(verticalFov / 2) * Math.max(camera.aspect, 0.0001)
        );
        const limitingHalfFov = Math.min(verticalFov, horizontalFov) / 2;
        const fitDistance = (radius / Math.sin(limitingHalfFov)) * 1.2;

        const currentTarget = orbitControls.target.clone();
        const targetOffset = preserveView
          ? currentTarget.clone().sub(sphere.center)
          : new THREE.Vector3();
        const nextTarget = sphere.center.clone().add(targetOffset);
        const currentOffset = camera.position.clone().sub(currentTarget);
        const currentDistance = currentOffset.length();
        const direction =
          preserveView && currentDistance > 0
            ? currentOffset.normalize()
            : new THREE.Vector3(1, 0.8, 1).normalize();
        const distance = preserveView
          ? Math.max(currentDistance, fitDistance)
          : fitDistance;

        camera.position.copy(nextTarget).addScaledVector(direction, distance);
        orbitControls.target.copy(nextTarget);
        orbitControls.minDistance = Math.max(radius * 0.005, 0.0001);
        orbitControls.maxDistance = Math.max(radius * 100, fitDistance * 20);
        camera.near = Math.max(radius * 0.0001, 0.0001);
        camera.far = Math.max(distance + radius * 100, camera.near + 1);
        camera.updateProjectionMatrix();
        orbitControls.update();
      };

      const handleControlsStart = () => {
        hasUserInteracted = true;
      };
      onControlsStart = handleControlsStart;
      orbitControls.addEventListener("start", handleControlsStart);

      const resize = () => {
        if (disposed || !renderer) return;
        const nextWidth = Math.max(container.clientWidth, 1);
        const nextHeight = Math.max(container.clientHeight, 1);
        camera.aspect = nextWidth / nextHeight;
        if (loadedObject) {
          fitToObject(loadedObject, hasUserInteracted);
        } else {
          camera.updateProjectionMatrix();
        }
        renderer.setSize(nextWidth, nextHeight);
      };

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(container);
      } else {
        window.addEventListener("resize", resize);
      }

      webglRenderer.setAnimationLoop(() => {
        orbitControls.update();
        webglRenderer.render(scene, camera);
      });

      const onLoad = (object: THREE.Object3D) => {
        if (disposed) {
          disposeObject3D(object);
          return;
        }
        loadedObject = object;
        scene.add(object);
        hasUserInteracted = false;
        fitToObject(object, false);
        setLoadState({
          url: model.url,
          status: "loaded",
          progress: 100,
          error: null,
        });
      };

      const onProgress = (event: ProgressEvent<EventTarget>) => {
        if (disposed || !event.lengthComputable || event.total <= 0) return;
        setLoadState({
          url: model.url,
          status: "loading",
          progress: Math.min(100, Math.round((event.loaded / event.total) * 100)),
          error: null,
        });
      };

      const onError = (loadError: unknown) => {
        if (disposed) return;
        console.error("An error occurred while loading the 3D model:", loadError);
        setLoadState({
          url: model.url,
          status: "error",
          progress: null,
          error: "The model could not be loaded. Check the file URL and format, then try again.",
        });
      };

      switch (extension) {
        case "glb":
        case "gltf":
          new GLTFLoader().load(
            model.url,
            (gltf) => onLoad(gltf.scene),
            onProgress,
            onError
          );
          break;
        case "obj":
          new OBJLoader().load(model.url, onLoad, onProgress, onError);
          break;
        case "fbx":
          new FBXLoader().load(model.url, onLoad, onProgress, onError);
          break;
        default:
          // Unsupported formats are reported by the render-time formatError.
      }

      return () => {
        disposed = true;
        resizeObserver?.disconnect();
        if (typeof ResizeObserver === "undefined") {
          window.removeEventListener("resize", resize);
        }
        renderer?.setAnimationLoop(null);
        orbitControls.removeEventListener("start", handleControlsStart);
        orbitControls.dispose();

        if (loadedObject) {
          scene.remove(loadedObject);
          disposeObject3D(loadedObject);
          loadedObject = null;
        }

        renderer?.renderLists.dispose();
        renderer?.dispose();
        if (renderer?.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
        if (sceneRef.current === scene) {
          sceneRef.current = null;
        }
      };
    } catch (setupError) {
      console.error("Unable to initialize the 3D viewer:", setupError);
      queueMicrotask(() => {
        if (!disposed) {
          setLoadState({
            url: model.url,
            status: "error",
            progress: null,
            error: "The 3D viewer could not be initialized in this browser.",
          });
        }
      });
      return () => {
        disposed = true;
        resizeObserver?.disconnect();
        if (onControlsStart) {
          controls?.removeEventListener("start", onControlsStart);
        }
        controls?.dispose();
        renderer?.setAnimationLoop(null);
        renderer?.dispose();
        if (renderer?.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
        if (sceneRef.current === scene) {
          sceneRef.current = null;
        }
      };
    }
  }, [model.url, extension]);

  return (
    <div className="three-d-model-viewer h-[70vh] w-full rounded bg-slate-200" data-load-state={currentLoadState.status}>
      <div className="relative h-full w-full" ref={containerRef}>
        {currentLoadState.status === "loading" && !error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-gray-800/75 text-white">
            <div className="animate-pulse">Loading model...</div>
            {currentLoadState.progress !== null && (
              <div className="text-sm" role="status">
                {currentLoadState.progress}% loaded
              </div>
            )}
          </div>
        )}
        {error && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900/80 p-4 text-center text-white"
            role="alert"
          >
            {error}
          </div>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        {(Object.keys(backgroundColors) as BackgroundColorKey[]).map((color) => (
          <button
            key={color}
            type="button"
            aria-pressed={backgroundColor === color}
            onClick={() => setBackgroundColor(color)}
            className="rounded p-2"
            style={{
              backgroundColor: `#${backgroundColors[color].toString(16).padStart(6, "0")}`,
            }}
          >
            {color}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ThreeDModelViewer;

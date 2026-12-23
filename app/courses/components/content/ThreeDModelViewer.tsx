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
  try {
    // URL.pathname excludes query strings and fragments, which are common on
    // signed or cached asset URLs.
    const pathname = new URL(url, window.location.href).pathname;
    const filename = pathname.split("/").pop() ?? "";
    const extension = filename.split(".").pop();
    return extension && extension !== filename ? extension.toLowerCase() : undefined;
  } catch {
    return undefined;
  }
}

function disposeObject3D(root: THREE.Object3D): void {
  const disposedTextures = new Set<THREE.Texture>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedGeometries = new Set<THREE.BufferGeometry>();

  const disposeTexture = (value: unknown) => {
    if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
      disposedTextures.add(value);
      value.dispose();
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

      // Material texture properties are not limited to map (e.g. normalMap,
      // roughnessMap, envMap). Inspect direct material properties.
      Object.values(material).forEach(disposeTexture);
      material.dispose();
    });

    const skinnedMesh = object as THREE.SkinnedMesh;
    skinnedMesh.skeleton?.boneTexture?.dispose();
  });
}

const ThreeDModelViewer: React.FC<ThreeDModelViewerProps> = ({ model }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const backgroundColorRef = useRef<BackgroundColorKey>("white");
  const [backgroundColor, setBackgroundColor] =
    useState<BackgroundColorKey>("white");
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [loadFailure, setLoadFailure] = useState<{
    url: string;
    message: string;
  } | null>(null);
  const extension = getFileExtension(model.url);
  const supportedFormat = ["glb", "gltf", "obj", "fbx"].includes(extension ?? "");
  const formatError = supportedFormat
    ? null
    : extension
      ? `Unsupported model format: .${extension}`
      : "The model URL does not contain a supported file extension.";
  const error = loadFailure?.url === model.url ? loadFailure.message : formatError;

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

    let disposed = false;
    let animationFrameId: number | null = null;
    let loadedObject: THREE.Object3D | null = null;

    setLoading(true);
    setProgress(0);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(backgroundColors[backgroundColorRef.current]);
    sceneRef.current = scene;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x404040));
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = true;
    controls.enablePan = true;

    const render = () => {
      if (disposed) return;
      animationFrameId = window.requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;

      const nextWidth = Math.max(Math.floor(entry.contentRect.width), 1);
      const nextHeight = Math.max(Math.floor(entry.contentRect.height), 1);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    });
    resizeObserver.observe(container);

    const onLoad = (object: THREE.Object3D) => {
      if (disposed) {
        disposeObject3D(object);
        return;
      }

      loadedObject = object;
      scene.add(object);
      setProgress(100);
      setLoading(false);
    };
    const onProgress = (event: ProgressEvent<EventTarget>) => {
      if (disposed || !event.lengthComputable || event.total <= 0) return;
      setProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    };
    const onError = (loadError: unknown) => {
      if (disposed) return;
      console.error("An error occurred while loading the 3D model:", loadError);
      setLoadFailure({
        url: model.url,
        message: "The model could not be loaded. Check the file URL and format, then try again.",
      });
      setLoading(false);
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
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      resizeObserver.disconnect();
      controls.dispose();

      if (loadedObject) {
        scene.remove(loadedObject);
        disposeObject3D(loadedObject);
      }

      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.forceContextLoss();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      if (sceneRef.current === scene) {
        sceneRef.current = null;
      }
    };
  }, [model.url]);

  return (
    <div className="three-d-model-viewer h-[70vh] w-full rounded bg-slate-200">
      <div className="relative h-full w-full" ref={containerRef}>
        {loading && !error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gray-800/75">
            <div className="animate-pulse text-white">Loading Model...</div>
            <div
              className="h-1.5 w-2/3 overflow-hidden rounded-full bg-gray-500"
              role="progressbar"
              aria-label="Model loading progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className="h-full bg-white transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm text-white">{progress}%</span>
          </div>
        )}
        {error && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900/80 p-6 text-center text-white"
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

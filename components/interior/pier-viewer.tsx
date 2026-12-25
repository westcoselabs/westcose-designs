"use client";

import { ControlLens } from "@/components/ui/control-lens";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Artwork } from "./artwork";
import type { Artwork as ArtworkData } from "@/lib/interior/types";

function disposeObject(object: THREE.Object3D) {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  const geometries = new Set<THREE.BufferGeometry>();
  object.traverse((node) => {
    if (node instanceof THREE.Mesh || node instanceof THREE.LineSegments) {
      geometries.add(node.geometry);
      for (const material of Array.isArray(node.material)
        ? node.material
        : [node.material]) {
        materials.add(material);
        for (const value of Object.values(material))
          if (value instanceof THREE.Texture) textures.add(value);
      }
    }
  });
  textures.forEach((value) => value.dispose());
  materials.forEach((value) => value.dispose());
  geometries.forEach((value) => value.dispose());
}

export default function PierViewer({
  src,
  poster,
  onRetry,
}: {
  src: string;
  poster: ArtworkData;
  onRetry: () => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRef = useRef<THREE.Object3D | null>(null);
  const [status, setStatus] = useState("Loading the pier sign…");
  const [failed, setFailed] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [ready, setReady] = useState(false);
  const wireLines = useRef<THREE.LineSegments[]>([]);
  const materialVisibility = useRef(new Map<THREE.Material, boolean>());
  const revealStart = useRef<number | null>(null);
  const invalidateRef = useRef<() => void>(() => {});
  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      queueMicrotask(() => {
        setFailed(true);
        setStatus(
          "This device could not start the model viewer. The original artwork is available below.",
        );
      });
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 100);
    camera.position.set(5, 3, 7);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor("#243337", 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute(
      "aria-label",
      "Interactive pier sign. Use the rotation buttons or drag to turn.",
    );
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = true;
    let modelRadius = 0;
    const openingDirection = camera.position.clone().normalize();
    const fitCamera = () => {
      if (!modelRadius) return;
      const verticalHalfAngle = THREE.MathUtils.degToRad(camera.fov / 2);
      const horizontalHalfAngle = Math.atan(
        Math.tan(verticalHalfAngle) * camera.aspect,
      );
      const distance =
        (modelRadius /
          Math.sin(Math.min(verticalHalfAngle, horizontalHalfAngle))) *
        1.1;
      camera.position.setLength(distance);
      controls.position0.copy(openingDirection).multiplyScalar(distance);
      controls.update();
    };
    scene.add(new THREE.HemisphereLight("#fff5dd", "#4a696a", 3));
    const key = new THREE.DirectionalLight("#ffe6c4", 4);
    key.position.set(4, 6, 8);
    scene.add(key);
    const fill = new THREE.DirectionalLight("#b6dfe0", 2);
    fill.position.set(-5, 3, -2);
    scene.add(fill);
    const controller = new AbortController();
    let disposed = false;
    let contextLost = false;
    const originalVisibility = materialVisibility.current;
    let visible = true;
    let frame = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const invalidate = () => {
      if (!disposed && !contextLost && visible && !document.hidden && !frame)
        frame = requestAnimationFrame(render);
    };
    invalidateRef.current = invalidate;
    const render = (now: number) => {
      frame = 0;
      if (disposed || contextLost || !visible || document.hidden) return;
      const changed = controls.update();
      if (revealStart.current !== null) {
        const progress = reduced.matches
          ? 1
          : Math.min(1, (now - revealStart.current) / 700);
        for (const line of wireLines.current) {
          const total = line.geometry.getAttribute("position").count;
          line.geometry.setDrawRange(
            0,
            Math.floor((total * (1 - Math.pow(1 - progress, 2))) / 2) * 2,
          );
        }
        if (progress === 1) revealStart.current = null;
      }
      renderer.render(scene, camera);
      if (changed || revealStart.current !== null) invalidate();
    };
    controls.addEventListener("change", invalidate);
    const visibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else invalidate();
    };
    document.addEventListener("visibilitychange", visibilityChange);
    reduced.addEventListener("change", invalidate);
    const resize = new ResizeObserver(() => {
      const { width, height } = host.getBoundingClientRect();
      if (width && height) {
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        fitCamera();
        invalidate();
      }
    });
    resize.observe(host);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) invalidate();
      else if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    visibility.observe(host);
    const lost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frame);
      frame = 0;
      setFailed(true);
      setStatus(
        "The graphics context was lost. Use Retry viewer to load it again.",
      );
    };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    fetch(src, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Model unavailable");
        return response.arrayBuffer();
      })
      .then((buffer) => new GLTFLoader().parseAsync(buffer, ""))
      .then((gltf) => {
        if (disposed) {
          disposeObject(gltf.scene);
          return;
        }
        const box = new THREE.Box3().setFromObject(gltf.scene);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const scale = 4 / Math.max(size.x, size.y, size.z);
        gltf.scene.scale.setScalar(scale);
        gltf.scene.position.copy(center.multiplyScalar(-scale));
        modelRadius = (size.length() * scale) / 2;
        scene.add(gltf.scene);
        modelRef.current = gltf.scene;
        controls.target.set(0, 0, 0);
        controls.saveState();
        fitCamera();
        controls.update();
        setReady(true);
        setStatus("Drag to turn, or use the controls below.");
        invalidate();
      })
      .catch((error) => {
        if (!disposed && error.name !== "AbortError") {
          setFailed(true);
          setStatus("The model couldn’t load. Use Retry viewer to try again.");
        }
      });
    invalidate();
    return () => {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      controls.dispose();
      controls.removeEventListener("change", invalidate);
      document.removeEventListener("visibilitychange", visibilityChange);
      reduced.removeEventListener("change", invalidate);
      invalidateRef.current = () => {};
      wireLines.current = [];
      originalVisibility.clear();
      revealStart.current = null;
      controlsRef.current = null;
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      disposeObject(scene);
      modelRef.current = null;
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [src]);
  function rotate(direction: number) {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.object.position.applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      (direction * Math.PI) / 8,
    );
    controls.update();
  }
  function toggleWireframe() {
    const next = !wireframe;
    const model = modelRef.current;
    if (!model || !ready) return;
    if (!wireLines.current.length) {
      const meshes: THREE.Mesh[] = [];
      model.traverse((node) => {
        if (node instanceof THREE.Mesh) meshes.push(node);
      });
      for (const mesh of meshes) {
        for (const material of Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material])
          materialVisibility.current.set(material, material.visible);
        const geometry = new THREE.WireframeGeometry(mesh.geometry);
        const line = new THREE.LineSegments(
          geometry,
          new THREE.LineBasicMaterial({ color: "#e6decb", toneMapped: false }),
        );
        line.visible = false;
        mesh.add(line);
        wireLines.current.push(line);
      }
    }
    materialVisibility.current.forEach((wasVisible, material) => {
      material.visible = next ? false : wasVisible;
    });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    wireLines.current.forEach((line) => {
      line.visible = next;
      line.geometry.setDrawRange(0, reduced ? Infinity : 0);
    });
    revealStart.current = next && !reduced ? performance.now() : null;
    setWireframe(next);
    setStatus(
      next
        ? "Actual triangle edges from the loaded pier sign asset."
        : "Drag to turn, or use the controls below.",
    );
    invalidateRef.current();
  }
  return (
    <div className="wi-viewer">
      {failed && <Artwork artwork={poster} inspect={false} />}
      <div className="wi-viewer__canvas" ref={mount} hidden={failed} />
      <p role="status">{status}</p>
      {failed && (
        <button
          className="wi-action wi-action--secondary"
          type="button"
          onClick={onRetry}
        >
          Retry viewer
        </button>
      )}
      <div className="wi-viewer__controls" data-wc-control="group">
        <ControlLens />
        <button
          type="button"
          disabled={failed || !ready}
          onClick={() => rotate(-1)}
        >
          Rotate left
        </button>
        <button
          type="button"
          disabled={failed || !ready}
          onClick={() => rotate(1)}
        >
          Rotate right
        </button>
        <button
          type="button"
          disabled={failed || !ready}
          aria-pressed={wireframe}
          onClick={toggleWireframe}
        >
          Wireframe
        </button>
        <button
          type="button"
          disabled={failed || !ready}
          onClick={() => controlsRef.current?.reset()}
        >
          Reset view
        </button>
      </div>
    </div>
  );
}

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ORBIT_WORLDS } from "@/lib/home/orbit-worlds";

function disposeModel(group: THREE.Group) {
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  group.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return;
    mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) materials.add(material);
  });
  materials.forEach(material => {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value);
    }
    material.dispose();
  });
  textures.forEach(texture => texture.dispose());
}

async function loadModel(loader: GLTFLoader, index: number) {
  const { assets, presentation } = ORBIT_WORLDS[index];
  const { scene } = await loader.loadAsync(assets.compact);
  const bounds = new THREE.Box3().setFromObject(scene, true);
  const size = bounds.getSize(new THREE.Vector3());
  scene.position.sub(bounds.getCenter(new THREE.Vector3()));
  const group = new THREE.Group();
  group.add(scene);
  group.scale.setScalar(presentation.targetSize / Math.max(size.x, size.y, size.z));
  const materials = new Set<THREE.MeshStandardMaterial>();
  scene.traverse(mesh => {
    if (!(mesh instanceof THREE.Mesh)) return;
    for (const material of [mesh.material].flat()) {
      if (material instanceof THREE.MeshStandardMaterial) materials.add(material);
    }
  });
  const tint = new THREE.Color(presentation.colorMultiplier);
  materials.forEach(material => {
    material.envMapIntensity = presentation.envMapIntensity;
    material.color.multiply(tint);
  });
  return group;
}

// One renderer per tour. Load each building on demand, and only draw when the
// camera, lighting or selection changes while the viewer is in the viewport.
export function createViewer(view: HTMLElement, motion: MediaQueryList) {
  const stage = view.querySelector<HTMLElement>(".stage")!;
  const canvas = stage.querySelector("canvas")!;
  const toolbar = view.querySelector<HTMLElement>(".turn")!;
  const status = view.querySelector<HTMLElement>(".status")!;
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return;

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.55));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 42);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, .04);
  scene.environment = environment.texture;
  room.dispose();
  pmrem.dispose();
  scene.add(new THREE.AmbientLight(0xf4e8d7, .72), new THREE.HemisphereLight(0xffead0, 0x302a23, 1.9));
  for (const [color, intensity, x, y, z] of [
    [0xffe3bd, 4.4, 4.8, 7.2, 6.5],
    [0xb7e2ff, 2.45, -5.5, 2.2, 4.2],
    [0xff9751, 2.9, .6, -4.8, -3.5],
  ]) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const highlight = new THREE.PointLight(0xffcb97, 9, 10, 1.7);
  highlight.position.set(1.8, 1.25, 3.7);
  scene.add(highlight);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map<number, Promise<THREE.Group>>();
  const events = new AbortController();
  const { signal } = events;
  let model: THREE.Group | undefined;
  let drag: { x: number; angle: number } | undefined;
  let visible = false, frame = 0, current = -1, angle = 0, target = 0, lean = 0;

  function draw() {
    frame = 0;
    if (!model || !visible || document.hidden || signal.aborted) return;
    const delta = target - angle;
    angle = (!motion.matches || drag || Math.abs(delta) < .002) ? target : angle + delta * .14;
    const [x, y, z] = ORBIT_WORLDS[current].presentation.rotation;
    model.rotation.set(x, y + angle + lean, z);
    renderer.render(scene, camera);
    stage.classList.add("live");
    toolbar.hidden = false;
    if (Math.abs(target - angle) > .001) wake();
  }

  function wake() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.position.set(0, .12, 5.4 / Math.min(camera.aspect, 1));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    wake();
  }

  function still() {
    toolbar.hidden = true;
    stage.classList.remove("live");
    status.textContent = "";
    if (model) scene.remove(model);
    model = undefined;
  }

  async function show(index: number) {
    if (signal.aborted) return;
    current = index;
    still();
    status.textContent = "Loading 3D view…";
    let pending = cache.get(index);
    if (!pending) {
      pending = loadModel(loader, index);
      cache.set(index, pending);
    }
    try {
      const next = await pending;
      if (signal.aborted || current !== index) return;
      model = next;
      scene.add(next);
      target = 0;
      angle = motion.matches ? -.34 : 0;
      highlight.color.setHex([0xffcb97, 0x78bdff, 0xffa357][index]);
      status.textContent = "";
      wake();
    } catch {
      cache.delete(index);
      if (!signal.aborted && current === index) still();
    }
  }

  const size = new ResizeObserver(resize);
  size.observe(stage);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  visibility.observe(view);
  resize();
  document.addEventListener("visibilitychange", wake, { signal });
  stage.addEventListener("pointerdown", e => {
    if (toolbar.hidden || !e.isPrimary || e.button !== 0) return;
    drag = { x: e.clientX, angle };
    stage.setPointerCapture(e.pointerId);
  }, { signal });
  stage.addEventListener("pointermove", e => {
    if (!drag || !stage.hasPointerCapture(e.pointerId)) return;
    target = drag.angle + (e.clientX - drag.x) * Math.PI * 2 / stage.clientWidth;
    wake();
  }, { signal });
  stage.addEventListener("lostpointercapture", () => { drag = undefined; }, { signal });
  toolbar.querySelectorAll<HTMLButtonElement>("[data-spin]").forEach(button => {
    button.addEventListener("click", () => {
      target += Number(button.dataset.spin) * Math.PI / 4;
      wake();
    }, { signal });
  });
  toolbar.querySelector(".reset")!.addEventListener("click", () => {
    target = lean = 0;
    wake();
  }, { signal });

  function dispose() {
    if (signal.aborted) return;
    events.abort();
    cancelAnimationFrame(frame);
    size.disconnect();
    visibility.disconnect();
    still();
    cache.forEach(pending => { void pending.then(disposeModel, () => {}); });
    cache.clear();
    environment.dispose();
    renderer.dispose();
  }
  canvas.addEventListener("webglcontextlost", dispose, { signal });
  return {
    show, dispose,
    tilt(value: number) { lean = value * .78; wake(); },
  };
}

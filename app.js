import * as THREE from "three";
import { GLTFLoader } from "./libs/GLTFLoader.js";

const exhibit = document.querySelector("#exhibit");
const canvas = document.querySelector("#plane");
const status = document.querySelector("#status");
const start = document.querySelector("#start");
const explore = document.querySelector("#explore");
const structure = document.querySelector("#structure");
const assemble = document.querySelector("#assemble");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const scenes = new Map();
const loader = new GLTFLoader();
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, .02, 200);
const target = new THREE.Vector3();
const initialAzimuth = 1.05;
const initialElevation = .19;
const pointers = new Map();
const pose = { azimuth: initialAzimuth, elevation: initialElevation, zoom: 1, center: 0 };
const desired = { ...pose };
let renderer;
let model;
let view = "home";
let request = 0;

scene.add(new THREE.HemisphereLight("#d5e8ff", "#687eaa", 2.15));
scene.add(new THREE.AmbientLight("#dbeaff", .65));
const sun = new THREE.DirectionalLight("#ffe1af", 1.6);
sun.position.set(6, 5, -4);
scene.add(sun);
const fill = new THREE.DirectionalLight("#d7eaff", 1.1);
fill.position.set(7, 4, 5);
scene.add(fill);

function setView(next) {
  view = next;
  exhibit.dataset.view = next;
  const split = next === "structure";
  document.querySelector(".structure-note").hidden = !split;
  assemble.hidden = !split;
  desired.center = next === "home" ? 0 : 1;
  status.textContent = "按住鼠标左键拖动旋转 · 滚轮向上放大、向下缩小 · 支持双指缩放";
}

async function loadView(next) {
  if (!renderer) return;
  const currentRequest = ++request;
  const name = next === "structure" ? "exploded" : "assembled";
  start.disabled = true;
  status.textContent = "正在加载三维模型…";
  try {
    if (!scenes.has(name)) {
      const { scene: aircraft } = await loader.loadAsync(`./assets/c919-${name}.glb`);
      const bounds = new THREE.Box3().setFromObject(aircraft);
      const origin = bounds.getCenter(new THREE.Vector3());
      const diameter = bounds.getSize(new THREE.Vector3()).length();
      if (!Number.isFinite(diameter) || diameter <= 0) throw new Error("Invalid model bounds");
      const normalized = new THREE.Group();
      aircraft.position.sub(origin);
      normalized.scale.setScalar(6 / diameter);
      normalized.add(aircraft);
      scenes.set(name, normalized);
    }
    if (currentRequest !== request) return;
    if (model) scene.remove(model);
    model = scenes.get(name);
    scene.add(model);
    Object.assign(desired, { azimuth: initialAzimuth, elevation: initialElevation, zoom: 1 });
    setView(next);
    for (const button of document.querySelectorAll("[data-model]")) button.disabled = false;
    start.disabled = false;
  } catch (error) {
    if (currentRequest !== request) return;
    status.textContent = "模型加载失败。点击上方导航重试。";
    start.disabled = !model;
    console.error(error);
  }
}

function enterFocus() {
  if (view === "home" && model) setView("focus");
}

function rotate(horizontal, vertical = 0) {
  if (!model) return;
  enterFocus();
  desired.azimuth -= horizontal;
  desired.elevation = THREE.MathUtils.clamp(desired.elevation + vertical, -1.2, 1.2);
}

function zoom(ratio) {
  if (!model) return;
  enterFocus();
  desired.zoom = THREE.MathUtils.clamp(desired.zoom * ratio, .65, 2.4);
}

function reset() {
  if (view === "structure") {
    Object.assign(desired, { azimuth: initialAzimuth, elevation: initialElevation, zoom: 1 });
  } else {
    loadView("home");
  }
}

function pointerGap() {
  const [first, second] = pointers.values();
  return first && second ? Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY) : 0;
}

canvas.addEventListener("pointerdown", event => {
  if (!model || event.button !== 0) return;
  pointers.set(event.pointerId, event);
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", event => {
  const previous = pointers.get(event.pointerId);
  if (!previous) return;
  const oldGap = pointerGap();
  pointers.set(event.pointerId, event);
  if (oldGap > 2) {
    zoom(pointerGap() / oldGap);
  } else {
    rotate((event.clientX - previous.clientX) * .007, (event.clientY - previous.clientY) * .007);
  }
});
canvas.addEventListener("lostpointercapture", event => pointers.delete(event.pointerId));
canvas.addEventListener("wheel", event => {
  if (!model) return;
  event.preventDefault();
  const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1);
  zoom(Math.exp(-delta * .0012));
}, { passive: false });
const keys = {
  ArrowLeft: () => rotate(-.15),
  ArrowRight: () => rotate(.15),
  ArrowUp: () => rotate(0, -.12),
  ArrowDown: () => rotate(0, .12),
  "+": () => zoom(1.18),
  "=": () => zoom(1.18),
  "-": () => zoom(1 / 1.18),
  Home: reset
};
canvas.addEventListener("keydown", event => {
  if (!Object.hasOwn(keys, event.key)) return;
  event.preventDefault();
  keys[event.key]();
});

function openModelPage() {
  const page = location.hash.slice(1);
  if (page === "structure") loadView("structure");
  else if (page === "explore" || !["history", "flight", "media"].includes(page)) loadView("home");
}

window.addEventListener("hashchange", openModelPage);
start.onclick = enterFocus;
assemble.onclick = () => { location.hash = "explore"; };
document.querySelector("#turn").onclick = () => rotate(-.45);
document.querySelector("#closer").onclick = () => zoom(1.18);
document.querySelector("#farther").onclick = () => zoom(1 / 1.18);
document.querySelector("#reset").onclick = reset;

function resize() {
  const { clientWidth, clientHeight } = canvas;
  if (!clientWidth || !clientHeight) return;
  camera.aspect = clientWidth / clientHeight;
  renderer.setSize(clientWidth, clientHeight, false);
}

function render() {
  if (exhibit.dataset.page === "content") return;
  const easing = motion.matches ? 1 : .12;
  for (const property of Object.keys(pose)) {
    pose[property] = THREE.MathUtils.lerp(pose[property], desired[property], easing);
  }
  const homeDistance = THREE.MathUtils.lerp(7.6, 6.55, THREE.MathUtils.smoothstep(camera.aspect, .9, 1.22));
  const distance = THREE.MathUtils.lerp(homeDistance, 6.2, pose.center) / pose.zoom * Math.max(1, 1.4 / camera.aspect);
  camera.position.setFromSphericalCoords(distance, Math.PI / 2 - pose.elevation, pose.azimuth);
  target.y = .95 * (1 - pose.center) * (1 - THREE.MathUtils.smoothstep(camera.aspect, .8, 1.15));
  camera.lookAt(target);
  camera.filmOffset = THREE.MathUtils.lerp(-7.7, 0, pose.center) * THREE.MathUtils.smoothstep(camera.aspect, 1, 1.55);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

function createLightingEnvironment() {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#a4b1c5");
  const geometry = new THREE.PlaneGeometry(1, 1);
  const panels = [
    { position: [0, 6, 1], size: [9, 7], color: "#edf5ff", intensity: 2 },
    { position: [-5, 2, -2], size: [6, 5], color: "#cbdfff", intensity: 1.3 },
    { position: [5, 2, -4], size: [6, 4], color: "#ffe0bb", intensity: 1.6 },
  ];
  for (const { position, size, color, intensity } of panels) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });
    const panel = new THREE.Mesh(geometry, material);
    panel.position.set(...position);
    panel.scale.set(...size, 1);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, .08);
  generator.dispose();
  studio.children.forEach(panel => panel.material.dispose());
  geometry.dispose();
  return environment;
}

try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  scene.environment = createLightingEnvironment().texture;
  new ResizeObserver(resize).observe(canvas);
  resize();
  renderer.setAnimationLoop(render);
  openModelPage();
} catch (error) {
  status.textContent = "当前浏览器无法开启 WebGL。请用启用硬件加速的 Edge 或 Chrome 打开。";
  explore.disabled = true;
  structure.disabled = true;
  console.error(error);
}

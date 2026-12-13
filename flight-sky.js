import * as THREE from "three";

export function createFlightSky(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true });
  } catch {
    return { render() {}, dispose() {} };
  }
  renderer.setSize(1672, 941, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1672 / 941, .1, 60);
  camera.rotation.order = "YXZ";
  const geometry = new THREE.SphereGeometry(40, 48, 32);
  geometry.scale(-1, 1, 1);
  const material = new THREE.MeshBasicMaterial();
  const sphere = new THREE.Mesh(geometry, material);
  sphere.rotation.y = .6;
  scene.add(sphere);
  let disposed = false;
  let ready = false;
  let lastView = "";
  const texture = new THREE.TextureLoader().load("./assets/flight-sky.png", () => {
    if (disposed) return;
    ready = true;
  });
  texture.colorSpace = THREE.SRGBColorSpace;
  material.map = texture;

  return {
    render(bank, pitch, heading) {
      const view = [bank, pitch, heading].map(value => value.toFixed(2)).join(",");
      if (!ready || view === lastView) return;
      lastView = view;
      camera.rotation.set(
        THREE.MathUtils.degToRad(-9 + pitch),
        THREE.MathUtils.degToRad(90 - heading),
        THREE.MathUtils.degToRad(-bank),
      );
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      texture.dispose();
      material.dispose();
      geometry.dispose();
      renderer.dispose();
    },
  };
}

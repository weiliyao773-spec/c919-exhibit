import { createRoot } from "react-dom/client";
import GlowCursor from "./components/GlowCursor.jsx";

const mouseMotion = matchMedia("(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)");
let root;
let layer;

function syncCursor() {
  if (mouseMotion.matches && !root) {
    layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    root = createRoot(layer);
    root.render(
      <GlowCursor
        color="#77caff"
        secondaryColor="#4c89e4"
        intensity={0.72}
        trailWidth={2}
        linger={0.45}
        glow={0.65}
        clickBurst={false}
        quality="low"
        maxDevicePixelRatio={1.25}
        style={{ position: "fixed", inset: 0, zIndex: 50, pointerEvents: "none" }}
      />,
    );
  } else if (!mouseMotion.matches && root) {
    root.unmount();
    layer.remove();
    root = undefined;
    layer = undefined;
  }
}

mouseMotion.addEventListener("change", syncCursor);
syncCursor();

import { createRoot } from "react-dom/client";
import StarBorder from "./components/StarBorder.jsx";
import "./star-border-site.css";

const selector = "#start, .model-controls button, .sim-reset, .sim-pedals button, .media-watch, .media-list button, .history-video-link, .infinite-menu__action";
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
let previous = [];

function syncButtons() {
  const targets = motion.matches ? [] : [...document.querySelectorAll(selector)].filter(target => !target.disabled);
  if (targets.length === previous.length && targets.every((target, index) => target === previous[index])) return;
  previous = targets;
  root.render(targets.map((target, index) => (
    <StarBorder
      key={index}
      target={target}
      radius={parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0}
      color="#fff3ca"
      trailColor="#68d8ff"
      hover="reveal"
      glow={0.65}
      thickness={1.5}
      sparkle
    />
  )));
}

const observer = new MutationObserver(records => {
  if (records.some(record => record.type === "attributes" ||
    [...record.addedNodes, ...record.removedNodes].some(node =>
      node instanceof Element && (node.matches(selector) || node.querySelector(selector))))) {
    syncButtons();
  }
});
observer.observe(document.querySelector("#exhibit"), {
  subtree: true,
  childList: true,
  attributes: true,
  attributeFilter: ["disabled"],
});
motion.addEventListener("change", syncButtons);
syncButtons();

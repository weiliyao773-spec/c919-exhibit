import { cpSync, mkdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });
for (const file of [
  "index.html", "style.css", "app.js", "pages.js", "media-gallery.js",
  "flight-sky.js", "star-border-site.css", "assets", "libs",
  ...["glow-cursor", "infinite-menu", "star-border"].flatMap(name =>
    [name + ".bundle.js", name + ".bundle.css"])
]) {
  cpSync(file, "dist/" + file, { recursive: true });
}

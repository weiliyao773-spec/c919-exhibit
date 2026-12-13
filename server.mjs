import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.C919_PORT || 9190);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpeg": "image/jpeg", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".glb": "model/gltf-binary", ".mp4": "video/mp4" };

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const location = resolve(root, `.${pathname === "/" ? "/index.html" : pathname}`);
    const type = types[extname(location)];
    if (!location.startsWith(root.endsWith(sep) ? root : root + sep) || !type) {
      response.writeHead(404).end();
      return;
    }
    const info = await stat(location);
    if (!info.isFile()) {
      response.writeHead(404).end();
      return;
    }
    const range = extname(location) === ".mp4" && request.headers.range;
    const headers = { "Content-Type": type, "Content-Length": info.size };
    let limits;
    if (extname(location) === ".mp4") headers["Accept-Ranges"] = "bytes";
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      const start = match?.[1] ? Number(match[1]) : Math.max(0, info.size - Number(match?.[2]));
      const end = match?.[1] && match[2] ? Math.min(Number(match[2]), info.size - 1) : info.size - 1;
      if (!match || (!match[1] && !match[2]) || !Number.isSafeInteger(start) || start > end) {
        response.writeHead(416, { "Content-Range": `bytes */${info.size}` }).end();
        return;
      }
      limits = { start, end };
      headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
      headers["Content-Length"] = end - start + 1;
    }
    response.writeHead(limits ? 206 : 200, headers);
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    const stream = createReadStream(location, limits);
    stream.on("error", () => response.destroy());
    response.on("close", () => stream.destroy());
    stream.pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, "127.0.0.1", () => console.log(`C919 预览 http://127.0.0.1:${port}`));

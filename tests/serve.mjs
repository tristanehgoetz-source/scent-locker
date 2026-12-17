import http from "node:http";
import { readFileSync } from "node:fs";
import path from "node:path";
let updated = false;
http
  .createServer((req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      if (url.pathname === "/upgrade") {
        updated = true;
        res.end("ready");
        return;
      }
      if (!url.pathname.startsWith("/cabinet/")) throw Error();
      const file = url.pathname.slice(9) || "index.html";
      const types = {
        ".js": "text/javascript",
        ".txt": "text/plain; charset=utf-8",
        ".css": "text/css",
        ".html": "text/html",
        ".svg": "image/svg+xml",
        ".webmanifest": "application/manifest+json",
        ".webp": "image/webp",
        ".png": "image/png",
        ".woff2": "font/woff2",
      };
      let data = readFileSync("dist/" + file);
      if (file === "sw.js" && updated)
        data = Buffer.from(
          data.toString().replace('revision="', 'revision="updated-'),
        );
      res.setHeader(
        "Content-Type",
        types[path.extname(file)] || "application/octet-stream",
      );
      res.setHeader("Cache-Control", "no-store");
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  })
  .listen(4174, "127.0.0.1");

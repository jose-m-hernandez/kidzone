import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const defaultRoot = fileURLToPath(new URL(".", import.meta.url));

// GitHub Pages publishes the committed files only. Mirror that locally so a
// page can't quietly depend on something Pages will never serve.
const hiddenSegments = new Set(["node_modules"]);

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".gif", "image/gif"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".mp3", "audio/mpeg"],
  [".mp4", "video/mp4"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"],
  [".webm", "video/webm"],
  [".webmanifest", "application/manifest+json; charset=utf-8"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"]
]);

function sendText(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Length": Buffer.byteLength(body),
    "Content-Type": "text/plain; charset=utf-8"
  });
  response.end(body);
}

function resolveRequestPath(siteRoot, pathname) {
  const decoded = decodeURIComponent(pathname);

  if (decoded.includes("\0")) {
    throw new URIError("Null byte in path");
  }

  const filePath = resolve(siteRoot, `.${decoded}`);
  const pathFromRoot = relative(siteRoot, filePath);

  if (pathFromRoot.startsWith(`..${sep}`) || pathFromRoot === "..") {
    return null;
  }

  const segments = pathFromRoot.split(sep);

  if (segments.some((segment) => segment.startsWith(".") || hiddenSegments.has(segment))) {
    return undefined;
  }

  return filePath;
}

export function createKidzoneServer({ root = defaultRoot } = {}) {
  return createServer((request, response) => handleRequest(root, request, response));
}

async function handleRequest(siteRoot, request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }

  let url;
  let filePath;

  try {
    url = new URL(request.url ?? "/", "http://kidzone.local");
    filePath = resolveRequestPath(siteRoot, url.pathname);
  } catch {
    sendText(response, 400, "Bad request\n");
    return;
  }

  if (filePath === null) {
    sendText(response, 403, "Forbidden\n");
    return;
  }

  if (filePath === undefined) {
    sendText(response, 404, "Not found\n");
    return;
  }

  try {
    let fileStats = await stat(filePath);

    if (fileStats.isDirectory()) {
      // Like GitHub Pages: /projects/foo becomes /projects/foo/, so the
      // page's relative links (./styles.css) resolve inside its folder.
      if (!url.pathname.endsWith("/")) {
        response.writeHead(301, { Location: `${url.pathname}/${url.search}` });
        response.end();
        return;
      }

      filePath = resolve(filePath, "index.html");
      fileStats = await stat(filePath);
    }

    if (!fileStats.isFile()) {
      sendText(response, 404, "Not found\n");
      return;
    }

    response.writeHead(200, {
      "Cache-Control": "no-cache",
      "Content-Length": fileStats.size,
      "Content-Type":
        contentTypes.get(extname(filePath).toLowerCase()) ??
        "application/octet-stream"
    });

    if (request.method === "HEAD") {
      response.end();
      return;
    }

    createReadStream(filePath).pipe(response);
  } catch (error) {
    if (error?.code === "ENOENT" || error?.code === "ENOTDIR") {
      sendText(response, 404, "Not found\n");
      return;
    }

    console.error(error);
    sendText(response, 500, "Server error\n");
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const host = process.env.HOST ?? "127.0.0.1";
  const port = Number.parseInt(process.env.PORT ?? "4173", 10);

  createKidzoneServer().listen(port, host, () => {
    console.log(`Kidzone static server listening at http://${host}:${port}`);
  });
}

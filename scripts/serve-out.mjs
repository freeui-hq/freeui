// Serves the static export in out/ the way Cloudflare does: /components serves components.html,
// a folder serves its index.html, and anything else gets 404.html with status 404.
// Used by the smoke test, the visual check and one-off probes.
//
//   node scripts/serve-out.mjs [port]     prints the base URL and keeps serving
import { readFile, stat } from "node:fs/promises"
import { createServer } from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../out")

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
}

async function findFile(url) {
  const pathname = decodeURIComponent(new URL(url, "http://x").pathname).replace(/\/$/, "") || "/index"
  for (const candidate of [pathname, `${pathname}.html`, `${pathname}/index.html`]) {
    const file = path.join(OUT, candidate)
    if (!file.startsWith(OUT)) return null
    const info = await stat(file).catch(() => null)
    if (info?.isFile()) return file
  }
  return null
}

/** Start serving out/. Port 0 picks a free one. */
export async function serveOut(port = 0) {
  const server = createServer(async (request, response) => {
    const file = await findFile(request.url)
    const body = file ?? path.join(OUT, "404.html")
    response.writeHead(file ? 200 : 404, { "content-type": TYPES[path.extname(body)] ?? "application/octet-stream" })
    response.end(await readFile(body))
  })
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve))
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { base } = await serveOut(Number(process.argv[2] ?? 3300))
  console.log(base)
}

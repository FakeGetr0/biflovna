// Prohlížeč bez okna pro kontroly a snímky: jádro Safari (webkit) nebo Edge. Knihovna playwright-core a WebKit leží v _nastroje/pw (stáhne je setup-tools.mjs).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PW = path.join(ROOT, "_nastroje", "pw");
process.env.PLAYWRIGHT_BROWSERS_PATH = path.join(PW, "browsers");
const { webkit, chromium } = await import(pathToFileURL(path.join(PW, "node_modules", "playwright-core", "index.mjs")));
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".mobileconfig": "application/x-apple-aspen-config" };

export function serve(root = path.join(ROOT, "dist", "www"), port = 0) {
  const srv = http.createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, "http://x").pathname), f = path.join(root, p.endsWith("/") ? p + "index.html" : p);
    if (!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end("404"); }
    r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(f).pipe(r);
  });
  return new Promise(res => srv.listen(port, "127.0.0.1", () => res({ url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() })));
}
// Edge se bez vypínače sám přihlašuje účtem Windows
export const chromiumPW = chromium;
export const browser = kind => kind === "edge" ? chromium.launch({ channel: "msedge", headless: true, args: ["--disable-features=msImplicitSignin", "--no-first-run"] }) : webkit.launch({ headless: true });
export const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "cs-CZ" };
export const DESKTOP = { viewport: { width: 1280, height: 820 }, deviceScaleFactor: 1, locale: "cs-CZ" };

// víc snímků vedle sebe v jednom obrázku
export async function sheet(br, shots, out, { cols = 4, w = 390 } = {}) {
  const pg = await br.newPage({ viewport: { width: cols * (w + 16) + 16, height: 400 }, deviceScaleFactor: 1 });
  await pg.setContent(`<style>body{margin:0;background:#3a3a3a;font:600 14px system-ui;color:#fff;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:16px;padding:16px;align-items:start}figure{margin:0}img{width:${w}px;display:block}figcaption{padding:0 0 6px}</style>` + shots.map(s => `<figure><figcaption>${s.name}</figcaption><img src="data:image/png;base64,${s.buf.toString("base64")}"></figure>`).join(""));
  await pg.waitForFunction(() => [...document.images].every(i => i.complete));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await pg.screenshot({ path: out, fullPage: true }); await pg.close();
  return out;
}

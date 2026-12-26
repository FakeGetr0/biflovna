// Skutečné Safari v simulátoru iPhonu (jen na Macu, pouští ji .github/workflows/zkouska.yml).
// Spuštění: node scripts/zkouska-iphone.mjs <složka na snímky>
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const OUT = process.argv[2] || "snimky", WWW = path.resolve("dist/www"), errors = [], sleep = ms => new Promise(r => setTimeout(r, ms)); fs.mkdirSync(OUT, { recursive: true });
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".mobileconfig": "application/x-apple-aspen-config" };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html"; const f = path.join(WWW, p); if (!f.startsWith(WWW) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(8123, "127.0.0.1", r)); const URL0 = "http://localhost:8123/";

// simulátor: nejnovější běžný iPhone
const sim = (...a) => execFileSync("xcrun", ["simctl", ...a], { encoding: "utf8", maxBuffer: 1 << 26 });
const all = Object.entries(JSON.parse(sim("list", "devices", "available", "-j")).devices).filter(([k]) => /iOS/.test(k)).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })).flatMap(([k, l]) => l.map(d => ({ ...d, os: k.match(/iOS-([\d-]+)/)[1].replace("-", ".") })));
const dev = all.filter(d => /^iPhone \d+( Pro)?$/.test(d.name)).pop() || all.filter(d => /iPhone/.test(d.name)).pop(); console.log(`${dev.name}, iOS ${dev.os}`);
sim("boot", dev.udid); sim("bootstatus", dev.udid, "-b");

const drv = spawn("safaridriver", ["-p", "4444"], { stdio: "inherit" }); await sleep(2000);
const wd = async (method, p, body) => { const r = await fetch("http://127.0.0.1:4444" + p, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), j = await r.json(); if (j.value && j.value.error) throw new Error(`${p}: ${j.value.error} ${j.value.message || ""}`); return j.value; };
const s = await wd("POST", "/session", { capabilities: { alwaysMatch: { browserName: "Safari", platformName: "iOS", "safari:useSimulator": true, "safari:deviceUDID": dev.udid } } }), base = "/session/" + s.sessionId;
const js = (f, ...args) => wd("POST", base + "/execute/async", { script: `const done=arguments[arguments.length-1];(async()=>(${f}).apply(null,[].slice.call(arguments,0,-1)))().then(done,e=>done("CHYBA "+e))`, args }), open = u => wd("POST", base + "/url", { url: u }), shot = async n => { sim("io", dev.udid, "screenshot", path.join(OUT, n + ".png")); };
await wd("POST", base + "/timeouts", { script: 90000, pageLoad: 60000 });
try {
  await open(URL0); await sleep(250); await shot("01-nacitani"); await sleep(3000); await shot("02-uvod");
  const info = await js(`async () => ({ ua: navigator.userAgent, w: innerWidth, h: innerHeight, plat: window.__biflovna && __biflovna.PLATFORM, boot: !!document.querySelector("#boot") })`); console.log(JSON.stringify(info));
  if (info.plat !== "web" || info.boot) errors.push("appka se nerozjela: " + JSON.stringify(info));
  const r = await js(`async () => { const sleep = t => new Promise(r => setTimeout(r, t)), err = []; addEventListener("error", e => err.push(e.message || "soubor"));
    const list = __biflovna.SUBJECTS.flatMap(s => ["#/s/" + s.id, ...s.chapters.map(c => "#/s/" + s.id + "/learn/" + c.k), ...(s.seminars || []).map(m => "#/s/" + s.id + "/sem/" + m.n)]).concat("#/nastaveni", "#/");
    for (const h of list) { location.hash = h; await sleep(90); if (document.documentElement.scrollWidth > innerWidth) err.push(h + " přetéká o " + (document.documentElement.scrollWidth - innerWidth)); if (document.querySelector("#view").textContent.length < 40) err.push(h + " je prázdná");
      for (const b of [...document.querySelectorAll("#view .w button")].slice(0, 6)) { b.click(); await sleep(4); } }
    return { n: list.length, err }; }`); if (r.err) errors.push(...r.err); else errors.push(String(r)); console.log(`obrazovek ${r.n}`);
  // test do konce: odpovědi po jedné, výsledek
  const t = await js(`async () => { const sleep = t => new Promise(r => setTimeout(r, t)), $ = s => document.querySelector(s); location.hash = "#/s/pt"; await sleep(300); $('[data-do="start"]').click(); await sleep(400); let n = 0;
    for (; n < 90 && !/result/.test(location.hash); n++) { const o = $("#view .opt:not([disabled])"), f = [...document.querySelectorAll("#view input[data-f]:not([disabled])")], g = [...document.querySelectorAll("#view .fld .seg")].filter(x => !x.querySelector("[disabled],[aria-pressed=true]")); if (o) o.click(); f.forEach(i => { i.value = "1"; i.dispatchEvent(new Event("input", { bubbles: true })); }); g.forEach(x => x.querySelector("button").click()); await sleep(40); const b = $('#act [data-do="check"]') || $('#act [data-do="next"]'); if (b) b.click(); await sleep(60); }
    return location.hash + " " + n; }`); console.log("test:", t); if (!/result/.test(t)) errors.push("test nedošel do výsledku: " + t); await sleep(900); await shot("03-vysledek");
  for (const [n, h, y] of [["04-predmet", "#/s/pt", 0], ["05-kapitola", "#/s/pt/learn/boo", 0], ["06-kapitola-site", "#/s/upcs/learn/osi", 0], ["07-dole", "#/s/upcs/learn/osi", 900], ["08-nastaveni", "#/nastaveni", 0], ["09-seminar", "#/s/upcs/sem/6", 700]]) { await js(`async (h, y) => { location.hash = h; await new Promise(r => setTimeout(r, 350)); scrollTo(0, y); await new Promise(r => setTimeout(r, 350)); }`, h, y); await shot(n); }
  await open(URL0 + "ios/"); await sleep(900); await shot("10-instalace"); await js(`async () => { scrollTo(0, 9999); await new Promise(r => setTimeout(r, 400)); }`); await shot("11-instalace-dole");
} catch (e) { errors.push(e.message); await shot("chyba").catch(() => {}); }
await wd("DELETE", base).catch(() => {}); drv.kill(); srv.close();
errors.forEach(e => console.log("CHYBA " + e)); process.exit(errors.length ? 1 : 0);

// Sestaví Biflovnu do dist/www: index.html (vzhled, písmo i logika uvnitř), obsah-*.js (předměty), pdf-*.js (načte se, až když je potřeba),
// soubory pro web (PWA) a version.json + subjects.json pro aktualizace. Všechno funguje offline.
// Spuštění: node scripts/build-web.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const at = (...p) => path.join(ROOT, ...p), read = p => fs.readFileSync(at(p), "utf8");
const pkg = JSON.parse(read("package.json"));
const UKAZKA = process.argv.includes("--ukazka");                                      // zkušební vzhled do dist/ukazka: s přepínačem barev, bez aktualizací
const OUT = at("dist", UKAZKA ? "ukazka" : "www"), TARGET = ["safari15", "chrome100"];
const sha = (s, n = 10) => crypto.createHash("sha256").update(s).digest("hex").slice(0, n);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "icons"), { recursive: true });

if (!read("src/app/novinky.js").includes(`v: "${pkg.version}"`)) throw new Error(`V src/app/novinky.js chybí záznam pro verzi ${pkg.version}`);

// ---------- předměty ----------
const subjDir = at("src", "subjects"), subjects = [];
for (const f of fs.readdirSync(subjDir).filter(f => f.endsWith(".js") && !f.startsWith("_")).sort())
  vm.runInNewContext(fs.readFileSync(path.join(subjDir, f), "utf8"), { Biflovna: { subject: x => subjects.push(x) } });
const contentJson = JSON.stringify(subjects), hash = sha(contentJson, 16);
const stateFile = at("build", "content-state.json");                                   // datum se mění jen při změně obsahu
const prev = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, "utf8")) : {};
const date = prev.hash === hash ? prev.date : new Date().toISOString();
fs.mkdirSync(path.dirname(stateFile), { recursive: true });
fs.writeFileSync(stateFile, JSON.stringify({ hash, date }));
const contentFile = `obsah-${hash.slice(0, 10)}.js`;
fs.writeFileSync(path.join(OUT, contentFile), "window.__OBSAH=" + contentJson.replace(/\u2028|\u2029/g, " "));
fs.writeFileSync(path.join(OUT, "subjects.json"), contentJson);

// ---------- adresy ----------
const webUrl = pkg.webUrl ? pkg.webUrl.replace(/\/?$/, "/") : "";
const u = webUrl && new URL(webUrl);
const relBase = u ? `https://github.com/${u.hostname.split(".")[0]}/${u.pathname.split("/").filter(Boolean)[0]}/releases/latest/download/` : "";

// ---------- logika a vzhled ----------
const opts = { bundle: true, minify: true, format: "iife", target: TARGET, write: false, charset: "utf8", legalComments: "none", absWorkingDir: ROOT };
const text = r => r.outputFiles[0].text.trim().replace(/<\/script/gi, "<\\/script");
const pdf = text(await esbuild.build({ ...opts, entryPoints: ["src/pdf.js"], globalName: "BiflovnaPdf", footer: { js: "window.BiflovnaPdf=BiflovnaPdf;" },
  plugins: [{ name: "bez-html2canvas", setup(b) { b.onResolve({ filter: /^(html2canvas|dompurify|canvg|core-js.*)$/ }, a => ({ path: a.path, namespace: "nic" })); b.onLoad({ filter: /.*/, namespace: "nic" }, () => ({ contents: "" })); } }] }));   // jsPDF si jinak přibalí i kreslení HTML, to nepoužíváme
const pdfFile = `pdf-${sha(pdf)}.js`;
fs.writeFileSync(path.join(OUT, pdfFile), pdf);
const js = text(await esbuild.build({ ...opts, entryPoints: ["src/app/start.js"],
  define: { __VERSION__: JSON.stringify(pkg.version), __CONTENT__: JSON.stringify({ hash, date }), __UPDATE_URL__: JSON.stringify(UKAZKA ? "" : webUrl), __UKAZKA__: String(UKAZKA) } }));
const css = (await esbuild.transform(read("assets/fonts.css") + read("src/styles.css"), { loader: "css", minify: true, target: TARGET, charset: "utf8", legalComments: "none" })).code.trim();
// barva pozadí ještě před prvním vykreslením, ať bílý motiv neblikne černě
// a kdo appku zavřel před chvílí, nečeká na načítací animaci
const look = `window.__T0=performance.now();window.__PDF=${JSON.stringify(pdfFile)};try{if(JSON.parse(localStorage.getItem("biflovna.theme"))==="light")document.documentElement.dataset.theme="light";if(!document.documentElement.classList.contains("okenko")&&Date.now()-localStorage.getItem("biflovna.at")<${UKAZKA ? 3e3 : 6e5})document.getElementById("boot").remove()}catch(e){}`
  // Android: okraje pod lištami telefonu
  + `if(window.AndroidHost){const s=document.documentElement.style;(window.__insets=(t,b)=>{s.setProperty("--top",t+"px");s.setProperty("--bot",b+"px")})(...AndroidHost.insets().split(" "))}`;
const h64 = s => `'sha256-${crypto.createHash("sha256").update(s).digest("base64")}'`;
const origin = u ? " " + u.origin : "";
const csp = `default-src 'none';script-src 'self' ${h64(look)} ${h64(js)};style-src 'unsafe-inline';img-src 'self' data:${origin};font-src data:;connect-src 'self'${origin};manifest-src 'self';worker-src 'self';base-uri 'none';form-action 'none'`;
const png = f => "data:image/png;base64," + fs.readFileSync(at("build", "icons", f)).toString("base64");
const html = read("src/index.html").replace(/\r\n/g, "\n").replace(/^\s+/gm, "").replace(/>\n+</g, "><")          // zhustit jen kostru, vložený kód už ne (otisk v CSP)
  .replace("<!--CSP-->", () => `<meta http-equiv="Content-Security-Policy" content="${csp}">`)
  .replace("<!--PWA-->", () => `<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/apple-touch-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Biflovna">`)
  .replace("%%FAVICON%%", () => png("icon-32.png"))
  .replace("%%CSS%%", () => css).replace("%%LOOK%%", () => look).replace("%%CONTENT%%", contentFile).replace("%%JS%%", () => js);
fs.writeFileSync(path.join(OUT, "index.html"), html);

fs.mkdirSync(path.join(OUT, "obrazy"), { recursive: true });
const OBRAZY = ["pozadi-noc.webp", "pozadi-den.webp", "pozadi-noc-tel.webp", "pozadi-den-tel.webp"];
for (const f of OBRAZY) fs.copyFileSync(at("src", "obrazy", f), path.join(OUT, "obrazy", f));

// ---------- obrázky seminářů: src/seminare/<předmět>/ → dist/www/sem/<předmět>/ ----------
const semSrc = at("src", "seminare"), semFiles = [];
if (fs.existsSync(semSrc)) for (const d of fs.readdirSync(semSrc)) {
  if (!fs.statSync(path.join(semSrc, d)).isDirectory()) continue;
  fs.mkdirSync(path.join(OUT, "sem", d), { recursive: true });
  for (const f of fs.readdirSync(path.join(semSrc, d)).filter(f => /\.(webp|png|jpe?g|svg)$/i.test(f))) { fs.copyFileSync(path.join(semSrc, d, f), path.join(OUT, "sem", d, f)); semFiles.push(`sem/${d}/${f}`); }
}
const missing = [...new Set([...contentJson.matchAll(/src=\\"(sem\/[^"\\]+)\\"/g)].map(m => m[1]))].filter(f => !semFiles.includes(f));
if (missing.length) throw new Error("V obsahu jsou obrázky, které nejsou v src/seminare: " + missing.join(", "));

// ---------- aktualizace a web (PWA) ----------
fs.writeFileSync(path.join(OUT, "version.json"), JSON.stringify({                       // otisky instalátorů doplní release.mjs
  version: pkg.version, minApp: pkg.contentMinApp || "1.1.0", contentHash: hash, contentDate: date,
  pc: relBase + "Biflovna-Setup.exe", android: relBase + "Biflovna.apk", linux: relBase + "Biflovna.deb",
}, null, 2));
for (const f of ["icon-192.png", "icon-512.png", "maskable-192.png", "maskable-512.png", "apple-touch-180.png"])
  if (fs.existsSync(at("build", "icons", f))) fs.copyFileSync(at("build", "icons", f), path.join(OUT, "icons", f));
fs.writeFileSync(path.join(OUT, "manifest.webmanifest"), JSON.stringify({
  name: "Biflovna", short_name: "Biflovna", lang: "cs", description: "Testy a zápisky ke zkouškám. Funguje i bez internetu.",
  start_url: "./", scope: "./", display: "standalone", background_color: "#090e1d", theme_color: "#090e1d",
  icons: [
    { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
    { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
}));
const cache = ["./", "index.html", "manifest.webmanifest", contentFile, pdfFile, ...OBRAZY.map(f => "obrazy/" + f), "icons/apple-touch-180.png", ...semFiles];
fs.writeFileSync(path.join(OUT, "sw.js"), `const C="biflovna-${pkg.version}-${sha(html + contentJson + pdf, 8)}",F=${JSON.stringify(cache)};
// soubory se berou přímo ze sítě (GitHub Pages mají 10min cache, jinak by se pod novým názvem uložila stará stránka)
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(/(version|subjects)[.]json$/.test(new URL(r.url).pathname))return;
  if(r.mode==="navigate"&&!/[/]ios[/]/.test(new URL(r.url).pathname)){e.respondWith(Promise.race([fetch(r.url,{cache:"no-cache"}),new Promise((_,no)=>setTimeout(no,2500))]).then(n=>n.ok?n:Promise.reject()).catch(()=>caches.match("index.html")));return}
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r)))});
`);

const kb = s => Math.round(Buffer.byteLength(s) / 1024) + " KB";
console.log(`Biflovna ${pkg.version}: ${subjects.length} předměty, index.html ${kb(html)}, obsah ${kb(contentJson)}, pdf ${kb(pdf)} (jen na vyžádání), obrázků ${semFiles.length}`);

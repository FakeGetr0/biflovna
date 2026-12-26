// Vydání Biflovny na GitHub (repozitář a web z "webUrl" v package.json).
//   node scripts/release.mjs              sestaví všechno, zkontroluje a vydá
//   node scripts/release.mjs --sestavit   jen sestaví a zkontroluje (Instalace/), nic nevydá
//   node scripts/release.mjs --vydat      vydá, co je sestavené
//   node scripts/release.mjs --jen-zdrojaky   pošle jen zdrojáky (rozjede zkoušku na Linuxu a iPhonu), lidem se nic nezmění
//   --bez-telefonu                        vynechá virtuální telefony (jen když se android/ nezměnil)
// Před vydáním zvednout "version" v package.json a přidat záznam do src/app/novinky.js.
import { spawn, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { ROOT, ENV, ISCC, python, pkg, gh, gitGh, repo, assertLogin } from "./tools.mjs";

const at = (...p) => path.join(ROOT, ...p), args = process.argv.slice(2), { version, webUrl } = pkg(), { full } = repo(), node = process.execPath, t0 = Date.now();
const sources = args.includes("--jen-zdrojaky"), doBuild = !args.includes("--vydat") && !sources, doPublish = !args.includes("--sestavit"), step = t => console.log(`\n${t}  (${Math.round((Date.now() - t0) / 1000)} s)`), sleep = ms => new Promise(r => setTimeout(r, ms));
const FILES = { pc: at("Instalace/PC/Biflovna-Setup.exe"), android: at("Instalace/Android/Biflovna.apk"), linux: at("Instalace/Linux/Biflovna.deb"), ios: at("Instalace/iOS/Biflovna.mobileconfig") };
const sha = b => crypto.createHash("sha256").update(b).digest("hex"), newer = (a, b) => { const [x, y] = [a, b].map(v => v.split(".").map(Number)); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
// víc úloh vedle sebe; výstup se vypíše najednou, chyba kterékoli vydání zastaví
const run = (name, file, a, cwd = ROOT) => new Promise((res, no) => { let out = ""; const p = spawn(file, a, { cwd, env: ENV, windowsHide: true }); p.stdout.on("data", d => out += d); p.stderr.on("data", d => out += d); p.on("error", no); p.on("exit", c => { const t = out.trim().split(/\r?\n/).filter(l => !/^\s*(Compiling|Finished)/.test(l)); console.log([`• ${name}`, ...t.slice(c ? -40 : -12).map(l => "    " + l)].join("\n")); c ? no(new Error(name + " neprošlo")) : res(); }); });
const js = (name, script, ...a) => run(name, node, [at("scripts", script), ...a]);
const all = async (...p) => { const bad = (await Promise.allSettled(p)).filter(x => x.status === "rejected"); if (bad.length) { console.error("\nZastaveno: " + bad.map(x => x.reason.message).join(", ")); process.exit(1); } };

if (doPublish) {
  assertLogin(); let last = ""; try { last = gh("release", "view", "--repo", full, "--json", "tagName", "-q", ".tagName").slice(1); } catch { /* první vydání */ }
  if (last && !newer(version, last) && !args.includes("--znovu") && !sources) throw new Error(`Venku je ${last}, v package.json ${version}. Zvedni verzi (nebo --znovu = přepsat stejnou).`);
  console.log(`${full}: ${last || "zatím nic"} → ${version}`);
}
if (doBuild) {
  step("Ikony a stránka"); await all(run("ikony", ...python("scripts/make_ikony.py", "resvg-py", "pillow"))); await all(js("stránka", "build-web.mjs"));
  await all(js("obsah", "validate.mjs"), js("příklady", "check-priklady.mjs", "300"), js("iPhone", "build-ios.mjs"), js("Linux", "build-linux.mjs"), js("Android", "build-android.mjs"),
    run("okno pro Windows", "cargo", ["build", "--release", "--locked"], at("pc")).then(() => run("zkoušky okna", "cargo", ["test", "--bin", "Biflovna", "--locked"], at("pc"))).then(() => run("pomocníci", "cargo", ["build", "--examples", "--locked"], at("pc"))));
  await all(run("instalátor", ISCC, ["/Q", "/DAppVersion=" + version, at("installer/Biflovna.iss")]));
  step("Kontroly"); await all(js("okno a instalátor", "kontrola-pc.mjs"));                  // samotné: všechno naráz by počítač přetížilo a okna by nestíhala
  const OBR = ["telefon", "malý telefon", "světlý"]; await all(...OBR.map(x => js("obrazovky: " + x, "kontrola.mjs", x))); const PRST = ["prst", "prst na malém telefonu", "prst na Androidu", "prst naležato", "myš na počítači"]; await all(js("testy, úlohy a ostatní", "kontrola.mjs", ...[...OBR, ...PRST].map(x => "-" + x)));
  await all(js("prst na telefonech", "kontrola.mjs", ...PRST.slice(0, 2)), js("prst naležato a myš", "kontrola.mjs", ...PRST.slice(2)));
  if (!args.includes("--bez-telefonu")) await all(js("telefony", "kontrola-android.mjs", ...(args.includes("--nech") ? ["--nech"] : [])));
  const v = JSON.parse(fs.readFileSync(at("dist/www/version.json"), "utf8")); for (const k of ["pc", "android", "linux"]) v[k + "Sha256"] = sha(fs.readFileSync(FILES[k]));      // appky pustí dál jen soubor s tímhle otiskem
  fs.writeFileSync(at("dist/www/version.json"), JSON.stringify(v, null, 2));
}
if (!sources) for (const f of Object.values(FILES)) console.log(`  ${path.relative(ROOT, f)}  ${Math.round(fs.statSync(f).size / 1024)} KB`);
if (!doPublish) { step("Sestaveno, nevydáno"); process.exit(0); }

// ---------- pojistky před zveřejněním ----------
const meta = sources ? null : JSON.parse(fs.readFileSync(at("dist/www/version.json"), "utf8"));
if (meta && meta.version !== version) throw new Error(`V dist/www je verze ${meta.version}, ne ${version}. Sestav to znovu.`);
if (meta) for (const k of ["pc", "android", "linux"]) if (meta[k + "Sha256"] !== sha(fs.readFileSync(FILES[k]))) throw new Error(`Otisk ${k} ve version.json nesedí, sestav to znovu.`);
const PUBLIC = f => /^(src|assets|pc|android|linux|installer|scripts|\.github)\//.test(f) || ["README.md", "package.json", "package-lock.json", ".gitattributes", ".gitignore"].includes(f);
const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).trim();
if (git(ROOT, "status", "--porcelain")) throw new Error("V projektu jsou neuložené změny, napřed commit.");
const files = git(ROOT, "ls-files").split("\n").filter(PUBLIC), no = fs.existsSync(at(".verejne-ne")) ? new RegExp(fs.readFileSync(at(".verejne-ne"), "utf8").split(/\r?\n/).filter(Boolean).join("|"), "i") : null;
for (const f of files) { if (/\.(jks|keystore|env)$|keystore\.properties$/i.test(f)) throw new Error("Do veřejného repozitáře nepatří " + f); if (no && !/\.(webp|png|ico|jar)$|^assets\/.*fonts/.test(f)) { const m = fs.readFileSync(at(f), "utf8").match(no); if (m) throw new Error(`${f} obsahuje „${m[0]}“, to ven nepatří`); } }

step("GitHub: zdrojáky");
try { gh("repo", "view", full, "--json", "name"); } catch { gh("repo", "create", full, "--public", "--description", "Testy a zápisky ke zkouškám. Windows, Android, iPhone, Linux.", "--homepage", webUrl); console.log("  založený repozitář " + full); }
const me = ["-c", "user.name=" + git(ROOT, "config", "user.name"), "-c", "user.email=" + git(ROOT, "config", "user.email")], url = `https://github.com/${full}.git`, src = at("build/verejne"), web = at("build/pages");
fs.rmSync(src, { recursive: true, force: true }); fs.mkdirSync(src, { recursive: true }); git(src, "init", "-q", "-b", "main");
try { gitGh(src, "fetch", "-q", "--depth", "1", url, "main"); git(src, "reset", "-q", "--soft", "FETCH_HEAD"); } catch { /* prázdný repozitář */ }
for (const f of files) { fs.mkdirSync(path.dirname(path.join(src, f)), { recursive: true }); fs.copyFileSync(at(f), path.join(src, f)); }
git(src, "add", "-A"); if (git(src, "status", "--porcelain")) git(src, ...me, "commit", "-q", "-m", `Biflovna ${version}`, "-m", "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>");
gitGh(src, "push", "-q", url, "main"); console.log(`  main: ${files.length} souborů`);
if (sources) { step("Hotovo, vydané jsou jen zdrojáky"); process.exit(0); }

step("GitHub: instalátory");
const { NEWS } = await import("../src/app/novinky.js"), news = NEWS.find(n => n.v === version), notes = [...(news.added || []), ...(news.fixed || [])].map(x => "- " + x).join("\n") + `\n\niPhone: ${webUrl}ios/`, tag = "v" + version;
let have = true; try { gh("release", "view", tag, "--repo", full); } catch { have = false; }
if (have) gh("release", "upload", tag, ...Object.values(FILES), "--repo", full, "--clobber"); else gh("release", "create", tag, ...Object.values(FILES), "--repo", full, "--title", "Biflovna " + version, "--notes", notes, "--latest");

step("GitHub: web");                                                      // až po instalátorech: version.json na ně odkazuje
fs.rmSync(web, { recursive: true, force: true }); fs.cpSync(at("dist/www"), web, { recursive: true }); fs.writeFileSync(path.join(web, ".nojekyll"), "");
git(web, "init", "-q", "-b", "gh-pages"); git(web, "add", "-A"); git(web, ...me, "commit", "-q", "-m", `Biflovna ${version}`); gitGh(web, "push", "-q", "--force", url, "gh-pages");
try { gh("api", "-X", "POST", `repos/${full}/pages`, "-f", "source[branch]=gh-pages", "-f", "source[path]=/"); } catch { /* už zapnuté */ }

step("Ověření naživo");
let live = null; for (let i = 0; i < 60; i++) { live = await fetch(webUrl + "version.json?t=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null); if (live && live.version === version && live.contentHash === meta.contentHash && live.pcSha256 === meta.pcSha256) break; live = null; await sleep(5000); }
if (!live) throw new Error("Web se do 5 minut neaktualizoval, zkontroluj GitHub Pages.");
await Promise.all(["pc", "android", "linux"].map(async k => { const b = Buffer.from(await (await fetch(live[k])).arrayBuffer()); if (sha(b) !== live[k + "Sha256"]) throw new Error(`Stažený soubor ${live[k]} má jiný otisk.`); console.log(`  ${path.basename(live[k])} sedí`); }));
for (const f of ["", "ios/", "sw.js", "manifest.webmanifest", "subjects.json"]) { const r = await fetch(webUrl + f); if (!r.ok) throw new Error(`${webUrl + f}: ${r.status}`); }
for (const d of [src, web]) fs.rmSync(d, { recursive: true, force: true });
step(`Venku je ${version}: ${webUrl}`);

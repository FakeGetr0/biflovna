// Zkušební vzhled na web pod /ukazka/, živá appka kolem zůstane, jak je. Další vydání ho zase smaže.
//   node scripts/build-web.mjs --ukazka && node scripts/ukazka.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT, pkg, gitGh, repo, assertLogin } from "./tools.mjs";
const { webUrl } = pkg(), { full } = assertLogin(), dir = path.join(ROOT, "build", "ukazka"), url = `https://github.com/${full}.git`;
const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
gitGh(dir, "clone", "-c", "core.autocrlf=false", "-q", "--depth", "1", "-b", "gh-pages", url, "web");
const web = path.join(dir, "web"), out = path.join(web, "ukazka");
fs.rmSync(out, { recursive: true, force: true }); fs.cpSync(path.join(ROOT, "dist", "ukazka"), out, { recursive: true }); for (const f of ["sw.js", "version.json"]) fs.rmSync(path.join(out, f), { force: true });
git(web, "add", "-A", "ukazka");
const changed = git(web, "status", "--porcelain").split("\n").filter(Boolean); if (changed.some(l => !l.slice(3).replace(/"/g, "").startsWith("ukazka/"))) throw new Error("Změnilo by se i něco mimo ukázku: " + changed.join(" "));
if (changed.length) { git(web, "-c", "user.name=" + git(ROOT, "config", "user.name"), "-c", "user.email=" + git(ROOT, "config", "user.email"), "commit", "-q", "-m", "Ukázka vzhledu"); gitGh(web, "push", "-q", url, "gh-pages"); }
const want = fs.readFileSync(path.join(out, "index.html"), "utf8"); let ok = false;
for (let i = 0; i < 60 && !ok; i++) { ok = await fetch(webUrl + "ukazka/?t=" + Date.now(), { cache: "no-store" }).then(r => r.ok ? r.text() : "").then(t => t === want).catch(() => false); if (!ok) await new Promise(r => setTimeout(r, 4000)); }
fs.rmSync(dir, { recursive: true, force: true });
if (!ok) throw new Error("Ukázka se na webu do 4 minut neobjevila.");
console.log(webUrl + "ukazka/");

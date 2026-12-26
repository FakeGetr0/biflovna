// Počká na poslední běh „Zkouška na Linuxu a iPhonu“ na GitHubu, vypíše výsledek a stáhne snímky do _pomocne/github/.
// Spuštění: node scripts/zkouska-stahni.mjs [--ted]     (--ted = nečekat, jen vypsat stav; --cely = uložit celé záznamy do _pomocne/)
import fs from "node:fs";
import path from "node:path";
import { ROOT, gh, repo } from "./tools.mjs";
const { full } = repo(), out = path.join(ROOT, "_pomocne", "github"), end = Date.now() + 14 * 60000;
for (;;) {
  const r = JSON.parse(gh("run", "list", "--repo", full, "--workflow", "zkouska.yml", "--limit", "1", "--json", "databaseId,status,conclusion,headSha,createdAt"))[0]; if (!r) { console.log("zatím žádný běh"); if (process.argv.includes("--ted")) break; await new Promise(x => setTimeout(x, 8000)); continue; }
  const jobs = JSON.parse(gh("run", "view", String(r.databaseId), "--repo", full, "--json", "jobs")).jobs;
  if (r.status === "completed" || process.argv.includes("--ted") || Date.now() > end) {
    for (const j of jobs) { console.log(`${j.conclusion || j.status}  ${j.name}`); if (j.status !== "completed") continue; const log = gh("api", "--allow-escape-sequences", `repos/${full}/actions/jobs/${j.databaseId}/logs`).replace(/\x1b\[[0-9;]*m/g, ""); if (process.argv.includes("--cely")) fs.writeFileSync(path.join(ROOT, "_pomocne", `github-${j.name.replace(/[^a-z0-9]+/gi, "-")}.log`), log); console.log(log.split("\n").map(l => l.replace(/^\S+Z /, "")).filter(l => /CHYBA|obrazovek|iOS \d|^test:|"ua"|##\[error\]|Error:|^Version:|hláška/.test(l)).slice(0, 25).map(l => "    " + l.slice(0, 300)).join("\n")); }
    if (r.status === "completed") { fs.rmSync(out, { recursive: true, force: true }); try { gh("run", "download", String(r.databaseId), "--repo", full, "--dir", out); console.log("snímky: " + out); } catch (e) { console.log("bez snímků"); } }
    break;
  }
  await new Promise(x => setTimeout(x, 12000));
}

// Kontrola předmětů v src/subjects/*.js – spusť po každé úpravě otázek:  node scripts/validate.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(ROOT, "src", "subjects");
const MAX_Q = 400;                                   // pokyn uživatele: dřív 200, od 1.4.0 (přednášky 7–10) 400
const LONGEST_SHARE = 0.35;                          // správná odpověď smí být nejdelší nejvýš u 35 % otázek
const LINE = 38;                                     // delší řádek kódu se na telefonu musí posouvat do strany
let errors = 0, warns = 0;
const err = (s, m) => { errors++; console.log(`  ✗ [${s}] ${m}`); };
const warn = (s, m) => { warns++; console.log(`  ! [${s}] ${m}`); };
const ids = new Set();

// co appka umí: druhy příkladů, diagramy, ukázky a znaky kapitol (odkazy z obsahu na nic neexistujícího jsou chyba)
const tmp = path.join(ROOT, "build", "kontrola-obsahu.mjs");
fs.mkdirSync(path.dirname(tmp), { recursive: true });
await build({ stdin: { contents: 'export { GEN } from "./src/app/priklady.js"; export { ULOHY } from "./src/app/algoritmy.js"; import "./src/app/ulohy.js"; export { ALGS } from "./src/app/diagram.js"; export { W } from "./src/app/hra.js"; import "./src/app/hra-cisla.js"; import "./src/app/hra-pocasi.js"; import "./src/app/hra-program.js"; import "./src/app/hra-site.js"; import "./src/app/hra-cesty.js"; import "./src/app/hra-zkus.js"; export { GLYPHS } from "./src/app/znaky.js";', resolveDir: ROOT }, bundle: true, format: "esm", outfile: tmp, define: { __VERSION__: '"0"', __CONTENT__: "{}", __UPDATE_URL__: '""' }, logLevel: "error" });
const { GEN: GEN1, ULOHY, ALGS, W, GLYPHS } = await import(pathToFileURL(tmp) + "?" + Date.now()), GEN = { ...GEN1, ...ULOHY };
const druhy = g => g.endsWith("*") ? Object.keys(GEN).filter(k => k.startsWith(g.slice(0, -1))) : GEN[g] ? [g] : [];
const plain = t => String(t).replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const usedW = new Set();

for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js") && !f.startsWith("_")).sort()) {
  let subj = null;
  try { vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), { Biflovna: { subject: s => { subj = s; } } }); }
  catch (e) { err(f, "syntaktická chyba: " + e.message); continue; }
  if (!subj) { err(f, "soubor nevolá Biflovna.subject({...})"); continue; }
  const S = subj.id || f;
  console.log(`• ${f}: ${subj.name} – ${subj.questions?.length ?? 0} otázek, ${Object.keys(subj.topics || {}).length} témat`);
  for (const k of ["id", "name", "short", "topics", "questions"]) if (!subj[k]) err(S, `chybí pole "${k}"`);
  if (ids.has(subj.id)) err(S, "duplicitní id předmětu"); ids.add(subj.id);
  if (!/^[a-z0-9-]+$/.test(subj.id || "")) err(S, "id smí obsahovat jen a-z, 0-9 a pomlčky");
  const Q = subj.questions || [], T = subj.topics || {};
  if (Q.length > MAX_Q) err(S, `víc než ${MAX_Q} otázek (${Q.length})`);
  const seen = new Set(), perTopic = {}, longestT = {};
  let longest = 0, shortest = 0;
  Q.forEach((q, i) => {
    const at = `#${i + 1} „${String(q[1]).slice(0, 50)}“`;
    if (!Array.isArray(q) || q.length < 4) return err(S, `${at}: špatný tvar`);
    const [t, text, ok, wrong, ex, x] = q;
    if (!T[t]) err(S, `${at}: neznámé téma "${t}"`);
    perTopic[t] = (perTopic[t] || 0) + 1;
    if (!Array.isArray(wrong) || wrong.length !== 3) err(S, `${at}: musí mít přesně 3 špatné odpovědi`);
    else {
      if (wrong.includes(ok)) err(S, `${at}: špatná odpověď je shodná se správnou`);
      if (new Set(wrong).size !== 3) err(S, `${at}: duplicitní špatné odpovědi`);
      const L = ok.length, mx = Math.max(...wrong.map(w => w.length));
      if (L > 1.6 * mx && L - mx > 14) warn(S, `${at}: správná odpověď je výrazně delší než ostatní (prozrazuje se)`);
      if (L > mx) { longest++; longestT[t] = (longestT[t] || 0) + 1; }
      if (L < Math.min(...wrong.map(w => w.length))) shortest++;
    }
    const key = t + "|" + text;
    if (seen.has(key)) err(S, `${at}: duplicitní text otázky v tématu`); seen.add(key);
    if (ex != null && typeof ex !== "string") err(S, `${at}: vysvětlení musí být text nebo null`);
    for (const s of [text, ok, ex || "", ...(Array.isArray(wrong) ? wrong : [])]) if ((s.split("`").length - 1) % 2 || (s.match(/[_^]\{/g) || []).length > (s.match(/\}/g) || []).length) err(S, `${at}: neuzavřené značky v textu „${s.slice(0, 40)}“`);
    if (x !== undefined) {
      if (typeof x !== "object" || Object.keys(x).some(k => !["code", "mono", "alg"].includes(k))) err(S, `${at}: neznámé doplňky otázky`);
      if (x.alg && (!ALGS[x.alg.split(":")[0]] || !/:(vd|ps|ss)$/.test(x.alg))) err(S, `${at}: neznámý diagram ${x.alg}`);
      for (const l of (x.code || "").split("\n")) if ([...l].length > LINE) warn(S, `${at}: řádek kódu má ${[...l].length} znaků: ${l}`);
    }
  });
  for (const k of Object.keys(T)) if (!perTopic[k] && !(T[k].gen || []).length) warn(S, `téma "${k}" nemá žádnou otázku`);
  const pc = (a, b) => Math.round(a / (b || 1) * 100) + " %";
  const gens = Object.values(T).flatMap(t => (t.gen || []).flatMap(druhy));
  if (new Set(gens).size !== gens.length) err(S, "některý druh příkladu je ve dvou tématech");
  if (subj.ulohy) { const v = subj.ulohy.flatMap(u => u.gen.flatMap(druhy)); for (const g of gens) if (v.filter(x => x === g).length !== 1) err(S, `druh ${g} má být právě v jedné skupině úloh`); for (const u of subj.ulohy) if (!subj.skupiny?.[u.g] || !GLYPHS.includes(u.i) || !u.gen.flatMap(druhy).length) err(S, `skupina úloh ${u.k}: chybí znak nebo příklady`); }
  console.log(`  správná odpověď je nejdelší u ${pc(longest, Q.length)} a nejkratší u ${pc(shortest, Q.length)} otázek${gens.length ? `, k tomu ${gens.length} druhů příkladů` : ""}`);
  if (Q.length >= 20 && shortest / Q.length > LONGEST_SHARE) warn(S, `správná odpověď je nejkratší u ${pc(shortest, Q.length)} otázek, dá se podle toho tipovat`);
  if (Q.length >= 20 && longest / Q.length > LONGEST_SHARE) {
    const worst = Object.entries(longestT).sort((a, b) => b[1] / perTopic[b[0]] - a[1] / perTopic[a[0]]).slice(0, 4).map(([k, n]) => `${k} ${pc(n, perTopic[k])}`);
    warn(S, `správná odpověď je nejdelší u víc než ${LONGEST_SHARE * 100} % otázek – vylepši špatné odpovědi (nejhorší: ${worst.join(", ")})`);
  }
  for (const [k, t] of Object.entries(T)) {
    for (const g of t.gen || []) if (!druhy(g).length) err(S, `téma "${k}": neznámý druh příkladu "${g}"`);
    if (t.i && !GLYPHS.includes(t.i)) err(S, `téma "${k}": neznámý znak "${t.i}"`);
  }
  if (subj.groups) for (const [k, t] of Object.entries(T)) if (t.g != null && !subj.groups[t.g]) err(S, `téma "${k}" má neznámou skupinu g:${t.g}`);
  if (subj.seminars) {                               // semináře: [{ n, title, lead, html }], obrázky v src/seminare/<předmět>/
    if (!Array.isArray(subj.seminars)) err(S, "seminars musí být pole");
    else subj.seminars.forEach((m, i) => {
      for (const k of ["n", "title", "html"]) if (!m[k]) err(S, `seminář #${i + 1}: chybí pole "${k}"`);
      for (const [, src] of String(m.html || "").matchAll(/src="([^"]+)"/g))
        if (!fs.existsSync(path.join(ROOT, "src", src.replace(/^sem\//, "seminare/")))) err(S, `seminář ${m.n}: chybí obrázek ${src} (patří do src/seminare/…)`);
    });
  }
  if (subj.learn) {
    const cards = [...subj.learn.matchAll(/id="L-([a-z0-9]+)"/g)].map(m => m[1]);
    for (const c of cards) if (!T[c]) err(S, `learning karta L-${c} nemá odpovídající téma`);
    for (const k of Object.keys(T)) if (!cards.includes(k)) warn(S, `téma "${k}" nemá learning kartu (id="L-${k}")`);
    for (const [, w] of subj.learn.matchAll(/data-w="([^"]+)"/g)) { usedW.add(w); if (!W[w]) err(S, `neznámá ukázka data-w="${w}"`); }
    for (const [, a] of subj.learn.matchAll(/data-alg="([^"]+)"/g)) if (!ALGS[a.split(":")[0]]) err(S, `neznámý diagram data-alg="${a}"`);
    for (const [, c] of subj.learn.matchAll(/<pre class="code[^"]*">([\s\S]*?)<\/pre>/g)) for (const l of plain(c).split("\n")) if ([...l].length > LINE) warn(S, `řádek kódu v zápiscích má ${[...l].length} znaků: ${l}`);
    const open = {}; for (const [, end, tag] of subj.learn.matchAll(/<(\/?)([a-z0-9]+)(?:\s[^>]*)?>/g)) if (!/^(br|img|wbr|hr)$/.test(tag)) open[tag] = (open[tag] || 0) + (end ? -1 : 1);
    for (const [tag, n] of Object.entries(open)) if (n) err(S, `zápisky: značka <${tag}> není správně uzavřená (${n > 0 ? "chybí konec" : "přebývá konec"})`);
  } else warn(S, "chybí learning");
}
for (const w of Object.keys(W)) if (!usedW.has(w) && w !== "otazka") warn("appka", `ukázka "${w}" není v žádných zápiscích`);
console.log(errors ? `\n${errors} chyb, ${warns} varování` : `\nOK – ${warns} varování`);
process.exit(errors ? 1 : 0);

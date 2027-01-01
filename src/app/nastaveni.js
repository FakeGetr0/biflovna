// Nastavení: vzhled, velikost písma, záloha statistik, verze a co je nového.
import { $, $$, esc, ic, store, screen, top, ask, toast, SUBJECTS, state, saveState, tally, histKey, hist, plural, VERSION, CONTENT } from "./jadro.js";
import { saveFile, tint } from "./platforma.js";
import { NET, stateText, updateLabel } from "./aktualizace.js";
import { NEWS } from "./novinky.js";
import { drop, loadPrefs, restore, T } from "./test.js";

const SIZES = [[14, "Menší"], [15, "Střední"], [17, "Větší"]];
const size = () => { const f = store.get("biflovna.font", 15); return SIZES.some(x => x[0] === f) ? f : 15; };
export function applyLook() {
  const t = store.get("biflovna.theme", null) === "light" ? "light" : "dark", el = document.documentElement;
  el.dataset.theme = t; el.style.setProperty("--fs", size() + "px");
  $$('meta[name="theme-color"]').forEach(m => { m.content = t === "light" ? "#f5f6f8" : "#16181c"; });
  tint(t === "light");
}
export function settings(keep) {
  const th = document.documentElement.dataset.theme, fs = size();
  const seg = (list, cur, act) => `<span class="seg" role="group">${list.map(([v, l]) => `<button data-do="${act}" data-v="${v}" aria-pressed="${v === cur}">${l}</button>`).join("")}</span>`;
  const c = store.get("biflovna.content", null), d = new Date(c && c.date > CONTENT.date ? c.date : CONTENT.date);
  const used = SUBJECTS.filter(s => tally(s).seen || hist(s).length);
  screen(`${top("#/", "Předměty")}<h1 class="h1">Nastavení</h1>
    ${updateLabel()}
    <div class="rows box sklo">
      <div class="row col"><span class="gr">Vzhled</span>${seg([["dark", `${ic("mesic")}Tmavý`], ["light", `${ic("slunce")}Světlý`]], th, "theme")}</div>
      <div class="row col"><span class="gr">Písmo v zápiscích</span>${seg(SIZES, fs, "font")}</div>
    </div>
    <h2 class="h2">Statistiky</h2>
    <div class="rows box sklo">
      <button class="row" data-do="backup"><span class="gr">Uložit zálohu<small>Soubor třeba pro nový telefon</small></span>${ic("next")}</button>
      <button class="row" data-do="import"><span class="gr">Načíst zálohu</span>${ic("next")}</button>
      ${used.map(s => `<button class="row" data-do="wipe" data-id="${s.id}"><span class="gr">Vymazat: ${esc(s.name)}<small>${plural(tally(s).seen, "zodpovězená otázka", "zodpovězené otázky", "zodpovězených otázek")}</small></span></button>`).join("")}
    </div>
    <h2 class="h2">Aplikace</h2>
    <div class="rows box sklo"><button class="row" data-do="check"><span class="gr">Verze ${VERSION}<small id="ver">${stateText()}</small></span><span class="v">obsah ${d.toLocaleDateString("cs-CZ")}</span></button></div>
    <h2 class="h2" id="nove">Co je nového</h2>
    <div class="box sklo">${NEWS.slice(0, 2).map(ver).join("")}
    <details class="more"><summary class="row"><span class="gr">Starší verze</span>${ic("down")}</summary>${NEWS.slice(2).map(ver).join("")}</details></div>
    <input type="file" id="impFile" accept=".json,application/json" hidden>`, { title: "Nastavení", keep });
}
const ver = n => `<section class="ver"><h2>${esc(n.v)}</h2><ul>${[...(n.added || []), ...(n.fixed || [])].map(x => `<li>${esc(x)}</li>`).join("")}</ul></section>`;
export const refreshVersion = () => { const v = $("#ver"); if (v) v.textContent = stateText(); };

// ---------- záloha: všechny klíče biflovna.* kromě staženého obsahu a rozdělaného testu ----------
const skip = k => !k.startsWith("biflovna.") || k === "biflovna.content" || k === "biflovna.run";
const keysNow = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(k => !skip(k));
export function backup() {
  const data = {}; keysNow().forEach(k => { data[k] = localStorage.getItem(k); });
  const text = JSON.stringify({ app: "Biflovna", kind: "zaloha", v: 1, date: new Date().toISOString(), version: VERSION, data });
  saveFile(`Biflovna-zaloha-${new Date().toISOString().slice(0, 10)}.json`, "application/json", text, "Záloha je uložená");
}
export async function restoreBackup(file) {
  let b = null; try { b = JSON.parse(await file.text()); } catch { /* není JSON */ }
  const data = b && b.app === "Biflovna" && b.kind === "zaloha" && b.data && typeof b.data === "object" ? b.data : null;
  const keys = data ? Object.keys(data).filter(k => !skip(k) && typeof data[k] === "string") : [];
  if (!keys.length) return toast("Tohle není záloha Biflovny");
  try { keys.forEach(k => JSON.parse(data[k])); } catch { return toast("Záloha je poškozená"); }
  const d = new Date(b.date), from = isNaN(d) ? "" : ` z ${d.toLocaleDateString("cs-CZ")}`;
  if (!(await ask("Načíst zálohu?", `Statistiky a nastavení se nahradí zálohou${from}. Co je teď v appce, se přepíše.`, "Načíst"))) return;
  const old = keysNow();
  try { keys.forEach(k => localStorage.setItem(k, data[k])); old.filter(k => !keys.includes(k)).forEach(k => localStorage.removeItem(k)); } catch { return toast("Zálohu se nepodařilo načíst"); }
  SUBJECTS.forEach(s => { s.st = null; }); drop(); loadPrefs(); restore(); applyLook(); settings(); toast("Záloha je načtená");
}
export async function wipe(id) {
  const s = SUBJECTS.find(x => x.id === id); if (!s) return;
  if (!(await ask("Vymazat statistiky?", `Smažou se odpovědi a historie testů předmětu ${s.name}. Bez zálohy to nejde vrátit.`, "Vymazat", true))) return;
  state(s).stats = {}; saveState(s); store.del(histKey(s)); if (T && T.sid === id) drop(); settings(true);
}
export { NET };

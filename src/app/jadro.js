// Jádro: předměty, úložiště, statistiky, drobné pomůcky. Vše běží offline.
/* global __VERSION__, __CONTENT__, __UPDATE_URL__ */
export const VERSION = __VERSION__, CONTENT = __CONTENT__, UPDATE_URL = __UPDATE_URL__;

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const ic = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// text otázek: `kód`, ^{horní index}, _{dolní index}
// jednopísmenné předložky a spojky nezůstanou viset na konci řádku, Wi-Fi a podobná slova se nerozdělí
export const nb = s => s.replace(/(^|[\s(„])([ksvzouaiKSVZOUAI]) (?=\S)/g, "$1$2\u00a0").replace(/(\d) (?=(?:%|°|Ω|V|nm|μm|mm|cm|km|m|[kMGT]b\/s|dB|[kMG]?Hz|MB|KB|bit\p{L}*|Kč|let)(?![\p{L}\d]))/gu, "$1\u00a0").replace(/([pqrs]) ([∧∨→⇔⊕↑↓]) (?=¬?[pqrs])/g, "$1\u00a0$2\u00a0");
export const nw = s => nb(s).replace(/Wi-Fi/g, '<span class="nw">Wi-Fi</span>');
export const fmt = s => nw(esc(s)).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\^\{([^}]*)\}/g, "<sup>$1</sup>").replace(/_\{([^}]*)\}/g, "<sub>$1</sub>");
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const plural = (n, a, b, c) => `${n} ${n === 1 ? a : n >= 2 && n <= 4 ? b : c}`;
export const time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const fold = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u00a0/g, " ").toLowerCase();   // na hledání: bez háčků, stejně dlouhé
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const wide = () => innerWidth >= 900;           // počítač: levý sloupec, okna uprostřed

// ---------- úložiště ----------
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* plné nebo zakázané */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* nic */ } },
};

// ---------- předměty ----------
// Otázka: [téma, text, správně, [3 špatně], vysvětlení | null, { code, mono, alg }?]. Téma může mít gen: [id] = příklady s náhodnými čísly (priklady.js).
export const SUBJECTS = [];
// „prom-*“ = všechny druhy, které tak začínají.
let GENS = {};
export const setGens = g => { GENS = g; }, gen = id => GENS[id];
const druhy = l => (l || []).flatMap(g => g.endsWith("*") ? Object.keys(GENS).filter(k => k.startsWith(g.slice(0, -1))) : GENS[g] ? [g] : []);
export function addSubject(s) {
  const ok = s.questions.filter(q => Array.isArray(q) && q.length >= 4 && s.topics[q[0]] && Array.isArray(q[3]) && q[3].length === 3);
  if (ok.length !== s.questions.length) console.warn(`[Biflovna] ${s.id}: vadných otázek ${s.questions.length - ok.length}`);
  s.questions = ok;
  s.pool = ok.map(q => ({ t: q[0], key: q[0] + "|" + q[1], q }));
  for (const [t, v] of Object.entries(s.topics)) for (const g of druhy(v.gen)) s.pool.push({ t, key: `${t}|gen:${g}`, g });
  s.hasGen = s.pool.some(e => e.g);
  s.tasks = (s.ulohy || []).map(u => { const g = new Set(druhy(u.gen)); return { ...u, pool: s.pool.filter(e => g.has(e.g)) }; }).filter(u => u.pool.length);      // úlohy jako ve zkoušce, po druzích
  // Zápisky se dělí na kapitoly podle témat; každá se vykreslí zvlášť, takže stránka zůstane lehká.
  s.chapters = [];
  if (s.learn) {
    const t = document.createElement("template"); t.innerHTML = s.learn;
    for (const k of Object.keys(s.topics)) {
      const el = t.content.getElementById("L-" + k); if (!el) continue;
      el.querySelector("h2")?.remove();
      s.chapters.push({ k, el });
    }
  }
  SUBJECTS.push(s);
}
export function useContent(list) {                    // nahradí vestavěné předměty staženými; při chybě nechá původní
  const keep = SUBJECTS.splice(0);
  try { list.forEach(addSubject); if (!SUBJECTS.length) throw 0; }
  catch { SUBJECTS.splice(0, SUBJECTS.length, ...keep); return false; }
  sortSubjects();
  return true;
}
export const sortSubjects = () => SUBJECTS.sort((a, b) => a.name.localeCompare(b.name, "cs"));
export const topic = (s, k) => s.topics[k] || { n: k };
const SKUPINA = [0, 1, 3, 4, 2, 5];
export const hue = (s, k) => Object.keys(s.groups || {}).length > 2 ? SKUPINA[(s.topics[k]?.g || 1) - 1] : Math.max(0, Object.keys(s.topics).indexOf(k)) % 9;      // barva ikony podle skupiny kapitol

// ---------- statistiky ----------
// biflovna.v1.<předmět> = { stats: { klíč: { s: pokusů, c: správně, w: naposled špatně, d: den } }, off: [vypnutá témata] }
export function state(s) {
  if (s.st) return s.st;
  const key = "biflovna.v1." + s.id;
  let d = store.get(key, null);
  if (!d && s.legacyStorage) { const old = store.get(s.legacyStorage, null); if (old) store.set(key, d = { stats: old.stats || {}, off: old.off || [] }); }
  d = d || {};
  return s.st = { key, stats: d.stats || {}, off: new Set(d.off || []) };
}
export const saveState = s => store.set(s.st.key, { stats: s.st.stats, off: [...s.st.off] });
export const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };   // den podle místního času
export function record(s, key, ok) {
  const st = state(s), x = st.stats[key] || { s: 0, c: 0, w: 0 };
  x.s++; if (ok) { x.c++; x.w = 0; } else x.w = 1;
  x.d = today(); st.stats[key] = x;
  const k = "biflovna.days." + s.id, d = store.get(k, {}); d[x.d] = (d[x.d] || 0) + 1;      // kolik odpovědí který den (posledních 14 dní)
  for (const i of Object.keys(d)) if (+i < x.d - 14) delete d[i];
  store.set(k, d);
}
const DAYS = ["čt", "pá", "so", "ne", "po", "út", "st"];                                                               // den 0 = 1. 1. 1970, čtvrtek
export const week = s => { const d = store.get("biflovna.days." + s.id, {}), t = today(); return Array.from({ length: 7 }, (_, i) => ({ n: d[t - 6 + i] || 0, w: DAYS[(t - 6 + i) % 7] })); };
// umíš = otázky, na které jsi naposledy odpověděl správně
export function tally(s, t) {
  const st = state(s).stats, r = { all: 0, seen: 0, know: 0, wrong: 0, acc: null };
  let n = 0, c = 0;
  for (const e of s.pool) {
    if (t && e.t !== t) continue;
    r.all++; const x = st[e.key]; if (!x) continue;
    r.seen++; n += x.s; c += x.c; if (x.w) r.wrong++; else r.know++;
  }
  if (n) r.acc = Math.round(c / n * 100);
  r.n = n;
  return r;
}
// proužek pod předmětem: dílek za každou kapitolu v její barvě, čím víc umíš, tím je sytější
export const edge = (s, big) => { const k = Object.keys(s.topics); return `<div class="ori${big ? " big" : ""}" aria-hidden="true">${k.map(t => { const x = tally(s, t); return `<i data-h="${hue(s, t)}" style="--v:${x.all ? +(x.know / x.all).toFixed(2) : 0}"></i>`; }).join("")}</div>`; };
export const histKey = s => "biflovna.hist." + s.id;
export const hist = s => store.get(histKey(s), []);
export function addHist(s, r) { const h = hist(s); h.push(r); store.set(histKey(s), h.slice(-60)); }

// záložka: kde jsi naposled skončil
export const bookmark = (s, h, n) => store.set("biflovna.last", { s: s.id, h, n });

// ---------- překreslení: mění se jen to, co se opravdu změnilo, takže fungují přechody, psaní do polí i výběr klávesnicí ----------
const keyed = n => n.dataset && n.dataset.k !== undefined;
export function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b);
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.nodeType !== 1) return;
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  if (a.nodeName === "INPUT" || a.nodeName === "TEXTAREA") { if (a !== document.activeElement && a.value !== b.value) a.value = b.value; return; }
  const x = [...a.childNodes], y = [...b.childNodes];
  if (x.some(keyed) || y.some(keyed)) {                // prvky s data-k (sloupce, uzly) zůstanou stejné, i když změní pořadí
    const old = new Map(x.filter(keyed).map(n => [n.dataset.k, n])), rest = x.filter(n => !keyed(n)), used = new Set(); let at = 0, pos = null;
    for (const n of y) {
      const o = keyed(n) ? old.get(n.dataset.k) : rest[at++];
      let m = n; if (o && !used.has(o) && o.nodeName === n.nodeName) { morph(o, n); m = o; }
      used.add(m); if (m.parentNode !== a) a.insertBefore(m, pos ? pos.nextSibling : a.firstChild); pos = m;
    }
    for (const o of x) if (!used.has(o)) o.remove();
    return;
  }
  for (let i = 0; i < Math.max(x.length, y.length); i++) { if (!x[i]) a.append(y[i]); else if (!y[i]) x[i].remove(); else morph(x[i], y[i]); }
}
export function put(el, html) { const n = el.cloneNode(false); n.innerHTML = html; morph(el, n); }

// ---------- obrazovka ----------
export function screen(html, { title, cls = "", solo = false, keep = false, h = null } = {}) {
  const v = $("#view"), b = document.body, c = cls + (solo ? " solo" : ""); if (h === null) delete b.dataset.h; else b.dataset.h = h;
  document.title = title ? title + " – Biflovna" : "Biflovna";
  if (keep) { b.className = c + (b.classList.contains("lift") ? " lift" : ""); v.classList.remove("in"); put(v, html); return v; }
  b.className = c; $("#act").innerHTML = "";
  v.classList.remove("in"); v.innerHTML = html;
  scrollTo(0, 0); void v.offsetWidth; v.classList.add("in");
  return v;
}
// horní lišta: kam se vrátit a co je vpravo; při čtení dolů se schová
export const top = (href, label, right = "", keep = false) => `<nav class="top${keep ? " keep" : ""}" aria-label="Zpět"><a class="back" href="${href}">${ic("prev")}<span>${esc(label)}</span></a><span class="gap"></span>${right}</nav>`;
export const go = (hash, replace) => { if (replace) location.replace(hash); else location.hash = hash; };

export function toast(msg) {
  $$(".toast").forEach(x => x.remove());
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 3400);
}
export function ask(title, text, yes, danger) {
  const d = $("#dlg");
  $("#dlgT").textContent = title; $("#dlgP").textContent = text;
  $("#dlgOk").textContent = yes; $("#dlgOk").className = "btn sm " + (danger ? "danger" : "main");
  return new Promise(res => { d.returnValue = ""; d.onclose = () => res(d.returnValue === "ok"); d.showModal(); });
}

// spodní okno (na počítači uprostřed); za záhlaví jde stáhnout prstem dolů
let onGone = null;
export function sheet(title, body, { foot = "", gone = null, zavrit = "Hotovo" } = {}) {
  const d = $("#sheet");
  const html = `<header><h2 tabindex="-1" autofocus>${title}</h2><button data-do="sheet-x">${zavrit}</button></header><div class="body">${body}</div>${foot ? `<footer>${foot}</footer>` : ""}`;
  if (d.open) { put(d, html); return d; }
  onGone = gone; d.innerHTML = html; d.classList.remove("bye"); d.style.transform = "";
  d.showModal();
  return d;
}
export function closeSheet() {
  const d = $("#sheet"); if (!d.open || d.classList.contains("bye")) return;
  if (calm() || wide()) return d.close();
  d.classList.remove("drag"); d.style.transform = ""; d.style.animation = "none"; d.classList.add("bye");
  setTimeout(() => { if (d.open) d.close(); d.classList.remove("bye"); }, 200);
}
export function initSheet() {
  const d = $("#sheet"); let y0 = null, dy = 0, last = [];
  d.addEventListener("cancel", e => { e.preventDefault(); closeSheet(); });
  d.addEventListener("click", e => { if (e.target === d) closeSheet(); });
  d.addEventListener("pointerdown", e => {
    if (wide() || !e.target.closest("header") || e.target.closest("button")) return;
    y0 = e.clientY; dy = 0; last = [[e.timeStamp, y0]]; d.setPointerCapture(e.pointerId); d.classList.add("drag"); d.style.animation = "none";
  });
  d.addEventListener("pointermove", e => {
    if (y0 === null) return;
    dy = e.clientY - y0; if (dy < 0) dy = -Math.sqrt(-dy) * 2;            // nahoru klade odpor
    d.style.transform = `translateY(${dy}px)`; last.push([e.timeStamp, e.clientY]); if (last.length > 5) last.shift();
  });
  const end = () => {
    if (y0 === null) return; y0 = null;
    const [a, b] = [last[0], last[last.length - 1]], v = (b[1] - a[1]) / Math.max(1, b[0] - a[0]);   // px/ms: švihnutí stačí
    d.classList.remove("drag");
    if (v > .45 || dy > d.offsetHeight * .35) return closeSheet();
    d.style.transition = "transform .26s cubic-bezier(.23,1,.32,1)"; d.style.transform = "";
    setTimeout(() => { d.style.transition = ""; }, 270);
  };
  d.addEventListener("pointerup", end); d.addEventListener("pointercancel", end);
  d.addEventListener("close", () => { d.innerHTML = ""; d.style.animation = ""; d.classList.remove("bye"); const f = onGone; onGone = null; f?.(); });
}

// kód v C++: klíčová slova tučně, poznámky šedě, texty a čísla zlatě
const KW = /^(int|long|float|double|bool|char|void|const|struct|class|public|private|return|if|else|while|do|for|new|delete|true|false|NULL|typedef|using|namespace)$/;
export const cpp = s => esc(s).replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(&quot;.*?&quot;|'[^'\n]*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)/g,
  (m, c, str, num, w) => c ? `<i>${c}</i>` : str || num ? `<u>${m}</u>` : w && KW.test(w) ? `<b>${w}</b>` : m);
export const code = s => `<pre class="code" tabindex="0">${cpp(s)}</pre>`;

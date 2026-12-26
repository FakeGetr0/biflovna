// Test: nastavení, výběr otázek, otázka po otázce (výběr A až D nebo vpisování výsledků), zkouška nanečisto, výsledek.
import { $, esc, fmt, ic, put, shuffle, plural, time, code, store, state, saveState, record, hist, addHist, topic, bookmark, today, screen, sheet, ask, toast, go, calm, SUBJECTS } from "./jadro.js";
import { GEN } from "./priklady.js";
import { algSvg } from "./diagram.js";
import { norm } from "./norma.js";
import { glyphOf } from "./znaky.js";

const COUNTS = [5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 9999];
const LIMITS = [[0, "Bez limitu"], [30, "30 s"], [60, "1 min"], [90, "1,5 min"]];
let CNT = 20, MODE = {};
export function loadPrefs() {
  const c = +store.get("biflovna.count", 20) || 20;
  CNT = COUNTS.reduce((a, b) => Math.abs(b - c) < Math.abs(a - c) ? b : a);
  MODE = Object.assign({ per: 0, what: "all" }, store.get("biflovna.mode", {}));
}
export let T = null;                                  // rozdělaný nebo právě dokončený test
const RUN = "biflovna.run";

// ---------- výběr otázek ----------
const kind = (s, e) => !s.hasGen || MODE.what === "all" || (MODE.what === "gen") === !!e.g;
const poolOf = s => s.pool.filter(e => !state(s).off.has(e.t) && kind(s, e));
export const planned = s => Math.min(CNT, poolOf(s).length);
function choose(s, pool, n) {
  // Váha: co kazíš, přijde dřív; co umíš, se vrací málo a s odstupem dní častěji. Nová otázka má 1.
  const st = state(s).stats, now = today();
  const w = e => { const x = st[e.key]; if (!x || !x.s) return 1; return .12 + .5 / (1 + x.s) + 2.6 * (x.s - x.c) / (x.s + 1) + (x.w ? .8 : 0) + Math.min(30, Math.max(0, now - (x.d ?? now - 14))) / 60; };
  const sorted = pool.map(e => ({ e, k: Math.random() ** (1 / w(e)) })).sort((a, b) => b.k - a.k);
  const by = {}; for (const x of sorted) (by[x.e.t] ||= []).push(x.e);   // témata se střídají, takže jsou zastoupená rovnoměrně
  const out = []; let groups = shuffle(Object.values(by));
  while (out.length < n && groups.length) { for (const g of groups) if (out.length < n) out.push(g.shift()); groups = groups.filter(g => g.length); }
  return shuffle(out);
}
// Položka testu nese všechno s sebou, aktualizace obsahu ji nerozbije. Správně = ch === ci (u vpisování ci = 1 a ch = 1, když sedí všechna pole).
function make(e) {
  const v = e.g ? GEN[e.g]() : null, q = e.q, x = (q && q[5]) || {};
  const it = { t: e.t, key: e.key, q: v ? v.q : q[1], code: v ? v.code : x.code, fig: v ? v.fig : x.alg ? algSvg(x.alg) : "", ex: v ? v.ex : q[4], work: v ? v.work : null, mono: v ? v.mono : x.mono, ch: null };
  if (v && v.fill) return Object.assign(it, { fill: v.fill.map(f => ({ ...f, ok: String(f.ok) })), val: v.fill.map(() => ""), ci: 1, done: false });
  const ok = String(v ? v.ok : q[2]); it.opts = shuffle([ok, ...(v ? v.no : q[3]).map(String)]); it.ci = it.opts.indexOf(ok);
  return it;
}
const save = () => { if (T && !T.done) store.set(RUN, T); else store.del(RUN); };
export function restore() {
  const r = store.get(RUN, null);
  if (r && Array.isArray(r.items) && r.items.length && r.items.every(x => x.opts || x.fill) && SUBJECTS.some(s => s.id === r.sid) && Date.now() - r.at < 14 * 864e5) T = r; else store.del(RUN);
  if (T && T.end) startClock();
}
export function start(s, entries, { exam = false, name = "test", back = null } = {}) {
  if (!entries.length) return;
  stopClock();
  T = { sid: s.id, items: entries.map(make), i: 0, exam, name, back, at: Date.now(), fin: 0, limit: 0, end: 0, done: false };
  const per = exam ? +MODE.per || 0 : 0;
  if (per) { T.limit = per * T.items.length; T.end = Date.now() + T.limit * 1000; startClock(); }
  save(); bookmark(s, `#/s/${s.id}/test`, "Rozdělaný test");
  if (location.hash === `#/s/${s.id}/test`) question(s); else go(`#/s/${s.id}/test`);
}
export const drop = () => { T = null; stopClock(); save(); };
export const running = s => T && !T.done && (!s || T.sid === s.id);
export const answered = () => T.items.filter(x => x.ch !== null).length;

// ---------- nastavení testu ----------
export function options(s) {
  const st = state(s), all = Object.keys(s.topics), pool = poolOf(s), ci = COUNTS.indexOf(CNT), cap = COUNTS.findIndex(c => c >= pool.length);
  const seg = (list, cur, act) => `<span class="seg" role="group">${list.map(([v, l]) => `<button data-do="${act}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join("")}</span>`;
  const counts = {}; s.pool.forEach(e => { if (kind(s, e)) counts[e.t] = (counts[e.t] || 0) + 1; });
  const row = ([k, t]) => `<button class="row" role="checkbox" aria-checked="${!st.off.has(k)}" data-do="topic" data-v="${k}"><span class="ck">${ic("check")}</span><span class="gr">${esc(t.n)}</span><span class="v num">${counts[k] || 0}</span></button>`;
  const groups = s.groups ? Object.entries(s.groups) : [["", "Kapitoly"]];
  sheet("Nastavení testu", `<div class="rows">
      <div class="row"><span class="gr">Otázek v testu</span><span class="step"><button data-do="cnt" data-v="-1" aria-label="Méně" ${ci <= 0 ? "disabled" : ""}>${ic("minus")}</button><b aria-live="polite">${CNT >= pool.length ? "všech " + pool.length : CNT}</b><button data-do="cnt" data-v="1" aria-label="Více" ${ci >= cap || ci === COUNTS.length - 1 ? "disabled" : ""}>${ic("plus")}</button></span></div>
      ${s.hasGen ? `<div class="row col"><span class="gr">Zkoušet</span>${seg([["all", "Všechno"], ["q", "Otázky"], ["gen", "Příklady"]], MODE.what, "what")}</div>` : ""}
      <div class="row col"><span class="gr">Čas na otázku při zkoušce</span>${seg(LIMITS, +MODE.per || 0, "per")}</div></div>
    ${groups.map(([g, n]) => { const it = Object.entries(s.topics).filter(([, t]) => String(t.g ?? "") === g), on = it.every(([k]) => !st.off.has(k)); return `<div class="grp">${esc(n)}<button data-do="topic-g" data-v="${esc(g)}">${on ? "Vypnout" : "Zapnout"}</button></div>${it.map(row).join("")}`; }).join("")}
    ${st.off.size === all.length ? `<p class="note" style="padding:10px 0">Zapni aspoň jednu kapitolu.</p>` : ""}`, { gone: () => dispatchEvent(new Event("redraw")) });
}

// ---------- hodiny zkoušky: počítá se podle času, sedí i po odběhnutí jinam ----------
let CLOCK = 0;
const stopClock = () => { clearInterval(CLOCK); CLOCK = 0; };
function startClock() { stopClock(); CLOCK = setInterval(tick, 1000); }
const left = () => Math.max(0, Math.ceil((T.end - Date.now()) / 1000));
const clock = () => `<span id="qClock" class="${left() <= Math.min(60, T.limit / 5) ? "low" : ""}">${time(left())}</span>`;
function tick() {
  if (!T || !T.end || T.done) return stopClock();
  const el = $("#qClock"); if (el) el.outerHTML = clock();
  if (!left()) submit(true);
}

// ---------- vpisování výsledků ----------
const fits = (it, j) => it.val[j] !== "" && norm(it.val[j], it.fill[j].k) === norm(it.fill[j].ok, it.fill[j].k);
const filled = it => it.val.some(v => v !== "");
const extraZero = it => it.fill.some((f, j) => /^(hex|num)$/.test(f.k) && fits(it, j) && /^0./.test(it.val[j].trim()) && !/^0./.test(f.ok));
export function typed(s, j, v) {                       // psaní do pole: překresluje se jen lišta a postup, ne otázka pod prsty
  const it = T && T.items[T.i]; if (!it || !it.fill || T.done || it.done) return;
  it.val[j] = v.trim() === "" ? "" : v;
  if (T.exam) { it.ch = filled(it) ? +it.fill.every((_, i) => fits(it, i)) : null; const h = $(".qtop .segs,.qtop .bar"); if (h) h.outerHTML = segs(); }
  save(); bar();
}
export function choice(s, j, v) { typed(s, j, v); question(s, true); }
export function flipSign(s, j) { const it = T && T.items[T.i]; if (!it || !it.fill) return; const v = it.val[j].trim(); typed(s, j, /^[−-]/.test(v) ? v.slice(1) : "−" + v); const i = $("#f" + j); i.value = it.val[j]; i.focus(); }
export function check(s) {
  const it = T && T.items[T.i]; if (!it || !it.fill || T.exam || T.done || it.done) return;
  it.done = true; it.ch = +it.fill.every((_, j) => fits(it, j));
  record(s, it.key, it.ch === 1); saveState(s); save(); document.activeElement?.blur?.(); question(s, true); showFb();
}

// ---------- otázka ----------
const segs = () => T.items.length > 40 ? `<div class="bar"><i style="width:${answered() / T.items.length * 100}%"></i></div>`
  : `<div class="segs" aria-hidden="true">${T.items.map((x, j) => `<i class="${x.ch === null ? "" : T.exam ? "an" : x.ch === x.ci ? "ok" : "bad"}${j === T.i ? " cur" : ""}"></i>`).join("")}</div>`;
const MODEKB = { num: "numeric", dec: "decimal", int: "numeric", decint: "decimal" };
const field = (it, f, j, shown) => {
  const v = it.val[j], ok = shown && fits(it, j), cls = shown ? (ok ? " ok" : " bad") : "", pm = /int$/.test(f.k || "");
  const box = f.opts ? `<span class="seg" role="group" aria-label="${esc(f.l)}">${f.opts.map(o => `<button data-do="fopt" data-j="${j}" data-v="${esc(o)}" aria-pressed="${v === o}" ${shown ? "disabled" : ""}>${esc(o)}</button>`).join("")}</span>`
    : `<span><input id="f${j}" data-f="${j}" value="${esc(v)}" inputmode="${MODEKB[f.k] || "text"}" autocomplete="off" autocorrect="off" autocapitalize="${f.k === "hex" ? "characters" : "off"}" spellcheck="false" enterkeyhint="${j < it.fill.length - 1 ? "next" : "done"}" ${shown ? "disabled" : ""}>${pm && !shown ? `<button class="pm" data-do="pm" data-j="${j}" tabindex="-1" aria-label="Změnit znaménko">±</button>` : ""}</span>`;
  return `<div class="fld${cls}${f.opts && f.opts.join("").length > 22 ? " wide" : ""}"><label${f.opts ? "" : ` for="f${j}"`}>${fmt(f.l)}</label>${box}${shown && !ok ? `<em>${esc(f.ok)}</em>` : ""}</div>`;
};
function feedback(s, it) {
  const ok = it.ch === it.ci, learn = s.chapters.some(c => c.k === it.t), n = it.fill ? it.fill.filter((_, j) => fits(it, j)).length : 0;
  const head = ok ? "Správně" : it.fill ? (!filled(it) ? "Takhle se to počítá" : n ? `Správně ${n} ${it.fill.length < 5 ? "ze" : "z"} ${it.fill.length}` : "Špatně") : `Špatně, správně je ${"ABCD"[it.ci]}`;
  return `<div class="fb ${ok ? "ok" : "bad"}" role="status"><h2>${head}</h2>
    ${it.ex ? `<p>${fmt(it.ex)}</p>` : ""}${it.fill && extraZero(it) ? `<p>Na Moodlu piš výsledek bez nul na začátku.</p>` : ""}${it.work ? `<pre class="code">${esc(it.work)}</pre>` : ""}
    ${!ok && learn ? `<a class="golink" href="#/s/${s.id}/learn/${it.t}">${glyphOf(s, it.t)}<span>Otevřít v zápiscích</span></a>` : ""}</div>`;
}
const isShown = it => !T.exam && (it.fill ? it.done : it.ch !== null);
function bar() {
  const it = T.items[T.i], last = T.i === T.items.length - 1, shown = isShown(it), chk = it.fill && !T.exam && !shown, has = chk && filled(it);
  const tip = chk ? "Enter zkontroluje" : T.exam ? (it.fill ? "Enter jde dál" : "A až D vybere, Enter jde dál") : shown ? "Enter pokračuje" : "Odpověz klávesou A až D";
  put($("#act"), `<div><p>${tip}</p><button class="btn sq" data-do="prev" aria-label="Předchozí otázka" ${T.i ? "" : "disabled"}>${ic("prev")}</button>
    ${chk ? `<button class="btn${has ? " main" : ""}" style="flex:1" data-do="check">${has ? "Zkontrolovat" : "Nevím, ukaž postup"}</button>` : `<button class="btn main" data-do="next" ${T.exam || shown ? "" : "disabled"}>${last ? (T.exam ? "Odevzdat" : "Vyhodnotit") : "Další"}</button>`}</div>`);
}
export function question(s, keep) {
  const it = T.items[T.i], n = T.items.length, shown = isShown(it);
  const cls = j => T.exam ? (j === it.ch ? " sel" : "") : !shown ? "" : j === it.ci ? " ok" : j === it.ch ? " bad" : " dim";
  screen(`<header class="qtop"><button class="ib" data-do="quit" aria-label="Ukončit test">${ic("x")}</button>${segs()}<b>${T.end ? clock() : `${T.i + 1} z ${n}`}</b></header>
    <p class="qt">${T.exam ? `Otázka ${T.i + 1} z ${n}` : `${glyphOf(s, it.t)}${esc(topic(s, it.t).n)}`}</p>
    <h1 class="q">${fmt(it.q)}</h1>${it.code ? code(it.code) : ""}${it.fig ? `<div class="qfig sklo">${it.fig}</div>` : ""}
    ${it.fill ? `<div class="fill sklo">${it.fill.map((f, j) => field(it, f, j, shown)).join("")}</div>`
      : `<div class="opts">${it.opts.map((o, j) => `<button class="opt${it.mono ? " mono" : ""}${cls(j)}" data-do="opt" data-j="${j}" ${shown ? "disabled" : ""} ${T.exam ? `aria-pressed="${j === it.ch}"` : ""}><i>${"ABCD"[j]}</i><span>${fmt(o)}</span>${shown && j === it.ci ? ic("check") : shown && j === it.ch ? ic("x") : ""}</button>`).join("")}</div>`}
    ${shown ? feedback(s, it) : ""}`, { title: "Test", solo: true, keep });
  bar();
  if (it.fill && !shown && !keep && matchMedia("(hover:hover) and (pointer:fine)").matches) $("#f0")?.focus({ preventScroll: true });
}
const showFb = () => { const fb = $(".fb"); if (!fb) return; const r = fb.getBoundingClientRect(), a = $("#act").getBoundingClientRect(); if (r.bottom > a.top - 10) scrollBy({ top: Math.min(r.bottom - a.top + 24, r.top - 90), behavior: calm() ? "auto" : "smooth" }); };
export function pick(s, j) {
  const it = T && T.items[T.i]; if (!it || !it.opts || T.done || j >= it.opts.length || (!T.exam && it.ch !== null)) return;
  it.ch = j;
  if (!T.exam) { record(s, it.key, j === it.ci); saveState(s); }
  save(); question(s, true); showFb();
}
export function step(s, d) {
  if (!T || T.done) return;
  if (d < 0) { if (!T.i) return; T.i--; }
  else {
    if (!T.exam && !isShown(T.items[T.i])) return;
    if (T.i === T.items.length - 1) return T.exam ? submit() : finish(s);
    T.i++;
  }
  save(); question(s);
}
const forget = () => { const b = store.get("biflovna.last", null); if (b && /\/test$/.test(b.h)) store.del("biflovna.last"); };
function finish(s) {
  T.done = true; T.fin = Date.now(); stopClock(); save();
  if (T.name === "test") addHist(s, { d: T.fin, n: T.items.length, s: score(), e: T.exam ? 1 : 0, t: T.exam ? Math.round((T.fin - T.at) / 1000) : 0 });
  forget(); go(`#/s/${s.id}/result`, true);
}
export const score = () => T.items.filter(x => x.ch === x.ci).length;
export async function submit(timeUp) {
  const s = SUBJECTS.find(x => T && x.id === T.sid); if (!s || !T.exam || T.done) return;
  if (!timeUp) {
    const rest = T.items.length - answered();
    if (!(await ask("Odevzdat zkoušku?", rest ? `Bez odpovědi ${rest >= 2 && rest <= 4 ? "zůstávají" : "zůstává"} ${plural(rest, "otázka", "otázky", "otázek")}. Počítají se jako chyba.` : "Potom už odpovědi nepůjde změnit.", "Odevzdat")) || !T || T.done) return;
  }
  for (const it of T.items) { it.done = true; if (it.ch !== null) record(s, it.key, it.ch === it.ci); }   // do statistik jdou jen otázky s odpovědí
  saveState(s);
  if (timeUp) { if ($("#dlg").open) $("#dlg").close(""); toast("Čas vypršel, zkouška je odevzdaná"); }
  finish(s);
}
export async function quit(s) {
  if (answered() && !(await ask("Ukončit test?", T.exam ? "Zkouška se zahodí a nic se z ní neuloží." : "Odpovědi, které už máš, ve statistikách zůstanou.", "Ukončit"))) return;
  const back = T && T.back; drop(); forget();
  go(back || `#/s/${s.id}`, true);
}

// ---------- výsledek ----------
export function result(s) {
  const n = T.items.length, ok = score(), p = Math.round(ok / n * 100), bad = T.items.filter(x => x.ch !== x.ci), good = T.items.filter(x => x.ch === x.ci), none = T.items.filter(x => x.ch === null).length;
  const h = hist(s).slice(-6, -1), avg = h.length ? Math.round(h.reduce((a, r) => a + r.s / r.n * 100, 0) / h.length) : null, d = avg === null || T.name !== "test" ? 0 : p - avg;
  const by = {}; T.items.forEach(x => { const b = by[x.t] ||= { o: 0, n: 0 }; b.n++; if (x.ch === x.ci) b.o++; });
  const table = x => `<table><tr><th></th><th>ty</th><th>správně</th></tr>${x.fill.map((f, j) => `<tr><td>${fmt(f.l)}</td><td class="${fits(x, j) ? "yes" : "no"}">${esc(x.val[j] || "–")}</td><td>${esc(f.ok)}</td></tr>`).join("")}</table>`;
  const item = x => `<div class="er"><p class="note">${esc(topic(s, x.t).n)}</p><h3>${fmt(x.q)}</h3>${x.code ? code(x.code) : ""}${x.fig && x.ch !== x.ci ? `<div class="qfig">${x.fig}</div>` : ""}
    ${x.fill ? table(x).replaceAll('class="yes"', 'style="color:var(--ok)"').replaceAll('class="no"', 'style="color:var(--bad)"') : `${x.ch === x.ci ? "" : x.ch === null ? `<p class="none">bez odpovědi</p>` : `<p class="no${x.mono ? " mono" : ""}">${fmt(x.opts[x.ch])}</p>`}<p class="yes${x.mono ? " mono" : ""}">${fmt(x.opts[x.ci])}</p>`}
    ${x.ex ? `<p class="ex">${fmt(x.ex)}</p>` : ""}${x.work && x.ch !== x.ci ? `<pre class="code">${esc(x.work)}</pre>` : ""}</div>`;
  const C = 2 * Math.PI * 42, note = [d ? `O ${Math.abs(d)} % ${d > 0 ? "lepší" : "horší"} než tvůj průměr` : "", none ? `bez odpovědi ${none}` : "", T.exam ? `čas ${time(Math.round((T.fin - T.at) / 1000))}${T.limit ? " z " + time(T.limit) : ""}` : ""].filter(Boolean).join(", ");
  const back = T.back || `#/s/${s.id}`;
  screen(`<nav class="top keep" aria-label="Zpět"><a class="back" href="${back}">${ic("prev")}<span>${T.back ? "Zápisky" : esc(s.name)}</span></a></nav>
    <div class="score sklo"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="val" cx="50" cy="50" r="42" stroke-dasharray="${(C * ok / n).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)" ${ok ? "" : 'style="display:none"'}/><text x="50" y="59">${p} %</text></svg>
      <div><h1>${ok} z ${n} správně</h1>${note ? `<p class="note">${note[0].toUpperCase() + note.slice(1)}.</p>` : ""}</div></div>
    <div class="go">${bad.length ? `<button class="btn main" data-do="retry">Zopakovat chyby<span class="num">${bad.length}</span></button>` : ""}<button class="btn ${bad.length ? "" : "main"}" data-do="again">Nový test</button></div>
    ${Object.keys(by).length > 1 ? `<h2 class="h2">Podle kapitol</h2><div class="rows">${Object.entries(by).sort((a, b) => a[1].o / a[1].n - b[1].o / b[1].n).map(([k, v]) => `<div class="tr">${esc(topic(s, k).n)}<span>${v.o} z ${v.n}</span><div class="bar"><i style="width:${v.o / v.n * 100}%"></i></div></div>`).join("")}</div>` : ""}
    ${bad.length ? `<h2 class="h2">Chyby</h2>${bad.map(item).join("")}` : ""}
    ${good.length ? `<details class="more"><summary class="row"><span class="gr">Správné odpovědi</span><span class="v num">${good.length}</span>${ic("down")}</summary>${good.map(item).join("")}</details>` : ""}`,
  { title: "Výsledek" });
}

// ---------- akce ----------
export const doStart = (s, exam) => start(s, choose(s, poolOf(s), CNT), { exam: !!exam });
export const doWrong = s => { const st = state(s).stats; start(s, choose(s, s.pool.filter(e => st[e.key]?.w), Math.min(CNT, 50)), { name: "wrong" }); };
export const doRetry = s => { const keys = new Set(T.items.filter(x => x.ch !== x.ci).map(x => x.key)); start(s, shuffle(s.pool.filter(e => keys.has(e.key))), { name: "wrong", back: T.back }); };
export const doAgain = s => T.name === "chapter" ? doChapter(s, T.items[0].t, T.gen) : doStart(s, T.exam);
// procvičení jedné kapitoly; příklady se s novými čísly opakují, dokud jich není deset
export function doChapter(s, k, gen) {
  let list = s.pool.filter(e => e.t === k && (!gen || e.g));
  if (gen) { const g = list; list = []; while (list.length < 10 && g.length) list.push(...shuffle(g)); list = list.slice(0, 10); } else list = choose(s, list, 20);
  start(s, list, { name: "chapter", back: `#/s/${s.id}/learn/${k}` }); if (T) { T.gen = !!gen; save(); }
}
export const setCount = d => { const i = Math.max(0, Math.min(COUNTS.length - 1, COUNTS.indexOf(CNT) + d)); store.set("biflovna.count", CNT = COUNTS[i]); };
export const setMode = m => { Object.assign(MODE, m); store.set("biflovna.mode", MODE); };

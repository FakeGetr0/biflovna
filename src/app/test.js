// Test: nastavení, výběr otázek, otázka po otázce (výběr A až D nebo vpisování výsledků), zkouška nanečisto, výsledek.
import { $, $$, esc, fmt, ic, put, hue, shuffle, plural, time, code, store, state, saveState, record, hist, addHist, topic, bookmark, today, screen, sheet, ask, toast, go, calm, gen, SUBJECTS } from "./jadro.js";
import { algSvg } from "./diagram.js";
import { norm } from "./norma.js";
import { glyphOf, glyph } from "./znaky.js";
import { zhodnot, umiHodnotit, slozit } from "./algoritmy.js";
import * as ul from "./ulohy.js";
import { mount } from "./hra.js";

const COUNTS = [5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 9999];
const LIMITS = [[0, "Bez limitu"], [30, "30 s"], [60, "1 min"], [90, "1,5 min"]];
let CNT = 20, MODE = {};
export function loadPrefs() {
  const c = +store.get("biflovna.count", 20) || 20;
  CNT = COUNTS.reduce((a, b) => Math.abs(b - c) < Math.abs(a - c) ? b : a);
  MODE = Object.assign({ per: 0, what: "all", hnedTest: true, hnedZk: false }, store.get("biflovna.mode", {}));
}
export let T = null;                                  // rozdělaný nebo právě dokončený test
const RUN = "biflovna.run";
// T.hned = po odpovědi se rovnou ukáže správně nebo špatně a vysvětlení; jinak až na konci. Jde přehodit i uprostřed testu. it.done = už je ukázaná.
const druh = () => T.name === "zkouska" || T.exam ? "hnedZk" : T.name === "test" ? "hnedTest" : "";
export const hnedZk = () => !!MODE.hnedZk;
export const vypinac = (on, act, label) => `<button class="vyp" role="switch" aria-checked="${!!on}" data-do="${act}"><span>${label}</span><i></i></button>`;

// ---------- výběr otázek ----------
const kind = (s, e) => s.tasks.length ? !e.g : !s.hasGen || MODE.what === "all" || (MODE.what === "gen") === !!e.g;     // předmět s úlohami má v testu A až D jen otázky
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
// prvni = příklad vidíš poprvé, dostane čísla ze zadání.
function make(e, prvni) {
  const v = e.g ? gen(e.g)(prvni) : null, q = e.q, x = (q && q[5]) || {};
  const it = { t: e.t, key: e.key, q: v ? v.q : q[1], code: v ? v.code : x.code, fig: v ? v.fig : x.alg ? algSvg(x.alg) : "", ex: v ? v.ex : q[4], work: v ? v.work : null, mono: v ? v.mono : x.mono, ch: null };
  if (v && v.fill) { for (const k of ["z", "lay", "alg", "vst", "cil", "kusy", "gr", "sklad", "seq", "kur"]) if (v[k] !== undefined) it[k] = v[k]; return Object.assign(it, { fill: v.fill.map(f => ({ ...f, ok: String(f.ok) })), val: v.fill.map(() => ""), ci: 1, done: false }); }
  const ok = String(v ? v.ok : q[2]); it.opts = shuffle([ok, ...(v ? v.no : q[3]).map(String)]); it.ci = it.opts.indexOf(ok);
  return it;
}
const save = () => { if (T && !T.done) store.set(RUN, T); else store.del(RUN); };
export function restore() {
  const r = store.get(RUN, null);
  if (r && Array.isArray(r.items) && r.items.length && r.items.every(x => x.opts || (x.fill && umiHodnotit(x))) && SUBJECTS.some(s => s.id === r.sid) && Date.now() - r.at < 14 * 864e5) T = r; else store.del(RUN);
  if (T && T.hned === undefined) { T.hned = !T.exam; if (T.hned) T.items.forEach(x => { if (x.ch !== null) x.done = true; }); }       // rozdělané ve starší verzi
  if (T && T.end) startClock();
}
export function start(s, entries, { exam = false, name = "test", back = null } = {}) {
  if (!entries.length) return;
  stopClock(); const st = state(s).stats, byl = new Set();
  T = { sid: s.id, items: entries.map(e => { const p = !st[e.key] && !byl.has(e.key); byl.add(e.key); return make(e, p); }), i: 0, exam, name, back, at: Date.now(), fin: 0, limit: 0, end: 0, done: false, hned: exam ? !!MODE.hnedZk : name !== "test" || MODE.hnedTest !== false };
  const per = exam && name === "test" ? +MODE.per || 0 : 0;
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
      ${s.hasGen && !s.tasks.length ? `<div class="row col"><span class="gr">Zkoušet</span>${seg([["all", "Všechno"], ["q", "Otázky"], ["gen", "Příklady"]], MODE.what, "what")}</div>` : ""}
      <div class="row">${vypinac(MODE.hnedTest !== false, "hned-test", "V testu vyhodnotit hned")}</div>${s.tasks.length ? "" : `<div class="row">${vypinac(MODE.hnedZk, "hned-zk", "Ve zkoušce vyhodnotit hned")}</div>`}
      <div class="row col"><span class="gr">Čas na otázku při zkoušce</span>${seg(LIMITS, +MODE.per || 0, "per")}</div></div>
    ${groups.map(([g, n]) => { const it = Object.entries(s.topics).filter(([, t]) => String(t.g ?? "") === g), on = it.every(([k]) => !st.off.has(k)); return `<div class="grp">${esc(n)}<button data-do="topic-g" data-v="${esc(g)}">${on ? "Vypnout" : "Zapnout"}</button></div>${it.map(row).join("")}`; }).join("")}
    ${st.off.size === all.length ? `<p class="note" style="padding:10px 0">Zapni aspoň jednu kapitolu.</p>` : ""}`, { foot: s.tasks.length ? `<button class="btn main" data-do="start" ${pool.length ? "" : "disabled"}>Začít test</button>` : "", gone: () => dispatchEvent(new Event("redraw")) });
}

// ---------- co ve zkoušce nanečisto bude: počet úloh každého druhu, 0 = není tam; otázky A až D zvlášť ----------
const zkKlic = s => "biflovna.zk." + s.id;
const zkKusy = s => { const u = store.get(zkKlic(s), null) || {}; return Object.fromEntries([...s.tasks.map(x => [x.k, u[x.k] ?? x.z ?? 0]), ["abcd", u.abcd ?? 0]]); };
export const zkCelkem = s => Object.values(zkKusy(s)).reduce((a, b) => a + b, 0);
export function zkNastav(s, v) {                       // "druh|změna", bez hodnoty zpátky na složení jako u zkoušky
  if (!v) return store.del(zkKlic(s)); const [k, d] = v.split("|"), z = zkKusy(s); z[k] = Math.max(0, Math.min(k === "abcd" ? 50 : 10, z[k] + +d)); store.set(zkKlic(s), z);
}
export function zkOptions(s) {
  const z = zkKusy(s), n = zkCelkem(s), radek = (k, i, l, po, max) => `<div class="row zkr${z[k] ? "" : " neni"}"><span class="tile">${glyph(i)}</span><span class="gr">${esc(l)}</span><span class="step"><button data-do="zk-n" data-v="${k}|-${po}" aria-label="${esc(l)}: méně" ${z[k] ? "" : "disabled"}>${ic("minus")}</button><b aria-live="polite">${z[k]}</b><button data-do="zk-n" data-v="${k}|${po}" aria-label="${esc(l)}: více" ${z[k] >= max ? "disabled" : ""}>${ic("plus")}</button></span></div>`;
  sheet("Co ve zkoušce bude", `<div class="rows"><div class="row">${vypinac(MODE.hnedZk, "hned-zk", "Vyhodnotit hned po odpovědi")}</div></div>
    ${Object.entries(s.skupiny).map(([g, nazev], i) => `<div class="grp">${esc(nazev)}</div><div data-h="${[0, 8, 4][i % 3]}">${s.tasks.filter(u => String(u.g) === g).map(u => radek(u.k, u.i, u.n, 1, 10)).join("")}${i === Object.keys(s.skupiny).length - 1 ? radek("abcd", "kniha", "Otázky A až D", 5, 50) + (z.abcd ? `<button class="row" data-do="opts"><span class="gr">Kapitoly pro otázky A až D</span>${ic("next")}</button>` : "") : ""}</div>`).join("")}
    ${store.get(zkKlic(s), null) ? `<button class="lnk" data-do="zk-n" data-v="">Vrátit složení jako u zkoušky</button>` : ""}`,
  { foot: `<button class="btn main" data-do="zkouska" ${n ? "" : "disabled"}>${n ? `Začít, ${plural(n, "úloha", "úlohy", "úloh")}` : "Přidej aspoň jednu úlohu"}</button>`, gone: () => dispatchEvent(new Event("redraw")) });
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
const fits = (it, j) => it.fill[j].k === "slozka" ? norm(it.val[j].replace(/^\s*[-–—]\s*$/, ""), "int") === norm(it.fill[j].ok, "int") : it.val[j] !== "" && norm(it.val[j], it.fill[j].k) === norm(it.fill[j].ok, it.fill[j].k);
const filled = it => it.val.some(v => v !== "");
// it.v = vyhodnocení: per = políčko po políčku, u úloh hodnocených spuštěním i to, na čem to neprošlo
const verdict = it => { if (it.gr) return zhodnot(it); const per = it.fill.map((_, j) => fits(it, j)); return { ok: filled(it) && per.every(Boolean), per }; };
const extraZero = it => it.fill.some((f, j) => /^(hex|num)$/.test(f.k) && fits(it, j) && /^0./.test(it.val[j].trim()) && !/^0./.test(f.ok));
export function typed(s, j, v) {                       // psaní do pole: překresluje se jen lišta a postup, ne otázka pod prsty
  const it = T && T.items[T.i]; if (!it || !it.fill || T.done || it.done) return;
  if (it.lay === "alg") { if (ul.pise(it)) it.text = v; v = v.replace(/začátek|konec|[.;\s]/gi, "") ? v : ""; }
  it.val[j] = v.trim() === "" ? "" : v; if (it.v) delete it.v;
  if (!T.hned) { it.ch = filled(it) ? -1 : null;       // vyhodnotí se až na konci
    const h = $(".qtop .segs,.qtop .bar"); if (h) h.outerHTML = segs(); }
  save(); bar();
}
export function choice(s, j, v) { typed(s, j, v); question(s, true); }
export function flipSign(s, j) { const it = T && T.items[T.i]; if (!it || !it.fill) return; const v = it.val[j].trim(); typed(s, j, /^[−-]/.test(v) ? v.slice(1) : "−" + v); const i = $("#f" + j); i.value = it.val[j]; i.focus(); }
// ---------- skládání algoritmu, bity, instrukce ----------
const ted = () => { const it = T && T.items[T.i]; return it && it.fill && !T.done && !it.done ? it : null; };
function slozeno(s, it) {
  typed(s, 0, it.seq.length ? slozit(it) : ""); question(s, true); const k = $(".kam")?.getBoundingClientRect(), d = $(".sklad")?.getBoundingClientRect(); if (!k || innerWidth >= 900) return;
  const dno = Math.min(d.top, innerHeight - 90) - 46; if (k.top > dno) scrollBy({ top: k.top - dno, behavior: calm() ? "auto" : "smooth" }); else if (k.top < 100) scrollBy({ top: k.top - 160, behavior: calm() ? "auto" : "smooth" });
}
export const TAH = {
  pridat: (s, b) => { const it = ted(); if (!it) return; it.seq.splice(it.kur++, 0, +b.dataset.v); slozeno(s, it); },
  vyndat: (s, b) => { const it = ted(); if (!it) return; it.kur = +b.dataset.j; it.seq.splice(it.kur, 1); slozeno(s, it); },
  nakonec: s => { const it = ted(); if (!it) return; it.kur = it.seq.length; question(s, true); },
  psat: (s, b) => { const it = ted(), p = b.dataset.v === "1"; if (!it || ul.pise(it) === p) return; it.psat = p; store.set("biflovna.psat", p); if (p) it.text = it.seq.length ? slozit(it) : it.text || ul.KOSTRA; typed(s, 0, p ? it.text : it.seq.length ? slozit(it) : ""); question(s, true); if (p) { const f = $("#f0"), k = it.text.lastIndexOf("\nkonec"); f.focus({ preventScroll: true }); f.setSelectionRange(k, k); } },
  bit: (s, b) => { const it = ted(); if (it) choice(s, +b.dataset.j, ul.otocBit(it, +b.dataset.j, +b.dataset.v)); },
  otoc: (s, b) => { const it = ted(), j = +b.dataset.j; if (it) choice(s, j, [...(it.val[j] || "").padEnd(it.fill[j].n, "0")].map(x => x === "1" ? "0" : "1").join("")); },
  ins: (s, b) => { const it = ted(), j = +b.dataset.j; if (it) choice(s, j, ul.pridejInstr(it.val[j], b.dataset.v)); },
  krok: s => { const it = T.items[T.i]; it.kr = (it.kr || 0) + 1; question(s, true); $("[data-w=alg]")?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); },
};
export function check(s, vzdal) {
  const it = T && T.items[T.i]; if (!it || !it.fill || !T.hned || T.done || it.done) return;
  if (it.lay === "alg" && it.val[0]) { it.val[0] = ul.srovnej(it.val[0]); if (ul.pise(it)) it.text = it.val[0]; }
  it.v = verdict(it);
  if (it.lay === "alg" && !it.v.ok && !vzdal && filled(it)) { save(); document.activeElement?.blur?.(); question(s, true); return showFb(); }      // algoritmus jde opravovat, kolikrát chceš
  it.done = true; it.ch = +it.v.ok;
  record(s, it.key, it.ch === 1); saveState(s); save(); document.activeElement?.blur?.(); question(s, true); showFb();
}

// ---------- otázka ----------
const segs = () => T.items.length > 40 ? `<div class="bar"><i style="width:${answered() / T.items.length * 100}%"></i></div>`
  : `<div class="segs" aria-hidden="true">${T.items.map((x, j) => `<i class="${x.ch === null ? "" : !x.done ? "an" : x.ch === x.ci ? "ok" : "bad"}${j === T.i ? " cur" : ""}"></i>`).join("")}</div>`;
const MODEKB = { num: "numeric", dec: "decimal", int: "numeric", decint: "decimal" };
const field = (it, f, j, shown) => {
  const v = it.val[j], ok = shown && !!it.v?.per[j], cls = shown ? (ok ? " ok" : " bad") : "", pm = /int$/.test(f.k || "");
  const box = f.opts ? `<span class="seg" role="group" aria-label="${esc(f.l)}">${f.opts.map(o => `<button data-do="fopt" data-j="${j}" data-v="${esc(o)}" aria-pressed="${v === o}" ${shown ? "disabled" : ""}>${esc(o)}</button>`).join("")}</span>`
    : `<span><input id="f${j}" data-f="${j}" value="${esc(v)}" inputmode="${MODEKB[f.k] || "text"}" autocomplete="off" autocorrect="off" autocapitalize="${f.k === "hex" ? "characters" : "off"}" spellcheck="false" enterkeyhint="${j < it.fill.length - 1 ? "next" : "done"}" ${shown ? "disabled" : ""}>${pm && !shown ? `<button class="pm" data-do="pm" data-j="${j}" tabindex="-1" aria-label="Změnit znaménko">±</button>` : ""}</span>`;
  return `<div class="fld${cls}${f.opts && f.opts.join("").length > 22 ? " wide" : ""}"><label${f.opts ? "" : ` for="f${j}"`}>${fmt(f.l)}</label>${box}${shown && !ok ? `<em>${esc(f.ok)}</em>` : ""}</div>`;
};
function feedback(s, it) {
  const ok = it.ch === it.ci, learn = s.chapters.some(c => c.k === it.t), n = it.fill && it.lay !== "alg" && !(it.gr?.f === "kod" && !it.gr.od) ? it.v.per.filter(Boolean).length : 0;
  const head = ok ? "Správně" : it.fill ? (it.lay === "alg" ? (filled(it) ? "Tohle ještě nevychází" : "Takhle by to šlo") : !filled(it) ? "Takhle se to počítá" : n ? `Správně ${n} ${it.fill.length < 5 ? "ze" : "z"} ${it.fill.length}` : "Špatně") : `Špatně, správně je ${"ABCD"[it.ci]}`;
  return `<div class="fb ${ok ? "ok" : "bad"}" role="status"><h2>${head}</h2>
    ${it.fill && filled(it) ? ul.vada(it) : ""}${it.ex ? `<p>${fmt(it.ex)}</p>` : ""}${it.fill ? ul.reseni(it) : ""}${it.fill && ul.jdeKrokovat(it) && !it.kr ? `<button class="golink" data-do="krok">${ic("next")}<span>Projít krok za krokem</span></button>` : ""}${it.fill && extraZero(it) ? `<p>Na Moodlu piš výsledek bez nul na začátku.</p>` : ""}${it.work ? `<pre class="code">${esc(it.work)}</pre>` : ""}
    ${!ok && learn ? `<a class="golink" href="#/s/${s.id}/learn/${it.t}">${glyphOf(s, it.t)}<span>Otevřít v zápiscích</span></a>` : ""}</div>`;
}
const isShown = it => !!it.done;
function bar() {
  const it = T.items[T.i], last = T.i === T.items.length - 1, shown = isShown(it), chk = it.fill && T.hned && !shown, has = chk && filled(it);
  const tip = it.lay === "alg" && !shown ? (ul.pise(it) ? "Ctrl + Enter zkontroluje" : "") : chk ? "Enter zkontroluje" : !T.hned && !shown ? (it.fill ? "Enter jde dál" : "A až D vybere, Enter jde dál") : shown ? "Enter pokračuje" : "Odpověz klávesou A až D";
  put($("#act"), `${shown || !it.fill ? "" : ul.lista(it)}<div><p>${tip}</p><button class="btn sq" data-do="prev" aria-label="Předchozí otázka" ${T.i ? "" : "disabled"}>${ic("prev")}</button>
    ${chk ? `<button class="btn${has ? " main" : ""}" style="flex:1" data-do="check">${has ? "Zkontrolovat" : it.lay === "alg" ? "Nevím, ukaž řešení" : "Nevím, ukaž postup"}</button>` : `<button class="btn main" data-do="next" ${!T.hned || shown ? "" : "disabled"}>${last ? (T.exam ? "Odevzdat" : "Vyhodnotit") : "Další"}</button>`}</div>`);
}
export function question(s, keep) {
  const it = T.items[T.i], n = T.items.length, shown = isShown(it);
  const cls = j => !shown ? (j === it.ch ? " sel" : "") : j === it.ci ? " ok" : j === it.ch ? " bad" : " dim";
  $$("#view [data-w]").forEach(x => x.remove()); ul.nastavUkol(it);
  screen(`<header class="qtop"><button class="ib" data-do="quit" aria-label="Ukončit test">${ic("x")}</button>${segs()}<b>${T.end ? clock() : `${T.i + 1} z ${n}`}</b></header>
    <div class="qt"><span>${T.exam && !T.hned ? `Otázka ${T.i + 1} z ${n}` : `${glyphOf(s, it.t)}<em>${esc(it.z || topic(s, it.t).n)}</em>`}</span>${vypinac(T.hned, "hned", "Vyhodnotit hned")}</div>
    <h1 class="q">${fmt(it.q)}</h1>${it.code ? code(it.code) : ""}${it.fig ? `<div class="qfig sklo">${it.fig}</div>` : ""}
    ${it.fill ? ul.telo(it, shown, field)
      : `<div class="opts">${it.opts.map((o, j) => `<button class="opt${it.mono ? " mono" : ""}${cls(j)}" data-do="opt" data-j="${j}" ${shown ? "disabled" : ""} ${!T.hned && !shown ? `aria-pressed="${j === it.ch}"` : ""}><i>${"ABCD"[j]}</i><span>${fmt(o)}</span>${shown && j === it.ci ? ic("check") : shown && j === it.ch ? ic("x") : ""}</button>`).join("")}</div>`}
    ${shown ? feedback(s, it) : ""}`, { title: "Test", solo: true, cls: it.lay === "alg" ? "sirsi" : "", keep, h: T.exam && !T.hned ? null : hue(s, it.t) });
  bar(); if (it.kr) mount($("#view")); if (it.lay === "alg") ul.usad();
  if (it.fill && !shown && !keep && matchMedia("(hover:hover) and (pointer:fine)").matches) $("#f0")?.focus({ preventScroll: true });
}
const showFb = () => { const fb = $(".fb"); if (!fb) return; const r = fb.getBoundingClientRect(), k = innerWidth < 900 && $(".sklad"), a = (k || $("#act")).getBoundingClientRect(); if (r.bottom > a.top - 10) scrollBy({ top: Math.min(r.bottom - a.top + 24, r.top - 90), behavior: calm() ? "auto" : "smooth" }); };
export function pick(s, j) {
  const it = T && T.items[T.i]; if (!it || !it.opts || T.done || j >= it.opts.length || it.done) return;
  it.ch = j;
  if (T.hned) { it.done = true; record(s, it.key, j === it.ci); saveState(s); }
  save(); question(s, true); showFb();
}
// přehození uprostřed testu: zapnout = co už je zodpovězené, se hned vyhodnotí; vypnout = další odpovědi počkají na konec
export function prehod(s) {
  if (!T || T.done) return; T.hned = !T.hned; if (druh()) setMode({ [druh()]: T.hned });
  const ted = T.items[T.i]; for (const it of T.items) if (!it.done) { if (!T.hned) { if (it.fill) it.ch = filled(it) ? -1 : null; } else if (it.fill && it === ted) it.ch = null; else if (it.ch !== null) vyhodnot(s, it); }
  saveState(s); save(); question(s, true); if (T.hned) showFb();
}
function vyhodnot(s, it) { if (it.fill) { it.v = verdict(it); it.ch = +it.v.ok; } it.done = true; record(s, it.key, it.ch === it.ci); }
export function step(s, d) {
  if (!T || T.done) return;
  if (d < 0) { if (!T.i) return; T.i--; }
  else {
    if (T.hned && !isShown(T.items[T.i])) return;
    if (T.i === T.items.length - 1) return T.items.every(isShown) ? finish(s) : submit();
    T.i++;
  }
  save(); question(s);
}
const forget = () => { const b = store.get("biflovna.last", null); if (b && /\/test$/.test(b.h)) store.del("biflovna.last"); };
function finish(s) {
  T.done = true; T.fin = Date.now(); stopClock(); save();
  if (T.name === "test" || T.name === "zkouska") addHist(s, { d: T.fin, n: T.items.length, s: score(), e: T.exam ? 1 : 0, t: T.exam ? Math.round((T.fin - T.at) / 1000) : 0 });
  forget(); go(`#/s/${s.id}/result`, true);
}
export const score = () => T.items.filter(x => x.ch === x.ci).length;
export async function submit(timeUp) {
  const s = SUBJECTS.find(x => T && x.id === T.sid); if (!s || T.done) return;
  if (!timeUp) {
    const rest = T.items.length - answered();
    if (!(await ask(T.exam ? "Odevzdat zkoušku?" : "Vyhodnotit test?", rest ? `Bez odpovědi ${rest >= 2 && rest <= 4 ? "zůstávají" : "zůstává"} ${plural(rest, "otázka", "otázky", "otázek")}. Počítají se jako chyba.` : "Potom už odpovědi nepůjde změnit.", T.exam ? "Odevzdat" : "Vyhodnotit")) || !T || T.done) return;
  }
  for (const it of T.items) if (!it.done) { if (it.ch !== null) vyhodnot(s, it); else { it.done = true; if (it.fill) it.v = { ok: false, per: it.fill.map(() => false) }; } }   // do statistik jdou jen otázky s odpovědí
  saveState(s);
  if (timeUp) { if ($("#dlg").open) $("#dlg").close(""); toast("Čas vypršel, zkouška je odevzdaná"); }
  finish(s);
}
export async function quit(s) {
  if (answered() && !(await ask("Ukončit test?", !T.items.some(isShown) ? "Test se zahodí a nic se z něj neuloží." : "Odpovědi, které už máš, ve statistikách zůstanou.", "Ukončit"))) return;
  const back = T && T.back; drop(); forget();
  go(back || `#/s/${s.id}`, true);
}

// ---------- výsledek ----------
export function result(s) {
  const n = T.items.length, ok = score(), p = Math.round(ok / n * 100), bad = T.items.filter(x => x.ch !== x.ci), good = T.items.filter(x => x.ch === x.ci), none = T.items.filter(x => x.ch === null).length;
  const h = hist(s).slice(-6, -1), avg = h.length ? Math.round(h.reduce((a, r) => a + r.s / r.n * 100, 0) / h.length) : null, d = avg === null || !/^(test|zkouska)$/.test(T.name) ? 0 : p - avg;
  const by = {}; T.items.forEach(x => { const b = by[x.t] ||= { o: 0, n: 0 }; b.n++; if (x.ch === x.ci) b.o++; });
  const bezKroku = h => h.replace(/ id="f\d+"| for="f\d+"/g, ""); T.items.forEach(x => { delete x.kr; });
  const table = x => `<table><tr><th></th><th>ty</th><th>správně</th></tr>${x.fill.map((f, j) => `<tr><td>${fmt(f.l)}</td><td class="${x.v?.per[j] ? "yes" : "no"}">${esc(x.val[j] || "–")}</td><td>${esc(f.ok)}</td></tr>`).join("")}</table>`;
  const item = x => `<div class="er"><p class="note">${esc(x.z || topic(s, x.t).n)}</p><h3>${fmt(x.q)}</h3>${x.code ? code(x.code) : ""}${x.fig && x.ch !== x.ci ? `<div class="qfig">${x.fig}</div>` : ""}
    ${x.lay || x.alg ? bezKroku(ul.telo(x, true, field)) + (x.ch !== x.ci ? ul.vada(x) + bezKroku(ul.reseni(x)) : "") : x.fill ? table(x).replaceAll('class="yes"', 'style="color:var(--ok)"').replaceAll('class="no"', 'style="color:var(--bad)"') : `${x.ch === x.ci ? "" : x.ch === null ? `<p class="none">bez odpovědi</p>` : `<p class="no${x.mono ? " mono" : ""}">${fmt(x.opts[x.ch])}</p>`}<p class="yes${x.mono ? " mono" : ""}">${fmt(x.opts[x.ci])}</p>`}
    ${x.ex ? `<p class="ex">${fmt(x.ex)}</p>` : ""}${x.work && x.ch !== x.ci ? `<pre class="code">${esc(x.work)}</pre>` : ""}</div>`;
  const C = 2 * Math.PI * 42, note = [d ? `O ${Math.abs(d)} % ${d > 0 ? "lepší" : "horší"} než tvůj průměr` : "", none ? `bez odpovědi ${none}` : "", T.exam ? `čas ${time(Math.round((T.fin - T.at) / 1000))}${T.limit ? " z " + time(T.limit) : ""}` : ""].filter(Boolean).join(", ");
  const back = T.back || `#/s/${s.id}`;
  screen(`<nav class="top keep" aria-label="Zpět"><a class="back" href="${back}">${ic("prev")}<span>${T.name === "chapter" ? "Zápisky" : esc(s.name)}</span></a></nav>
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
// úlohy jednoho druhu; čísla jsou pokaždé jiná, takže se druhy můžou opakovat
export function doTask(s, k) { const u = s.tasks.find(x => x.k === k); if (!u) return; const n = u.n1 || 8, list = choose(s, u.pool, Math.min(n, u.pool.length)); while (list.length < Math.min(n, 6)) list.push(...choose(s, u.pool, Math.min(6 - list.length, u.pool.length))); start(s, list, { name: "uloha", back: `#/s/${s.id}` }); if (T) { T.uloha = k; save(); } }
const naber = (s, pool, n) => { const L = []; while (L.length < n && pool.length) L.push(...choose(s, pool, Math.min(n - L.length, pool.length))); return L; };      // čísla jsou pokaždé jiná, druhy se můžou opakovat
export function doZkouska(s) { const z = zkKusy(s); start(s, [...s.tasks.flatMap(u => naber(s, u.pool, z[u.k])), ...choose(s, poolOf(s), z.abcd)], { exam: true, name: "zkouska" }); }
export const doAgain = s => T.name === "zkouska" ? doZkouska(s) : T.name === "uloha" ? doTask(s, T.uloha) : T.name === "chapter" ? doChapter(s, T.items[0].t, T.gen) : doStart(s, T.exam);
// procvičení jedné kapitoly; příklady se s novými čísly opakují, dokud jich není deset
export function doChapter(s, k, gen) {
  let list = s.pool.filter(e => e.t === k && (!gen || e.g));
  if (gen) { const g = list; list = []; while (list.length < 10 && g.length) list.push(...shuffle(g)); list = list.slice(0, 10); } else list = choose(s, list, 20);
  start(s, list, { name: "chapter", back: `#/s/${s.id}/learn/${k}` }); if (T) { T.gen = !!gen; save(); }
}
export const setCount = d => { const i = Math.max(0, Math.min(COUNTS.length - 1, COUNTS.indexOf(CNT) + d)); store.set("biflovna.count", CNT = COUNTS[i]); };
export const setMode = m => { Object.assign(MODE, m); store.set("biflovna.mode", MODE); };

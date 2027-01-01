// Start: cesty (#/…), levý sloupec na počítači, klepnutí a klávesy.
import { $, $$, esc, ic, put, hue, SUBJECTS, addSubject, setGens, sortSubjects, go, state, saveState, topic, store, closeSheet, initSheet } from "./jadro.js";
import { GEN } from "./priklady.js";
import { ULOHY } from "./algoritmy.js";
import { vloz, novyRadek, usad } from "./ulohy.js";
import { glyphOf } from "./znaky.js";
import { W } from "./hra.js";
import { home, refreshNews } from "./domu.js";
import { subject, progress } from "./predmet.js";
import { welcome, prelij } from "./uvitani.js";
import { hlidejKlavesnici, ukazRadek } from "./klavesnice.js";
import { PLATFORM, HOSTED, tint } from "./platforma.js";
import * as test from "./test.js";
import * as notes from "./zapisky.js";
import * as sem from "./seminare.js";
import * as set from "./nastaveni.js";
import * as upd from "./aktualizace.js";

// #/                     úvod                #/nastaveni          nastavení, verze, novinky
// #/s/<id>               předmět             #/s/<id>/test|result běžící test, výsledek
// #/s/<id>/learn/<k>     kapitola            #/s/<id>/sem/<n>     seminář
let S = null, where = {};
function route(keep) {
  const [, a, id, sub, arg] = location.hash.split("/"), from = where.sub;
  if (!keep) { if ($("#sheet").open) $("#sheet").close(); if ($("#dlg").open) $("#dlg").close(""); }
  if (a === "nastaveni" || a === "updates") { S = null; where = { sub: "set" }; set.settings(keep); if (a === "updates") $("#nove").scrollIntoView(); return bars(); }
  S = a === "s" ? SUBJECTS.find(x => x.id === id) || null : null;
  if (!S) { if (a) return go("#/", true); where = {}; home(keep); return bars(); }
  where = { sub: sub || "subject", arg };
  if (sub === "test" || sub === "result") {
    if (!test.T || test.T.sid !== S.id) return go(`#/s/${id}`, true);
    if (test.T.done !== (sub === "result")) return go(`#/s/${id}/${test.T.done ? "result" : "test"}`, true);
    if (sub === "test") test.question(S, keep); else test.result(S);
  }
  else if (sub === "learn" && arg && S.chapters.some(c => c.k === arg)) notes.chapter(S, arg, from);
  else if (sub === "sem" && S.seminars && S.seminars.some(m => String(m.n) === arg)) sem.detail(S, arg);
  else if (sub) return go(`#/s/${id}`, true);
  else subject(S, keep);
  bars();
}
function bars() {                                      // levý sloupec na počítači: kapitoly otevřeného předmětu, jinak předměty
  const cur = (on, x) => on ? `aria-current="${x}"` : ""; let g = null;
  const list = S ? `<a class="hd" href="#/s/${S.id}" ${cur(where.sub === "subject", "page")}><span class="gr">${esc(S.name)}</span></a>`
      + S.chapters.map(({ k }) => { const t = topic(S, k), h = S.groups && t.g !== g ? `<div class="grp">${esc(S.groups[g = t.g] || "")}</div>` : ""; return `${h}<a data-h="${hue(S, k)}" href="#/s/${S.id}/learn/${k}" ${cur(where.sub === "learn" && where.arg === k, "page")}>${glyphOf(S, k)}<span class="gr">${esc(t.n)}</span></a>`; }).join("")
      + (S.seminars && S.seminars.length ? `<div class="grp">Semináře</div>` + S.seminars.map(m => `<a href="#/s/${S.id}/sem/${m.n}" ${cur(where.sub === "sem" && where.arg === String(m.n), "page")}><span class="gr">${esc(m.n)}. ${esc(m.title)}</span></a>`).join("") : "")
    : SUBJECTS.map(x => `<a href="#/s/${x.id}"><span class="gr">${esc(x.name)}</span></a>`).join("");
  put($("#side"), `<a class="brand" href="#/"><span class="rib"></span>Biflovna</a>${list}<span class="gap"></span><a href="#/nastaveni" ${cur(where.sub === "set", "page")}>${ic("gear")}<span class="gr">Nastavení</span></a>`);
  const on = $("#side a[aria-current]"); if (on && on.offsetParent) { const p = $("#side"), y = on.offsetTop; if (y < p.scrollTop + 40 || y > p.scrollTop + p.clientHeight - 80) p.scrollTop = y - p.clientHeight / 2; }
  upd.stitek(); notes.onScroll(); tint(document.documentElement.dataset.theme === "light", !S && !where.sub);
}

// ---------- klepnutí ----------
const offTopics = f => { f(state(S).off); saveState(S); test.options(S); };
const DO = {
  "sheet-x": closeSheet,
  update: () => upd.runUpdate(), check: () => where.sub === "set" ? upd.check() : test.check(S),
  start: async () => { test.doStart(S); }, exam: () => test.doStart(S, true), wrong: () => test.doWrong(S), retry: () => test.doRetry(S), again: () => test.doAgain(S), resume: () => go(`#/s/${S.id}/test`),
  tab: b => { store.set("biflovna.tab", b.dataset.v); subject(S, true); },
  opts: () => test.options(S), progress: () => progress(S),
  cnt: b => { test.setCount(+b.dataset.v); test.options(S); }, what: b => { test.setMode({ what: b.dataset.v }); test.options(S); }, per: b => { test.setMode({ per: +b.dataset.v }); test.options(S); },
  topic: b => offTopics(off => off.has(b.dataset.v) ? off.delete(b.dataset.v) : off.add(b.dataset.v)),
  "topic-g": b => offTopics(off => { const ks = Object.keys(S.topics).filter(k => String(topic(S, k).g ?? "") === b.dataset.v), on = ks.every(k => !off.has(k)); ks.forEach(k => on ? off.add(k) : off.delete(k)); }),
  opt: b => test.pick(S, +b.dataset.j), fopt: b => test.choice(S, +b.dataset.j, b.dataset.v), pm: b => test.flipSign(S, +b.dataset.j),
  next: () => test.step(S, 1), prev: () => test.step(S, -1), quit: () => test.quit(S),
  ...Object.fromEntries(Object.entries(test.TAH).map(([k, f]) => [k, b => f(S, b)])), vzdat: () => test.check(S, true), uloha: b => test.doTask(S, b.dataset.v), zkouska: () => test.doZkouska(S), hned: () => test.prehod(S), "hned-test": b => { test.setMode({ hnedTest: b.getAttribute("aria-checked") !== "true" }); test.options(S); }, "hned-zk": b => { test.setMode({ hnedZk: b.getAttribute("aria-checked") !== "true" }); $("#sheet").open ? (S.tasks.length ? test.zkOptions : test.options)(S) : route(true); }, "zk-opts": () => test.zkOptions(S), "zk-n": b => { test.zkNastav(S, b.dataset.v); test.zkOptions(S); },
  znak: b => { const f = document.activeElement?.dataset?.f !== undefined ? document.activeElement : POSLEDNI?.isConnected ? POSLEDNI : $("[data-f]"); if (f) vloz(f, b.dataset.v); },
  chapter: b => test.doChapter(S, b.dataset.v), drill: b => test.doChapter(S, b.dataset.v, true),
  verze: () => upd.novaVerze(), kam: b => notes.kam(b.dataset.v),
  pdf: () => notes.pdfSheet(S), "pdf-all": () => notes.pdfToggle(S), "pdf-k": b => notes.pdfToggle(S, b.dataset.v), "pdf-go": () => notes.pdfGo(S),
  theme: b => prelij(() => { localStorage.setItem("biflovna.theme", JSON.stringify(b.dataset.v)); set.applyLook(); set.settings(true); }),
  font: b => { localStorage.setItem("biflovna.font", b.dataset.v); set.applyLook(); set.settings(true); },
  backup: () => set.backup(), import: () => { $("#impFile").value = ""; $("#impFile").click(); }, wipe: b => set.wipe(b.dataset.id),
};
// lišta znaků je vidět jen při psaní a klepnutí na ni nesmí sebrat políčku kurzor
let POSLEDNI = null;
document.addEventListener("focusin", e => { const psani = e.target.dataset?.f !== undefined; if (psani) POSLEDNI = e.target; document.body.classList.toggle("pise", psani); });
document.addEventListener("focusout", () => document.body.classList.remove("pise"));
for (const t of ["pointerdown", "mousedown"]) document.addEventListener(t, e => { if (e.target.closest?.(".klav")) e.preventDefault(); });
document.addEventListener("click", e => {
  const f = e.target.closest("[data-find]"); if (f) notes.setFind(!!f.dataset.find);
  const b = e.target.closest("[data-do]"); if (b && !b.disabled) return DO[b.dataset.do]?.(b);
  if (e.target.id === "dlgOk") return $("#dlg").close("ok");
  if (e.target.id === "dlgNo" || e.target.id === "dlg") return $("#dlg").close("");
  const img = e.target.closest(".sf img"); if (img) sem.openImg(img);
});
let lqT = 0;
document.addEventListener("input", e => {
  if (e.target.id === "lq") { clearTimeout(lqT); lqT = setTimeout(() => S && notes.search(S, e.target.value), 90); }
  else if (e.target.dataset.f !== undefined) { test.typed(S, +e.target.dataset.f, e.target.value); if (e.target.nodeName === "TEXTAREA") e.target.rows = Math.max(9, e.target.value.split("\n").length + 1); ukazRadek(); }
});
document.addEventListener("change", e => { if (e.target.id === "impFile" && e.target.files[0]) set.restoreBackup(e.target.files[0]); });
document.addEventListener("keydown", e => {
  const t = e.target; if (t.nodeName === "TEXTAREA") { if (e.key === "Enter") { e.preventDefault(); e.ctrlKey ? (test.T.hned ? test.check(S) : test.step(S, 1)) : novyRadek(t); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey || $("dialog[open]")) return;
  const it = where.sub === "test" && test.T && test.T.items[test.T.i];
  if (t.id === "lq") { if (e.key === "Escape") { t.value = ""; notes.search(S, ""); } else if (e.key === "Enter") { e.preventDefault(); t.blur(); } return; }
  if (t.dataset && t.dataset.f !== undefined) {        // Enter: další prázdné pole, po posledním kontrola
    if (e.key !== "Enter") return; e.preventDefault();
    const n = $$("[data-f]").find(x => !x.value.trim()); if (n && t.value.trim()) return n.focus();
    return !test.T.hned ? test.step(S, 1) : t.value.trim() ? test.check(S) : undefined;
  }
  if (t.matches?.("input")) return;
  if (t.matches?.(".sf img") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return sem.openImg(t); }
  if (it && $("#act button")) {
    const i = "ABCD1234".indexOf(e.key.toUpperCase());
    if (i >= 0 && e.key.length === 1) { e.preventDefault(); test.pick(S, i % 4); }
    else if ((e.key === "Enter" && !t.closest("button,a")) || e.key === "ArrowRight") { e.preventDefault(); $("#act [data-do=check]") ? e.key === "Enter" && test.check(S) : test.step(S, 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); test.step(S, -1); }
  } else if (where.sub === "subject" && e.key === "/" && $("#lq")) { e.preventDefault(); $("#lq").focus(); }
  else if (where.sub === "learn" && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !t.closest("pre,.tw,.w,svg")) notes.move(e.key === "ArrowRight" ? 1 : -1);
});
addEventListener("scroll", notes.onScroll, { passive: true });
addEventListener("scroll", () => { if ($(".sklad")) requestAnimationFrame(usad); }, { passive: true }); addEventListener("resize", usad);
addEventListener("hashchange", () => route());
addEventListener("redraw", () => { if (where.sub === "subject") { subject(S, true); } });
// Zpět na Androidu: nejdřív zavře, co je otevřené, pak o stránku zpátky; na úvodu vrátí false a okno se schová
window.__back = () => {
  const d = [$("#lb"), $("#dlg"), $("#sheet")].find(x => x.open);
  if (d) { if (d.id === "sheet") closeSheet(); else d.close(""); return true; }
  if (!S && !where.sub) return false;
  if (history.length > 1) history.back(); else go("#/", true);
  return true;
};
// klávesnice telefonu zakryje spodek stránky: lišta s tlačítkem vyjede nad ni
hlidejKlavesnici();

// ---------- start ----------
setGens({ ...GEN, ...ULOHY });
(window.__OBSAH || []).forEach(addSubject); sortSubjects();
if (navigator.standalone) document.documentElement.classList.add("ios-app");
upd.loadCached(); set.applyLook(); test.loadPrefs(); test.restore(); initSheet(); sem.initImg();
upd.listen(() => { refreshNews(); upd.ohlas(); set.refreshVersion(); if (where.sub === "set" && upd.NET.v) set.settings(true); }, () => { if (where.sub !== "test") route(true); });
if (!__UKAZKA__) upd.poAktualizaci(); usad(); route(); welcome(); upd.initUpdates();
if (!__UKAZKA__ && HOSTED && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
window.__biflovna = { SUBJECTS, test, GEN: { ...GEN, ...ULOHY }, W, PLATFORM, $$ };   // pro kontroly

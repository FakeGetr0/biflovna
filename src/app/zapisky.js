// Zápisky: kapitola s ukázkami, seznam kapitol, hledání po větách a uložení do PDF.
import { $, $$, calm, SUBJECTS, esc, ic, nb, fold, plural, cpp, store, topic, hue, bookmark, screen, sheet, toast, top } from "./jadro.js";
import { glyphOf } from "./znaky.js";
import { algSvg } from "./diagram.js";
import { mount } from "./hra.js";
import { barvy } from "./zapis.js";
import "./hra-cisla.js";
import "./hra-pocasi.js";
import "./hra-program.js";
import "./hra-site.js";
import "./hra-cesty.js";
import "./hra-zkus.js";
import { ozivTabulky } from "./tabulka.js";
import * as test from "./test.js";
import { saveFile } from "./platforma.js";

const url = (s, k) => `#/s/${s.id}/learn/${k}`;
const readKey = s => "biflovna.read." + s.id;

// ---------- seznam kapitol: znak v barvě kapitoly, jméno a háček, když je přečtená ----------
export function toc(s) {
  const read = store.get(readKey(s), null), done = store.get("biflovna.done." + s.id, {}), by = new Map(); for (const { k } of s.chapters) { const g = topic(s, k).g ?? ""; if (!by.has(g)) by.set(g, []); by.get(g).push(k); }
  const open = [...by].find(([, ks]) => ks.includes(read))?.[0] ?? [...by][0]?.[0];
  return [...by].map(([g, ks]) => `<details class="fold" ${g === open ? "open" : ""}><summary><span class="gr">${esc(s.groups?.[g] || "Kapitoly")}</span><small>${ks.length}</small>${ic("down")}</summary><div>${ks.map(k => `<a class="row chap${k === read ? " now" : ""}" data-h="${hue(s, k)}" href="${url(s, k)}"><span class="tile">${glyphOf(s, k)}</span><span class="gr">${esc(topic(s, k).n)}${topic(s, k).o ? `<small>${esc(topic(s, k).o)}</small>` : ""}</span>${done[k] ? ic("check") : ""}</a>`).join("")}</div></details>`).join("");
}

// ---------- hledání: bez diakritiky, po větách a buňkách ----------
let QUERY = "", FIND = "";
function index(s) {
  return s.idx ||= s.chapters.flatMap(({ k, el }) => $$("h3,li,p,td,pre,figcaption,.cmp strong,.grid2>div", el)
    .filter(b => !b.querySelector("li,p,td")).map(b => { const t = b.textContent.replace(/\s+/g, " ").trim(); return { k, t, f: fold(t) }; }).filter(x => x.t));
}
const cut = (x, q) => {                                // úryvek kolem nálezu se zvýrazněním
  const i = x.f.indexOf(q); if (i < 0 || x.f.length !== x.t.length) return esc(x.t.slice(0, 120));
  let a = Math.max(0, i - 46); const b = Math.min(x.t.length, i + q.length + 74);
  if (a) a = x.t.indexOf(" ", a) + 1; if (a > i) a = i;
  return (a ? "… " : "") + esc(x.t.slice(a, i)) + `<mark>${esc(x.t.slice(i, i + q.length))}</mark>` + esc(x.t.slice(i + q.length, b)) + (b < x.t.length ? " …" : "");
};
export function search(s, raw) {
  const q = fold(raw.trim()), box = $("#lr"); if (!box) return;
  if (q.length < 2) { QUERY = ""; box.innerHTML = toc(s); return; }
  QUERY = raw.trim();
  const by = new Map();
  for (const { k } of s.chapters) if (fold(topic(s, k).n).includes(q)) by.set(k, []);
  let n = 0; for (const x of index(s)) if (x.f.includes(q)) { n++; if (!by.has(x.k)) by.set(x.k, []); by.get(x.k).push(x); }
  box.innerHTML = by.size ? `<p class="note" style="padding:12px 0 4px">${n ? plural(n, "nález", "nálezy", "nálezů") : "Jen v názvu kapitoly"}</p>` + [...by].map(([k, h]) => `<a class="row chap" data-h="${hue(s, k)}" href="${url(s, k)}" data-find="${h.length ? 1 : ""}"><span class="tile">${glyphOf(s, k)}</span><span class="gr">${esc(topic(s, k).n)}</span><span class="v num">${h.length || ""}</span></a>${h.slice(0, 3).map(x => `<a class="hit" href="${url(s, k)}" data-find="1">${cut(x, q)}</a>`).join("")}`).join("")
    : `<p class="note" style="padding:20px 0">V zápiscích nic takového není. Zkus jen začátek slova.</p>`;
}
export const setFind = on => { FIND = on ? QUERY : ""; };
function markIn(root, q) {                             // zvýrazní nálezy v otevřené kapitole a vrátí první
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, n => n.parentNode.closest(".w,svg") ? 2 : 1), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const f = fold(n.nodeValue); if (f.length !== n.nodeValue.length) continue;
    const at = []; for (let p = f.indexOf(q); p >= 0; p = f.indexOf(q, p + q.length)) at.push(p);
    for (const p of at.reverse()) { const mid = n.splitText(p); mid.splitText(q.length); const m = document.createElement("mark"); mid.replaceWith(m); m.append(mid); m.dataset.hit = 1; }
  }
  return $("mark[data-hit]", root);
}

// ---------- kapitola ----------
export function dress(root) {                          // úpravy HTML zápisků pro obrazovku (stejný obsah jde i do PDF)
  $$("table", root).forEach(t => { const w = document.createElement("div"); w.className = "tw"; t.replaceWith(w); w.append(t); });
  $$("pre.code", root).forEach(p => { if (p.classList.contains("cpp")) p.innerHTML = cpp(p.textContent.replace(/^\n/, "")); if (p.classList.contains("alg")) { p.classList.remove("alg"); p.innerHTML = barvy(p.textContent.replace(/^\n/, "")); } p.tabIndex = 0; });
  $$("[data-alg]", root).forEach(f => f.insertAdjacentHTML("afterbegin", algSvg(f.dataset.alg)));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts = []; while (w.nextNode()) texts.push(w.currentNode);
  for (const n of texts) {                             // nic nezůstane viset na konci řádku
    if (n.parentNode.closest("pre,code,svg")) continue; const t = nb(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
    if (t.includes("Wi-Fi")) n.replaceWith(...t.split(/(Wi-Fi)/).filter(Boolean).map(x => { if (x !== "Wi-Fi") return x; const e = document.createElement("span"); e.className = "nw"; e.textContent = x; return e; }));
  }
  ozivTabulky(root); mount(root);
  return root;
}
// Kapitola je jedno plynulé čtení. Dělí se na části jen kvůli rozestupům, odkrývání a rychlým otázkám mezi nimi.
function split(doc) {
  const list = []; let cur = null;
  for (const n of [...doc.childNodes]) {
    if (n.nodeType === 3 && !n.nodeValue.trim()) { n.remove(); continue; }
    const demo = n.nodeType === 1 && n.dataset.t;      // ukázka s data-t má vlastní obrazovku
    if (!cur || demo || n.nodeName === "H3") { cur = document.createElement("section"); cur.className = "part"; list.push(cur); }
    if (demo) { const h = document.createElement("h3"); h.textContent = demo.replace(/^Vyzkoušej: (.)/, (_, a) => a.toUpperCase()); cur.append(h); }
    cur.append(n);
  }
  if (list.length > 1 && !$("p,table,pre,ul,ol,.cmp,h3", list[0])) { list[1].append(...list[0].childNodes); list.shift(); }
  doc.replaceChildren(...list); return list;
}
// přehled částí hned pod úvodem; klepnutím se na část skočí
function prehled(uvod, list) {
  const casti = list.filter(p => $("h3", p)); if (casti.length < 3) return; const n = document.createElement("nav"); n.className = "mapa"; n.setAttribute("aria-label", "Části kapitoly");
  n.innerHTML = casti.map((p, i) => `<button data-do="kam" data-v="${i}"><span>${$("h3", p).innerHTML}</span>${ic("down")}</button>`).join(""); casti.forEach((p, i) => { p.dataset.cast = i; }); uvod.after(n);
}
export const kam = i => { const p = $(`[data-cast="${i}"]`); if (!p) return; $$(".part.ceka").forEach(x => x.classList.remove("ceka")); scrollTo({ top: p.getBoundingClientRect().top + scrollY - 76, behavior: calm() ? "auto" : "smooth" }); };
export const move = d => { const [, , id, , k] = location.hash.split("/"), s = SUBJECTS.find(x => x.id === id); if (s) neighbour(s, k, d); };
let OKO = null;                                        // části pod okrajem obrazovky se odkryjí, až k nim dojdeš
function odkryvej(list) {
  OKO?.disconnect(); if (calm() || !window.IntersectionObserver) return;
  OKO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove("ceka"); OKO.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  for (const p of list) if (p.getBoundingClientRect().top > innerHeight) { p.classList.add("ceka"); OKO.observe(p); }
}
export function chapter(s, k, from) {
  const i = s.chapters.findIndex(c => c.k === k); if (i < 0) return false;
  const t = topic(s, k), prev = s.chapters[i - 1], next = s.chapters[i + 1], nQ = s.pool.filter(e => e.t === k && !e.g).length, nG = s.pool.filter(e => e.t === k && e.g).length;
  const back = test.running(s) ? ["test", "Zpět do testu"] : from === "result" && test.T && test.T.sid === s.id ? ["result", "Na výsledek"] : null;
  screen(`${top(`#/s/${s.id}`, s.name, back ? `<a class="btn sm" href="#/s/${s.id}/${back[0]}">${back[1]}</a>` : "", true)}<div class="cteni" aria-hidden="true"></div>
    <header class="ch"><span class="velky" aria-hidden="true">${glyphOf(s, k)}</span><span class="tile">${glyphOf(s, k)}</span><h1>${esc(t.n)}</h1></header>
    <div class="doc" id="doc"></div>
    <footer class="end">
      <div class="go">${nQ ? `<button class="btn main" data-do="chapter" data-v="${k}">Test z kapitoly</button>` : ""}${nG ? `<button class="btn${nQ ? "" : " main"}" data-do="drill" data-v="${k}">${nQ ? "Počítat příklady" : "Procvičit na úlohách"}</button>` : ""}</div>
      ${next ? `<a class="dalsi" data-h="${hue(s, next.k)}" href="${url(s, next.k)}"><span class="tile">${glyphOf(s, next.k)}</span><span class="gr"><small>Další kapitola</small>${esc(topic(s, next.k).n)}</span>${ic("next")}</a>` : ""}${prev ? `<a class="zpet1" href="${url(s, prev.k)}">${ic("prev")}${esc(topic(s, prev.k).n)}</a>` : ""}
    </footer>`, { title: t.n, cls: "read", h: hue(s, k) });
  const doc = $("#doc"); doc.append(...s.chapters[i].el.cloneNode(true).childNodes); const list = split(doc);
  const nova = $(".uvod", doc); if (nova) { prehled(nova, list); const t = $(".tahak", doc); if (t && nQ > 3 && !$("[data-w=zkus]", doc)) { const q = document.createElement("div"); q.dataset.w = "otazka"; q.dataset.p = `${s.id}|${k}|0`; t.before(q); } } if (nQ > 3 && !nova) for (const [n, at] of [...(list.length > 3 ? [[0, list[Math.floor(list.length / 2) - 1]]] : []), [1, list[list.length - 1]]]) { const q = document.createElement("section"); q.className = "part kviz"; q.innerHTML = `<div data-w="otazka" data-p="${s.id}|${k}|${n}"></div>`; at.after(q); list.splice(list.indexOf(at) + 1, 0, q); }
  dress(doc);
  store.set(readKey(s), k); bookmark(s, url(s, k), t.n);
  const m = FIND && markIn(doc, fold(FIND)), was = store.get("biflovna.part", null); FIND = "";
  if (m) m.scrollIntoView({ block: "center" }); else if (was && was.k === s.id + "/" + k && was.y > 200) scrollTo(0, was.y);      // pokračuje se tam, kde čtení skončilo
  CTU = { s, k }; odkryvej(list);
  return true;
}
export function neighbour(s, k, d) { const i = s.chapters.findIndex(c => c.k === k), c = s.chapters[i + d]; if (c) location.hash = url(s, c.k); }

// ---------- horní lišta: při čtení dolů se schová, při posunu zpátky se vrátí; čára nahoře ukazuje, jak jsi daleko ----------
let y0 = 0, CTU = null, ulozT = 0;
function postup(y) {
  const c = $(".cteni"); if (!c || !CTU) return; const max = document.documentElement.scrollHeight - innerHeight, r = max > 40 ? Math.min(1, y / max) : 1; c.style.transform = `scaleX(${r.toFixed(4)})`;
  clearTimeout(ulozT); const { s, k } = CTU; ulozT = setTimeout(() => { store.set("biflovna.part", { k: s.id + "/" + k, y: r > .93 ? 0 : Math.round(y) }); if (r > .9) { const d = store.get("biflovna.done." + s.id, {}); if (!d[k]) { d[k] = 1; store.set("biflovna.done." + s.id, d); } } }, 250);
}
export function onScroll() {
  const y = Math.max(0, scrollY), b = document.body.classList; b.toggle("lift", y > 6); if (b.contains("read")) postup(y); else CTU = null;
  if (!b.contains("read") || y < 60 || y < y0 - 8) { b.remove("away"); y0 = y; } else if (y > y0 + 8) { b.add("away"); y0 = y; }
}

// ---------- PDF: knihovna se stáhne až ve chvíli, kdy ji někdo chce ----------
const SEL = new Set();
let lib = null;
export const loadPdf = () => lib ||= new Promise((res, no) => {
  const e = document.createElement("script"); e.src = window.__PDF || "pdf.js"; e.onload = () => res(window.BiflovnaPdf); e.onerror = () => { lib = null; no(new Error("pdf")); }; document.head.append(e);
});
const pdfDraw = s => sheet("Zápisky do PDF", `<button class="row" role="checkbox" aria-checked="${SEL.size === s.chapters.length}" data-do="pdf-all"><span class="ck">${ic("check")}</span><span class="gr"><b style="font-weight:600">Všechny kapitoly</b></span></button>`
    + s.chapters.map(({ k }) => `<button class="row" role="checkbox" aria-checked="${SEL.has(k)}" data-do="pdf-k" data-v="${k}"><span class="ck">${ic("check")}</span><span class="gr">${esc(topic(s, k).n)}</span></button>`).join(""),
  { foot: `<button class="btn main" style="width:100%" data-do="pdf-go" ${SEL.size ? "" : "disabled"}>Uložit PDF${SEL.size && SEL.size < s.chapters.length ? ` (${plural(SEL.size, "kapitola", "kapitoly", "kapitol")})` : ""}</button>` });
export function pdfSheet(s) { SEL.clear(); s.chapters.forEach(c => SEL.add(c.k)); loadPdf().catch(() => {}); pdfDraw(s); }
export function pdfToggle(s, k) {
  if (k) SEL.has(k) ? SEL.delete(k) : SEL.add(k); else if (SEL.size === s.chapters.length) SEL.clear(); else s.chapters.forEach(c => SEL.add(c.k));
  pdfDraw(s);
}
export async function pdfGo(s) {
  let P; try { P = await loadPdf(); } catch { return toast("PDF se nepodařilo připravit"); }
  const keys = s.chapters.map(c => c.k).filter(k => SEL.has(k)), doc = P.make(s, keys);
  saveFile(`Biflovna-${fold(s.short || s.id).replace(/[^a-z0-9]/g, "").toUpperCase()}-zapisky.pdf`, "application/pdf", doc, "PDF je uložené");
}

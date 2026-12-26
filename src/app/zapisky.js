// Zápisky: kapitola s ukázkami, seznam kapitol, hledání po větách a uložení do PDF.
import { $, $$, esc, ic, nb, fold, plural, cpp, store, tally, topic, bookmark, screen, sheet, toast, top } from "./jadro.js";
import { glyphOf } from "./znaky.js";
import { algSvg } from "./diagram.js";
import { mount } from "./hra.js";
import "./hra-cisla.js";
import "./hra-program.js";
import "./hra-site.js";
import * as test from "./test.js";
import { saveFile } from "./platforma.js";

const url = (s, k) => `#/s/${s.id}/learn/${k}`;
const readKey = s => "biflovna.read." + s.id;

// ---------- seznam kapitol: znak, jméno, kolik z ní umíš ----------
export function toc(s) {
  const read = store.get(readKey(s), null); let g = null;
  return s.chapters.map(({ k }) => {
    const t = topic(s, k), x = tally(s, k), head = s.groups && t.g !== g ? `<div class="grp">${esc(s.groups[g = t.g] || "")}</div>` : "";
    return `${head}<a class="row chap" href="${url(s, k)}"><span class="tile" style="--v:${x.all ? (x.know / x.all).toFixed(2) : 0}">${glyphOf(s, k)}</span><span class="gr">${esc(t.n)}</span>${k === read ? `<span class="rib" title="Tady jsi skončil"></span>` : ""}${x.seen ? `<span class="v num${x.know === x.all ? " done" : ""}">${x.know}/${x.all}</span>` : ""}</a>`;
  }).join("");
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
  if (q.length < 2) { QUERY = ""; box.innerHTML = `<div class="list2">${toc(s)}</div>`; return; }
  QUERY = raw.trim();
  const by = new Map();
  for (const { k } of s.chapters) if (fold(topic(s, k).n).includes(q)) by.set(k, []);
  let n = 0; for (const x of index(s)) if (x.f.includes(q)) { n++; if (!by.has(x.k)) by.set(x.k, []); by.get(x.k).push(x); }
  box.innerHTML = by.size ? `<p class="note" style="padding:12px 0 4px">${n ? plural(n, "nález", "nálezy", "nálezů") : "Jen v názvu kapitoly"}</p>` + [...by].map(([k, h]) => `<a class="row chap" href="${url(s, k)}" data-find="${h.length ? 1 : ""}"><span class="tile">${glyphOf(s, k)}</span><span class="gr">${esc(topic(s, k).n)}</span><span class="v num">${h.length || ""}</span></a>${h.slice(0, 3).map(x => `<a class="hit" href="${url(s, k)}" data-find="1">${cut(x, q)}</a>`).join("")}`).join("")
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
  $$("li.hl,p.hl", root).forEach(li => { const m = document.createElement("mark"); m.append(...li.childNodes); li.append(m); });
  $$("pre.code", root).forEach(p => { if (p.classList.contains("cpp")) p.innerHTML = cpp(p.textContent.replace(/^\n/, "")); p.tabIndex = 0; });
  $$("[data-alg]", root).forEach(f => f.insertAdjacentHTML("afterbegin", algSvg(f.dataset.alg)));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts = []; while (w.nextNode()) texts.push(w.currentNode);
  for (const n of texts) {                             // nic nezůstane viset na konci řádku
    if (n.parentNode.closest("pre,code,svg")) continue; const t = nb(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
    if (t.includes("Wi-Fi")) n.replaceWith(...t.split(/(Wi-Fi)/).filter(Boolean).map(x => { if (x !== "Wi-Fi") return x; const e = document.createElement("span"); e.className = "nw"; e.textContent = x; return e; }));
  }
  mount(root);
  return root;
}
export function chapter(s, k, from) {
  const i = s.chapters.findIndex(c => c.k === k); if (i < 0) return false;
  const t = topic(s, k), x = tally(s, k), prev = s.chapters[i - 1], next = s.chapters[i + 1], nQ = s.pool.filter(e => e.t === k && !e.g).length, nG = s.pool.filter(e => e.t === k && e.g).length;
  const back = test.running(s) ? ["test", "Zpět do testu"] : from === "result" && test.T && test.T.sid === s.id ? ["result", "Na výsledek"] : null;
  const link = (c, l) => c ? `<a class="row chap" href="${url(s, c.k)}"><span class="tile">${glyphOf(s, c.k)}</span><span class="gr"><small>${l}</small>${esc(topic(s, c.k).n)}</span></a>` : "";
  screen(`${top(`#/s/${s.id}`, s.name, back ? `<a class="btn sm" href="#/s/${s.id}/${back[0]}">${back[1]}</a>` : "", !!back)}
    <header class="ch"><span class="tile" style="--v:${x.all ? (x.know / x.all).toFixed(2) : 0}">${glyphOf(s, k)}</span><h1>${esc(t.n)}</h1></header>
    <div class="doc" id="doc"></div>
    <footer class="end">
      <div class="go">${nQ ? `<button class="btn main" data-do="chapter" data-v="${k}">Vyzkoušet</button>` : ""}${nG ? `<button class="btn${nQ ? "" : " main"}" data-do="drill" data-v="${k}">Počítat příklady</button>` : ""}</div>
      <div class="rows" style="margin-top:18px">${link(next, "Další kapitola")}${link(prev, "Předchozí kapitola")}</div>
    </footer>`, { title: t.n, cls: "read" });
  const doc = $("#doc"); doc.append(...s.chapters[i].el.cloneNode(true).childNodes); dress(doc);
  store.set(readKey(s), k); bookmark(s, url(s, k), t.n);
  if (FIND) { const m = markIn(doc, fold(FIND)); FIND = ""; m?.scrollIntoView({ block: "center" }); }
  return true;
}
export function neighbour(s, k, d) { const i = s.chapters.findIndex(c => c.k === k), c = s.chapters[i + d]; if (c) location.hash = url(s, c.k); }

// ---------- horní lišta: při čtení dolů se schová, při posunu zpátky se vrátí ----------
let y0 = 0;
export function onScroll() {
  const y = Math.max(0, scrollY), b = document.body.classList; b.toggle("lift", y > 6);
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

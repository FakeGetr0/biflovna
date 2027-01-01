// Klávesnice telefonu: lišta dole stojí přesně nad ní a psaná řádka zůstane vidět.
// iPhone stránku po otevření klávesnice ještě posune (offsetTop). Hlásí to událostí scroll, ne resize, proto se poslouchají obě.
// Spodek stránky se měří značkou, ne přes innerHeight, které má každý systém jinak.
import { $ } from "./jadro.js";

const vv = window.visualViewport, root = document.documentElement;
let znacka = null, ceka = 0, VYS = 0, OTEVRENA = false;
const CELA = {};                                       // plná výška pro každou šířku: Android při psaní zmenší celé okno

const vyska = () => {
  if (vv.scale > 1.01) return 0;
  if (!znacka) { znacka = document.createElement("i"); znacka.style.cssText = "position:fixed;bottom:0;left:0;width:0;height:0;visibility:hidden"; document.body.append(znacka); }
  const k = Math.round(znacka.getBoundingClientRect().bottom - vv.offsetTop - vv.height); return k > 90 ? k : 0;
};
// kde končí řádek s kurzorem (v delším zápisu je pod klávesnicí, i když je políčko vidět)
function kurzor(f) {
  const r = f.getBoundingClientRect(); if (f.nodeName !== "TEXTAREA") return [r.top, r.bottom];
  const s = getComputedStyle(f), l = parseFloat(s.lineHeight) || 22, y = r.top + parseFloat(s.paddingTop) + f.value.slice(0, f.selectionStart).split("\n").length * l - f.scrollTop; return [y - l, y];
}
export function ukazRadek() {
  const f = document.activeElement, l = $("#act"); if (!OTEVRENA || f?.dataset?.f === undefined || !l) return;
  const [od, po] = kurzor(f), dole = l.getBoundingClientRect().top - 14, nahore = vv.offsetTop + 70;
  if (po > dole) scrollBy(0, po - dole); else if (od < nahore) scrollBy(0, od - nahore);
}
function srovnej() {
  ceka = 0; const k = vyska(), w = innerWidth; CELA[w] = Math.max(CELA[w] || 0, innerHeight);
  if (k !== VYS) root.style.setProperty("--kb", (VYS = k) + "px");
  OTEVRENA = document.activeElement?.dataset?.f !== undefined && (k > 0 || (matchMedia("(hover:none)").matches && innerHeight < CELA[w] - 150)); document.body.classList.toggle("klavesnice", OTEVRENA);
}
const hned = () => { ceka ||= requestAnimationFrame(srovnej); };
export function hlidejKlavesnici() {
  if (!vv) return; let t = 0;
  const zmena = () => { hned(); clearTimeout(t); t = setTimeout(() => { srovnej(); }, 140); };
  srovnej(); vv.addEventListener("resize", () => { zmena(); setTimeout(ukazRadek, 180); }); vv.addEventListener("scroll", zmena); addEventListener("scroll", hned, { passive: true });
  document.addEventListener("focusin", zmena); document.addEventListener("focusout", () => setTimeout(zmena, 60));
}

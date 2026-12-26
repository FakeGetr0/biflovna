// Tabulka jako hra: čte se normálně, po „Poskládat“ se pojmy z prvního sloupce vysypou pod ni a ty je vracíš na místo.
// Zapne se sama u každé tabulky, kde to dává smysl (3 až 9 řádků, krátké různé pojmy). Vypne ji data-hra="0" u <table>.
import { $, $$, calm, ic, shuffle, plural } from "./jadro.js";

const EASE = "cubic-bezier(.23,1,.32,1)";
export function ozivTabulky(root) {
  for (const w of $$(".tw", root)) {
    const t = $("table.lt", w), th = t && $("th", t); if (!t || t.dataset.hra === "0" || t.matches(".pdf,.jen-pdf") || $("[colspan],[rowspan]", t)) continue;
    const rows = $$("tr", t).filter(r => $("td", r)), txt = rows.map(r => r.cells[0].textContent.trim());
    if (rows.length < 3 || rows.length > 9 || (th && !th.textContent.trim()) || new Set(txt).size < txt.length || txt.some(x => !x || x.length > 34)) continue;
    for (const r of rows) { const p = document.createElement("span"); p.className = "poj"; p.append(...r.cells[0].childNodes); r.cells[0].append(p); }
    const pod = document.createElement("div"); pod.className = "tabh"; pod.setAttribute("aria-live", "polite"); w.append(pod); hra(w, rows, pod);
  }
}

function hra(w, rows, pod) {
  let ted = null, vedle = 0;
  const tlac = (t, i) => `<button class="skb" data-h="start">${ic(i)}${t}</button>`, klid = () => { pod.innerHTML = tlac("Poskládat", "hra"); };
  const vyber = r => {
    ted?.classList.remove("ted"); (ted = r || null)?.classList.add("ted"); if (!ted) return;
    const a = ted.getBoundingClientRect(), dole = Math.min(pod.getBoundingClientRect().top, innerHeight - pod.offsetHeight - 14) - 12, o = a.top < 84 ? a.top - 84 : a.bottom > dole ? a.bottom - dole : 0;      // řádek musí být vidět nad kostkami
    if (o) scrollBy({ top: o, behavior: calm() ? "auto" : "smooth" });
  };
  const vyska = zmen => {                                // ať text pod tabulkou neposkočí
    const a = pod.offsetHeight; zmen(); const b = pod.offsetHeight; if (!calm() && pod.animate) pod.animate([{ height: a + "px" }, { height: b + "px" }], { duration: 240, easing: EASE });
  };
  const start = () => {
    vedle = 0; w.classList.toggle("volne", w.scrollWidth <= w.clientWidth); w.classList.add("hraje"); rows.forEach(r => r.classList.add("prazd"));
    vyska(() => { pod.innerHTML = `<div class="tabz">${shuffle(rows.map((_, i) => i)).map(i => `<button data-h="p" data-i="${i}">${$(".poj", rows[i]).innerHTML}</button>`).join("")}</div>`; });
    if (!calm()) $$("button", pod).forEach((b, i) => b.animate([{ opacity: 0, transform: "translateY(-14px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: i * 35, easing: EASE, fill: "backwards" }));
    vyber(rows[0]);
  };
  const konec = () => {
    vyber(null); w.classList.remove("hraje", "volne");
    vyska(() => { pod.innerHTML = `<p class="${vedle ? "" : "ok"}">${vedle ? `Hotovo, ${plural(vedle, "pokus", "pokusy", "pokusů")} vedle` : "Bez jediné chyby"}</p>${tlac("Znovu", "hra")}`; });
    if (!calm()) rows.forEach((r, i) => $(".poj", r).animate([{ transform: "none" }, { transform: "translateY(-3px)" }, { transform: "none" }], { duration: 340, delay: i * 45, easing: "ease-in-out" }));
  };
  const poloz = b => {
    const i = +b.dataset.i, p = $(".poj", rows[i]);
    if ($(".poj", ted).textContent !== p.textContent) { vedle++; if (b.animate && !calm()) b.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 }); b.classList.add("ne"); setTimeout(() => b.classList.remove("ne"), 480); return; }
    const a = b.getBoundingClientRect(); ted.classList.remove("prazd"); b.classList.add("pryc"); b.disabled = true;
    const c = p.getBoundingClientRect(); if (!calm() && p.animate) p.animate([{ transform: `translate(${a.left + 14 - c.left}px,${a.top + (a.height - c.height) / 2 - c.top}px)` }, { transform: "none" }], { duration: 360, easing: EASE });
    const dal = rows.slice(rows.indexOf(ted) + 1).concat(rows).find(r => r.classList.contains("prazd")); vyber(dal); if (!dal) setTimeout(konec, calm() ? 0 : 380);
  };
  w.addEventListener("click", e => {
    const b = e.target.closest("[data-h]"), r = e.target.closest("tr.prazd");
    if (b?.dataset.h === "start") start(); else if (b?.dataset.h === "p" && ted) poloz(b); else if (r) vyber(r);
  });
  klid();
}

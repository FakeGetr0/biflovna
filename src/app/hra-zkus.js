// „Zkus si to“: stejný druh úlohy jako v testu hned pod vyřešeným příkladem, pokaždé s jinými čísly.
// <div data-w="zkus" data-p="z-do10">, data-p = druh z priklady.js (vpisovaný výsledek i výběr z možností). Odpověď se počítá do toho, co umíš.
import { def, act, row } from "./hra.js";
import { esc, fmt, gen, code, ic, shuffle, record, saveState, SUBJECTS } from "./jadro.js";
import { norm } from "./norma.js";

const nova = g => { const it = gen(g)(); return { g, it, h: (it.fill || []).map(() => ""), v: null, chybi: -1, nevim: false, m: it.fill ? null : shuffle([it.ok, ...it.no]), w: -1 }; };
const pole = b => [...b.closest("[data-w]").querySelectorAll("[data-z]")];
const MODE = { num: "numeric", int: "numeric", dec: "decimal", decint: "decimal" };
const zapis = (s, ok) => { const S = SUBJECTS.find(x => x.pool.some(e => e.g === s.g)), e = S?.pool.find(e => e.g === s.g); if (e) { record(S, e.key, ok); saveState(S); } };
const precti = (s, b) => { for (const i of pole(b)) s.h[+i.dataset.z] = i.value.trim(); };

function policko(s, f, j, hot) {
  const cls = hot ? s.v[j] ? "ok" : "no" : s.chybi === j ? "chybi" : "", spravne = hot && !s.v[j] ? `<em>${esc(f.ok)}</em>` : "";
  if (f.opts) return `<div class="zf ${cls}"><span>${fmt(f.l)}</span><span class="zv" role="group" aria-label="${esc(f.l)}">${f.opts.map(o => `<button data-a="volba" data-v="${j}|${esc(o)}" aria-pressed="${s.h[j] === o}" ${hot ? "disabled" : ""}>${esc(o)}</button>`).join("")}</span>${spravne}</div>`;
  return `<label class="zf ${cls}"><span>${fmt(f.l)}</span><span class="zi"><input data-z="${j}" value="${esc(s.h[j])}" inputmode="${MODE[f.k] || "text"}" autocomplete="off" autocorrect="off" autocapitalize="${f.k === "hex" ? "characters" : "off"}" spellcheck="false" enterkeyhint="done" ${hot ? "disabled" : ""}>${/int$/.test(f.k || "") && !hot ? `<button data-a="pm" data-v="${j}" tabindex="-1" aria-label="Změnit znaménko">±</button>` : ""}</span>${spravne}</label>`;
}
def("zkus", nova, s => {
  const { q, fill, ex, work, ok, mono } = s.it, hot = s.v !== null, dobre = hot && s.v.every(Boolean);
  const telo = fill ? `<div class="zpole">${fill.map((f, j) => policko(s, f, j, hot)).join("")}</div>`
    : `<div class="odpo">${s.m.map((o, j) => `<button data-a="moznost" data-v="${j}" class="${hot ? o === ok ? "ok" : j === s.w ? "no" : "dim" : ""}${mono ? " mono" : ""}" ${hot ? "disabled" : ""}><span>${fmt(o)}</span>${hot && (o === ok || j === s.w) ? ic(o === ok ? "check" : "x") : ""}</button>`).join("")}</div>`;
  return `<h4>Zkus si to</h4><p class="zadani">${fmt(q)}</p>${s.it.code ? code(s.it.code) : ""}${s.it.fig ? `<div class="scr fig">${s.it.fig}</div>` : ""}${telo}`
    + (hot ? `<div class="verdikt" role="status"><p><b class="${dobre ? "ok" : "no"}">${dobre ? "Správně." : s.nevim ? "Postup:" : "Vedle."}</b> ${dobre || !ex ? "" : fmt(ex)}</p>${work && !dobre ? `<pre class="code">${esc(work)}</pre>` : ""}</div>${row(act("dal", "Jiné zadání", { main: 1 }))}`
      : fill ? row(act("nevim", "Nevím, ukaž postup"), act("over", "Zkontrolovat", { main: 1 })) : "");
}, {
  over: (s, _, b) => { precti(s, b); s.chybi = s.h.findIndex(x => !x); if (s.chybi >= 0) return b.closest("[data-w]").querySelector(`[data-z="${s.chybi}"]`)?.focus(); s.v = s.it.fill.map((f, j) => f.opts ? s.h[j] === f.ok : norm(s.h[j], f.k) === norm(f.ok, f.k)); pole(b).forEach(i => i.blur()); zapis(s, s.v.every(Boolean)); },
  nevim: (s, _, b) => { precti(s, b); s.nevim = true; s.v = s.it.fill.map(() => false); },
  volba: (s, x, b) => { precti(s, b); const i = x.indexOf("|"); s.h[+x.slice(0, i)] = x.slice(i + 1); s.chybi = -1; },
  moznost: (s, j) => { if (s.v) return; s.w = +j; s.v = [s.m[s.w] === s.it.ok]; zapis(s, s.v[0]); },
  dal: (s, _, b) => { pole(b).forEach(i => { i.value = ""; }); Object.assign(s, nova(s.g)); },
  pm: (s, j, b) => { const i = b.closest("[data-w]").querySelector(`[data-z="${j}"]`); i.value = /^[-−]/.test(i.value) ? i.value.slice(1) : "−" + i.value; i.focus(); },
});

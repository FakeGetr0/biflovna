// Interaktivní ukázky v zápiscích: <div data-w="bity"></div>. Každá má stav a z něj obrázek; překresluje se jen to, co se změnilo (put v jadro.js).
import { esc, ic, nw, calm, put } from "./jadro.js";

// ---------- stavebnice ----------
export const seg = (a, list, cur) => `<div class="wseg" role="group">${list.map(([v, l]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${l}</button>`).join("")}</div>`;
export const step = (a, label, v, off = [0, 0]) => `<div class="wstep"><span>${label}</span><button data-a="${a}" data-v="-1" aria-label="${label}: méně" ${off[0] ? "disabled" : ""}>${ic("minus")}</button><b>${v}</b><button data-a="${a}" data-v="1" aria-label="${label}: více" ${off[1] ? "disabled" : ""}>${ic("plus")}</button></div>`;
export const range = (a, min, max, v, label, st = 1) => `<label class="wrange"><span>${label}</span><input type="range" data-r="${a}" min="${min}" max="${max}" step="${st}" value="${v}" style="--p:${(v - min) / (max - min) * 100}%"></label>`;
export const act = (a, label, { v = "", main = 0, off = 0, icon = "" } = {}) => `<button class="wbtn${main ? " main" : ""}" data-a="${a}" data-v="${v}" ${off ? "disabled" : ""}${label ? "" : ` aria-label="${{ prev: "Předchozí krok", next: "Další krok" }[icon]}"`}>${icon ? ic(icon) : ""}${label}</button>`;
export const row = (...x) => `<div class="wrow">${x.join("")}</div>`;
export const out = list => `<div class="wout">${list.map(([l, v, c]) => `<div${c ? ` class="${c}"` : ""}><small>${l}</small><b>${v}</b></div>`).join("")}</div>`;
export const say = (t, c = "") => `<p class="wsay ${c}">${nw(t)}</p>`;
export const bits = (s, a = "", { on = () => false, gap = 0, w = null, cls = "" } = {}) => `<div class="bits ${cls}" style="--n:${s.length}">${[...s].map((b, i) => `<${a ? "button" : "span"} class="bit${b === "1" ? " on" : ""}${on(i) ? " mk" : ""}${gap && i && (s.length - i) % gap === 0 ? " gp" : ""}"${a ? ` data-a="${a}" data-v="${i}" aria-label="bit ${i}, teď ${b}"` : ""}><b>${b}</b>${w ? `<small>${w(i)}</small>` : ""}</${a ? "button" : "span"}>`).join("")}</div>`;
export const M = x => String(x).replace("-", "−").replace(".", ",");
export const B = (x, n) => (x >>> 0).toString(2).padStart(n, "0").slice(-n);
export const X = (x, n = 1) => (x >>> 0).toString(16).toUpperCase().padStart(n, "0");
export const flip = (s, i) => s.slice(0, i) + (s[i] === "1" ? "0" : "1") + s.slice(i + 1);
export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- registr ----------
export const W = {};
export function def(id, init, view, on) { W[id] = { init, view, on }; }
const live = new Set();
export function mount(root) {                          // zapne ukázky v kapitole; běžící animace předchozí kapitoly skončí
  live.forEach(s => { s.stop?.(); }); live.clear();
  root.querySelectorAll("[data-w]").forEach(el => {
    const d = W[el.dataset.w]; if (!d) { el.remove(); return; }
    el.classList.add("w"); el.innerHTML = "";
    const s = d.init(el.dataset.p || ""); let raf = 0;
    const draw = () => { raf = 0; put(el, d.view(s)); }, soon = () => { raf ||= requestAnimationFrame(draw); };
    s.draw = soon;
    s.play = (fn, ms) => { s.stop(); s.timer = setInterval(() => { if (!el.isConnected) return s.stop(); if (fn(s) === false) s.stop(); soon(); }, calm() ? Math.max(ms, 500) : ms); };
    s.stop = () => { clearInterval(s.timer); s.timer = 0; };
    live.add(s);
    el.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled || !el.contains(b)) return; d.on[b.dataset.a]?.(s, b.dataset.v, b); soon(); });
    el.addEventListener("input", e => { const r = e.target.dataset.r; if (r) { d.on[r]?.(s, +e.target.value); soon(); } });
    el.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("[data-z]")) { e.preventDefault(); e.stopPropagation(); return el.querySelector("[data-a=over]")?.click(); } if ((e.key === "Enter" || e.key === " ") && e.target.matches("g[data-a],circle[data-a],rect[data-a],path[data-a]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); } });
    draw();
  });
}
export { esc, ic };

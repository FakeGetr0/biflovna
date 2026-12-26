// Ukázky, které mají bavit: spojky na počasí, vyškrtávání možností a rychlá otázka mezi zápisky.
import { def, act, row } from "./hra.js";
import { esc, fmt, ic, code, shuffle, record, saveState, SUBJECTS } from "./jadro.js";

// ---------- obrázky ----------
const MRAK = "M34 58a18 18 0 0 1-2-35.900A26 26 0 0 1 82 17a20 20 0 0 1 13 41Z", PAPRSKY = Array.from({ length: 8 }, (_, i) => `<path d="M0-33v-9" transform="rotate(${i * 45})"/>`).join("");
const mrak = on => `<svg class="mi${on ? " on" : ""}" viewBox="0 0 110 96" aria-hidden="true"><path d="${MRAK}"/>${on ? `<path class="k" d="M38 68l-6 16M58 68l-6 16M78 68l-6 16"/>` : ""}</svg>`;
const slunce = on => `<svg class="mi s${on ? " on" : ""}" viewBox="-48 -48 96 96" aria-hidden="true"><circle r="21"/><g>${PAPRSKY}</g></svg>`;
const KAPKY = Array.from({ length: 16 }, (_, i) => `<path d="M${232 + (i * 37) % 128} ${88 + (i * 23) % 26}l-5 15" style="animation-delay:-${((i * 137) % 700) / 1000}s"/>`).join("");
const HVEZDY = [[40, 34], [84, 62], [128, 26], [176, 52], [212, 22], [30, 92], [150, 88], [362, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 1.9}"/>`).join("");
const krajina = (p, q, v) => `<svg class="scena${p ? " prsi" : ""}${q ? " sviti" : ""}${v ? " plati" : ""}" viewBox="0 0 400 250" role="group" aria-label="${p ? "Prší" : "Neprší"}, ${q ? "svítí" : "nesvítí"} slunce, okno ${v ? "svítí" : "je tmavé"}">
  <defs><linearGradient id="pn" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#141b45"/><stop offset="1" stop-color="#4a4788"/></linearGradient><linearGradient id="pd" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3d95ec"/><stop offset="1" stop-color="#bfe5ff"/></linearGradient><linearGradient id="pz" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b0"/><stop offset="1" stop-color="#ffc14d"/></linearGradient></defs>
  <rect width="400" height="250" fill="url(#pn)"/><g class="hv">${HVEZDY}</g><path class="mes" data-a="q" d="M96 40a22 22 0 1 0 22 30 18 18 0 0 1-22-30Z"/>
  <rect class="den" width="400" height="250" fill="url(#pd)"/><g class="duha">${["#ff6b6b", "#ffb347", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"].map((c, i) => `<path d="M${52 + i * 7} 226a${150 - i * 7} ${150 - i * 7} 0 0 1 ${300 - i * 14} 0" stroke="${c}"/>`).join("")}</g>
  <g class="slun" data-a="q" tabindex="0" role="button" aria-label="Slunce" aria-pressed="${!!q}"><circle class="zar" r="62"/><g class="pap">${PAPRSKY}</g><circle class="kot" r="25"/></g>
  <path class="kop1" d="M0 196c58-34 118-38 186-14s142 26 214-8v76H0Z"/><path class="kop2" d="M0 220c80-26 150-20 222-8s126 10 178-8v46H0Z"/>
  <g class="dum"><path d="M150 160h78v58h-78z"/><path class="str" d="M140 164l49-38 49 38z"/><path class="kom" d="M206 126h12v22h-12z"/><rect class="okz" x="152" y="162" width="48" height="46" rx="10"/><rect class="okn" x="162" y="172" width="28" height="26" rx="3"/><path class="ram" d="M176 172v26M162 185h28"/><path class="dve" d="M202 186h16v32h-16z"/></g>
  <g class="des">${KAPKY}</g><g class="mra" data-a="p" tabindex="0" role="button" aria-label="Mrak" aria-pressed="${!!p}"><path d="${MRAK}" transform="translate(228 22) scale(1.32)"/><path class="m2" d="${MRAK}" transform="translate(262 40) scale(.95)"/></g></svg>`;

// ---------- logické spojky ----------
const OPS = {
  "¬": ["není", (p) => !p, () => "Neprší.", "není pravda, že p", "Platí, když neplatí p."],
  "∧": ["a", (p, q) => p && q, () => "Prší a svítí slunce.", "p a zároveň q", "Platí, jen když platí obě."],
  "∨": ["nebo", (p, q) => p || q, () => "Prší nebo svítí slunce.", "p nebo q", "Platí, když platí aspoň jedno."],
  "→": ["jestliže", (p, q) => !p || q, () => "Jestliže prší, pak svítí slunce.", "jestliže p, pak q", "Neplatí jedině tehdy, když p platí a q ne."],
  "⇔": ["právě když", (p, q) => p === q, () => "Prší právě tehdy, když svítí slunce.", "p právě tehdy, když q", "Platí, když jsou p a q stejné."],
  "⊕": ["buď, nebo", (p, q) => p !== q, () => "Buď prší, nebo svítí slunce.", "buď p, nebo q", "Platí, když jsou p a q různé."],
  "↑": ["NAND", (p, q) => !(p && q), () => "Není pravda, že prší a zároveň svítí slunce.", "Shefferův operátor, NAND", "Neplatí, jen když platí obě."],
  "↓": ["NOR", (p, q) => !(p || q), () => "Neprší ani nesvítí slunce.", "Piercova šipka, NOR", "Platí, když neplatí ani jedno."],
};
const RADKY = [[0, 0], [0, 1], [1, 0], [1, 1]];
def("spojky", () => ({ p: 1, q: 0, o: "∧" }), s => {
  const [, f, veta, cte, kdy] = OPS[s.o], h = (p, q) => +!!f(!!p, !!q), v = h(s.p, s.q), jen = s.o === "¬";
  return `<div class="volby" role="group" aria-label="Spojka">${Object.entries(OPS).map(([o, [n]]) => `<button data-a="o" data-v="${o}" aria-pressed="${o === s.o}"><b>${o}</b><small>${n}</small></button>`).join("")}</div>
    <div class="pocasi"><div class="okoli">${krajina(s.p, s.q, v)}</div>
      <div class="vedle"><p class="veta">${veta()} <b class="${v ? "ok" : "no"}">${v ? "Platí" : "Neplatí"}</b></p>
        <div class="pravdy${jen ? " jen" : ""}"><i>${mrak(1)}p</i>${jen ? "" : `<i>${slunce(1)}q</i>`}<i>${jen ? "¬p" : `p ${s.o} q`}</i>${(jen ? [[0, 0], [1, 0]] : RADKY).map(([p, q]) => `<button data-a="r" data-v="${p}${jen ? s.q : q}" class="${p === s.p && (jen || q === s.q) ? "cur" : ""}" aria-label="p = ${p}${jen ? "" : `, q = ${q}`}"><span>${p}</span>${jen ? "" : `<span>${q}</span>`}<span class="${h(p, q) ? "ano" : ""}">${h(p, q)}</span></button>`).join("")}</div>
        <p class="cte">${kdy} Čte se <b>${cte}</b>.</p></div></div>
    <p class="note">Klepni na mrak nebo na ${s.q ? "slunce" : "měsíc"}. Okno svítí, když věta platí.</p>`;
}, { o: (s, v) => { s.o = v; }, p: s => { s.p ^= 1; }, q: s => { s.q ^= 1; }, r: (s, v) => { s.p = +v[0]; s.q = +v[1]; } });

// ---------- co z výroků vyplývá: předpoklady vyškrtávají možnosti ----------
def("vyplyva", () => ({ a: 0, b: 0 }), s => {
  const zbyva = RADKY.filter(([p, q]) => (!s.a || p || q) && (!s.b || !p)), n = zbyva.length;
  return `<div class="predpo">${[["a", "Prší nebo svítí slunce."], ["b", "Neprší."]].map(([k, t]) => `<button data-a="${k}" aria-pressed="${!!s[k]}"><span class="ck">${ic("check")}</span>${t}</button>`).join("")}</div>
    <div class="moznosti">${RADKY.map(([p, q]) => `<div class="${zbyva.some(z => z[0] === p && z[1] === q) ? (n === 1 ? "posl" : "") : "pryc"}"><span>${mrak(p)}${slunce(q)}</span><small>p = ${p}, q = ${q}</small></div>`).join("")}</div>
    <p class="veta mala">${n === 1 ? `Zbyla jediná možnost. Vyplývá z nich, že <b class="ok">svítí slunce</b>.` : n === 4 ? "Zapni, co víš. Možnosti, které tomu odporují, zmizí." : `Zbývají ${n} možnosti, jistě zatím nevíme nic.`}</p>`;
}, { a: s => { s.a ^= 1; }, b: s => { s.b ^= 1; } });

// ---------- rychlá otázka: z otázek téže kapitoly, počítá se do toho, co umíš ----------
def("otazka", p => {
  const [id, k, skip] = p.split("|"), S = SUBJECTS.find(x => x.id === id), pool = shuffle(S.pool.filter(e => e.t === k && !e.g && !(e.q[5] && e.q[5].alg))), s = { S, pool, i: +skip || 0, v: null };
  return novaOtazka(s);
}, s => {
  const [, text, ok, , ex, x = {}] = s.e.q, hot = s.v !== null, dobre = hot && s.opts[s.v] === ok;
  return `<h4>Rychlá otázka</h4><p class="veta mala vol">${fmt(text)}</p>${x.code ? code(x.code) : ""}
    <div class="odpo">${s.opts.map((o, j) => `<button data-a="odp" data-v="${j}" class="${hot ? (o === ok ? "ok" : j === s.v ? "no" : "dim") : ""}${x.mono ? " mono" : ""}" ${hot ? "disabled" : ""}><span>${fmt(o)}</span>${hot && (o === ok || j === s.v) ? ic(o === ok ? "check" : "x") : ""}</button>`).join("")}</div>
    ${hot ? `<div class="verdikt"><p><b class="${dobre ? "ok" : "no"}">${dobre ? "Přesně tak." : "Vedle."}</b> ${ex ? fmt(ex) : ""}</p>${s.pool.length > 1 ? row(act("dal", "Další otázka", { main: 1 })) : ""}</div>` : ""}`;
}, { odp: (s, v) => { if (s.v !== null) return; s.v = +v; record(s.S, s.e.key, s.opts[s.v] === s.e.q[2]); saveState(s.S); }, dal: s => { s.i++; novaOtazka(s); } });
function novaOtazka(s) { s.e = s.pool[s.i % s.pool.length]; s.opts = shuffle([s.e.q[2], ...s.e.q[3]]); s.v = null; return s; }
export { esc };

// Ukázky: číselné soustavy, logika, kódy, čísla v počítači.
import { def, seg, step, range, act, row, out, say, bits, M, B, X, flip, rnd, clamp, esc } from "./hra.js";

// ---------- bity a soustavy ----------
def("bity", () => ({ n: 74, g: 4 }), s => {
  const b = B(s.n, 8), g = s.g, on = [...b].map((c, i) => c === "1" ? 2 ** (7 - i) : 0).filter(Boolean);
  const groups = g === 4 ? [b.slice(0, 4), b.slice(4)] : [b.slice(0, 2), b.slice(2, 5), b.slice(5)];
  return bits(b, "flip", { gap: g, w: i => 2 ** (7 - i) })
    + `<div class="wgrp" style="grid-template-columns:${groups.map(x => x.length + "fr").join(" ")}">${groups.map(x => `<b>${X(parseInt(x, 2))}</b>`).join("")}</div>`
    + seg("g", [[4, "po čtyřech: šestnáctkově"], [3, "po třech: osmičkově"]], g)
    + out([["součet vah", on.join(" + ") || "0", "wide"], ["desítkově", s.n], [g === 4 ? "šestnáctkově" : "osmičkově", g === 4 ? X(s.n) : s.n.toString(8)]])
    + row(act("add", "−1", { v: -1 }), act("add", "+1", { v: 1 }), act("any", "Jiné číslo"));
}, { flip: (s, i) => { s.n ^= 2 ** (7 - i); }, g: (s, v) => { s.g = +v; }, add: (s, v) => { s.n = (s.n + +v + 256) % 256; }, any: s => { s.n = rnd(20, 250); } });

def("zlomky", () => ({ b: "1010" }), s => {
  const v = [...s.b].reduce((a, c, i) => a + (c === "1" ? 2 ** -(i + 1) : 0), 0), parts = [...s.b].map((c, i) => c === "1" ? M(2 ** -(i + 1)) : "").filter(Boolean);
  return `<div class="frac">${[...s.b].map((c, i) => `<button data-a="t" data-v="${i}" class="${c === "1" ? "on" : ""}" style="flex:${2 ** (4 - i)}" aria-label="${M(2 ** -(i + 1))}"><b>${c}</b><small>${["½", "¼", "⅛", "¹⁄₁₆"][i]}</small></button>`).join("")}<i style="flex:1"></i></div>`
    + out([["dvojkově", "0," + s.b], ["desítkově", M(v)], ["součet", parts.join(" + ") || "0", "wide"]]);
}, { t: (s, i) => { s.b = flip(s.b, +i); } });

// ---------- logické spojky ----------
const OPS = { "∧": ["a", (p, q) => p && q, "Prší a svítí slunce."], "∨": ["nebo", (p, q) => p || q, "Prší nebo svítí slunce."], "→": ["jestliže, pak", (p, q) => !p || q, "Jestliže prší, pak svítí slunce."], "⇔": ["právě když", (p, q) => p === q, "Prší právě tehdy, když svítí slunce."], "⊕": ["buď, nebo", (p, q) => p !== q, "Buď prší, nebo svítí slunce."], "↑": ["NAND", (p, q) => !(p && q), "Není pravda, že prší a svítí slunce."], "↓": ["NOR", (p, q) => !(p || q), "Neprší ani nesvítí slunce."] };
const REG = [["M4 4h192v112H4Z", 0, 0], ["M100 24.2A42 42 0 1 0 100 95.8A42 42 0 0 1 100 24.2Z", 1, 0], ["M100 24.2A42 42 0 1 1 100 95.8A42 42 0 0 0 100 24.2Z", 0, 1], ["M100 24.2A42 42 0 0 1 100 95.8A42 42 0 0 1 100 24.2Z", 1, 1]];
def("spojky", () => ({ p: 1, q: 0, o: "∧" }), s => {
  const [name, f, text] = OPS[s.o], v = +!!f(!!s.p, !!s.q), at = [[24, 22], [58, 60], [142, 60], [100, 60]][s.p && s.q ? 3 : s.p ? 1 : s.q ? 2 : 0];
  return seg("o", Object.keys(OPS).map(k => [k, k]), s.o)
    + `<div class="two"><svg class="venn" viewBox="0 0 200 120">${REG.map(([d, p, q]) => `<path d="${d}" class="${f(!!p, !!q) ? "on" : ""}" data-a="r" data-v="${p}${q}" tabindex="0"/>`).join("")}<text x="50" y="112">p</text><text x="150" y="112">q</text><circle r="5" class="dot" style="transform:translate(${at[0]}px,${at[1]}px)"/></svg>
      <table class="tt"><tr><th>p</th><th>q</th><th>p ${s.o} q</th></tr>${[[0, 0], [0, 1], [1, 0], [1, 1]].map(([p, q]) => `<tr class="${p === s.p && q === s.q ? "cur" : ""}"><td>${p}</td><td>${q}</td><td>${+!!f(!!p, !!q)}</td></tr>`).join("")}</table></div>`
    + row(`<button class="wbtn tog" data-a="p" aria-pressed="${!!s.p}">p: ${s.p ? "prší" : "neprší"}</button>`, `<button class="wbtn tog" data-a="q" aria-pressed="${!!s.q}">q: ${s.q ? "svítí slunce" : "nesvítí slunce"}</button>`)
    + say(`„${text}“ <b class="${v ? "ok" : "no"}">${v ? "pravda" : "nepravda"}</b>`);
}, { o: (s, v) => { s.o = v; }, p: s => { s.p ^= 1; }, q: s => { s.q ^= 1; }, r: (s, v) => { s.p = +v[0]; s.q = +v[1]; } });

// ---------- vyhodnocení formule po krocích ----------
const FORM = ["((p ∧ q) ∧ (¬p → q)) → q", "(p ∨ ¬q) ⊕ (q → p)", "¬(p → q) ∨ (p ∧ ¬q)", "(p → q) ⇔ (¬p ∨ q)", "(p → q) → p", "(p ∨ q) → (p ↓ q)", "((p ∨ q) ∧ ¬p) → q"];
const FN = { "∧": (a, b) => a & b, "∨": (a, b) => a | b, "→": (a, b) => +(!a || b), "⇔": (a, b) => +(a === b), "⊕": (a, b) => a ^ b, "↑": (a, b) => +!(a && b), "↓": (a, b) => +!(a || b) };
export function parse(f) {                             // vrátí znaky a pořadí, v jakém se spojky vyhodnotí
  const t = [...f.replace(/\s/g, "")], ord = []; let i = 0;
  const un = () => { if (t[i] === "¬") { const at = i++, a = un(); ord.push(at); return e => { const v = +!a(e); e.c[at] = v; return v; }; } if (t[i] === "(") { i++; const a = bin(); i++; return a; } const at = i, n = t[i++]; return e => e.c[at] = e[n]; };
  const bin = () => { let a = un(); while (FN[t[i]]) { const at = i, op = FN[t[i++]], l = a, r = un(); ord.push(at); a = e => { const x = l(e), y = r(e), v = op(x, y); e.c[at] = v; return v; }; } return a; };
  const run = bin(); return { t, ord, row: (p, q) => { const e = { p, q, c: [] }; run(e); return e.c; } };
}
def("formule", () => ({ i: 0, k: 0 }), s => {
  const f = parse(FORM[s.i]), rows = [[0, 0], [0, 1], [1, 0], [1, 1]].map(r => f.row(...r)), done = s.k >= f.ord.length, last = f.ord[f.ord.length - 1], res = rows.map(r => r[last]).join(""), shown = new Set(f.ord.slice(0, s.k));
  const vis = (c, j) => c === "p" || c === "q" || shown.has(j);
  return `<div class="ftab"><table><tr>${f.t.map((c, j) => `<th class="${shown.has(j) && j === f.ord[s.k - 1] ? "now" : ""}">${c}</th>`).join("")}</tr>${rows.map(r => `<tr>${f.t.map((c, j) => `<td class="${vis(c, j) && c !== "p" && c !== "q" ? (j === last ? "fin" : "r") : ""}">${"()".includes(c) || !vis(c, j) ? "" : r[j]}</td>`).join("")}</tr>`).join("")}</table></div>`
    + row(act("f", "Jiná formule"), act("k", done ? "Znovu" : s.k ? "Další krok" : "Vyhodnotit", { main: 1 }))
    + say(done ? `<b>${res === "1111" ? "Tautologie" : res === "0000" ? "Kontradikce" : "Splnitelná formule"}</b>, vyšlo ${[...res].join(" ")}` : s.k ? `Teď spojka <b>${f.t[f.ord[s.k - 1]]}</b>` : "Od vnitřních závorek ven, negace první.", "one");
}, { f: s => { s.i = (s.i + 1) % FORM.length; s.k = 0; }, k: s => { const n = parse(FORM[s.i]).ord.length; s.k = s.k >= n ? 0 : s.k + 1; } });

// ---------- Karnaughova mapa ----------
const GR = ["00", "10", "11", "01"], VARS = { 3: ["p", "q", "r"], 4: ["p", "q", "r", "s"] };
export function minimal(on, n) {                       // nejkratší pokrytí: implikanty {maska, hodnota}
  const set = new Set(on), imp = []; if (!on.length) return [];
  for (let mask = 0; mask < 2 ** n; mask++) for (let v = 0; v < 2 ** n; v++) { if (v & mask) continue; const cells = []; for (let m = 0; m < 2 ** n; m++) if ((m & ~mask) === v) cells.push(m); if (cells.every(c => set.has(c))) imp.push({ mask, v, cells }); }
  const prime = imp.filter(a => !imp.some(b => b !== a && (b.mask & a.mask) === a.mask && b.mask !== a.mask && a.cells.every(c => b.cells.includes(c))));
  let best = null; const go = (left, used) => { if (best && used.length >= best.length) return; if (!left.length) { best = [...used]; return; } const c = left.map(m => [m, prime.filter(p => p.cells.includes(m))]).sort((a, b) => a[1].length - b[1].length)[0]; for (const p of c[1].sort((a, b) => b.cells.length - a.cells.length)) go(left.filter(m => !p.cells.includes(m)), [...used, p]); };
  go([...set], []); return best;
}
const term = (g, n, knf) => { const L = VARS[n].map((x, i) => { const b = 1 << (n - 1 - i); return g.mask & b ? "" : (!!(g.v & b) !== !!knf ? "" : "¬") + x; }).filter(Boolean); return L.length ? (L.length > 1 ? `(${L.join(knf ? " ∨ " : " ∧ ")})` : L[0]) : knf ? "0" : "1"; };
def("kmapa", () => ({ n: 3, c: [0, 1, 4, 5, 6], k: 0 }), s => {
  const n = s.n, rows = n === 3 ? ["0", "1"] : GR, cell = (r, c) => n === 3 ? parseInt(c + r, 2) : parseInt(r + c, 2), all = Array.from({ length: 2 ** n }, (_, i) => i), use = s.k ? all.filter(m => !s.c.includes(m)) : s.c, G = minimal(use, n) || [];
  const f = !use.length ? (s.k ? "1" : "0") : G.map(g => term(g, n, s.k)).join(s.k ? " ∧ " : " ∨ ");
  const inG = (g, r, c) => g.cells.includes(cell(rows[r], GR[c])), R = rows.length;
  const open = (g, r, c, dr, dc) => { const n = dr ? R : 4, at = dr ? r : c, to = at + dr + dc, has = i => dr ? inG(g, i, c) : inG(g, r, i); if (to >= 0 && to < n) return has(to); return has((to + n) % n) && !Array.from({ length: n }, (_, i) => i).every(has); };
  return `<div class="kmap" style="--r:${rows.length}"><i>${n === 3 ? "r \\ pq" : "pq \\ rs"}</i>${GR.map(c => `<i>${c}</i>`).join("")}${rows.map((r, ri) => `<i>${r}</i>` + GR.map((c, ci) => { const m = cell(r, c), v = s.c.includes(m); return `<button data-a="t" data-v="${m}" class="${v ? "on" : ""}" aria-label="${r} ${c}: ${+v}"><b>${+v}</b>${G.map((g, gi) => g.cells.includes(m) ? `<u class="g${gi % 4}${open(g, ri, ci, -1, 0) ? "" : " t"}${open(g, ri, ci, 1, 0) ? "" : " b"}${open(g, ri, ci, 0, -1) ? "" : " l"}${open(g, ri, ci, 0, 1) ? "" : " r"}"></u>` : "").join("")}</button>`; }).join("")).join("")}</div>`
    + say(`<b class="mono">f = ${f}</b>`)
    + row(seg("k", [[0, "DNF z jedniček"], [1, "KNF z nul"]], s.k), seg("n", [[3, "3 proměnné"], [4, "4"]], n));
}, { t: (s, v) => { v = +v; s.c = s.c.includes(v) ? s.c.filter(x => x !== v) : [...s.c, v]; }, k: (s, v) => { s.k = +v; }, n: (s, v) => { s.n = +v; s.c = s.n === 3 ? [0, 1, 4, 5, 6] : [0, 1, 2, 3, 8, 12, 13]; } });

// ---------- krychle: Hammingova vzdálenost ----------
const V3 = { "000": [92, 112], "100": [176, 112], "010": [92, 30], "110": [176, 30], "001": [50, 142], "101": [134, 142], "011": [50, 60], "111": [134, 60] };
const dist = (a, b) => [...a].filter((c, i) => c !== b[i]).length;
def("krychle", () => ({ c: ["000", "111"] }), s => {
  const K = Object.keys(V3), c = s.c; let path = []; if (c.length === 2) { let x = c[0]; path = [x]; [...c[0]].forEach((_, i) => { if (x[i] !== c[1][i]) { x = flip(x, i); path.push(x); } }); }
  const pe = path.slice(1).map((p, i) => [p, path[i]].sort().join()), d = c.length > 1 ? Math.min(...c.flatMap((a, i) => c.slice(i + 1).map(b => dist(a, b)))) : 0;
  return `<svg class="cube" viewBox="8 10 210 154">${K.flatMap(a => K.filter(b => a < b && dist(a, b) === 1).map(b => `<path d="M${V3[a]} ${V3[b]}" class="${pe.includes([a, b].sort().join()) ? "p" : ""}"/>`)).join("")}${K.map(k => `<g data-a="t" data-v="${k}" class="${c.includes(k) ? "on" : ""}" tabindex="0" role="button" aria-label="slovo ${k}"><circle cx="${V3[k][0]}" cy="${V3[k][1]}" r="15" class="hit"/><circle cx="${V3[k][0]}" cy="${V3[k][1]}" r="6"/><text x="${V3[k][0] + (k[0] === "1" ? 11 : -11)}" y="${V3[k][1] + (k[0] === k[2] ? (k[0] === "1" ? 16 : -7) : k[1] === "1" ? -7 : 14)}" class="${k[0] === "1" ? "s" : "e"}">${k}</text></g>`).join("")}</svg>`
    + say(c.length < 2 ? "Vyber aspoň dvě kódová slova." : `d<sub>min</sub> = <b>${d}</b>. ${["", "Chybu nepozná: změnou jednoho bitu vznikne jiné platné slovo.", "Pozná jednu chybu, opravit ji neumí.", "Jednu chybu umí i opravit."][d]}`);
}, { t: (s, v) => { s.c = s.c.includes(v) ? s.c.filter(x => x !== v) : [...s.c, v]; } });

// ---------- Hammingův kód SEC (7 bitů) ----------
const COV = [[1, 3, 5, 7], [2, 3, 6, 7], [4, 5, 6, 7]], secWord = d => { const w = [0, 0, 0, +d[0], 0, +d[1], +d[2], +d[3]]; COV.forEach(c => { w[c[0]] = c.slice(1).reduce((a, i) => a ^ w[i], 0); }); return w; };
def("sec", () => ({ d: "1011", e: [] }), s => {
  const w = secWord(s.d).map((b, i) => s.e.includes(i) ? b ^ 1 : b), bad = COV.map(c => c.reduce((a, i) => a ^ w[i], 0)), at = COV.reduce((a, c, i) => a + (bad[i] ? c[0] : 0), 0), N = ["", "p₁", "p₂", "d₁", "p₃", "d₂", "d₃", "d₄"];
  return `<div class="sec"><div class="secr h">${[1, 2, 3, 4, 5, 6, 7].map(i => `<button data-a="t" data-v="${i}" class="bit${w[i] ? " on" : ""}${s.e.includes(i) ? " er" : ""}${i === at ? " mk" : ""}"><b>${w[i]}</b><small>${N[i]}</small></button>`).join("")}<span></span></div>${COV.map((c, r) => `<div class="secr${bad[r] ? " bad" : ""}">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${c.includes(i) ? "on" : ""}"></i>`).join("")}<span>${bad[r] ? "nesedí, " + c[0] : "sedí"}</span></div>`).join("")}</div>`
    + say(at ? `Nesedí kontroly ${COV.filter((_, i) => bad[i]).map(c => c[0]).join(" + ")} = pozice <b>${at}</b>. ${s.e.length === 1 ? "Tam je chyba." : "Chyby jsou ale dvě, oprava dopadne špatně."}` : s.e.length ? "Kontroly sedí, i když je v kódu víc chyb." : "Klepni na bit a vyrob chybu při přenosu.")
    + row(act("fix", "Opravit", { off: !at, main: 1 }), act("any", "Jiná data"));
}, { t: (s, v) => { v = +v; s.e = s.e.includes(v) ? s.e.filter(x => x !== v) : [...s.e, v]; }, fix: s => { const w = secWord(s.d).map((b, i) => s.e.includes(i) ? b ^ 1 : b), at = COV.reduce((a, c) => a + (c.reduce((x, i) => x ^ w[i], 0) ? c[0] : 0), 0); s.e = s.e.includes(at) ? s.e.filter(x => x !== at) : [...s.e, at]; }, any: s => { s.d = B(rnd(1, 15), 4); s.e = []; } });

// ---------- registry ----------
const LO = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b };
def("registry", () => ({ a: "00001111", b: "01101001", o: "AND" }), s => {
  const r = B(LO[s.o](parseInt(s.a, 2), parseInt(s.b, 2)), 8), hx = x => X(parseInt(x, 2), 2), what = { AND: "Kde má A nulu, tam se bit vynuluje. Kde jedničku, tam zůstane.", OR: "Kde má A jedničku, tam se bit nastaví na 1. Kde nulu, tam zůstane.", XOR: "Kde má A jedničku, tam se bit otočí. Kde nulu, tam zůstane." }[s.o];
  return seg("o", Object.keys(LO).map(k => [k, k]), s.o)
    + `<div class="regs"><span>A</span>${bits(s.a, "fa", { gap: 4 })}<b>${hx(s.a)}</b><span>B</span>${bits(s.b, "fb", { gap: 4 })}<b>${hx(s.b)}</b><span>=</span>${bits(r, "", { gap: 4, on: i => r[i] !== s.b[i], cls: "res" })}<b>${hx(r)}</b></div>`
    + say(what) + row(act("go", `Provést ${s.o} A, B`, { main: 1 }), act("any", "Jiné hodnoty"));
}, { o: (s, v) => { s.o = v; }, fa: (s, i) => { s.a = flip(s.a, +i); }, fb: (s, i) => { s.b = flip(s.b, +i); }, go: s => { s.b = B(LO[s.o](parseInt(s.a, 2), parseInt(s.b, 2)), 8); }, any: s => { s.a = B(rnd(1, 254), 8); s.b = B(rnd(1, 254), 8); } });

// ---------- kolo čísel ----------
const CODE = { p: ["Přímý", i => i < 8 ? i : -(i - 8)], z: ["Posunutá nula", i => i - 7], d: ["Doplňkový", i => i < 8 ? i : i - 16] };
def("kolo", () => ({ i: 6, c: "d" }), s => {
  const f = CODE[s.c][1], C = 110, pt = (i, r) => { const a = (i / 16) * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)].map(v => v.toFixed(1)); }, v = i => s.c === "p" && i === 8 ? "−0" : M(f(i));
  const jump = s.c === "z" ? 15.5 : 7.5, [ax, ay] = pt(jump, 70), [bx, by] = pt(jump, 104);
  return seg("c", Object.entries(CODE).map(([k, x]) => [k, x[0]]), s.c)
    + `<svg class="wheel" viewBox="0 0 220 220"><circle cx="110" cy="110" r="66"/><path d="M${ax} ${ay}L${bx} ${by}" class="cut"/><path d="M110 110L${pt(s.i, 58)}" class="hand"/>${Array.from({ length: 16 }, (_, i) => { const [x, y] = pt(i, 88), [tx, ty] = pt(i, 66), n = f(i) < 0 || v(i) === "−0"; return `<g data-a="i" data-v="${i}" class="${i === s.i ? "on" : ""}${n ? " neg" : ""}" tabindex="0" role="button" aria-label="${B(i, 4)} je ${v(i)}"><circle cx="${x}" cy="${y}" r="14" class="hit"/><circle cx="${tx}" cy="${ty}" r="2.5"/><text x="${x}" y="${+y + 4.5}">${v(i)}</text></g>`; }).join("")}<g class="mid"><circle cx="110" cy="110" r="34"/><text x="110" y="107" class="big">${B(s.i, 4)}</text><text x="110" y="124">${v(s.i)}</text></g></svg>`
    + row(act("inv", "Otočit bity"), act("add", "+1", { v: 1 }), act("add", "−1", { v: -1 }))
    + say({ p: "První bit je znaménko. Nula je tu dvakrát.", z: "Slovo = číslo + 7. Čísla jdou po kole popořadě.", d: "Opačné číslo: otočit bity a přičíst 1. Čára je hranice, za kterou nastává přetečení." }[s.c]);
}, { c: (s, v) => { s.c = v; }, i: (s, v) => { s.i = +v; }, inv: s => { s.i = 15 - s.i; }, add: (s, v) => { s.i = (s.i + +v + 16) % 16; } });

// ---------- sčítačka s přenosem ----------
const T5 = x => B(x < 0 ? x + 32 : x, 5);
def("scitacka", () => ({ x: -14, y: -10, k: 5 }), s => {
  const a = T5(s.x), b = T5(s.y); let c = 0, C = "0", S = ""; for (let i = 4; i >= 0; i--) { const t = +a[i] + +b[i] + c; S = (t % 2) + S; c = t > 1 ? 1 : 0; C = c + C; }
  const sum = s.x + s.y, bad = sum < -16 || sum > 15, val = S[0] === "1" ? parseInt(S, 2) - 32 : parseInt(S, 2), done = s.k === 5, px = v => 10 + (v + 16) / 31 * 300, end = done ? val : s.x;
  const cell = (ch, j, cls = "") => `<td class="${cls}">${ch}</td>`, show = j => 5 - j <= s.k;           // j = sloupec zleva 0..5
  return row(step("x", "X", M(s.x), [s.x <= -16, s.x >= 15]), step("y", "Y", M(s.y), [s.y <= -16, s.y >= 15]))
    + `<table class="sum"><tr class="c"><th>přenos</th>${[...C].map((ch, j) => cell(5 - j <= s.k ? ch : "", j, j < 2 && done ? (C[0] === C[1] ? "eq" : "ne") : "")).join("")}</tr><tr><th>X</th><td></td>${[...a].map((ch, j) => cell(ch, j)).join("")}</tr><tr><th>Y</th><td></td>${[...b].map((ch, j) => cell(ch, j)).join("")}</tr><tr class="s"><th>S</th><td></td>${[...S].map((ch, j) => cell(show(j + 1) && 4 - j < s.k ? ch : "", j, bad && done ? "ne" : "")).join("")}</tr></table>`
    + `<svg class="axis" viewBox="0 0 320 44"><path d="M10 30H310"/>${[-16, -8, 0, 8, 15].map(v => `<path d="M${px(v)} 26v8"/><text x="${px(v)}" y="43">${M(v)}</text>`).join("")}<circle cx="${px(s.x)}" cy="30" r="3.5" class="a"/><circle r="5" class="${bad && done ? "ne" : "b"}" style="transform:translate(${px(end)}px,30px)"/>${done && bad ? `<text x="160" y="14" class="ne">${M(sum)} je mimo rozsah, číslo přeskočilo na ${M(val)}</text>` : done ? `<text x="${clamp(px(val), 40, 280)}" y="16" class="on">${M(val)}</text>` : ""}</svg>`
    + range("k", 0, 5, s.k, "krok") + say(done ? (bad ? "Dva přenosy nejvíc vlevo se <b class='no'>liší: přetečení</b>." : "Dva přenosy nejvíc vlevo jsou <b class='ok'>stejné: platí</b>.") : "Přenos je 1, když jsou ve sloupci aspoň dvě jedničky.");
}, { x: (s, v) => { s.x = clamp(s.x + +v, -16, 15); }, y: (s, v) => { s.y = clamp(s.y + +v, -16, 15); }, k: (s, v) => { s.k = v; } });

def("posun", () => ({ v: -29, w: null, d: 0, lost: "" }), s => {
  const b = B(s.v < 0 ? s.v + 256 : s.v, 8), ok = s.bad !== 1;
  return step("n", "X", M(s.v), [s.v <= -128, s.v >= 127]) + `<div class="shift">${s.d < 0 ? `<em>${s.lost}</em>` : ""}${bits(b, "", { on: i => s.d < 0 ? i >= 8 + s.d : s.d > 0 ? i < s.d : false })}${s.d > 0 ? `<em>${s.lost}</em>` : ""}</div>`
    + row(act("l", "× 2, posun vlevo"), act("r", "div 2, posun vpravo"), act("z", "Znovu", { off: s.d === 0 }))
    + say(!s.d ? "Zkus vynásobit nebo vydělit posunem." : s.d < 0 ? (ok ? "Zprava přišla nula. První bit se nezměnil, výsledek platí." : `První bit se změnil: <b class="no">přetečení</b>.`) : `Zleva se doplnila kopie prvního bitu. Odsunuté bity ${s.lost} = zbytek <b>${parseInt(s.lost, 2)}</b> po dělení ${2 ** s.lost.length}.`);
}, { n: (s, v) => { s.v = clamp(s.v + +v, -128, 127); s.d = 0; s.lost = ""; s.bad = 0; }, z: s => { s.v = -29; s.d = 0; s.lost = ""; s.bad = 0; },
  l: s => { if (s.d > 0) { s.d = 0; s.lost = ""; } const b = B(s.v < 0 ? s.v + 256 : s.v, 8), r = b.slice(1) + "0"; if (r[0] !== b[0]) s.bad = 1; s.lost += b[0]; s.lost = s.lost.slice(-3); s.v = r[0] === "1" ? parseInt(r, 2) - 256 : parseInt(r, 2); s.d = Math.max(-3, s.d - 1); },
  r: s => { if (s.d < 0) { s.d = 0; s.lost = ""; s.bad = 0; } if (s.lost.length > 5) return; const b = B(s.v < 0 ? s.v + 256 : s.v, 8); s.lost = b[7] + s.lost; s.v = Math.floor(s.v / 2); s.d++; } });

// ---------- IEEE 754 ----------
const F32 = x => { const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x); return B(d.getUint32(0), 32); };
def("ieee", () => ({ b: F32(-7.5) }), s => {
  const b = s.b, d = new DataView(new ArrayBuffer(4)); d.setUint32(0, parseInt(b, 2)); const v = d.getFloat32(0), E = parseInt(b.slice(1, 9), 2), m = [...b.slice(9)].reduce((a, c, i) => a + (c === "1" ? 2 ** -(i + 1) : 0), 0), g = (x, c, o) => `<div class="fl ${c}">${bits(x, "", {}).replace(/<span class="bit/g, () => `<button data-a="f" data-v="${o++}" class="bit`).replace(/<\/span>/g, "</button>")}</div>`;
  const num = E === 255 ? (m ? "není číslo" : b[0] === "1" ? "−∞" : "∞") : M(+v.toPrecision(8));
  return `<div class="ieee"><div><small>znaménko</small>${g(b[0], "sg", 0)}</div><div><small>exponent, 8 bitů</small>${g(b.slice(1, 9), "ex", 1)}</div><div class="man"><small>mantisa, 23 bitů</small>${g(b.slice(9), "ma", 9)}</div></div>`
    + out([["znaménko", b[0] === "1" ? "−" : "+"], ["exponent", `${E} − 127 = ${M(E - 127)}`], ["mantisa", M(+m.toPrecision(6))], ["hodnota", E && E < 255 ? `${b[0] === "1" ? "−" : ""}${M(+(1 + m).toPrecision(6))} · 2<sup>${M(E - 127)}</sup> = ${num}` : num, "wide"], ["šestnáctkově", X(parseInt(b, 2), 8).replace(/(..)(?!$)/g, "$1 "), "wide"]])
    + row(...[[13.625, "13,625"], [-7.5, "−7,5"], [2.5, "2,5"], [0.1, "0,1"]].map(([x, l]) => act("n", l, { v: x })));
}, { f: (s, i) => { s.b = flip(s.b, +i); }, n: (s, v) => { s.b = F32(+v); } });
export { esc };

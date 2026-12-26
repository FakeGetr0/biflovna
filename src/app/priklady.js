// Příklady s náhodnými čísly, stejné typy jako v testech na Moodlu. Každý vrátí
//   { q, code?, fig?, ex, work? } a k tomu buď   fill: [{ l: popisek, ok, k?: druh, opts? }]  = výsledek se vpisuje,
//   nebo   ok, no: [3 špatně], mono?   = výběr A až D (špatné odpovědi vycházejí z typických chyb).
// Řádek postupu drž do 34 znaků, ať se vejde na telefon. Kontrola: node scripts/check-priklady.mjs
import { svg } from "./diagram.js";
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const one = a => a[R(0, a.length - 1)];
const some = (a, n) => { a = [...a]; const o = []; while (o.length < n) o.push(a.splice(R(0, a.length - 1), 1)[0]); return o; };
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const B = (x, n) => (x >>> 0).toString(2).padStart(n, "0").slice(-n);
const X = (x, n = 1) => (x >>> 0).toString(16).toUpperCase().padStart(n, "0");
const inv = s => [...s].map(c => c === "1" ? "0" : "1").join("");
const twos = (x, n) => B(x < 0 ? x + 2 ** n : x, n);
const M = x => String(x).replace("-", "−").replace(".", ",");
const grp = (s, k = 4) => s.replace(new RegExp(`(?=(.{${k}})+$)(?!^)`, "g"), " ");
const SUB = { 2: "_{2}", 8: "_{8}", 10: "_{10}", 16: "_{16}" }, NAME = { 2: "dvojkové", 8: "osmičkové", 10: "desítkové", 16: "šestnáctkové" };
function wrong(ok, cand, more) {
  const out = []; ok = String(ok);
  for (const c of cand.map(String)) if (c !== ok && !out.includes(c)) out.push(c);
  for (let i = 0; out.length < 3 && i < 300; i++) { const c = String(more(i)); if (c !== ok && !out.includes(c)) out.push(c); }
  return out.slice(0, 3);
}
const OP = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b };
const digits = (s, Z) => [...s].map((c, i) => [parseInt(c, Z), Z ** (s.length - 1 - i)]).filter(([k]) => k);
const lines = (a, sep = " + ", n = 32) => { const o = [""]; for (const x of a) { const c = o[o.length - 1]; if ((c + sep + x).length > n) o.push(sep.trimStart() + x); else o[o.length - 1] = c ? c + sep + x : String(x); } return o.join("\n"); };
const one1 = (l, ok, k) => [{ l, ok, k }];

// ---------- logika: vyhodnocení tabulkou ----------
const ROWS = [[0, 0], [0, 1], [1, 0], [1, 1]], T = f => ROWS.map(([p, q]) => +!!f(!!p, !!q)).join("");
const LAWS = [["¬(p ∧ q)", "¬p ∨ ¬q", (p, q) => !(p && q)], ["¬(p ∨ q)", "¬p ∧ ¬q", (p, q) => !(p || q)], ["p → q", "¬p ∨ q", (p, q) => !p || q], ["p → q", "¬q → ¬p", (p, q) => !p || q], ["p ⇔ q", "(p → q) ∧ (q → p)", (p, q) => p === q], ["p ⊕ q", "¬(p ⇔ q)", (p, q) => p !== q],
  ["p ∨ (p ∧ q)", "p", p => p], ["p ∧ (p ∨ q)", "p", p => p], ["p ∨ (¬p ∧ q)", "p ∨ q", (p, q) => p || q], ["p ∧ (¬p ∨ q)", "p ∧ q", (p, q) => p && q], ["p ↑ q", "¬p ∨ ¬q", (p, q) => !(p && q)], ["p ↓ q", "¬p ∧ ¬q", (p, q) => !(p || q)], ["¬(p → q)", "p ∧ ¬q", (p, q) => p && !q]];
const FORMS = [["¬p ∨ ¬q", (p, q) => !p || !q], ["¬p ∧ ¬q", (p, q) => !p && !q], ["¬p ∨ q", (p, q) => !p || q], ["¬q → ¬p", (p, q) => !p || q], ["(p → q) ∧ (q → p)", (p, q) => p === q], ["¬(p ⇔ q)", (p, q) => p !== q], ["p", p => p], ["q", (p, q) => q], ["p ∨ q", (p, q) => p || q], ["p ∧ q", (p, q) => p && q], ["p ∧ ¬q", (p, q) => p && !q], ["q → p", (p, q) => !q || p]];
// věty do úloh „Z uvedených výroků logicky vyplývá…“: [kladně, záporně]
const SAY = [["prší", "neprší"], ["svítí slunce", "nesvítí slunce"], ["Petr hraje fotbal", "Petr nehraje fotbal"], ["Jana jde do kina", "Jana nejde do kina"], ["mám deštník", "nemám deštník"], ["Matesovi je smutno", "Matesovi není smutno"], ["Mates má špatnou náladu", "Mates nemá špatnou náladu"], ["počítač běží", "počítač neběží"], ["umím logiku", "neumím logiku"], ["Eva je doma", "Eva není doma"], ["zkouška je těžká", "zkouška není těžká"], ["vlak má zpoždění", "vlak nemá zpoždění"]];
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- tělo úloh s diagramem ----------
const trace = (init, cond, acts) => [init, { w: "I ≤ n", do: [{ i: cond, y: acts }, "I := I + 1"] }, "Piš Vysl, Prom"];

export const GEN = {
  // ================= číselné soustavy =================
  "z-do10"() {
    const Z = one([2, 2, 8, 16]), n = Z === 2 ? R(37, 180) : Z === 8 ? R(70, 500) : R(40, 700), s = X(n) && n.toString(Z).toUpperCase(), e = digits(s, Z);
    return { q: `Převeď (${s})${SUB[Z]} do desítkové soustavy.`, fill: one1("Desítkově", n, "num"), ex: `Každou číslici vynásob mocninou základu ${Z} a sečti.`, work: lines(e.map(([k, m]) => Z === 2 ? m : `${k}·${m}`)) + `\n= ${n}` };
  },
  "z-10do"() {
    const Z = one([2, 2, 8, 16]), n = Z === 2 ? R(21, 120) : Z === 8 ? R(70, 500) : R(100, 900), s = n.toString(Z).toUpperCase(); let r = n;
    return { q: `Převeď (${n})${SUB[10]} do ${NAME[Z]} soustavy.`, fill: one1(cap(NAME[Z].slice(0, -1)) + "y", s, Z === 16 ? "hex" : "num"), ex: `Odečítej největší mocniny ${Z}, které se do čísla vejdou. Kde se mocnina nevejde, patří 0.`, work: digits(s, Z).map(([k, m]) => { r -= k * m; return `${(k + "·" + m).padEnd(7)} zbývá ${r}`; }).join("\n") + `\n→ ${s}` };
  },
  "z-bin-hex"() {
    const n = R(0x1a0, 0xffe), q = grp(n.toString(2)).split(" "), x = X(n);
    return R(0, 1) ? { q: `Převeď (${q.join(" ")})${SUB[2]} do šestnáctkové soustavy.`, fill: one1("Šestnáctkově", x, "hex"), ex: "Čtveřice bitů zprava, každá je jedna šestnáctková číslice.", work: q.map(v => v.padStart(4, "0")).join("  ") + "\n" + q.map(v => X(parseInt(v, 2)).padEnd(4)).join("  ").trimEnd() }
      : { q: `Převeď (${x})${SUB[16]} do dvojkové soustavy.`, fill: one1("Dvojkově", n.toString(2), "num"), ex: "Každá šestnáctková číslice je jedna čtveřice bitů, úvodní nuly vynech.", work: [...x].map(c => `${c} = ${B(parseInt(c, 16), 4)}`).join("\n") };
  },
  "z-bin-oct"() {
    const n = R(70, 500), o = n.toString(8), t = grp(n.toString(2), 3).split(" ");
    return R(0, 1) ? { q: `Převeď (${n.toString(2)})${SUB[2]} do osmičkové soustavy.`, fill: one1("Osmičkově", o, "num"), ex: "Trojice bitů zprava, každá je jedna osmičková číslice.", work: t.map(v => v.padStart(3, "0")).join("  ") + "\n" + t.map(v => String(parseInt(v, 2)).padEnd(3)).join("  ").trimEnd() }
      : { q: `Převeď (${o})${SUB[8]} do šestnáctkové soustavy.`, fill: one1("Šestnáctkově", X(n), "hex"), ex: "Přímo to nejde: osmičkové číslice rozepiš na trojice bitů a ty přeskup po čtyřech.", work: [...o].map(c => B(+c, 3)).join(" ") + "\n" + grp(n.toString(2)).split(" ").map(v => v.padStart(4, "0")).join(" ") + `\n= ${X(n)}` };
  },
  "z-desetinne"() {
    const k = R(3, 4), m = 2 * R(1, 2 ** (k - 1) - 1) + 1, a = R(2, 14), N = m / 2 ** k; let r = N; const w = [];
    while (r) { const d = r * 2; w.push(`${M(r)} · 2 = ${M(d)}`.padEnd(22) + `→ ${d >= 1 ? 1 : 0}`); r = d >= 1 ? d - 1 : d; }
    return { q: `Převeď (${M(a + N)})${SUB[10]} do dvojkové soustavy.`, fill: one1("Dvojkově", `${a.toString(2)},${B(m, k)}`, "dec"), ex: "Celou část převeď zvlášť. Desetinnou násob dvěma: vyjde aspoň 1, piš 1 a odečti ji, jinak piš 0.", work: `${a} = ${a.toString(2)}\n${w.join("\n")}` };
  },

  // ================= logika =================
  "l-dusledek"() {
    const [P, Q] = some(SAY, 2), a = P[0], na = P[1], b = Q[0], nb = Q[1];
    const [v1, v2, f, vals] = one([
      [`${cap(a)} nebo ${b}.`, `${cap(na)}.`, (p, q) => (p || q) && !p], [`Jestliže ${a}, pak ${b}.`, `${cap(a)}.`, (p, q) => (!p || q) && p], [`Jestliže ${a}, pak ${b}.`, `${cap(nb)}.`, (p, q) => (!p || q) && !q],
      [`Buď ${a}, nebo ${b}.`, `${cap(a)}.`, (p, q) => p !== q && p], [`Není pravda, že ${a} a zároveň ${b}.`, `${cap(a)}.`, (p, q) => !(p && q) && p], [`${cap(a)} právě tehdy, když ${b}.`, `${cap(na)}.`, (p, q) => p === q && !p],
      [`Jestliže ${a}, pak ${b}.`, `${cap(b)}.`, (p, q) => (!p || q) && q], [`Jestliže ${a}, pak ${b}.`, `${cap(na)}.`, (p, q) => (!p || q) && !p], [`${cap(a)} nebo ${b}.`, `${cap(a)}.`, (p, q) => (p || q) && p],
    ]);
    const C = [[a, p => p], [na, p => !p], [b, (p, q) => q], [nb, (p, q) => !q], [`jestliže ${b}, pak ${a}`, (p, q) => !q || p], [`jestliže ${na}, pak ${nb}`, (p, q) => p || !q]].map(([s, g]) => ({ s: `„${cap(s)}.“`, yes: ROWS.every(([p, q]) => !f(!!p, !!q) || g(!!p, !!q)) })).filter(c => c.s !== `„${v2}“`);
    const yes = C.filter(c => c.yes), no = C.filter(c => !c.yes), none = "Žádná z ostatních odpovědí není správná";
    const simple = yes.find(c => !/^„Jestliže/.test(c.s)), okC = simple || null, pool = no.map(c => c.s);
    const tab = "p q  oba výroky platí\n" + ROWS.map(([p, q]) => `${p} ${q}  ${f(!!p, !!q) ? "ano" : "ne"}`).join("\n");
    return { q: `Z výroků „${v1}“ a „${v2}“ logicky vyplývá:`, ok: okC ? okC.s : none, no: okC ? [...some(pool, Math.min(2, pool.length)), none].slice(0, 3) : some(pool, 3), ex: okC ? "Podívej se jen na řádky tabulky, kde platí oba výroky. Tam musí platit i závěr." : "V řádcích, kde platí oba výroky, může druhá věc platit i neplatit. Nevyplývá tedy nic.", work: `p = ${a}\nq = ${b}`.split("\n").map(s => s.slice(0, 34)).join("\n") + "\n" + tab };
  },
  "l-hodnota"() {
    const [t, f] = one([["p → q", (p, q) => !p || q], ["p ↑ q", (p, q) => !(p && q)], ["p ↓ q", (p, q) => !(p || q)], ["p ⊕ q", (p, q) => p !== q], ["p ⇔ q", (p, q) => p === q], ["¬p ∨ q", (p, q) => !p || q], ["p ∧ ¬q", (p, q) => p && !q], ["¬(p → q)", (p, q) => p && !q], ["¬p ↓ q", (p, q) => p && !q], ["q → p", (p, q) => !q || p], ["¬p ⊕ q", (p, q) => p === q], ["(p ↑ q) → p", p => p], ["¬(p ⊕ q)", (p, q) => p === q]]), c = T(f), sp = s => [...s].join(" ");
    return { q: `Jaký sloupec má formule ${t}, když řádky p q jdou 00, 01, 10, 11?`, ok: sp(c), no: wrong(sp(c), [sp(inv(c)), sp([...c].reverse().join(""))], () => sp(B(R(0, 15), 4))), mono: 1, ex: "Dosaď všechny čtyři kombinace a vyhodnoť od závorek ven.", work: "p q  výsledek\n" + ROWS.map((r, i) => `${r.join(" ")}  ${c[i]}`).join("\n") };
  },
  "l-druh"() {
    const [t, k] = one([["p ∨ ¬p", 1], ["p ∧ ¬p", 0], ["(p ∧ q) → p", 1], ["p → (p ∨ q)", 1], ["(p → q) ⇔ (¬p ∨ q)", 1], ["(p ∨ ¬q) ⊕ (q → p)", 0], ["¬(p → q) ∨ (p ∧ ¬q)", 2], ["(p ∨ q) → (p ↓ q)", 2], ["(p → q) → p", 2], ["¬¬¬p → ¬p", 1], ["(p ∧ q) ∧ (p ↑ q)", 0], ["(p ⊕ q) ⇔ (p ⇔ q)", 0], ["(p ∧ q) ∨ ¬p", 2], ["(p ∧ (p → q)) → q", 1], ["(p ↓ q) ∧ (p ∨ q)", 0], ["p ⊕ (p ∨ q)", 2], ["((p ∨ q) ∧ ¬p) → q", 1], ["((p ∧ q) ∧ (¬p → q)) → q", 1]]);
    const N = ["Kontradikce", "Tautologie (a tedy i splnitelná)", "Jen splnitelná formule"];
    return { q: `Rozhodni, co je formule ${t}.`, ok: N[k], no: [...N.filter((_, i) => i !== k), "Tautologie i kontradikce zároveň"], ex: ["Vyjde vždy 0.", "Vyjde vždy 1.", "V některých řádcích vyjde 1, v jiných 0."][k] + " Ověříš tabulkou o čtyřech řádcích." };
  },
  "l-ekviv"() {
    const [a, b, f] = one(LAWS), c = T(f), no = some(FORMS.filter(([s, g]) => T(g) !== c && s !== a), 3).map(x => x[0]);
    return { q: `Která formule je tautologicky ekvivalentní s formulí ${a}?`, ok: b, no, ex: "Dvě formule jsou ekvivalentní, když mají stejnou pravdivostní tabulku.", work: `p q  ${a}\n` + ROWS.map((r, i) => `${r.join(" ")}  ${c[i]}`).join("\n") };
  },
  "l-dnf"() {
    let c; do { c = B(R(1, 14), 4); } while (/^(0011|0101|1010|1100)$/.test(c)); const dnf = R(0, 1), L = (v, s, neg) => (neg ? !v : v) ? s : "¬" + s;
    const D = (col, neg) => ROWS.filter((_, i) => col[i] === "1").map(([p, q]) => `(${L(p, "p", neg)} ∧ ${L(q, "q", neg)})`).join(" ∨ "), K = (col, neg) => ROWS.filter((_, i) => col[i] === "0").map(([p, q]) => `(${L(p, "p", !neg)} ∨ ${L(q, "q", !neg)})`).join(" ∧ ");
    const ok = dnf ? D(c) : K(c), cand = dnf ? [D(inv(c)), D(c, 1), K(c)] : [K(inv(c)), K(c, 1), D(c)];
    return { q: `Která formule je ${dnf ? "disjunktivní" : "konjunktivní"} normální forma funkce f?`, code: "p q  f\n" + ROWS.map((r, i) => `${r.join(" ")}  ${c[i]}`).join("\n"), ok, no: wrong(ok, cand, i => (dnf ? D : K)(B(R(1, 14), 4), i % 2)), ex: dnf ? "DNF: vezmi řádky, kde vyšla 1. V každém spoj proměnné přes ∧ (nula = negace) a řádky přes ∨." : "KNF: vezmi řádky, kde vyšla 0. V každém spoj proměnné přes ∨ (jednička = negace) a řádky přes ∧." };
  },
  "l-fuzzy"() {
    const a = R(1, 9) / 10; let b; do { b = R(1, 9) / 10; } while (b === a);
    return { q: `Ve fuzzy logice má x hodnotu ${M(a)} a y hodnotu ${M(b)}. Urči hodnoty výrazů.`, fill: [{ l: "x · y", ok: M(Math.min(a, b)), k: "dec" }, { l: "x + y", ok: M(Math.max(a, b)), k: "dec" }, { l: "doplněk x", ok: M(+(1 - a).toFixed(1)), k: "dec" }], ex: "Součin je menší z hodnot, součet větší z hodnot, doplněk je 1 − x." };
  },

  // ================= kódy =================
  "h-vzdalenost"() {
    const n = R(5, 8), a = B(R(0, 2 ** n - 1), n), at = some(range(n, i => i), R(1, n - 1)), b = [...a].map((c, i) => at.includes(i) ? (c === "1" ? "0" : "1") : c).join("");
    return { q: `Urči Hammingovu vzdálenost kódových slov ${a} a ${b}.`, fill: one1("d(X, Y)", at.length, "num"), ex: "Spočítej pozice, na kterých se slova liší.", work: `${a}\n${b}\n${range(n, i => at.includes(i) ? "↑" : " ").join("")}  liší se ${at.length}×` };
  },
  "h-dmin"() {
    let W, D; do { W = some(range(32, i => B(i, 5)), 3); D = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [...W[i]].filter((c, k) => c !== W[j][k]).length); } while (Math.min(...D) > 3 || (Math.min(...D) === 1 && R(0, 1)));
    const m = Math.min(...D), O = ["obyčejný", "zabezpečující", "samoopravný"];
    return { q: `Kód má slova X = ${W[0]}, Y = ${W[1]}, Z = ${W[2]}. Urči minimální kódovou vzdálenost a druh kódu.`, fill: [{ l: "d_{min}", ok: m, k: "num" }, { l: "Druh kódu", ok: O[m - 1], opts: O }], ex: "Rozhoduje nejmenší vzdálenost ze všech dvojic. Od 2 je kód zabezpečující, od 3 samoopravný.", work: ["d(X,Y)", "d(X,Z)", "d(Y,Z)"].map((s, i) => `${s} = ${D[i]}`).join("\n") };
  },
  "h-kolik"() { const d = R(2, 8); return { q: `Kód má minimální kódovou vzdálenost ${d}. Kolik chyb umí detekovat a kolik opravit?`, fill: [{ l: "Detekuje", ok: d - 1, k: "num" }, { l: "Opraví", ok: Math.floor((d - 1) / 2), k: "num" }], ex: "Detekuje d_{min} − 1 chyb, opraví (d_{min} − 1) div 2 chyb.", work: `${d} − 1 = ${d - 1}\n(${d} − 1) div 2 = ${Math.floor((d - 1) / 2)}` }; },
  "h-parita"() {
    const w = B(R(1, 126), 7), c = [...w].filter(x => x === "1").length;
    return { q: `Jaký paritní bit doplníš ke slovu ${w}?`, fill: [{ l: "Sudá parita", ok: c % 2, k: "num" }, { l: "Lichá parita", ok: 1 - c % 2, k: "num" }], ex: `Slovo má ${c} ${c === 1 ? "jedničku" : c < 5 ? "jedničky" : "jedniček"}. Sudá parita doplní počet na sudý, lichá na lichý.` };
  },

  // ================= logické instrukce =================
  "i-rada"() {
    const o = [one(["AND", "OR", "XOR"]), one(["AND", "OR", "XOR"])], a = R(0x11, 0xee), b = R(0x11, 0xee), b1 = OP[o[0]](a, b), a1 = OP[o[1]](b1, a);
    return { q: `A = (${X(a, 2)})_{16}, B = (${X(b, 2)})_{16}. Urči obsah registrů po provedení instrukcí za sebou.`, code: `${o[0]} A, B\n${o[1]} B, A`, fill: [{ l: "A (hex)", ok: X(a1, 2), k: "hex" }, { l: "B (hex)", ok: X(b1, 2), k: "hex" }], ex: "Výsledek se vždy uloží do druhého operandu a další instrukce už pracuje se změněnou hodnotou.", work: `A = ${grp(B(a, 8))}\nB = ${grp(B(b, 8))}\n${o[0]} A, B\nB = ${grp(B(b1, 8))} = ${X(b1, 2)}\n${o[1]} B, A\nA = ${grp(B(a1, 8))} = ${X(a1, 2)}` };
  },
  "i-maska"() {
    const at = some(range(16, i => i), 3).sort((x, y) => x - y), k = R(0, 2), [t, ins, bit] = [["vynulovat", "AND", 0], ["nastavit na 1", "OR", 1], ["znegovat", "XOR", 1]][k], m = range(16, i => at.includes(i) ? bit : 1 - bit).join("");
    return { q: `V 16bitovém registru A máš ${t} bity číslo ${at.join(", ")} a ostatní zachovat (číslují se zleva od 0). Navrhni instrukci a masku m.`, fill: [{ l: "Instrukce", ok: ins, opts: ["AND", "OR", "XOR"] }, { l: "Maska m (hex)", ok: X(parseInt(m, 2), 4), k: "hex" }], ex: ["Nulu vyrobí AND s nulou, ostatní bity zachová AND s jedničkou.", "Jedničku vyrobí OR s jedničkou, ostatní bity zachová OR s nulou.", "Bit otočí XOR s jedničkou, ostatní zachová XOR s nulou."][k], work: `${grp(m)}\n= ${X(parseInt(m, 2), 4)}\n${ins} m, A` };
  },

  // ================= celá čísla =================
  "c-rozsah"() {
    const n = one([4, 5, 6, 8, 10, 12]), h = 2 ** (n - 1), [t, a, b] = one([["přímého kódu", -h + 1, h - 1], ["kódu s posunutou nulou (báze 2^{n−1} − 1)", -h + 1, h], ["doplňkového kódu", -h, h - 1]]);
    return { q: `Z jakého intervalu jde ukládat čísla do ${n}bitového ${t}?`, fill: [{ l: "Od", ok: M(a), k: "int" }, { l: "Do", ok: b, k: "num" }], ex: "Přímý kód je souměrný, posunutá nula má o jedno kladné číslo víc, doplňkový kód o jedno záporné víc.", work: `2^${n - 1} = ${h}` };
  },
  "c-posun"() {
    const n = one([4, 5, 6, 8]), h = 2 ** (n - 1), x = one([1, -1]) * R(2, h - 2), v = x + h - 1;
    return { q: `Ulož číslo ${M(x)} v ${n}bitovém kódu s posunutou nulou (báze 2^{n−1} − 1).`, fill: one1("Dvojkově", B(v, n), "num"), ex: "Přičti bázi posunutí a výsledek zapiš dvojkově.", work: `báze = 2^${n - 1} − 1 = ${h - 1}\n${M(x)} + ${h - 1} = ${v}\n${v} = ${B(v, n)}` };
  },
  "c-primy"() {
    const n = one([5, 6, 8]), h = 2 ** (n - 1), a = R(2, h - 1);
    return { q: `Jak se číslo −${a} uloží v ${n}bitovém přímém kódu?`, fill: one1("Dvojkově", "1" + B(a, n - 1), "num"), ex: "První bit je znaménko (1 = záporné), zbytek je obyčejná hodnota čísla.", work: `${a} = ${B(a, n - 1)}\nznaménko 1 → 1${B(a, n - 1)}` };
  },
  "c-zapis"() {
    const n = one([6, 8, 8]), a = R(3, 2 ** (n - 1) - 1), p = B(a, n), ok = twos(-a, n), L = String(a).length + 1, hex = n === 8;
    return { q: `Jak bude v ${n}bitovém doplňkovém kódu uloženo číslo −${a}?`, fill: [{ l: "Dvojkově", ok, k: "num" }, ...(hex ? [{ l: "Šestnáctkově", ok: X(parseInt(ok, 2), 2), k: "hex" }] : [])], ex: "Zapiš kladné číslo, otoč všechny bity a přičti 1.", work: `${String(a).padStart(L)} = ${p}\n${" ".repeat(L + 3)}${inv(p)}  otočit\n−${a} = ${ok}  přičíst 1` };
  },
  "c-cti"() {
    const n = one([5, 6, 8]), a = R(3, 2 ** (n - 1) - 1), neg = R(0, 3), w = twos(neg ? -a : a, n), u = parseInt(w, 2);
    return { q: `V ${n} bitech je v doplňkovém kódu uloženo ${w}. Jaké je to číslo?`, fill: one1("Desítkově", M(neg ? -a : a), "int"), ex: neg ? `První bit je 1, číslo je záporné: odečti 2^{${n}}.` : "První bit je 0, číslo je kladné a čte se obyčejně.", work: neg ? `${w} = ${u}\n${u} − ${2 ** n} = −${a}` : `${w} = ${a}` };
  },
  "c-soucet"() {
    const n = 8, L = 128, fits = !!R(0, 2); let x, y; do { x = one([1, -1]) * R(20, 120); y = one([1, -1]) * R(20, 120); } while ((x + y >= -L && x + y < L) !== fits || x + y === 0);
    const P = twos(x, n), Q = twos(y, n), S = B(x + y + 512, n); let c = 0, C = "0"; for (let i = n - 1; i >= 0; i--) { c = +P[i] + +Q[i] + c >= 2 ? 1 : 0; C = c + C; }
    return { q: `V 8bitovém doplňkovém kódu jsou uložena čísla X = ${M(x)} a Y = ${M(y)}. Urči jejich součet a rozhodni, jestli je platný.`, fill: [{ l: "Součet S (hex)", ok: X(parseInt(S, 2)), k: "hex" }, { l: "Přenos C (hex)", ok: X(parseInt(C, 2)), k: "hex" }, { l: "Výsledek", ok: fits ? "platný" : "neplatný", opts: ["platný", "neplatný"] }],
      ex: `Dva přenosy nejvíc vlevo jsou ${C[0]} a ${C[1]}: ${C[0] === C[1] ? "stejné, výsledek platí" : "různé, došlo k přetečení"}.`, work: `X   ${P}  ${M(x).padStart(4)}\nY   ${Q}  ${M(y).padStart(4)}\nC  ${C}  = ${X(parseInt(C, 2))}\nS   ${S}  = ${X(parseInt(S, 2))}` };
  },
  "c-krat"() {
    const k = R(1, 3); let a; do { a = one([1, -1]) * R(3, 60); } while (Math.abs(a * 2 ** k) > 200); const w = twos(a, 8), r = a * 2 ** k, s = (w + "0".repeat(k)).slice(-8), ok = r >= -128 && r < 128;
    return { q: `V 8bitovém doplňkovém kódu je X = ${M(a)}. Vynásob ho ${2 ** k} bitovým posunem.`, fill: [{ l: "Bity po posunu", ok: s, k: "num" }, { l: "Výsledek", ok: ok ? "platný" : "neplatný", opts: ["platný", "neplatný"] }], ex: ok ? `Posun o ${k} vlevo, zprava nuly. První bit se cestou nezměnil, výsledek platí.` : `Posun o ${k} vlevo, zprava nuly. První bit se cestou změnil, došlo k přetečení.`, work: `${w}  ${M(a)}\n${s}  ${ok ? M(r) : `${M(r)} se nevejde`}` };
  },
  "c-deleno"() {
    const k = R(2, 3), D = 2 ** k; let a; do { a = one([1, -1, -1]) * R(9, 100); } while (a % D === 0); const w = twos(a, 8), d = Math.floor(a / D), m = a - d * D;
    return { q: `V 8bitovém doplňkovém kódu je X = ${M(a)}. Urči X div ${D} a X mod ${D} bitovým posunem.`, fill: [{ l: `X div ${D}`, ok: M(d), k: "int" }, { l: `X mod ${D}`, ok: m, k: "num" }], ex: a < 0 ? "Zleva se doplňují jedničky, proto se podíl zaokrouhlí dolů. Odsunuté bity jsou zbytek." : "Zleva se doplní nuly, odsunuté bity jsou zbytek.", work: `${w}  ${M(a)}\n${twos(d, 8)} | ${w.slice(-k)}\npodíl ${M(d)}, zbytek ${m}` };
  },

  // ================= IEEE 754 =================
  "f-cti"() {
    const e = R(0, 6), [m, bits] = one([[.5, "1"], [.25, "01"], [.75, "11"], [.125, "001"], [.375, "011"], [.625, "101"], [.875, "111"]]), s = R(0, 1), v = (s ? -1 : 1) * (1 + m) * 2 ** e, E = B(e + 127, 8), word = s + E + bits.padEnd(23, "0"), h = X(parseInt(word, 2), 8);
    return { q: `Ve formátu IEEE 754 (32 bitů) je uloženo (${grp(h, 2)})_{16}. Jaké je to číslo?`, fill: one1("Desítkově", M(v), "decint"), ex: "Rozděl bity na 1 + 8 + 23. Od exponentu odečti 127, před mantisu patří 1.", work: `${s} | ${E} | ${bits.padEnd(4, "0")}…\ne = ${e + 127} − 127 = ${e}\nm = ${M(m)}\n${s ? "−" : ""}${M(1 + m)} · 2^${e} = ${M(v)}` };
  },
  "f-uloz"() {
    const e = R(0, 5), k = R(1, 4), m = (2 * R(0, 2 ** (k - 1) - 1) + 1) / 2 ** k, s = R(0, 1), v = (1 + m) * 2 ** e, E = B(e + 127, 8), bits = B(m * 16, 4), word = s + E + bits.padEnd(23, "0"), h = X(parseInt(word, 2), 8);
    return { q: `Ulož číslo ${s ? "−" : ""}${M(v)} ve formátu IEEE 754 (32 bitů).`, fill: [{ l: "Exponent e′ (desítkově)", ok: e + 127, k: "num" }, { l: "Celé slovo (hex)", ok: h, k: "hex" }], ex: "Vyděl číslo mocninou dvou na tvar 1,m · 2^{e}, k exponentu přičti 127 a mantisu převeď násobením dvěma.", work: `${M(v)} = ${M(1 + m)} · 2^${e}\n${e} + 127 = ${e + 127} = ${E}\nm = ${M(m)} = ,${bits}\n${s} | ${E} | ${bits}…\n= ${grp(h, 2)}` };
  },

  // ================= algoritmy =================
  "a-diagram"() {
    const n = R(8, 10), A = some(range(100, i => i + 2), n), K = one([20, 30, 40, 50]);
    const [cond, f] = one([["A[I] mod 2 ≠ 0", v => v % 2], ["A[I] mod 2 = 0", v => !(v % 2)], [`A[I] > ${K}`, v => v > K], ["A[I] > Vysl", (v, V) => v > V]]), last = cond === "A[I] > Vysl" || R(0, 1);
    let V = 0, P = 0; const w = ["I   A[I]  Vysl  Prom"]; A.forEach((v, i) => { if (f(v, V)) { if (last) { V = v; P = i + 1; } else { V += v; P++; } w.push(`${String(i + 1).padEnd(4)}${String(v).padEnd(6)}${String(V).padEnd(6)}${P}`); } });
    return { q: `Jaké hodnoty budou v proměnných Vysl a Prom po provedení algoritmu, když je v poli A posloupnost ${A.join(", ")}?`, fig: svg(trace("I := 1, Vysl := 0, Prom := 0", cond, last ? ["Vysl := A[I]", "Prom := I"] : ["Vysl := Vysl + A[I]", "Prom := Prom + 1"]), "vd"), fill: [{ l: "Prom", ok: P, k: "num" }, { l: "Vysl", ok: V, k: "num" }],
      ex: cond === "A[I] > Vysl" ? "Algoritmus hledá největší prvek a jeho pořadí." : last ? "Hodnoty se pokaždé přepíšou, zůstane tedy poslední prvek, který podmínku splnil, a jeho pořadí." : "Vysl sčítá prvky, které podmínku splnily, Prom je počítá.", work: w.join("\n") };
  },
  "a-cteni"() {
    const a = R(4, 6), num = some(range(60, i => i + 2), a + 2), S = [...num.slice(0, a), 0, ...num.slice(a)], sum = R(0, 1), p0 = R(0, 1); let p = p0, r = 0; const w = ["Číslo  Prom1  Prom2"];
    for (const c of S) { if (!c) break; if (c % 2 === 0) p++; else r += sum ? c : 1; w.push(`${String(c).padEnd(7)}${String(p).padEnd(7)}${r}`); }
    return { q: `Urči obsah proměnných Prom1 a Prom2 při postupném čtení hodnot ${S.join(", ")}.`, fig: svg([`Prom1 := ${p0}, Prom2 := 0`, "Čti Číslo", { w: "Číslo ≠ 0", do: [{ i: "Číslo mod 2 = 0", y: ["Prom1 := Prom1 + 1"], n: [sum ? "Prom2 := Prom2 + Číslo" : "Prom2 := Prom2 + 1"] }, "Čti Číslo"] }, "Piš Prom1, Prom2"], "ps"), fill: [{ l: "Prom1", ok: p, k: "num" }, { l: "Prom2", ok: r, k: "num" }],
      ex: `Čtení skončí u nuly, čísla za ní už se nepočítají.${p0 ? " Pozor, Prom1 začíná na 1." : ""}`, work: w.join("\n") };
  },
  "a-modcyklus"() {
    const b = R(3, 9), k = R(2, 5), r = R(0, b - 1), a = b * k + r;
    return { q: `Algoritmus počítá DIV a MOD odčítáním. Jak dopadne pro A = ${a} a B = ${b}?`, fig: svg(["MOD := A, DIV := 0", { w: "MOD ≥ B", do: ["MOD := MOD − B", "DIV := DIV + 1"] }, "Piš DIV, MOD"], "ps"), fill: [{ l: "DIV", ok: k, k: "num" }, { l: "MOD", ok: r, k: "num" }], ex: "DIV je počet průchodů cyklem, MOD to, co zbylo.", work: lines(range(k + 1, i => a - i * b), " → ") + `\n${r} < ${b}, konec` };
  },
  "a-hodnoty"() {
    const x0 = R(6, 14), y0 = R(2, 7), n = R(3, 4), z0 = y0 * R(3, 6); let x = x0, y = y0, z = z0; const w = ["i  x   y   z"]; for (let i = 1; i <= n; i++) { x -= 1; y += 2; z = Math.floor(z / 2); w.push(`${i}  ${String(x).padEnd(4)}${String(y).padEnd(4)}${z}`); }
    return { q: "Urči hodnoty x, y, z po provedení algoritmu.", code: `x := ${x0};\ny := ${y0};\nz := ${z0};\npro i od 1 do ${n} opakuj\n  x := x - 1;\n  y := y + 2;\n  z := z div 2;`, fill: [{ l: "x", ok: x, k: "num" }, { l: "y", ok: y, k: "num" }, { l: "z", ok: z, k: "num" }], ex: "Udělej si testovací tabulku a projdi cyklus krok za krokem. div zahazuje zbytek.", work: w.join("\n") };
  },

  // ================= C++ =================
  "p-for"() {
    const a = R(1, 3), s = R(1, 3), n = R(3, 5), v = range(n, i => a + i * s), le = R(0, 1), lim = le ? v[n - 1] : v[n - 1] + 1, sum = v.reduce((p, c) => p + c, 0);
    return { q: "Co program vypíše?", code: `int S = 0;\nfor (int I = ${a}; I ${le ? "<=" : "<"} ${lim}; I = I + ${s})\n  S = S + I;\ncout << S;`, fill: one1("Výpis", sum, "num"), ex: `I nabude hodnot ${v.join(", ")}.`, work: `${v.join(" + ")} = ${sum}` };
  },
  "p-dowhile"() {
    const a = R(1, 9), s = R(1, 3), dw = R(0, 1), lim = R(0, 1) ? a - R(0, 1) : a + R(4, 9); let i = a, c = 0; if (dw) do { c++; i += s; } while (i < lim); else while (i < lim) { c++; i += s; }
    return { q: "Kolikrát se provede tělo cyklu?", code: dw ? `int I = ${a}, C = 0;\ndo {\n  C++;\n  I = I + ${s};\n} while (I < ${lim});` : `int I = ${a}, C = 0;\nwhile (I < ${lim}) {\n  C++;\n  I = I + ${s};\n}`, fill: one1("Počet průchodů", c, "num"), ex: dw ? "do while testuje podmínku až na konci, tělo proto proběhne vždycky aspoň jednou." : "while testuje podmínku na začátku, tělo tedy nemusí proběhnout ani jednou.", work: lines(range(c + 1, k => a + k * s), ", ", 30).replace(/^/, "I: ") };
  },
  "p-odkaz"() {
    const y = R(3, 6), x = y * R(2, 4) + R(1, y - 1), q = Math.floor(x / y), r = x % y, ref = R(0, 1);
    return { q: `V proměnných je X = ${x} a Y = ${y}. Co vrátí deleni(X, Y) a co bude potom v X?`, code: `int deleni(int ${ref ? "&" : ""}A, int ${ref ? "&" : ""}B) {\n  int D = 0;\n  while (A >= B) {\n    A = A - B;\n    D++;\n  }\n  return D;\n}`, fill: [{ l: "Vrátí", ok: q, k: "num" }, { l: "X potom", ok: ref ? r : x, k: "num" }], ex: ref ? "Znak & znamená předání odkazem: funkce pracuje přímo s proměnnou X a změní ji." : "Bez znaku & se předává hodnota: funkce mění jen svou kopii, X zůstane." };
  },
  "p-int"() {
    const a = R(1, 9), v = `${a}.${one([25, 5, 56, 75, 8, 94])}`, neg = R(0, 1);
    return { q: "Co program vypíše?", code: `float C = ${neg ? "-" : ""}${v};\nint B = C;\ncout << B;`, fill: one1("Výpis", M(neg ? -a : a), "int"), ex: "Při převodu reálného čísla na celé se desetinná část zahodí, nezaokrouhluje se." };
  },
  "p-retezec"() {
    const s = one(["Ahoj!", "Pole", "Algoritmus", "Data", "Jazyk C", "Zkouska", "Heslo", "Student"]), n = s.length, i = R(1, Math.min(4, n - 1));
    return { q: `Kolik prvků má pole a jaký znak je v S[${i}]?`, code: `char S[] = "${s}";`, fill: [{ l: "Počet prvků", ok: n + 1, k: "num" }, { l: `S[${i}]`, ok: s[i], k: "chr" }], ex: `Prvky se číslují od nuly a řetězec končí znakem \`\\0\`, pole je tedy o jeden prvek delší než text (${n} + 1).` };
  },
  "p-matice"() {
    const N = one([10, 20]), k = R(0, 3), t = ["na hlavní diagonále", "na vedlejší diagonále", "nad hlavní diagonálou", "pod hlavní diagonálou"]; let I, J;
    do { I = R(1, N); J = k === 0 ? I : k === 1 ? N - I + 1 : R(1, N); } while (k === 2 && I >= J || k === 3 && I <= J || k !== 1 && I + J === N + 1 || k === 1 && I === J);
    return { q: `Matice M má ${N} × ${N} prvků číslovaných od 1. Kde leží prvek M[${I}][${J}] (řádek, sloupec)?`, ok: cap(t[k]), no: t.filter((_, i) => i !== k).map(cap), ex: k === 1 ? `Na vedlejší diagonále platí I = N − J + 1: ${I} = ${N} − ${J} + 1.` : `Řádek ${I} je ${I < J ? "menší než" : I > J ? "větší než" : "stejný jako"} sloupec ${J}.` };
  },
  "p-ukazatel"() {
    const a = R(-40, -11), b = R(11, 60), k = R(0, 2), [op, x, y, ex] = [["*V = *U;", a, a, "Zkopíruje se obsah. Ukazatele dál ukazují na různá místa, v obou je teď stejná hodnota."], ["V = U;\n*V = 5;", 5, 5, "Zkopíruje se adresa. Oba ukazatele teď míří na stejné místo, změna přes V je vidět i přes U."], ["*U = *U + 1;", a + 1, b, "Mění se jen hodnota, na kterou ukazuje U."]][k];
    return { q: "Jaké hodnoty budou v *U a *V po provedení programu?", code: `int *U = new int, *V = new int;\n*U = ${a};\n*V = ${b};\n${op}`, fill: [{ l: "*U", ok: M(x), k: "int" }, { l: "*V", ok: M(y), k: "int" }], ex };
  },

  // ================= zásobník, fronta, rekurze =================
  "d-zasobnik"() {
    const v = some(range(80, i => i + 10), 5), q = R(0, 1), ops = [], st = []; let out = null, i = 0;
    for (const p of one(["VVOVO", "VVVOO", "VOVVO", "VVOVVO", "VVVOVO"])) { if (p === "V") { st.push(v[i]); ops.push(`${q ? "VlozDoFronty" : "VlozNaZasobnik"}(${v[i++]});`); } else { out = q ? st.shift() : st.pop(); ops.push(q ? "VyjmiZFronty();" : "VyjmiZeZasobniku();"); } }
    return { q: `Která hodnota se vyjme jako poslední a kolik prvků ve struktuře zůstane?`, code: ops.join("\n"), fill: [{ l: "Vyjmuto naposled", ok: out, k: "num" }, { l: "Zůstane prvků", ok: st.length, k: "num" }], ex: q ? "Fronta je FIFO: první vložený jde ven první." : "Zásobník je LIFO: poslední vložený jde ven první." };
  },
  "d-fronta"() {
    const max = one([8, 10, 100]), zf = R(max - 4, max - 2), d = R(3, Math.min(6, max - 2)), kf = (zf + d) % max;
    return { q: `Cyklická fronta má MAX = ${max}, ZF = ${zf} a KF = ${kf}. Jaká je její délka?`, code: "DF = (KF - ZF + MAX) % MAX;", fill: one1("DF", d, "num"), ex: "KF je menší než ZF, protože se fronta přetočila přes konec pole. Proto se přičítá MAX.", work: `(${kf} − ${zf} + ${max}) % ${max}\n= ${kf - zf + max} % ${max} = ${d}` };
  },
  "r-faktorial"() {
    const n = R(3, 6); let f = 1; for (let i = 2; i <= n; i++) f *= i;
    return { q: `Co vrátí R_Fakt(${n}) a kolikrát se funkce celkem zavolá?`, code: "long R_Fakt(int P) {\n  if (P == 0) return 1;\n  return P * R_Fakt(P - 1);\n}", fill: [{ l: "Vrátí", ok: f, k: "num" }, { l: "Počet volání", ok: n + 1, k: "num" }], ex: "Funkce se volá i pro nulu, kde se rekurze zastaví.", work: `${range(n, i => n - i).join(" · ")} · 1 = ${f}\nvolání pro ${range(n + 1, i => n - i).join(", ")}` };
  },
  "r-test"() {
    const n = one([4, 5, 6, 8, 10]), after = R(0, 2), s = one([1, 1, 2]), eq = R(0, 1), seq = []; const run = p => { const go = eq ? p >= s : p > 0; if (after) { if (go) run(p - s); seq.push(p); } else { seq.push(p); if (go) run(p - s); } }; if (n % s) return GEN["r-test"](); run(n);
    const t = a => `Výpis posloupnosti ${a.join(" ")}`, down = [...seq].sort((a, b) => b - a), up = [...down].reverse(), ok = t(seq);
    return { q: `Co bude výsledkem volání Test(${n})?`, code: after ? `void Test(int Param) {\n  if (Param ${eq ? ">= " + s : "> 0"}) Test(Param - ${s});\n  cout << Param << " ";\n}` : `void Test(int Param) {\n  cout << Param << " ";\n  if (Param ${eq ? ">= " + s : "> 0"}) Test(Param - ${s});\n}`, ok, no: wrong(ok, [t(up), t(down), t(up.slice(1)), `Výpis ${n}krát hodnoty 0`], () => `Výpis hodnoty ${n}`), ex: after ? "Výpis stojí až za rekurzivním voláním, provede se tedy při návratu: nejdřív vypíše nejvnitřnější volání." : "Výpis stojí před rekurzivním voláním, hodnoty se vypisují hned, od největší." };
  },
  "r-vypis"() {
    const w = some([..."abcdefghk"], 3), k = R(0, 2), pre = w.join(" "), post = [...w].reverse().join(" "), C = ["    cout << Z << \" \";\n    Znak();\n  }", "    Znak();\n    cout << Z << \" \";\n  }", "    Znak();\n  }\n  cout << Z << \" \";"], O = [pre, post, "* " + post];
    return { q: `Co se vypíše, když postupně zadáš ${w.join(", ")}, *?`, code: `void Znak() {\n  char Z;\n  cin >> Z;\n  if (Z != '*') {\n${C[k]}\n}`, ok: O[k], no: [...O.filter((_, i) => i !== k), pre + " *"], mono: 1, ex: ["Výpis je před rekurzivním voláním, znaky se vypíšou hned.", "Výpis je až po návratu z rekurze, proto pozpátku. Hvězdička se nevypíše, podmínka pro ni neplatí.", "Výpis je mimo podmínku, provede se i pro hvězdičku, a ta je na řadě první."][k] };
  },

  // ================= hledání, řazení, strom =================
  "v-puleni"() {
    const p = R(5, 10), n = 2 ** p;
    return { q: `Seřazené pole má ${n} prvků. Kolik kroků nejvýš udělá přímá metoda a kolik binární půlení?`, fill: [{ l: "Přímá metoda", ok: n, k: "num" }, { l: "Binární půlení", ok: p, k: "num" }], ex: `Přímá metoda projde v nejhorším případě všechno. Půlení zmenší prostor pokaždé na polovinu: ${n} = 2^{${p}}.` };
  },
  "v-hash"() {
    const N = one([10, 16, 20]), K = R(30, 127), r = (K + 1) % 128 % N + 1; let k2; do { k2 = K + N * one([1, -1, 2]); } while (k2 < 1 || k2 > 126);
    return { q: `Do kterého řádku tabulky uloží rozptylovací funkce klíč K = ${K} a klíč K = ${k2}?`, code: `radek = ((K + 1) % 128) % ${N} + 1;`, fill: [{ l: `K = ${K}`, ok: r, k: "num" }, { l: `K = ${k2}`, ok: (k2 + 1) % 128 % N + 1, k: "num" }], ex: r === (k2 + 1) % 128 % N + 1 ? "Oba klíče míří do stejného řádku. Tomu se říká kolize." : "Každý klíč má svůj řádek, kolize nenastala.", work: `${K}: ${K + 1} % ${N} + 1 = ${r}\n${k2}: ${k2 + 1} % ${N} + 1 = ${(k2 + 1) % 128 % N + 1}` };
  },
  "v-bubble"() {
    const n = 5, a = some(range(60, i => i + 5), n), b = [...a], w = []; let s = 0; for (let i = 0; i < n - 1; i++) { if (b[i] > b[i + 1]) { [b[i], b[i + 1]] = [b[i + 1], b[i]]; s++; } w.push(b.join(" ")); }
    const ok = b.join(" "), sorted = [...a].sort((x, y) => x - y).join(" "); if (s < 2 || ok === sorted) return GEN["v-bubble"]();
    const c = [...a], mi = c.indexOf(Math.min(...c)); [c[0], c[mi]] = [c[mi], c[0]];
    return { q: `Jak bude vypadat pole ${a.join(" ")} po prvním průchodu metodou Bubble Sort?`, ok, no: wrong(ok, [sorted, c.join(" "), [...b.slice(0, 3), b[4], b[3]].join(" ")], () => some(a, n).join(" ")), mono: 1, ex: "Porovnávají se sousedi zleva doprava a větší se posune doprava. Největší prvek tak skončí na konci.", work: w.join("\n") };
  },
  "v-quick"() {
    const a = some(range(60, i => i + 5), 6), b = [...a]; let p = 0; const w = [b.join(" ")]; for (let i = 1; i < 6; i++) if (b[i] < b[0]) { p++; if (p !== i) { [b[p], b[i]] = [b[i], b[p]]; w.push(b.join(" ")); } } [b[0], b[p]] = [b[p], b[0]]; w.push(b.join(" "));
    if (p < 1 || p > 4) return GEN["v-quick"]();
    return { q: `Quick Sort vezme jako pivot první prvek pole ${a.join(" ")}. Kolik prvků skončí nalevo od něj a kolik napravo?`, fill: [{ l: "Nalevo", ok: p, k: "num" }, { l: "Napravo", ok: 5 - p, k: "num" }], ex: `Nalevo jdou prvky menší než pivot ${a[0]}, napravo ostatní. Obě části se pak řadí stejně.`, work: `pivot ${a[0]}\nmenší: ${a.filter(x => x < a[0]).join(", ")}\nvětší: ${a.filter(x => x > a[0]).join(", ")}` };
  },
  "s-vloz"() {
    const [K, add, T] = bst(), t = (x, d) => `Jako ${d === "R" ? "pravý" : "levý"} potomek uzlu ${x}`; let n; do { n = R(10, 95); } while (K.includes(n)); const path = []; for (let c = K[0]; c !== undefined; c = T[c][n > c ? "R" : "L"]) path.push(c); const [p, s] = add(n);
    return { q: `Do prázdného vyhledávacího stromu vložíš postupně ${K.join(", ")}. Kam se potom zařadí ${n}?`, ok: t(p, s), no: wrong(t(p, s), [t(p, s === "R" ? "L" : "R"), t(path[path.length - 2] ?? K[1], s)], () => t(one(K.filter(k => k !== p)), one(["L", "R"]))), ex: "Od kořene: větší klíč jde doprava, menší doleva, až narazíš na volné místo.", work: path.map(c => `${n} ${n > c ? ">" : "<"} ${c} → ${n > c ? "doprava" : "doleva"}`).join("\n") };
  },
  "s-nahrada"() {
    const [K, , T] = bst(); let l = T[50].L; while (T[l].R !== undefined) l = T[l].R; let r = T[50].R; while (T[r].L !== undefined) r = T[r].L;
    return { q: `Do prázdného vyhledávacího stromu vložíš postupně ${K.join(", ")}. Které dva klíče můžou nahradit smazaný kořen 50?`, fill: [{ l: "Z levého podstromu", ok: l, k: "num" }, { l: "Z pravého podstromu", ok: r, k: "num" }], ex: "Uzel s oběma potomky nahradí největší klíč z levého podstromu, nebo nejmenší klíč z pravého.", work: `vlevo: ${K.filter(k => k < 50).sort((a, b) => a - b).join(", ")}\nvpravo: ${K.filter(k => k > 50).sort((a, b) => a - b).join(", ")}` };
  },
};
function bst() {                                       // náhodný strom s kořenem 50, na obou stranách tři klíče
  const K = [50, ...some([12, 20, 25, 31, 37, 43, 58, 62, 70, 75, 81, 87].map((v, i) => [v, i < 6]), 12).reduce((o, [v, l]) => (o.filter(x => (x < 50) === l).length < 3 ? [...o, v] : o), [])], T = { 50: {} };
  const add = k => { let c = 50; for (;;) { const s = k > c ? "R" : "L"; if (T[c][s] === undefined) { T[c][s] = k; T[k] = {}; return [c, s]; } c = T[c][s]; } };
  K.slice(1).forEach(add); return [K, add, T];
}

// Úlohy jako ve zkoušce z Programovacích technik: hodnoty proměnných, tabulka pole, doplň algoritmus, sestroj algoritmus, kódy, registry a masky.
// Zadání jsou z „Příklady algoritmy bez řešení“ a z příkladů ke 3. a 5. cvičení (číslo příkladu je v poli z). Poprvé mají čísla ze zadání, potom náhodná.
// Algoritmy se hodnotí spuštěním na zkušebních vstupech, takže projde každé správné řešení. Kontrola vzorů: node scripts/check-priklady.mjs
import { cti, spust, srovnej, bez, M, vadaVyrazu } from "./zapis.js";

// ---------- náhoda; při hodnocení se nastaví podle úlohy, aby stejná odpověď dopadla pokaždé stejně ----------
let nah = Math.random;
const R = (a, b) => a + Math.floor(nah() * (b - a + 1)), one = a => a[R(0, a.length - 1)], range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const some = (a, n) => { a = [...a]; const o = []; while (o.length < n) o.push(a.splice(R(0, a.length - 1), 1)[0]); return o; };
function stejne(jmeno, f) { let x = [...jmeno].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); const puv = nah; nah = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; try { for (let i = 0; i < 5; i++) nah(); return f(); } finally { nah = puv; } }
const B = (x, n) => (x >>> 0).toString(2).padStart(n, "0").slice(-n), X = (x, n) => (x >>> 0).toString(16).toUpperCase().padStart(n, "0");
const grp = s => s.replace(/(?=(.{4})+$)(?!^)/g, " "), suma = a => a.reduce((s, x) => s + x, 0), prumer = a => suma(a) / a.length;
const radky = s => s.replace(/^\n|\n\s*$/g, "").split("\n");
const jmena = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " a " + a[a.length - 1];
export const hodnota = x => Array.isArray(x) ? Array.isArray(x[0]) ? x.map(r => r.map(M).join("  ")).join("\n") : x.map(M).join(", ") : M(x);
/** náhodná čísla, dokud algoritmus nevyjde rozumně: nezáporná celá čísla do 99 a bez chyby */
function zkousej(dej, dobre = () => true) {
  for (let i = 0; i < 400; i++) {
    const u = dej(), r = spust(cti(u.src), u.vst || {}, { max: 4000 }); if (r.chyba) continue;
    const vse = [...Object.values(r.V), ...Object.values(r.P).flatMap(p => Object.values(p.v))]; if (vse.every(x => Number.isInteger(x) && x >= 0 && x < 100) && dobre(r)) return [u, r];
  }
  throw new Error("nenašla se rozumná čísla");
}

// ================= Hodnoty proměnných =================
const PROM = {
  "18a": { v: "abc", pdf: [4, 5, "+", ">", 2, 3], nah: () => [R(2, 9), R(2, 9), one(["+", "*"]), one([">", "<"]), R(2, 6), R(2, 5)], ok: p => p[0] !== p[1], src: ([a, b, o, r, k, m]) => `začátek
  a := ${a};
  b := ${b};
  c := a ${o} b;
  jestliže a ${r} b pak
    a := a + ${k}
  jinak
    b := b * ${m};
konec.`, ex: "Podmínka vybere jen jednu větev, druhá proměnná se nezmění. `c` se spočítá ještě předtím." },
  "18b": { v: "xyz", pdf: [1, 3, 8, 2, ">"], nah: () => [R(1, 5), R(1, 5), R(8, 24), R(2, 5), one([">", "<"])], ok: ([x, y, l]) => x !== y && x * y < l, src: ([x, y, l, k, r]) => `začátek
  x := ${x};
  y := ${y};
  z := x * y;
  dokud z < ${l} opakuj
    z := z + ${k};
  jestliže x ${r} y pak
    y := x + y;
konec.`, ex: "Cyklus dokud se opakuje, dokud podmínka platí. Skončí s první hodnotou, pro kterou už neplatí." },
  "18c": { v: "xyz", pdf: [8, 2, 5, 4, 1, 2, 2], nah: () => [R(6, 14), one([2, 3]), R(3, 8), R(3, 5), R(1, 2), R(1, 3), 2], ok: ([x, , , n, a]) => x > n * a, src: ([x, d, m, n, a, b, e]) => `začátek
  x := ${x};
  y := x div ${d};
  z := y * ${m};
  pro i od 1 do ${n} opakuj
  začátek
    x := x - ${a};
    y := y + ${b};
    z := z div ${e};
  konec;
konec.`, ex: "Napiš si tabulku a projdi cyklus krok za krokem. `div` je dělení, které zbytek zahodí." },
  mod: { v: "ab", pdf: [48, 18], nah: () => { const d = R(2, 9); return [d * R(4, 9), d * R(2, 7)]; }, ok: ([a, b]) => a > b && a % b, src: ([a, b]) => `začátek
  a := ${a};
  b := ${b};
  dokud b > 0 opakuj
  začátek
    r := a mod b;
    a := b;
    b := r;
  konec;
konec.`, ex: "`mod` je zbytek po dělení. Cyklus skončí, když je v `b` nula, v `a` zůstane největší společný dělitel." },
  cifry: { v: "ns", pdf: [472], nah: () => [R(101, 989)], src: ([n]) => `začátek
  n := ${n};
  s := 0;
  dokud n > 0 opakuj
  začátek
    s := s + n mod 10;
    n := n div 10;
  konec;
konec.`, ex: "`n mod 10` je poslední číslice, `n div 10` ji odřízne. Sčítají se tedy číslice." },
  vnor: { v: "ps", pdf: [3, "i"], nah: () => [R(3, 4), one(["i", "3"])], src: ([n, k]) => `začátek
  p := 0;
  s := 0;
  pro i od 1 do ${n} opakuj
    pro j od 1 do ${k} opakuj
    začátek
      p := p + 1;
      s := s + j;
    konec;
konec.`, ex: "Pro každé `i` proběhne vnitřní cyklus znovu celý, od začátku." },
  vymena: { v: "abc", pdf: [3, 7, "<"], nah: () => [R(2, 20), R(2, 20), one(["<", "<", ">"])], ok: ([a, b, r]) => a !== b && (r === "<" || a > b), src: ([a, b, r]) => `začátek
  a := ${a};
  b := ${b};
  c := 0;
  jestliže a ${r} b pak
  začátek
    c := a;
    a := b;
    b := c;
  konec;
  a := a - 1;
konec.`, ex: "Trojice přiřazení přes pomocnou proměnnou vymění hodnoty `a` a `b`." },
};
function prom(id, prvni) {
  const u = PROM[id], z = /^18/.test(id) ? "Příklad 18 " + id[2] : "", dej = () => { let p; do p = prvni ? u.pdf : u.nah(); while (!prvni && u.ok && !u.ok(p)); return { src: u.src(p) }; };
  const [{ src }, r] = prvni ? [dej(), null].map((x, i, a) => i ? spust(cti(a[0].src)) : x) : zkousej(dej), v = [...u.v];
  return { z, q: `Jaká hodnota bude v proměnných ${jmena(v.map(x => "`" + x + "`"))} po provedení algoritmu?`, lay: "rada", alg: src, vst: {}, fill: v.map(l => ({ l, ok: M(r.V[l]), k: "num" })), ex: u.ex };
}
// příklad 17: ukazatele
function ukazatele(prvni) {
  const [u, v] = prvni ? [-33, 57] : [-R(11, 60), R(11, 90)], T = ["hodnotu", "adresu", "je to chyba"];
  return { z: "Příklad 17", q: "Co která operace zkopíruje?", code: `int *U = new int;\nint *V = new int;\n*U = ${u};\n*V = ${v};\n\na) *U = *V;\nb)  U = V;\nc) *U = V;`, fill: [["a) `*U = *V`", 0], ["b) `U = V`", 1], ["c) `*U = V`", 2]].map(([l, i]) => ({ l, ok: T[i], opts: T })),
    ex: `Po a) je na obou místech ${M(v)}. Po b) ukazují U i V na stejné místo a na hodnotu ${M(u)} už nic neukazuje. V c) se do čísla nedá uložit adresa.` };
}

// ================= Tabulka pole =================
const pole = (n, a, b) => range(n, () => R(a, b));
const TAB = {
  "18i": { pdf: [[4, 10, 8, 12, 5, 8], ">="], nah: () => [pole(6, 2, 15), one([">=", "<"])], src: r => `začátek
  n := 6;
  x := a[n div 2];
  pro i od 2 do n opakuj
    jestliže a[i] ${r} x pak
      a[i] := a[i] + a[i - 1];
konec.`, ex: "`x` se nastaví jen jednou, na začátku. `a[i - 1]` už může být změněné z předchozího průchodu." },
  "18j": { do: "b", pdf: [[4, 7, 8, 4, 5, 2], "a[i] mod 2 = 0"], nah: () => [pole(6, 1, 15), one(["a[i] mod 2 = 0", "a[i] mod 2 = 1", "a[i] mod 3 = 0", "a[i] > 7"])], ok: r => { const k = Object.keys(r.P.b?.v || {}).length; return k > 1 && k < 6; }, src: c => `začátek
  n := 6;
  m := 1;
  pro i od 1 do n opakuj
    jestliže ${c} pak
    začátek
      b[m] := a[i];
      m := m + 1;
    konec;
konec.`, ex: "Vyhovující čísla se do `b` zapisují za sebe. Zbylé složky algoritmus nenastaví, zůstanou prázdné." },
  "18k": { pdf: [[7, 8, 15, 3, 2, 10], "<"], nah: () => [pole(6, 2, 15), one(["<", "<", ">"])], ok: r => Object.values(r.P.a.v).filter(x => x).length > 2, src: r => `začátek
  n := 6;
  x := a[1];
  pro i od 2 do n opakuj
    jestliže a[i] ${r} x pak
    začátek
      a[1] := a[i];
      a[i] := x;
    konec
    jinak
      a[i] := 0;
konec.`, ex: "`x` zůstává celou dobu původní `a[1]`, mění se jen složka `a[1]`." },
  "18l": { pdf: [[2, 6, 4, 2, 4, 3], ">="], nah: () => [pole(6, 2, 9), ">="], src: () => `začátek
  n := 6;
  x := a[1];
  pro i od 2 do n opakuj
  začátek
    jestliže a[i - 1] >= x pak
      a[i] := a[i] - x div 2
    jinak
      a[i] := a[i] + x;
    x := x + x mod (a[i] + 1);
  konec;
konec.`, ex: "V každém průchodu se změní `a[i]` i `x`. Piš si obě hodnoty do tabulky, `mod` a `div` mají přednost před sčítáním." },
  "18m": { pdf: [[3, 2, 8, 7, 2, 5], "<"], nah: () => { const a = pole(6, 2, 15); return [a, one(["<", "<", ">"])]; }, ok: r => r.V.x < 5, src: r => `začátek
  n := 6;
  x := 1;
  pro i od 2 do n opakuj
    jestliže a[i] ${r} a[x] pak
      x := i;
  pro i od x + 1 do n opakuj
    a[i] := a[i] div 2;
konec.`, ex: r => `První cyklus najde místo prvního ${r === "<" ? "nejmenšího" : "největšího"} čísla. Druhý vydělí dvěma jen to, co leží za ním.` },
  "18n": { pdf: [[2, 8, 7, 3, 1, 9], 3], nah: () => [pole(6, 1, 15), R(2, 4)], src: k => `začátek
  n := 6;
  k := ${k};
  i := k;
  dokud i < n opakuj
  začátek
    a[i] := a[i + 1];
    i := i + 1;
  konec;
konec.`, ex: "Složky od `k` se posunou o jedno místo doleva, `a[k]` se tím smaže. Poslední číslo zůstane dvakrát." },
  "18o": { pdf: [[1, 2, 4, 8, 9, 5], 0], nah: () => [pole(6, 1, 15), 0], src: () => `začátek
  n := 6;
  x := a[1];
  pro i od 1 do n - 1 opakuj
    a[i] := a[i + 1];
  a[n] := x;
konec.`, ex: "Všechna čísla se posunou doleva a první se vrátí na konec. Pole se otočí o jedno místo." },
};
function tab(id, prvni) {
  const u = TAB[id], cil = u.do || "a", dej = () => { const [a, p] = prvni ? u.pdf : u.nah(); return { a, p, src: u.src(p), vst: { a } }; };
  let d, r; if (prvni) { d = dej(); r = spust(cti(d.src), d.vst); } else [d, r] = zkousej(dej, x => (!u.ok || u.ok(x)) && (cil === "b" || d6(x.P.a.v, x)));
  function d6(v) { return new Set(Object.values(v)).size > 2; }
  return { z: "Příklad 18 " + id[2], q: cil === "b" ? "Doplň, co bude v poli `b` po provedení algoritmu. Co algoritmus nenastaví, nech prázdné." : "Doplň, co bude v poli `a` po provedení algoritmu.", lay: "tab", alg: d.src, vst: d.vst, cil,
    fill: d.a.map((_, i) => ({ l: `${cil}[${i + 1}]`, ok: r.P[cil].v[i + 1] === undefined ? "" : M(r.P[cil].v[i + 1]), k: "slozka" })), ex: typeof u.ex === "function" ? u.ex(d.p) : u.ex };
}

// ================= Zkušební vstupy =================
const matice = (m, n, a = -9, b = 9) => range(m, () => pole(n, a, b));
const ruzna = (n, a, b) => some(range(b - a + 1, i => a + i), n);
/** krátká pole různých délek a k nim okrajové případy; f přidá další vstupy */
const poli = (a, b, { min = 1, okraj = [], f = () => ({}), del = [3, 4, 5, 5, 6, 7], delej = pole } = {}) => [...okraj, ...del.map(n => delej(Math.max(n, min), a, b))].map(p => ({ n: p.length, a: p, ...f(p) }));
const ctverce = (f = () => true) => { const o = []; while (o.length < 6) { const k = R(3, 4), m = matice(k, k); if (f(m, k)) o.push({ M: m }); } return o; };
const prvky = (m, f) => m.flatMap((r, i) => r.filter((_, j) => f(i + 1, j + 1, m.length)));

// ================= Doplň algoritmus =================
// {{…}} = políčko jako v zadání, [[…]] = políčko navíc pro další pokusy; |rel porovnání, |cti proměnná ve čti, |pis obsah napiš
const DOPL = {
  "18d": { q: "Algoritmus přečte `x` a `n` (obě aspoň 1) a vypíše `x`^{n}. Pro `x = 2` a `n = 3` napíše 8.", t: () => [[2, 3], [3, 1], [1, 4], [5, 2], [2, 5], [4, 3]].map(([x, n]) => ({ x, n })), src: `začátek
  čti(x);
  čti(n);
  vysledek := {{1}};
  pro i od {{1}} do {{n}} opakuj
    vysledek := [[vysledek]] * {{x}};
  napiš({{vysledek|pis}});
konec.`, ex: "Násobí se právě n-krát, proto výsledek začíná jedničkou. Nula by ho vynulovala." },
  "18e": { q: "Algoritmus vypíše součet všech celých čísel od `x` do `y`. Když je `x` větší, sčítá `x`, `x − 1` a tak dál až do `y`.", t: () => [[1, 4], [4, 1], [3, 3], [-2, 2], [5, 2], [2, 6], [7, 7]].map(([x, y]) => ({ x, y })), src: `začátek
  čti(x);
  čti(y);
  součet := {{0}};
  číslo := [[x]];
  jestliže x {{<=|rel}} y pak
    pro číslo od {{x}} do {{y}} opakuj
      součet := součet + {{číslo}}
  jinak
    dokud číslo {{>=|rel}} y opakuj
    začátek
      součet := součet + {{číslo}};
      číslo := [[číslo - 1]];
    konec;
  napiš("Součet je ", součet, ".");
konec.`, ex: "Cyklus pro jde nahoru, dokud v druhé větvi dolů. Sčítá se vždycky i samotné `y`." },
  "18f": { q: "Algoritmus určí, kolik členů posloupnosti `a[1]` až `a[n]` má hodnotu nula.", t: () => poli(-3, 3, { okraj: [[124, 56, 88, 0, 0, 65, 584, 12, 0, 6], [0], [5], [0, 3], [3, 0]] }), src: `začátek
  počet := {{0}};
  pro i od {{1}} do {{n}} opakuj
    jestliže a[i] = {{0}} pak
      počet := {{počet + 1}};
  napiš("počet nul = ", {{počet|pis}});
konec.`, ex: "Počítadlo začíná nulou a přičte jedničku pokaždé, když podmínka platí." },
  "18g": { vidi: "pole", q: "Algoritmus určí průměr členů větších než 10 a zároveň menších než 100 a uloží ho do `a[1]`.", t: () => poli(1, 130, { okraj: [[5, 20, 40, 100, 30], [10, 11], [100, 99, 10], [3, 4], [50]] }), src: `začátek
  součet := {{0}};
  počet := {{0}};
  pro i od 1 do n opakuj
    jestliže {{a[i] > 10 a zároveň a[i] < 100}} pak
    začátek
      součet := {{součet + a[i]}};
      počet := [[počet + 1]];
    konec;
  jestliže počet > 0 pak
    a[1] := {{součet / počet}};
konec.`, ex: "Součet i počet rostou jen u čísel, která podmínce vyhoví. Dělí se až po cyklu a jen když je čím." },
  "18h": { vidi: ["počet"], q: "Algoritmus určí `počet` kladných členů, které leží za posledním maximálním členem.", t: () => poli(-4, 9, { okraj: [[3, 9, -1, 9, 4, 0, 5], [5], [1, 2, 3], [3, 2, 1], [-1, -5, 0], [7, 1, 7]] }), src: `začátek
  maximum := [[a[1]]];
  počet := {{0}};
  pro i od 2 do n opakuj
  začátek
    jestliže a[i] {{>|rel}} 0 pak
      počet := počet + 1;
    jestliže a[i] {{>=|rel}} maximum pak
    začátek
      maximum := {{a[i]}};
      počet := {{0}};
    konec;
  konec;
konec.`, ex: "Při novém maximu se počítá znovu od nuly. Rovnost v podmínce je tam proto, že jde o poslední maximum." },
  "18p": { q: "Algoritmus v matici `a` určí průměr čísel v řádku `r`. Matice má `m` řádků a `n` sloupců.", t: () => [[2, 3], [3, 2], [3, 4], [1, 3], [4, 3]].map(([m, n]) => ({ r: R(1, m), m, n, a: matice(m, n) })), src: `začátek
  čti({{r|cti}});
  součet := {{0}};
  pro j od 1 do {{n}} opakuj
    součet := součet + a[{{r}}, {{j}}];
  napiš("Průměr = ", součet / {{n}});
konec.`, ex: "První index je řádek, ten se nemění. Prochází se sloupce, a těch je `n`." },
  "18q": { q: "Algoritmus v matici `a` s `m` řádky a `n` sloupci určí součet jejích prvků.", t: () => [[2, 3], [3, 2], [1, 4], [4, 1], [3, 4]].map(([m, n]) => ({ m, n, a: matice(m, n) })), src: `začátek
  součet := {{0}};
  pro i od 1 do {{m}} opakuj
    pro j od 1 do {{n}} opakuj
      součet := součet + a[{{i}}, {{j}}];
  napiš("Součet prvků matice = ", [[součet|pis]], ".");
konec.`, ex: "Vnější cyklus jde po řádcích (`m`), vnitřní po sloupcích (`n`)." },
  "18r": { q: "Algoritmus určí průměr všech prvků dvou matic `a` a `b`. Obě mají `m` řádků a `n` sloupců.", t: () => [[2, 3], [3, 2], [1, 2], [2, 4], [3, 3]].map(([m, n]) => ({ m, n, a: matice(m, n), b: matice(m, n) })), src: `začátek
  součet := [[0]];
  počet := [[0]];
  pro i od 1 do {{m}} opakuj
    pro j od 1 do {{n}} opakuj
    začátek
      součet := součet + a[{{i}}, {{j}}] + b[{{i}}, {{j}}];
      počet := počet + {{2}};
    konec;
  napiš("Průměr = ", {{součet}} / {{počet}}, ".");
konec.`, ex: "V každém kroku se přičtou dvě čísla, jedno z každé matice. Počet proto roste o 2." },
  "18s": { vidi: "b", q: "Algoritmus vytvoří pole `b`, kde `b[i]` je součet prvků `i`-tého řádku matice `a`. Matice má `m` řádků a `n` sloupců.", t: () => [[2, 3], [3, 2], [1, 4], [4, 1], [3, 4]].map(([m, n]) => ({ m, n, a: matice(m, n) })), src: `začátek
  pro i od 1 do {{m}} opakuj
  začátek
    součet := [[0]];
    pro j od 1 do {{n}} opakuj
      součet := součet + a[{{i}}, {{j}}];
    b[i] := {{součet}};
  konec;
konec.`, ex: "Součet se nuluje u každého řádku znovu, jinak by se řádky sčítaly dohromady." },
  max: { q: "Algoritmus najde největší číslo v poli `a` s `n` prvky a místo, kde je poprvé.", t: () => poli(-9, 9, { okraj: [[4], [1, 5, 5], [-3, -7, -1], [6, 2, 6, 1]] }), src: `začátek
  maximum := {{a[1]}};
  místo := {{1}};
  pro i od {{2}} do {{n}} opakuj
    jestliže a[i] {{>|rel}} maximum pak
    začátek
      maximum := {{a[i]}};
      místo := {{i}};
    konec;
  napiš(maximum, " je na místě ", místo);
konec.`, ex: "Začíná se prvním číslem, ne nulou, jinak by to u samých záporných nevyšlo. Kvůli prvnímu výskytu je tu ostrá nerovnost." },
  vymena: { vidi: "pole", q: "Algoritmus otočí pořadí čísel v poli `a` s `n` prvky.", t: () => poli(-9, 20, { okraj: [[4], [1, 2], [1, 2, 3], [1, 2, 3, 4]] }), src: `začátek
  pro i od 1 do {{n div 2}} opakuj
  začátek
    p := {{a[i]}};
    a[i] := {{a[n + 1 - i]}};
    a[n + 1 - i] := {{p}};
  konec;
konec.`, ex: "Vymění se první s posledním, druhý s předposledním a tak dál. Za polovinou by se pole vrátilo zpátky." },
  diag: { q: "Algoritmus v matici `a` s `n` řádky a `n` sloupci určí součet na hlavní diagonále a součet pod ní.", t: () => [2, 3, 3, 4, 1].map(n => ({ n, a: matice(n, n) })), src: `začátek
  na := 0;
  pod := 0;
  pro i od 1 do n opakuj
    pro j od 1 do n opakuj
    začátek
      jestliže {{i = j}} pak
        na := na + {{a[i, j]}};
      jestliže {{i > j}} pak
        pod := pod + {{a[i, j]}};
    konec;
  napiš(na, " a pod ní ", pod);
konec.`, ex: "Na hlavní diagonále se řádek rovná sloupci, pod ní je číslo řádku větší." },
};
const MEZERA = /\{\{(.+?)\}\}|\[\[(.+?)\]\](?!\])/g;
/** Rozdělí zdroj na kousky textu a políčka: ["text", { ok, k }, "text", …] po řádcích */
function rozeber(src, bere) {
  const poli = [], out = radky(src).map(r => {
    const o = []; let i = 0;
    for (const m of r.matchAll(MEZERA)) { const [ok, k = "vyraz"] = (m[1] ?? m[2]).split("|"); o.push(r.slice(i, m.index)); if (bere(m[1] !== undefined)) { o.push(poli.length); poli.push({ ok, k }); } else o.push(ok); i = m.index + m[0].length; }
    o.push(r.slice(i)); return o.reduce((a, x) => (typeof x === "string" && typeof a[a.length - 1] === "string" ? a[a.length - 1] += x : a.push(x), a), []);
  });
  return [out, poli];
}
export const slozene = (kusy, val) => kusy.map(r => r.map(x => typeof x === "number" ? val[x] : x).join("")).join("\n");
function dopl(id, prvni) {
  const u = DOPL[id]; let kusy, poli;
  do [kusy, poli] = rozeber(u.src, pdf => prvni ? pdf : R(0, 9) < (pdf ? 7 : 6)); while (poli.length < 3);
  return { z: /^18/.test(id) ? "Příklad 18 " + id[2] : "", q: "Doplň algoritmus. " + u.q, lay: "kod", kusy, gr: { f: "dopl", id }, fill: poli.map((p, i) => ({ l: `Políčko ${i + 1}`, ok: p.ok, k: "kod", d: p.k })), ex: u.ex };
}
function vadaPole(text, d) {                           // je v políčku opravdu jen to, co tam patří?
  const t = text.trim(); if (!t) return "Políčko je prázdné"; if (/[\n;]/.test(t)) return "Do políčka patří jen to, co chybí, bez středníku";
  try {
    if (d === "cti" || d === "pis") { const s = cti(d === "cti" ? `čti(${t})` : `napiš(${t})`); return s.b.length === 1 && s.b[0].k !== "blok" ? null : "Tomuhle zápisu nerozumím"; }
    const v = vadaVyrazu(t, d); if (v) return v; return d === "rel" || cti(`x := ${t}`).b.length === 1 ? null : "Tomuhle zápisu nerozumím";
  } catch (e) { return e.message; }
}

// ================= Porovnání běhu se správným výsledkem =================
const blizko = (a, b) => Math.abs(a - b) < 1e-6;
const doPole = (p, n, m) => m ? range(n, i => range(m, j => p?.v[`${i + 1},${j + 1}`])) : range(n, i => p?.v[i + 1]);
const vypisPole = p => p.map(x => Array.isArray(x) ? x.map(y => y === undefined ? "–" : M(y)).join("  ") : x === undefined ? "–" : M(x)).join(Array.isArray(p[0]) ? "\n" : ", ");
const JMENO = { klad: "kladná", zapor: "záporná", sud: "sudá", lich: "lichá", vets: "větší", mens: "menší" };
const KMENY = { klad: /klad/, zapor: /zapor/, stejn: /stejn|rovn/ };
/** má = { c: [vypsaná čísla], s: slovo, veta: má něco napsat, p: { jméno: pole }, v: { jméno: číslo }, st: [kmeny slov k číslům] }; vrátí null, nebo { mel, tvuj, t } */
function rozdil(ma, r, vstup) {
  if (r.chyba) return { t: r.chyba.t, l: r.chyba.l };
  for (const [k, x] of Object.entries(ma.p || {})) {
    const d2 = Array.isArray(x[0]), je = doPole(r.P[bez(k)], x.length, d2 ? x[0].length : 0), a = x.flat(), b = je.flat();
    if (a.some((y, i) => b[i] === undefined || !blizko(y, b[i]))) return { co: `Pole ${k}`, mel: vypisPole(x), tvuj: r.P[bez(k)] ? vypisPole(je) : "nic v něm není" };
  }
  for (const [k, x] of Object.entries(ma.v || {})) { const y = r.V[bez(k)]; if (y === undefined || !blizko(x, y)) return { co: k, mel: M(x), tvuj: y === undefined ? "nemá hodnotu" : M(y) }; }
  if (ma.s) {
    const t = bez(r.text), i = k => { const m = t.match(KMENY[k]); return m ? m.index : 1e9; }, jak = i("stejn") < 1e9 ? "stejn" : i("klad") < i("zapor") ? "klad" : i("zapor") < 1e9 ? "zapor" : "";
    if (jak !== ma.s) return { mel: { klad: "víc je kladných", zapor: "víc je záporných", stejn: "je jich stejně" }[ma.s], tvuj: r.text || "nic nevypíše" };
  }
  if (ma.veta && !/\p{L}{2}/u.test(r.text)) return { mel: "zpráva, že tam žádné takové není", tvuj: r.text || "nic nevypíše" };
  if (ma.c) {
    const zbyva = [...r.cisla], smi = [...Object.values(vstup).filter(x => typeof x === "number"), ...(ma.veta ? [0] : [])], jine = { mel: ma.c.map((x, i) => ma.jm ? `${ma.jm[i]} ${M(x)}` : M(x)).join(", ") || "žádné číslo", tvuj: r.text || "nic nevypíše" };
    for (const x of ma.c) { const i = zbyva.findIndex(y => blizko(x, y)); if (i < 0) return jine; zbyva.splice(i, 1); }
    if (zbyva.some(y => !smi.some(x => blizko(x, y)))) return jine;
    for (const o of ma.st ? r.out : []) {                // „kladných: 3“ se musí týkat opravdu kladných
      const t = bez(o.t), k = ma.st.filter(s => t.includes(s)), c = o.c.filter(x => ma.c.some(y => blizko(x, y))); if (k.length === 1 && c.length === 1 && !blizko(c[0], ma.c[ma.st.indexOf(k[0])])) return jine;
    }
  }
  return null;
}

// ================= Sestroj algoritmus =================
const licha = x => x % 2 !== 0, poc = (a, f) => a.filter(f).length;
const usek = (a, f) => { let d = 1, m = 1; for (let i = 1; i < a.length; i++) { d = f(a[i], a[i - 1]) ? d + 1 : 1; m = Math.max(m, d); } return m; };
const zamen = (a, f, skok) => { a = [...a]; for (let i = 0; i + 1 < a.length; i++) if (f(a[i], a[i + 1])) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; if (skok) i++; } return a; };
const zameny = f => [v => ({ p: { a: zamen(v.a, f) } }), v => ({ p: { a: zamen(v.a, f, 1) } })];      // uzná jeden průchod i přeskočení vyměněné dvojice
const nepocitej = v => ({ okraj: v }), TROJ = { min: 3, delej: ruzna, okraj: [[1, 2, 3], [3, 2, 1], [-5, -1, -9, -3], [1, 2, 9, 3], [9, 8, 1, 7]] };
const zamenVzor = c => `začátek
  pro i od 1 do 999 opakuj
    jestliže ${c} pak
    začátek
      p := a[i];
      a[i] := a[i + 1];
      a[i + 1] := p;
    konec;
konec.`;
const usekVzor = r => `začátek
  délka := 1;
  nejdelší := 1;
  pro i od 2 do 1000 opakuj
  začátek
    jestliže a[i] ${r} a[i - 1] pak
      délka := délka + 1
    jinak
      délka := 1;
    jestliže délka > nejdelší pak
      nejdelší := délka;
  konec;
  napiš(nejdelší);
konec.`;
const triVzor = r => `začátek
  pro k od 1 do 3 opakuj
  začátek
    m := k;
    pro i od k + 1 do 1000 opakuj
      jestliže a[i] ${r} a[m] pak
        m := i;
    p := a[k];
    a[k] := a[m];
    a[m] := p;
    napiš(a[k]);
  konec;
konec.`;
// dvě počítadla nebo dva součty v jednom průchodu polem
const dvaVzor = (n, [a, b], [ca, cb], [pa, pb], pred = "") => `začátek
${pred}  ${a} := 0;
  ${b} := 0;
  pro i od 1 do ${n} opakuj
  začátek
    jestliže ${ca} pak
      ${a} := ${a} + ${pa};
    jestliže ${cb} pak
      ${b} := ${b} + ${pb};
  konec;
  napiš("${a[0].toUpperCase() + a.slice(1)}: ", ${a});
  napiš("${b[0].toUpperCase() + b.slice(1)}: ", ${b});
konec.`;
const SEST = {
  "1": { q: "Přečti postupně 15 čísel do proměnné `číslo` a vypiš, kolik z nich je čtyřciferných. Když žádné, napiš to.", t: () => [[1000, 9999, 999, 10000, 5, 1234, 77, 8000, 100, 0, 4500, 12, 20000, 1001, 3], range(15, i => i * 60), range(15, () => R(900, 1200)), range(15, () => R(9000, 11000)), range(15, () => R(1000, 9999))].map(c => ({ čti: c })), ref: v => { const n = poc(v.čti, x => x > 999 && x < 10000); return n ? { c: [n] } : { c: [], veta: 1 }; }, vzor: `začátek
  počet := 0;
  pro i od 1 do 15 opakuj
  začátek
    čti(číslo);
    jestliže číslo > 999 a číslo < 10000 pak
      počet := počet + 1;
  konec;
  jestliže počet > 0 pak
    napiš("Čtyřciferných: ", počet)
  jinak
    napiš("Žádné čtyřciferné číslo");
konec.` },
  "2": { q: "Vypiš `x`^{y} pro celá čísla `x` a `y`. Když `y` není kladné, vypiš 0. Mocninu jako operaci nemáš.", t: () => [[2, 3], [5, 1], [3, 0], [2, -2], [-2, 3], [-3, 2], [0, 4], [1, 5]].map(([x, y]) => ({ x, y })), ref: ({ x, y }) => ({ c: [y > 0 ? x ** y : 0] }), vzor: `začátek
  čti(x);
  čti(y);
  jestliže y > 0 pak
  začátek
    výsledek := 1;
    pro i od 1 do y opakuj
      výsledek := výsledek * x;
  konec
  jinak
    výsledek := 0;
  napiš(výsledek);
konec.` },
  "3": { q: "Vypiš `n`-tý člen geometrické posloupnosti s prvním členem `a1` a kvocientem `q` (`n` > 0). Mocninu nemáš, platí a_{n} = a_{1} · q^{n−1}.", t: () => [[3, 2, 4], [5, 3, 1], [2, -2, 4], [1, 10, 3], [4, 1, 6], [-3, 2, 2]].map(([a1, q, n]) => ({ a1, q, n })), ref: ({ a1, q, n }) => ({ c: [a1 * q ** (n - 1)] }), vzor: `začátek
  čti(a1);
  čti(q);
  čti(n);
  člen := a1;
  pro i od 2 do n opakuj
    člen := člen * q;
  napiš(člen);
konec.` },
  "4": { q: "Vypiš `n`-tý člen aritmetické posloupnosti s prvním členem `a1` a diferencí `d` (`n` > 0). Násobení nemáš, platí a_{n} = a_{1} + d · (n − 1).", bezKrat: 1, t: () => [[3, 2, 4], [5, 3, 1], [2, -2, 4], [1, 10, 3], [4, 0, 6], [-3, 2, 2]].map(([a1, d, n]) => ({ a1, d, n })), ref: ({ a1, d, n }) => ({ c: [a1 + d * (n - 1)] }), vzor: `začátek
  čti(a1);
  čti(d);
  čti(n);
  člen := a1;
  pro i od 2 do n opakuj
    člen := člen + d;
  napiš(člen);
konec.` },
  "5": { q: "Vypiš faktoriál celého kladného čísla `n`, tedy n · (n − 1) · (n − 2) … 1.", t: () => [4, 1, 2, 3, 5, 7].map(n => ({ n })), ref: ({ n }) => ({ c: [range(n, i => i + 1).reduce((a, b) => a * b, 1)] }), vzor: `začátek
  čti(n);
  faktoriál := 1;
  pro i od 2 do n opakuj
    faktoriál := faktoriál * i;
  napiš(faktoriál);
konec.` },
  "6": { q: "V poli `a` s `n` prvky zdvojnásob všechna lichá čísla a na polovinu zmenši všechna sudá.", t: () => poli(-9, 20, nepocitej([[3, 4], [1], [6], [0, 2, 7]])), ref: v => ({ p: { a: v.a.map(x => licha(x) ? x * 2 : x / 2) } }), vzor: `začátek
  pro i od 1 do n opakuj
    jestliže a[i] mod 2 = 0 pak
      a[i] := a[i] div 2
    jinak
      a[i] := a[i] * 2;
konec.` },
  "7": { q: "Napiš, jestli je v poli `a` s `n` prvky víc čísel kladných, nebo záporných. Mysli i na to, že jich může být stejně.", t: () => poli(-6, 6, nepocitej([[3, 4, -1], [-2, -5, 1], [1, -1], [0, 0], [0, 5], [-7, 0]])), ref: v => { const k = poc(v.a, x => x > 0), z = poc(v.a, x => x < 0); return { s: k > z ? "klad" : z > k ? "zapor" : "stejn" }; }, vzor: `začátek
  kladná := 0;
  záporná := 0;
  pro i od 1 do n opakuj
  začátek
    jestliže a[i] > 0 pak
      kladná := kladná + 1;
    jestliže a[i] < 0 pak
      záporná := záporná + 1;
  konec;
  jestliže kladná > záporná pak
    napiš("Víc je kladných")
  jinak jestliže záporná > kladná pak
    napiš("Víc je záporných")
  jinak
    napiš("Je jich stejně");
konec.` },
  "8": { N: 500, q: "V poli `a` je 500 celých čísel. Vypiš, kolik z nich je větších než zadaná hodnota `x`.", t: () => poli(-9, 9, { okraj: [[3, 5, 7], [1], [9, 9]], f: p => ({ x: one(p) }) }), ref: v => ({ c: [poc(v.a, y => y > v.x)] }), vzor: `začátek
  čti(x);
  počet := 0;
  pro i od 1 do 500 opakuj
    jestliže a[i] > x pak
      počet := počet + 1;
  napiš(počet);
konec.` },
  "9": { jm: ["minimum", "index"], q: "Vypiš nejmenší číslo pole `a` s `n` prvky a index posledního z nejmenších čísel.", t: () => poli(-3, 9, nepocitej([[4, 2, 6, 2, 9], [5], [1, 1, 1], [3, 8, 9], [9, 8, 3]])), ref: v => { const m = Math.min(...v.a); return { c: [m, v.a.lastIndexOf(m) + 1] }; }, vzor: `začátek
  minimum := a[1];
  index := 1;
  pro i od 2 do n opakuj
    jestliže a[i] <= minimum pak
    začátek
      minimum := a[i];
      index := i;
    konec;
  napiš(minimum, " má index ", index);
konec.` },
  "10": { N: 100, q: "V poli `a` je 100 celých kladných čísel. Vypiš, kolik z nich je větších než jejich průměr.", t: () => poli(1, 20, nepocitej([[1, 2, 9], [1, 2], [4, 4, 4], [5]])), ref: v => ({ c: [poc(v.a, x => x > prumer(v.a) + 1e-9)] }), vzor: `začátek
  součet := 0;
  pro i od 1 do 100 opakuj
    součet := součet + a[i];
  průměr := součet / 100;
  počet := 0;
  pro i od 1 do 100 opakuj
    jestliže a[i] > průměr pak
      počet := počet + 1;
  napiš(počet);
konec.` },
  "11a": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vytvoř pole `b`: místo kladných čísel bude 1, místo záporných −1 a místo nuly 0.", t: () => poli(-5, 5, nepocitej([[3, 0, -2], [-1], [0]])), ref: v => ({ p: { b: v.a.map(Math.sign).map(x => x || 0) } }), vzor: `začátek
  pro i od 1 do 1000 opakuj
    jestliže a[i] > 0 pak
      b[i] := 1
    jinak jestliže a[i] < 0 pak
      b[i] := -1
    jinak
      b[i] := 0;
konec.` },
  "11b": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vytvoř pole `b` z jejich absolutních hodnot. Funkci na absolutní hodnotu nemáš.", t: () => poli(-9, 9, nepocitej([[3, 0, -2], [-1], [0]])), ref: v => ({ p: { b: v.a.map(Math.abs) } }), vzor: `začátek
  pro i od 1 do 1000 opakuj
    jestliže a[i] < 0 pak
      b[i] := -a[i]
    jinak
      b[i] := a[i];
konec.` },
  "11c": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vytvoř pole `b`: místo lichých čísel bude 1, místo sudých i nuly 0.", t: () => poli(-9, 9, nepocitej([[3, 0, 4], [-1], [0]])), ref: v => ({ p: { b: v.a.map(x => +licha(x)) } }), vzor: `začátek
  pro i od 1 do 1000 opakuj
    jestliže a[i] mod 2 = 0 pak
      b[i] := 0
    jinak
      b[i] := 1;
konec.` },
  "12a": { N: 1000, q: "V poli `a` je 1000 různých celých čísel. Vypiš tři největší.", t: () => poli(-20, 20, TROJ), ref: v => ({ c: [...v.a].sort((x, y) => y - x).slice(0, 3) }), vzor: triVzor(">") },
  "12b": { N: 1000, q: "V poli `a` je 1000 různých celých čísel. Vypiš tři nejmenší.", t: () => poli(-20, 20, TROJ), ref: v => ({ c: [...v.a].sort((x, y) => x - y).slice(0, 3) }), vzor: triVzor("<") },
  "12c": { N: 1000, jm: ["největší", "počet", "nejmenší", "počet"], q: "V poli `a` je 1000 celých čísel. Vypiš největší a nejmenší číslo a u obou, kolikrát v poli je.", t: () => poli(-4, 4, nepocitej([[3, 9, 3, 1], [5], [2, 2, 2], [-1, -8, -8]])), ref: v => { const a = Math.max(...v.a), b = Math.min(...v.a); return { c: [a, poc(v.a, x => x === a), b, poc(v.a, x => x === b)] }; }, vzor: `začátek
  maximum := a[1];
  minimum := a[1];
  pro i od 2 do 1000 opakuj
  začátek
    jestliže a[i] > maximum pak
      maximum := a[i];
    jestliže a[i] < minimum pak
      minimum := a[i];
  konec;
  početMax := 0;
  početMin := 0;
  pro i od 1 do 1000 opakuj
  začátek
    jestliže a[i] = maximum pak
      početMax := početMax + 1;
    jestliže a[i] = minimum pak
      početMin := početMin + 1;
  konec;
  napiš("Největší ", maximum, ", je tu ", početMax);
  napiš("Nejmenší ", minimum, ", je tu ", početMin);
konec.` },
  "12d": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vypiš součet kladných a součet záporných.", st: ["klad", "zapor"], t: () => poli(-9, 9, nepocitej([[3, -4, 5], [-1], [0], [2]])), ref: v => ({ c: [suma(v.a.filter(x => x > 0)), suma(v.a.filter(x => x < 0))] }), vzor: dvaVzor(1000, ["kladná", "záporná"], ["a[i] > 0", "a[i] < 0"], ["a[i]", "a[i]"]) },
  "12e": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vypiš počet kladných a počet záporných.", st: ["klad", "zapor"], t: () => poli(-9, 9, nepocitej([[3, -4, 5], [-1], [0], [2, 0]])), ref: v => ({ c: [poc(v.a, x => x > 0), poc(v.a, x => x < 0)] }), vzor: dvaVzor(1000, ["kladná", "záporná"], ["a[i] > 0", "a[i] < 0"], ["1", "1"]) },
  "12f": { N: 1000, q: "V poli `a` je 1000 celých čísel. Počítej jen s kladnými a vypiš, kolik z nich je sudých a kolik lichých.", st: ["sud", "lich"], t: () => poli(-9, 9, nepocitej([[3, -4, 5, 2], [-1], [0], [2]])), ref: v => ({ c: [poc(v.a, x => x > 0 && !licha(x)), poc(v.a, x => x > 0 && licha(x))] }), vzor: dvaVzor(1000, ["sudá", "lichá"], ["a[i] > 0 a a[i] mod 2 = 0", "a[i] > 0 a a[i] mod 2 = 1"], ["1", "1"]) },
  "12g": { N: 1000, q: "V poli `a` je 1000 celých čísel. Počítej jen s kladnými a vypiš součet sudých a součet lichých.", st: ["sud", "lich"], t: () => poli(-9, 9, nepocitej([[3, -4, 5, 2], [-1], [0], [2]])), ref: v => ({ c: [suma(v.a.filter(x => x > 0 && !licha(x))), suma(v.a.filter(x => x > 0 && licha(x)))] }), vzor: dvaVzor(1000, ["sudá", "lichá"], ["a[i] > 0 a a[i] mod 2 = 0", "a[i] > 0 a a[i] mod 2 = 1"], ["a[i]", "a[i]"]) },
  "12h": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vypiš, kolik z nich je větších a kolik menších než jejich průměr.", st: ["vets", "mens"], t: () => poli(-9, 9, nepocitej([[1, 2, 9], [4, 4], [5]])), ref: v => { const p = prumer(v.a); return { c: [poc(v.a, x => x > p + 1e-9), poc(v.a, x => x < p - 1e-9)] }; }, vzor: dvaVzor(1000, ["větší", "menší"], ["a[i] > průměr", "a[i] < průměr"], ["1", "1"], `  součet := 0;
  pro i od 1 do 1000 opakuj
    součet := součet + a[i];
  průměr := součet / 1000;
`) },
  "12i": { N: 1000, q: "V poli `a` je 1000 celých čísel. Najdi nejdelší úsek, kde čísla pořád rostou, a vypiš, kolik čísel má.", t: () => poli(-9, 9, { okraj: [[1, 2, 3, 1, 2], [5], [3, 2, 1], [1, 1, 2], [5, 1, 2, 3, 4]], del: [5, 6, 7, 7, 7] }), ref: v => ({ c: [usek(v.a, (x, y) => x > y)] }), vzor: usekVzor(">") },
  "12j": { N: 1000, q: "V poli `a` je 1000 celých čísel. Najdi nejdelší úsek, kde čísla pořád klesají, a vypiš, kolik čísel má.", t: () => poli(-9, 9, { okraj: [[3, 2, 1, 3, 2], [5], [1, 2, 3], [2, 2, 1], [1, 5, 4, 3, 2]], del: [5, 6, 7, 7, 7] }), ref: v => ({ c: [usek(v.a, (x, y) => x < y)] }), vzor: usekVzor("<") },
  "12k": { N: 1000, q: "V poli `a` je 1000 celých čísel. Projdi ho jednou a vyměň sousední čísla všude, kde je větší hned před menším.", t: () => poli(-9, 9, { min: 2, okraj: [[5, 3], [1, 2, 3], [4, 4]] }), ref: zameny((x, y) => x > y), vzor: zamenVzor("a[i] > a[i + 1]") },
  "12l": { N: 1000, q: "V poli `a` je 1000 celých čísel. Projdi ho jednou a vyměň sousední čísla všude, kde je menší hned před větším.", t: () => poli(-9, 9, { min: 2, okraj: [[3, 5], [3, 2, 1], [4, 4]] }), ref: zameny((x, y) => x < y), vzor: zamenVzor("a[i] < a[i + 1]") },
  "12m": { N: 1000, q: "V poli `a` je 1000 celých čísel. Projdi ho jednou a vyměň sousední čísla všude, kde je liché hned před sudým a obě jsou kladná.", t: () => poli(-5, 9, { min: 2, okraj: [[3, 4], [4, 3], [-3, 4], [3, 0], [3, 2, 4]] }), ref: zameny((x, y) => x > 0 && y > 0 && licha(x) && !licha(y)), vzor: `začátek
  pro i od 1 do 999 opakuj
    jestliže a[i] > 0 a a[i + 1] > 0 pak
      jestliže a[i] mod 2 = 1 a a[i + 1] mod 2 = 0 pak
      začátek
        p := a[i];
        a[i] := a[i + 1];
        a[i + 1] := p;
      konec;
konec.` },
  "12o": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vypiš, kolikrát je v něm zadaná hodnota `x`.", t: () => poli(-3, 3, { okraj: [[3, 5, 3], [1]], f: p => ({ x: R(0, 4) ? one(p) : 8 }) }), ref: v => ({ c: [poc(v.a, y => y === v.x)] }), vzor: `začátek
  čti(x);
  počet := 0;
  pro i od 1 do 1000 opakuj
    jestliže a[i] = x pak
      počet := počet + 1;
  napiš(počet);
konec.` },
  "12p": { N: 1000, q: "V poli `a` je 1000 celých čísel. Vypiš, kolik z nich je větších a kolik menších než zadaná hodnota `x`.", st: ["vets", "mens"], t: () => poli(-9, 9, { okraj: [[3, 5, 7], [1]], f: p => ({ x: one(p) }) }), ref: v => ({ c: [poc(v.a, y => y > v.x), poc(v.a, y => y < v.x)] }), vzor: dvaVzor(1000, ["větší", "menší"], ["a[i] > x", "a[i] < x"], ["1", "1"], "  čti(x);\n") },
  "13a": { q: "Kolik čísel v poli `a` máš, nevíš, ale za posledním je nula (zarážka). Vypiš, kolik jich je větších než zadaná hodnota `x`.", t: () => [[3, 5, 7], [1], [], [9, 9], pole(5, 1, 9), pole(6, -9, -1), pole(4, 1, 5)].map(p => ({ x: p.length ? one(p) - R(0, 1) : 2, a: [...p, 0] })), ref: v => ({ c: [poc(v.a.slice(0, -1), y => y > v.x)] }), vzor: `začátek
  čti(x);
  počet := 0;
  i := 1;
  dokud a[i] <> 0 opakuj
  začátek
    jestliže a[i] > x pak
      počet := počet + 1;
    i := i + 1;
  konec;
  napiš(počet);
konec.` },
  "13b": { q: "Přečti `n` čísel jedno po druhém, bez pole, a vypiš nejmenší z nich.", t: () => [[4, 2, 6], [5], [-3, -1, -8], pole(5, 1, 20), pole(6, -9, 9), [7, 8, 9]].map(c => ({ n: c.length, čti: c })), ref: v => ({ c: [Math.min(...v.čti)] }), vzor: `začátek
  čti(n);
  čti(číslo);
  minimum := číslo;
  pro i od 2 do n opakuj
  začátek
    čti(číslo);
    jestliže číslo < minimum pak
      minimum := číslo;
  konec;
  napiš(minimum);
konec.` },
  "14a": { N: 20, q: "Matice `M` má 20 × 20 celých čísel. Vypiš počet nulových a počet nenulových prvků nad vedlejší diagonálou.", jm: ["nulové", "nenulové"], t: () => ctverce().map(v => ({ M: v.M.map(r => r.map(x => x % 3 ? x : 0)) })), ref: v => { const p = prvky(v.M, (i, j, n) => i + j < n + 1); return { c: [poc(p, x => !x), poc(p, x => x)] }; }, vzor: `začátek
  nulové := 0;
  ostatní := 0;
  pro i od 1 do 20 opakuj
    pro j od 1 do 20 opakuj
      jestliže i + j < 21 pak
        jestliže M[i, j] = 0 pak
          nulové := nulové + 1
        jinak
          ostatní := ostatní + 1;
  napiš("Nuly: ", nulové, ", ostatní: ", ostatní);
konec.` },
  "14b": { N: 20, q: "Matice `M` má 20 × 20 celých čísel. Vypiš součet lichých a součet sudých čísel pod hlavní diagonálou.", st: ["lich", "sud"], t: () => ctverce(), ref: v => { const p = prvky(v.M, (i, j) => i > j); return { c: [suma(p.filter(licha)), suma(p.filter(x => !licha(x)))] }; }, vzor: `začátek
  lichá := 0;
  sudá := 0;
  pro i od 1 do 20 opakuj
    pro j od 1 do 20 opakuj
      jestliže i > j pak
        jestliže M[i, j] mod 2 = 0 pak
          sudá := sudá + M[i, j]
        jinak
          lichá := lichá + M[i, j];
  napiš("Lichá: ", lichá);
  napiš("Sudá: ", sudá);
konec.` },
  "14c": { N: 20, q: "Matice `M` má 20 × 20 celých čísel. Vytvoř k ní transponovanou matici `N`.", t: () => ctverce(), ref: v => ({ p: { N: v.M.map((r, i) => r.map((_, j) => v.M[j][i])) } }), vzor: `začátek
  pro i od 1 do 20 opakuj
    pro j od 1 do 20 opakuj
      N[j, i] := M[i, j];
konec.` },
  "14d": { N: 20, q: "Matice `M` má 20 × 20 celých čísel. Vypiš největší prvek pod vedlejší diagonálou.", t: () => ctverce(), ref: v => ({ c: [Math.max(...prvky(v.M, (i, j, n) => i + j > n + 1))] }), vzor: `začátek
  maximum := M[20, 20];
  pro i od 1 do 20 opakuj
    pro j od 1 do 20 opakuj
      jestliže i + j > 21 a M[i, j] > maximum pak
        maximum := M[i, j];
  napiš(maximum);
konec.` },
  "14e": { N: 20, q: "Matice `M` má 20 × 20 celých čísel. Vypiš nejmenší prvek nad hlavní diagonálou.", t: () => ctverce(), ref: v => ({ c: [Math.min(...prvky(v.M, (i, j) => i < j))] }), vzor: `začátek
  minimum := M[1, 2];
  pro i od 1 do 20 opakuj
    pro j od 1 do 20 opakuj
      jestliže i < j a M[i, j] < minimum pak
        minimum := M[i, j];
  napiš(minimum);
konec.` },
  "15": { q: "Matice `a` má `m` řádků a `n` sloupců. Vypiš součet prvků na každém pátém řádku, prvním počínaje.", t: () => [[6, 2], [3, 3], [11, 2], [1, 3], [5, 2], [7, 3]].map(([m, n]) => ({ m, n, a: matice(m, n) })), ref: v => ({ c: [suma(v.a.filter((_, i) => i % 5 === 0).flat())] }), vzor: `začátek
  součet := 0;
  i := 1;
  dokud i <= m opakuj
  začátek
    pro j od 1 do n opakuj
      součet := součet + a[i, j];
    i := i + 5;
  konec;
  napiš(součet);
konec.` },
  "16": { q: "Matice `a` má `m` řádků a `n` sloupců. Vypiš součin prvků, které leží v lichém řádku a zároveň v sudém sloupci.", t: () => [[2, 2], [3, 3], [1, 4], [4, 2], [3, 4]].map(([m, n]) => ({ m, n, a: matice(m, n).map(r => r.map(x => x || 2)) })), ref: v => ({ c: [prvky(v.a, (i, j) => licha(i) && !licha(j)).reduce((s, x) => s * x, 1)] }), vzor: `začátek
  součin := 1;
  pro i od 1 do m opakuj
    pro j od 1 do n opakuj
      jestliže i mod 2 = 1 a j mod 2 = 0 pak
        součin := součin * a[i, j];
  napiš(součin);
konec.` },
  // ---------- z příkladů k 5. cvičení, co v souhrnném PDF nejsou ----------
  "5-2": { q: "Přečti `n` čísel a vypiš celočíselný průměr kladných a celočíselný průměr záporných. Aspoň jedno kladné a jedno záporné tam je.", st: ["klad", "zapor"], t: () => [[4, -2, 6], [-3, 0, 7], [1, -4, 2, 0], [9, 2, -5, 4, -5]].map(c => ({ n: c.length, čti: c })), ref: v => { const k = v.čti.filter(x => x > 0), z = v.čti.filter(x => x < 0); return { c: [Math.floor(prumer(k)), Math.floor(prumer(z))] }; }, vzor: `začátek
  čti(n);
  kladná := 0;
  početK := 0;
  záporná := 0;
  početZ := 0;
  pro i od 1 do n opakuj
  začátek
    čti(číslo);
    jestliže číslo > 0 pak
    začátek
      kladná := kladná + číslo;
      početK := početK + 1;
    konec;
    jestliže číslo < 0 pak
    začátek
      záporná := záporná + číslo;
      početZ := početZ + 1;
    konec;
  konec;
  napiš("Kladná: ", kladná div početK);
  napiš("Záporná: ", záporná div početZ);
konec.` },
  "5-4q": { N: 1000, male: 1, q: "V poli `a` je 1000 celých čísel. Vypiš číslo, které se v něm opakuje nejčastěji (modus). Je jen jedno takové.", t: () => { const o = [{ n: 1, a: [5] }, { n: 4, a: [3, 7, 7, 1] }]; while (o.length < 8) { const a = pole(R(4, 8), -2, 4), c = {}; a.forEach(x => { c[x] = (c[x] || 0) + 1; }); const m = Math.max(...Object.values(c)); if (Object.values(c).filter(x => x === m).length === 1) o.push({ n: a.length, a }); } return o; }, ref: v => { const c = x => poc(v.a, y => y === x); return { c: [[...v.a].sort((x, y) => c(y) - c(x))[0]] }; }, vzor: `začátek
  nejvíc := 0;
  pro i od 1 do 1000 opakuj
  začátek
    počet := 0;
    pro j od 1 do 1000 opakuj
      jestliže a[j] = a[i] pak
        počet := počet + 1;
    jestliže počet > nejvíc pak
    začátek
      nejvíc := počet;
      modus := a[i];
    konec;
  konec;
  napiš(modus);
konec.` },
  "5-6": { N: 500, q: "Pole `a` i pole `b` mají 500 celých čísel. Vypiš, na kolika místech se od sebe liší.", t: () => poli(0, 3, { okraj: [[1, 2, 3], [4]], f: p => ({ b: p.map(x => R(0, 1) ? x : R(0, 3)) }) }), ref: v => ({ c: [poc(v.a.map((x, i) => x !== v.b[i]), Boolean)] }), vzor: `začátek
  počet := 0;
  pro i od 1 do 500 opakuj
    jestliže a[i] <> b[i] pak
      počet := počet + 1;
  napiš(počet);
konec.` },
  "5-11f": { N: 20, q: "Matice `M` má 20 × 20 celých čísel. Vytvoř pole `P`, kde `P[i]` je průměr `i`-tého řádku.", t: () => ctverce(), ref: v => ({ p: { P: v.M.map(prumer) } }), vzor: `začátek
  pro i od 1 do 20 opakuj
  začátek
    součet := 0;
    pro j od 1 do 20 opakuj
      součet := součet + M[i, j];
    P[i] := součet / 20;
  konec;
konec.` },
  "5-11g": { N: 20, q: "Matice `M` má 20 × 20 celých čísel. Vytvoř pole `S`, kde `S[j]` je součet `j`-tého sloupce.", t: () => ctverce(), ref: v => ({ p: { S: v.M[0].map((_, j) => suma(v.M.map(r => r[j]))) } }), vzor: `začátek
  pro j od 1 do 20 opakuj
  začátek
    součet := 0;
    pro i od 1 do 20 opakuj
      součet := součet + M[i, j];
    S[j] := součet;
  konec;
konec.` },
  "5-12": { q: "Vypiš kombinační číslo n nad k pro celá čísla `n` ≥ `k` ≥ 0. Počítá se jako n! / ((n − k)! · k!).", t: () => [[4, 2], [5, 1], [6, 6], [3, 0], [7, 3], [1, 1]].map(([n, k]) => ({ n, k })), ref: ({ n, k }) => { const f = x => range(x, i => i + 1).reduce((a, b) => a * b, 1); return { c: [f(n) / f(n - k) / f(k)] }; }, vzor: `začátek
  čti(n);
  čti(k);
  výsledek := 1;
  pro i od 1 do n opakuj
    výsledek := výsledek * i;
  pro i od 1 do n - k opakuj
    výsledek := výsledek / i;
  pro i od 1 do k opakuj
    výsledek := výsledek / i;
  napiš(výsledek);
konec.` },
  "5-13": { N: 2000, male: 1, q: "V poli `b` je 2000 celých čísel. Seřaď je od nejmenšího po největší, zůstanou v poli `b`.", t: () => poli(-9, 9, nepocitej([[3, 1, 2], [5], [2, 1], [1, 2, 3], [4, 4, 1]])).map(({ n, a }) => ({ n, b: a })), ref: v => ({ p: { b: [...v.b].sort((x, y) => x - y) } }), vzor: `začátek
  pro k od 1 do 1999 opakuj
    pro i od 1 do 1999 opakuj
      jestliže b[i] > b[i + 1] pak
      začátek
        p := b[i];
        b[i] := b[i + 1];
        b[i + 1] := p;
      konec;
konec.` },
  "5-14": { N: 1000, volno: 1, q: "Pole `a` má 1000 čísel seřazených od největšího po nejmenší. Vlož do něj hodnotu `x` tak, aby zůstalo seřazené. Místo `a[1001]` je volné.", t: () => [[9, 6, 2], [5], [5], [8, 8, 3, 1], [7, 5, 3, 1, 0], [4, 2]].map((a, i) => ({ n: a.length, x: [4, 7, 1, 8, -3, 9][i], a })), ref: v => ({ p: { a: [...v.a, v.x].sort((x, y) => y - x) } }), vzor: `začátek
  čti(x);
  i := 1000;
  dokud i > 0 a a[i] < x opakuj
  začátek
    a[i + 1] := a[i];
    i := i - 1;
  konec;
  a[i + 1] := x;
konec.` },
};
export const vzorove = id => SEST[id]?.vzor.trim();
const jmenoZ = id => /^5-/.test(id) ? `Cvičení 5, příklad ${id.slice(2).replace(/(\d)([a-z])$/, "$1 $2")}` : `Příklad ${id.replace(/(\d)([a-z])$/, "$1 $2")}`;

// v zadání je třeba 500 čísel, zkouší se ale na krátkém poli, ať jde ukázat, co nevyšlo: čísla 499, 500 a 501 v řešení se zmenší s ním
const strom = (e, f) => { if (Array.isArray(e)) return e.map(x => strom(x, f)); if (!e || typeof e !== "object") return e; if ("n" in e && typeof e.n === "number") return { ...e, n: f(e.n) }; return Object.fromEntries(Object.entries(e).map(([k, x]) => [k, k === "l" || k === "l2" ? x : strom(x, f)])); };
const zmensi = (s, N, k) => strom(s, x => Math.abs(x - N) <= 1 ? x - N + k : x);
const velikost = v => (v.a || v.b || v.M).length;
const obsahuje = (e, f) => Array.isArray(e) ? e.some(x => obsahuje(x, f)) : !!e && typeof e === "object" && (f(e) || Object.values(e).some(x => obsahuje(x, f)));
function dlouhe(u, id) {                               // jeden vstup v plné velikosti ze zadání
  return stejne("plno" + id, () => { const v = u.t()[3]; if (v.M) return { M: matice(u.N, u.N) }; const o = { ...v }; for (const k of ["a", "b"]) if (Array.isArray(v[k])) o[k] = pole(u.N, -9, 9); if (u.volno) o.a.sort((x, y) => y - x); if (/^12[ab]$/.test(id)) o.a = ruzna(u.N, -900, 900); if (id === "10") o.a = pole(u.N, 1, 60); return "n" in v ? { ...o, n: u.N } : o; });
}
/** Vyzkouší algoritmus. Vrátí { ok: true }, nebo { ok: false, t?: chyba, l?: řádek, vstup?, co?, mel?, tvuj?, src?, zk? } */
export function zkusAlgoritmus(id, text) {
  const u = SEST[id]; let s; if (!u) return { ok: true };
  try { s = cti(text); } catch (e) { return { ok: false, t: e.message, l: e.l }; }
  if (u.bezKrat && obsahuje(s, e => e.o && ["*", "/", "div", "mod"].includes(e.o))) return { ok: false, t: "Násobení tahle úloha nedovoluje, přičítej" };
  const T = stejne(id, u.t), refs = [].concat(u.ref), st = { st: u.st, jm: u.jm || u.st?.map(k => JMENO[k]) }; let prvni = null;
  const bez1 = T.map(v => { const k = u.N ? velikost(v) : 0; return [v, spust(u.N ? zmensi(s, u.N, k) : s, v, { max: 60000, volno: u.volno || 0 }), k]; });
  for (const ref of refs) {
    let bad = null; for (const [v, r, k] of bez1) { const d = rozdil({ ...st, ...ref(v) }, r, v); if (d) { bad = { ok: false, vstup: v, k, ...d }; break; } }
    if (!bad && u.N && !u.male) { const v = dlouhe(u, id), d = rozdil({ ...st, ...ref(v) }, spust(s, v, { volno: u.volno || 0 }), v); if (d) bad = { ok: false, t: d.t || `S krátkým polem to vychází, s ${u.N} čísly ne. Zkontroluj meze cyklů`, l: d.l }; }
    if (!bad) return { ok: true }; prvni ||= bad;
  }
  return prvni;
}
/** algoritmus upravený na krátké pole, aby šel projít krok za krokem */
export function kPruchodu(id, text, v) { const u = SEST[id]; v ||= stejne(id, u.t).find(x => !u.N || velikost(x) > 2) || stejne(id, u.t)[0]; if (!u.N) return { src: text, vst: v }; const k = velikost(v); return { kratke: k, src: text.replace(/\d+/g, x => Math.abs(x - u.N) <= 1 && !/[a-z]/i.test(x) ? String(x - u.N + k) : x), vst: v, volno: u.volno || 0 }; }

const PREDELEJ = [[/:= 0;/, ":= 1;"], [/ >= /, " > "], [/ <= /, " < "], [/ > /, " < "], [/ < /, " > "], [/od 1 do/, "od 2 do"], [/od 2 do/, "od 1 do"], [/ \+ 1;?$/, m => m.replace("+", "-")], [/ = /, " <> "], [/:= 1;/, ":= 0;"]];
function sest(id) {
  const vzor = vzorove(id), r = radky(vzor).slice(1, -1).map(x => x.trim()), navic = [];
  for (const x of some(r, r.length)) { const p = PREDELEJ.find(([a]) => a.test(x)); if (p && navic.length < (r.length > 5 ? 2 : 1)) { const y = x.replace(p[0], p[1]); if (!r.includes(y) && !navic.includes(y)) navic.push(y); } }
  return { z: jmenoZ(id), q: SEST[id].q, lay: "alg", gr: { f: "sest", id }, sklad: some([...r, ...navic], r.length + navic.length), seq: [], kur: 0, fill: [{ l: "Algoritmus", ok: vzor, k: "alg" }], ex: "" };
}
export const slozit = it => srovnej(["začátek", ...it.seq.map(i => it.sklad[i]), "konec."].join("\n"));

// ================= Kódy =================
const lisi = (a, b) => [...a].filter((c, i) => c !== b[i]).length, dvojice = n => range(n, i => range(n - i - 1, j => [i, i + j + 1])).flat();
const dmin = W => Math.min(...dvojice(W.length).map(([i, j]) => lisi(W[i], W[j])));
const kodSlova = (k, n, d) => { const o = []; for (let x = 0; x < 2 ** n && o.length < k; x++) { const w = B(x, n); if (o.every(y => lisi(w, y) >= d)) o.push(w); } return o; };
const DRUH = { 2: "zabezpečující", 3: "samoopravný", 4: "SEC-DED" };
const VZD = [["ABCD", "1011 0001 0110 1101"], ["PQR", "000011 111111 001010"], ["RSTU", "00000 11111 00011 11100"], ["XYZ", "10100 00101 10010"]];
const navrh = (jm, n, d) => kodSlova(jm.length, n, d).map((ok, i) => ({ l: jm[i], ok, k: "bity", n }));
const pocty = n => { const k = 2, sec = N => { let m = N; while (m > 0 && 2 ** (N - m) < N + 1) m--; return 2 ** m; }; return [k ** n, k ** (n - 1), sec(n), sec(n - 1)]; };
const KODY = {
  1(prvni) {
    let [jm, w] = prvni ? VZD[0] : one(VZD.slice(1)); w = w.split(" "); if (!prvni && R(0, 2)) { const n = R(4, 6), k = R(3, 4); jm = one(["ABCD", "PQRS", "KLMN"]).slice(0, k); w = some(range(2 ** n, i => B(i, n)), k); }
    const D = dvojice(w.length).map(([i, j]) => [`d(${jm[i]}, ${jm[j]})`, lisi(w[i], w[j])]);
    return { z: "Cvičení 3, příklad 1", q: "Urči Hammingovy vzdálenosti všech dvojic a minimální kódovou vzdálenost.", code: w.map((x, i) => `${jm[i]} = ${x}`).join("\n"), lay: "rada", fill: [...D.map(([l, ok]) => ({ l, ok, k: "num" })), { l: "d_{min}", ok: dmin(w), k: "num" }], ex: "Vzdálenost je počet míst, na kterých se slova liší. d_{min} je nejmenší z nich." };
  },
  2(prvni) {
    const [k, n, d] = prvni ? [3, 5, 3] : one([[4, 5, 3], [3, 5, 3], [4, 6, 3], [5, 6, 3], [2, 4, 4], [4, 6, 4]]), jm = "XYZUV".slice(0, k);
    return { z: "Cvičení 3, příklad 2", q: `Navrhni ${n}bitový ${DRUH[d]} kód pro objekty ${jmena([...jm])}.`, lay: "slova", gr: { f: "kod", d }, fill: navrh(jm, n, d), ex: `${DRUH[d][0].toUpperCase() + DRUH[d].slice(1)} kód má minimální vzdálenost aspoň ${d}: každá dvě slova se liší aspoň na ${d} místech.` };
  },
  3(prvni) {
    const n = prvni ? 8 : one([9, 11, 13, 6, 7, 10, 12, 15]), [a, b, c, d] = pocty(n), m = Math.log2(c), k = n - m;
    return { z: "Cvičení 3, příklad 3", q: `Na kódové slovo máš ${n === 8 ? "1 byte" : n + " bitů"}. Kolik nejvíc slov může mít který kód?`, lay: "", fill: [["Kód, d_{min} ≥ 1", a], ["Zabezpečující, d_{min} ≥ 2", b], ["Samoopravný, d_{min} ≥ 3", c], ["SEC-DED, d_{min} ≥ 4", d]].map(([l, ok]) => ({ l, ok, k: "num" })),
      ex: "Zabezpečujícímu kódu stačí jeden paritní bit. U samoopravného musí pro m datových a k kontrolních bitů platit m + k + 1 ≤ 2^{k}, SEC-DED přidá ještě jednu paritu.", work: `2^${n} = ${a}\n2^${n - 1} = ${b}\nm = ${m}, k = ${k}: ${n + 1} ≤ ${2 ** k}\n2^${m} = ${c}\nSEC-DED: ${n - 1} bitů + parita\n2^${Math.log2(d)} = ${d}` };
  },
  4(prvni) {
    const [k, n] = prvni ? [8, 4] : one([[4, 3], [8, 4], [6, 4], [7, 4]]);
    return { z: "Cvičení 3, příklad 4", q: `Navrhni ${n}bitový zabezpečující kód pro objekty ${k === 8 ? "A až H" : "A až " + "ABCDEFGH"[k - 1]}.`, lay: "slova", gr: { f: "kod", d: 2 }, fill: navrh("ABCDEFGH".slice(0, k), n, 2), ex: "Stačí vzít slova se sudým počtem jedniček. Každá dvě se pak liší aspoň na dvou místech." };
  },
  5(prvni) {
    const [k, n] = prvni ? [5, 5] : one([[5, 5], [3, 4], [4, 4]]), vic = n + 1, max = pocty(n)[2], jm = "PQRST".slice(0, k);
    return { z: "Cvičení 3, příklad 5", q: `Jde pro objekty ${jmena([...jm])} vytvořit ${n}bitový a ${vic}bitový samoopravný kód? Ten, který jde, navrhni.`, lay: "slova", gr: { f: "kod", d: 3, od: 2 }, fill: [{ l: `${n}bitový`, ok: "nejde", opts: ["jde", "nejde"] }, { l: `${vic}bitový`, ok: "jde", opts: ["jde", "nejde"] }, ...navrh(jm, vic, 3)],
      ex: `${n} bitů stačí nejvýš na ${max} ${max < 5 ? "slova" : "slov"} se vzdáleností 3, tady jich potřebuješ ${k}. Se ${vic} bity už to jde.`.replace("Se 5", "S 5") };
  },
};

// ================= Registry a masky =================
const OP = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b };
const RADY = [["6 a", "ABC", [0x6F, 0x3A, 0x49], "XOR C,B;OR B,A;XOR A,B"], ["6 b", "ABC", [0x6F, 0x3A, 0x49], "AND A,C;OR A,B;AND C,B"], ["7 a", "ABCD", [0xAC, 0x5B, 0xDE, 0x94], "AND A,D;XOR D,C;OR C,B;XOR B,A"], ["7 b", "ABCD", [0xAC, 0x5B, 0xDE, 0x94], "OR C,B;AND C,A;AND A,D;XOR D,C"]];
const provedInstr = (seq, reg) => { const r = { ...reg }; for (const s of seq.split(";").filter(Boolean)) { const [o, a, b] = s.split(/[ ,]+/); if (!OP[o] || r[a] === undefined || r[b] === undefined) return null; r[b] = OP[o](r[a], r[b]); } return r; };
const VYRAZY = [["(C ∧ B) ⊕ (C ∨ D)", r => (r.C & r.B) ^ (r.C | r.D), "AND C,B;OR C,D;XOR B,D"], ["A ∧ (B ∨ C)", r => r.A & (r.B | r.C), "OR B,C;AND C,A"], ["((D ⊕ A) ∧ C) ∨ B", r => ((r.D ^ r.A) & r.C) | r.B, "XOR D,A;AND A,C;OR C,B"], ["(B ⊕ D) ∧ (A ∨ C)", r => (r.B ^ r.D) & (r.A | r.C), "XOR B,D;OR A,C;AND D,C"],
  ["(A ∨ B) ⊕ (C ∧ D)", r => (r.A | r.B) ^ (r.C & r.D), "OR A,B;AND C,D;XOR B,D"], ["A ∨ (C ∧ D)", r => r.A | (r.C & r.D), "AND C,D;OR A,D"], ["((A ∧ B) ⊕ C) ∨ D", r => ((r.A & r.B) ^ r.C) | r.D, "AND A,B;XOR B,C;OR C,D"]];
// masky: [registr, co se má stát, bity]; nul = vynulovat, jed = nastavit na 1, neg = znegovat
const MASKY = [["9 a", [["A", "nul", [2, 8, 10, 13]], ["B", "jed", [1, 4, 6, 8]], ["B", "neg", [9, 10, 11, 12, 13]]]], ["9 b", [["A", "jed", [1, 3, 9, 15]], ["B", "nul", [2, 3, 5, 10]], ["B", "neg", [11, 12, 13, 14, 15]]]], ["10 a", [["A", "nul", [2, 8, 11, 14]]]], ["10 b", [["B", "jed", [0, 4, 12]], ["B", "neg", [7, 8, 13, 15]]]]];
const CO = { nul: ["AND", "vynuluj"], jed: ["OR", "nastav na jedničku"], neg: ["XOR", "zneguj"] };
const maskaZ = (co, at) => range(16, i => at.includes(i) ? (co === "nul" ? "0" : "1") : (co === "nul" ? "1" : "0")).join("");
const bityV = at => { const o = []; for (const x of at) { const z = o[o.length - 1]; if (z && z[1] === x - 1) z[1] = x; else o.push([x, x]); } return jmena(o.flatMap(([a, b]) => b - a > 1 ? [`${a} až ${b}`] : b > a ? [a, b] : [a])); };
const REG = {
  6(prvni) {
    let [z, jm, val, seq] = prvni ? RADY[0] : one(RADY.slice(1));
    if (!prvni && R(0, 3)) { jm = one(["ABC", "ABCD"]); val = [...jm].map(() => R(0x11, 0xEE)); let w = ""; do seq = range(jm.length, () => { const [a, b] = some([...jm], 2); return `${one(Object.keys(OP))} ${a},${b}`; }).join(";"); while (new Set(seq.split(";").map(x => x.slice(-1))).size < 2 || w); z = jm.length === 3 ? "6" : "7"; }
    const r0 = Object.fromEntries([...jm].map((c, i) => [c, val[i]])), r = provedInstr(seq, r0); let w = r0;
    const work = seq.split(";").map(s => { w = provedInstr(s, w); const c = s.slice(-1); return `${s.replace(",", ", ").padEnd(9)} ${c} = ${grp(B(w[c], 8))} = ${X(w[c], 2)}`; });
    return { z: "Cvičení 3, příklad " + z, q: `V registrech je ${jmena([...jm].map((c, i) => `${c} = (${X(val[i], 2)})_{16}`))}. Co v nich bude po provedení instrukcí?`, code: seq.replace(/;/g, "\n").replace(/,/g, ", "), lay: "rada", fill: [...jm].map(c => ({ l: c, ok: X(r[c], 2), k: "hex" })), ex: "Výsledek se ukládá do druhého registru a další instrukce už pracuje s ním.", work: [...[...jm].map((c, i) => `${c} = ${grp(B(val[i], 8))}`), ...work].join("\n") };
  },
  8(prvni) {
    const [v, f, seq] = prvni ? VYRAZY[0] : one(VYRAZY.slice(1)), r = prvni || R(0, 1) ? { A: 0xA8C, B: 0x53B, C: 0xDE8, D: 0x94F } : { A: R(0x111, 0xEEE), B: R(0x111, 0xEEE), C: R(0x111, 0xEEE), D: R(0x111, 0xEEE) }, i = VYRAZY.findIndex(x => x[0] === v);
    let w = r; const work = seq.split(";").map(s => { w = provedInstr(s, w); const c = s.slice(-1); return `${s.replace(",", ", ").padEnd(9)} ${c} = ${X(w[c], 3)}`; });
    return { z: i < 4 ? "Cvičení 3, příklad 8 " + "abcd"[i] : "", q: `Sestav instrukce, které spočítají ${v}, a urči výsledek. V registrech je ${jmena(Object.entries(r).map(([c, x]) => `${c} = (${X(x, 3)})_{16}`))}.`, lay: "instr", gr: { f: "instr", v: i }, fill: [{ l: "Instrukce", ok: seq, k: "instr" }, { l: "Výsledek (hex)", ok: X(f(r), 3), k: "hex" }], ex: "Každá instrukce přepíše druhý registr. Začni závorkami a hlídej, ať nepřepíšeš hodnotu, kterou ještě potřebuješ.", work: work.join("\n") };
  },
  9(prvni) {
    let [z, cil] = prvni ? MASKY[0] : one(MASKY.slice(1));
    if (!prvni && R(0, 2)) { const at = some(range(16, i => i), 7).map(Number), a = at.slice(0, 3), b = at.slice(3, 5), c = at.slice(5), [p, q, r] = some(["nul", "jed", "neg"], 3); z = ""; cil = [["A", p, a], ["B", q, b], ["B", r, c]].map(([x, y, w]) => [x, y, w.sort((m, n) => m - n)]); }
    const m = "mnp";
    return { z: z && "Cvičení 3, příklad " + z, q: `Navrhni masky a instrukce. ${cil.map(([r, co, at], i) => `${i && cil[i - 1][0] === r ? "a" : `V registru ${r}`} ${CO[co][1]} ${at.length > 1 ? "bity" : "bit"} ${bityV(at)}`).join(", ").replace(/, V/g, ". V").replace(/, a /g, " a ")}. Ostatní bity se nezmění.`, lay: "masky", gr: { f: "maska", cil }, fill: cil.flatMap(([r, co, at], i) => [{ l: m[i], ok: CO[co][0], opts: Object.keys(OP), do: r }, { l: m[i], ok: maskaZ(co, at), k: "bity", n: 16 }]),
      ex: "Nulu udělá AND s nulou, jedničku OR s jedničkou, otočení XOR s jedničkou. Ostatní bity nechá AND s jedničkou, OR a XOR s nulou." };
  },
  10() {
    return { z: "Cvičení 3, příklad 10 c", q: "Navrhni masky a instrukce, které nahradí první byte registru A (bity 8 až 15) prvním bytem registru B. Nultý byte registru A se nezmění.", lay: "masky", gr: { f: "byte" }, fill: [{ l: "m", ok: "AND", opts: Object.keys(OP), do: "A" }, { l: "m", ok: maskaZ("jed", range(8, i => i)), k: "bity", n: 16 }, { l: "n", ok: "AND", opts: Object.keys(OP), do: "B" }, { l: "n", ok: maskaZ("jed", range(8, i => i + 8)), k: "bity", n: 16 }, { l: "B", ok: "OR", opts: Object.keys(OP), do: "A" }],
      ex: "Nejdřív vynuluj v A místo, kam se bude vkládat, a v B všechno ostatní. Potom oba registry spoj." };
  },
};

// ================= Hodnocení =================
export const zMasky = (v, n = 16) => (v || "").padEnd(n, "0");
const HODNOT = {
  dopl(it) {
    const u = DOPL[it.gr.id], ok = it.fill.map(f => f.ok), val = it.val.map(v => v.trim()), vady = val.map((v, i) => vadaPole(v, it.fill[i].d)), T = stejne(it.gr.id, u.t), vz = cti(slozene(it.kusy, ok));
    const ma = v => { const r = spust(vz, v); return u.vidi === "pole" ? { p: { a: doPole(r.P.a, v.a.length) } } : typeof u.vidi === "string" ? { p: { [u.vidi]: doPole(r.P[u.vidi], v.m) } } : u.vidi ? { v: Object.fromEntries(u.vidi.map(k => [k, r.V[bez(k)]])) } : { c: r.cisla }; };
    const beh = w => { let s; try { s = cti(slozene(it.kusy, w)); } catch (e) { return { t: e.message, l: e.l }; } for (const v of T) { const d = rozdil(ma(v), spust(s, v, { max: 60000 }), v); if (d) return { vstup: v, ...d }; } return null; };
    const cele = vady.some(Boolean) ? { t: "" } : beh(val); if (!cele) return { ok: true, per: ok.map(() => true) };
    const per = val.map((v, i) => !vady[i] && !beh(ok.map((o, j) => j === i ? v : o)));      // každé políčko zvlášť, ostatní správně
    if (per.every(Boolean)) val.forEach((v, i) => { per[i] = v.replace(/\s/g, "") === ok[i].replace(/\s/g, ""); });
    const i = vady.findIndex((x, j) => x && val[j]); return { ok: false, per, ...cele, ...(i >= 0 ? { t: `Políčko ${i + 1}: ${vady[i]}` } : {}), src: vady.some(Boolean) ? null : slozene(it.kusy, val) };
  },
  sest(it) { const r = zkusAlgoritmus(it.gr.id, it.val[0]); return { ...r, per: [r.ok] }; },
  kod(it) {
    const od = it.gr.od || 0, W = it.val.slice(od).map((v, i) => zMasky(v, it.fill[od + i].n)), per = it.val.map((v, i) => i < od ? v === it.fill[i].ok : true); let nej = null;
    for (const [i, j] of dvojice(W.length)) { const d = lisi(W[i], W[j]); if (d < it.gr.d) { per[od + i] = per[od + j] = false; if (!nej || d < nej[2]) nej = [i, j, d]; } }
    return { ok: per.every(Boolean), per, vzor: nej ? 1 : 0, t: nej ? `Slova ${it.fill[od + nej[0]].l} a ${it.fill[od + nej[1]].l} ${nej[2] ? `se liší jen na ${nej[2]} ${nej[2] === 1 ? "místě" : "místech"}` : "jsou stejná"}, musí se lišit aspoň na ${it.gr.d} místech` : "" };
  },
  instr(it) {
    const f = VYRAZY[it.gr.v][1], seq = it.val[0], ok1 = !!seq && stejne("instr", () => { const T = range(12, () => ({ A: R(0, 4095), B: R(0, 4095), C: R(0, 4095), D: R(0, 4095) })), vys = T.map(r => provedInstr(seq, r)); return vys.every(Boolean) && [..."ABCD"].some(c => vys.every((r, i) => r[c] === f(T[i]))); });
    const ok2 = it.val[1].trim() !== "" && parseInt(it.val[1].replace(/\s|^0x/gi, ""), 16) === parseInt(it.fill[1].ok, 16); return { ok: ok1 && ok2, per: [ok1, ok2], t: ok1 || !seq ? "" : provedInstr(seq, { A: 1, B: 1, C: 1, D: 1 }) ? "Po těchhle instrukcích není výsledek v žádném registru" : "Některá instrukce není dokončená" };
  },
  maska(it, cil = it.gr.cil) {
    const kroky = range(Math.ceil(it.fill.length / 2), i => [it.val[2 * i], it.fill[2 * i].do, it.fill[2 * i + 1] ? parseInt(zMasky(it.val[2 * i + 1]), 2) : null]);
    const zmen = r => { r = { ...r }; for (const [co, c, m] of kroky) { if (!OP[co]) return null; r[c] = OP[co](m === null ? r.B : m, r[c]); } return r; }, bit = i => 1 << (15 - i);
    const cilem = r => { if (!cil) return { A: (r.A & 0xFF00) | (r.B & 0xFF) }; const o = { ...r }; for (const [c, co, at] of cil) for (const i of at) o[c] = co === "nul" ? o[c] & ~bit(i) : co === "jed" ? o[c] | bit(i) : o[c] ^ bit(i); return o; };
    let t = "", ok = true; for (const r of [{ A: 0, B: 0 }, { A: 65535, B: 65535 }, { A: 0xA5C3, B: 0x3C5A }, { A: 0x5A3C, B: 0xC3A5 }]) { const x = zmen(r), y = cilem(r); if (!x) { ok = false; t = "Vyber u každé masky instrukci"; break; } const c = Object.keys(y).find(k => x[k] !== y[k]); if (c) { ok = false; const i = range(16, k => k).find(k => (x[c] ^ y[c]) & bit(k)); t = `Bit ${i} v registru ${c} byl ${r[c] & bit(i) ? 1 : 0}, má být ${y[c] & bit(i) ? 1 : 0} a vyjde ${x[c] & bit(i) ? 1 : 0}`; break; } }
    return { ok, per: ok ? it.fill.map(() => true) : it.fill.map((f, i) => f.k === "bity" ? zMasky(it.val[i]) === f.ok : it.val[i] === f.ok), t };
  },
  byte(it) { return HODNOT.maska(it, null); },
};
export const umiHodnotit = it => !it.gr || (HODNOT[it.gr.f] && (it.gr.f !== "dopl" || !!DOPL[it.gr.id]) && (it.gr.f !== "sest" || !!SEST[it.gr.id]));
export const zhodnot = it => HODNOT[it.gr.f](it);
export function pruchod(it, vada) {                    // co se dá projít krok za krokem: { src, vst }
  if (it.alg) return { src: it.alg, vst: it.vst }; if (!it.gr) return null;
  if (it.gr.f === "dopl") return { src: slozene(it.kusy, it.fill.map(f => f.ok)), vst: vada?.vstup || (T => T.find(v => !v.a || v.a.length > 2) || T[0])(stejne(it.gr.id, DOPL[it.gr.id].t)) };
  if (it.gr.f === "sest") return kPruchodu(it.gr.id, vzorove(it.gr.id), vada?.vstup); return null;
}

/** druhy úloh pro test: id → (poprvé?) => zadání */
export const ULOHY = {
  ...Object.fromEntries(Object.keys(PROM).map(k => ["prom-" + k, p => prom(k, p)])), "prom-17": ukazatele,
  ...Object.fromEntries(Object.keys(TAB).map(k => ["tab-" + k, p => tab(k, p)])),
  ...Object.fromEntries(Object.keys(DOPL).map(k => ["dopl-" + k, p => dopl(k, p)])),
  ...Object.fromEntries(Object.keys(SEST).map(k => ["sest-" + k, () => sest(k)])),
  ...Object.fromEntries(Object.keys(KODY).map(k => ["kody-" + k, p => KODY[k](p)])),
  ...Object.fromEntries(Object.keys(REG).map(k => ["reg-" + k, p => REG[k](p)])),
};
export const ZDROJ = { PROM, TAB, DOPL, SEST };        // pro kontroly

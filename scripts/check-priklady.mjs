// Kontrola příkladů s náhodnými čísly (src/app/priklady.js): každý se vyrobí mnohokrát a přepočítá se jinou cestou.
// Spuštění: node scripts/check-priklady.mjs [opakování]
import { build } from "esbuild";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path"; import fs from "node:fs"; import vm from "node:vm";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), N = +process.argv[2] || 600, OUT = path.join(ROOT, "build", `kontrola-priklady-${process.pid}.mjs`); process.on("exit", () => fs.rmSync(OUT, { force: true }));      // vlastní soubor, ať jde pustit i víckrát zároveň
fs.mkdirSync(path.dirname(OUT), { recursive: true });
await build({ stdin: { contents: 'export { GEN } from "./src/app/priklady.js"; export { norm } from "./src/app/norma.js"; export { parse, minimal } from "./src/app/hra-cisla.js"; export { ULOHY, ZDROJ, zhodnot, zkusAlgoritmus, vzorove, pruchod } from "./src/app/algoritmy.js"; export { cti, spust, srovnej } from "./src/app/zapis.js";', resolveDir: ROOT }, bundle: true, format: "esm", outfile: OUT, define: { __VERSION__: '"0"', __CONTENT__: "{}", __UPDATE_URL__: '""' }, logLevel: "error" });
const { GEN, norm, parse, minimal, ULOHY, ZDROJ, zhodnot, zkusAlgoritmus, vzorove, pruchod, cti, spust, srovnej } = await import(pathToFileURL(OUT) + "?" + Date.now());
const err = new Map(), bad = (id, t) => { const k = id + ": " + t.replace(/\d+/g, "#").slice(0, 60); if (!err.has(k)) err.set(k, `${id}: ${t}`); };

// ---------- nezávislé přepočty ----------
const M = s => +String(s).replace("−", "-").replace(",", "."), num = (q, re) => { const m = q.match(re); return m && m.slice(1).map(x => x); };
const twos = (v, n) => { let s = ""; const u = v < 0 ? v + 2 ** n : v; for (let i = n - 1; i >= 0; i--) s += Math.floor(u / 2 ** i) % 2; return s; };
const undo = (w, n = w.length) => { const u = [...w].reduce((a, c) => a * 2 + +c, 0); return w[0] === "1" ? u - 2 ** n : u; };
const bin = s => { const [a, b = ""] = s.split(","); return [...a].reduce((x, c) => x * 2 + +c, 0) + [...b].reduce((x, c, i) => x + c / 2 ** (i + 1), 0); };
const f32 = x => { const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x); return d.getUint32(0).toString(16).toUpperCase().padStart(8, "0"); };
const R4 = [[0, 0], [0, 1], [1, 0], [1, 1]].map(r => r.map(Boolean));
// vlastní vyhodnocení formule: přepíše ji na JavaScript po nejvnitřnějších závorkách
function truth(f) {
  const ev = (s, p, q) => { s = s.replace(/\s/g, "").replace(/p/g, +p).replace(/q/g, +q); for (let i = 0; i < 99 && s.length > 1; i++) { const o = s; s = s.replace(/¬¬/g, "").replace(/¬([01])/g, (_, a) => +!+a).replace(/\(([01])\)/g, "$1").replace(/\(([01])([∧∨→⇔⊕↑↓])([01])\)|^([01])([∧∨→⇔⊕↑↓])([01])$/g, (_, a, x, b, c, y, d) => { const A = +(a ?? c), B = +(b ?? d); return +{ "∧": A && B, "∨": A || B, "→": !A || B, "⇔": A === B, "⊕": A !== B, "↑": !(A && B), "↓": !(A || B) }[x || y]; }).replace(/\(([01](?:[∧∨][01])+)\)|^([01](?:[∧∨][01])+)$/g, (m, a, b) => { const t = a || b; return t.includes("∧") ? +!t.includes("0") : +t.includes("1"); }); if (o === s) throw new Error("nejde vyhodnotit " + f + " → " + s); } return s; };
  return R4.map(([p, q]) => ev(f, p, q)).join("");
}
const cpp = (code, inputs = []) => {                    // ukázky v C++ se přepíšou na JavaScript a opravdu spustí
  let src = code.replace(/\blong |\bint |\bfloat |\bvoid /g, m => m === "void " ? "function " : "let ").replace(/let (\w+)\((?:let )?/g, "function $1(").replace(/function (\w+)\(let /g, "function $1(").replace(/, let &?/g, ", ").replace(/let &/g, "").replace(/char Z;/g, "let Z;").replace(/cin >> Z;/g, "Z = __in.shift();").replace(/cout << ([^;]+);/g, (_, x) => "__out.push(" + x.split("<<").map(t => t.trim() === "endl" ? '"\\n"' : t.trim()).join(",") + ");");
  return { src, run: call => { const c = { __out: [], __in: [...inputs], Math }; vm.runInNewContext(src + "\n" + (call ? `__r = ${call};` : ""), c, { timeout: 5000 }); return { out: c.__out.join(""), r: c.__r, c }; } };
};
const V = {
  "z-do10": g => { const [s, z] = num(g.q, /\((\w+)\)_\{(\d+)\}/); return parseInt(s, z) === +g.fill[0].ok; },
  "z-10do": g => { const [s] = num(g.q, /\((\d+)\)/), z = /dvojk/.test(g.q) ? 2 : /osmi/.test(g.q) ? 8 : 16; return parseInt(g.fill[0].ok, z) === +s; },
  "z-bin-hex": g => { const [s, z] = num(g.q, /\(([\w ]+)\)_\{(\d+)\}/); return parseInt(s.replace(/ /g, ""), z) === parseInt(g.fill[0].ok, z === "2" ? 16 : 2); },
  "z-bin-oct": g => { const [s, z] = num(g.q, /\((\w+)\)_\{(\d+)\}/); return parseInt(s, z) === parseInt(g.fill[0].ok, z === "2" ? 8 : 16); },
  "z-desetinne": g => M(num(g.q, /\(([\d,]+)\)/)[0]) === bin(g.fill[0].ok),
  "l-hodnota": g => { const f = num(g.q, /formule (.+), když/)[0]; return truth(f) === g.ok.replace(/ /g, ""); },
  "l-druh": g => { const c = truth(num(g.q, /formule (.+)\.$/)[0]); return (c === "1111" ? "Taut" : c === "0000" ? "Kont" : "Jen ") === g.ok.slice(0, 4); },
  "l-ekviv": g => { const a = truth(num(g.q, /formulí (.+)\?$/)[0]); return truth(g.ok) === a && g.no.every(n => truth(n) !== a); },
  "l-dnf": g => { const col = g.code.split("\n").slice(1).map(l => l.slice(-1)).join(""), dnf = /disjunktivní/.test(g.q); return truth(g.ok.includes(" ∨ (") || g.ok.includes(" ∧ (") ? g.ok : g.ok.replace(/^\(|\)$/g, "")) === col && (dnf ? !/\([^)]*∨/.test(g.ok) : !/\([^)]*∧/.test(g.ok)); },
  "l-dusledek": g => { const none = /^Žádná/.test(g.ok); return none ? g.no.every(n => !/^Žádná/.test(n)) : g.no.some(n => /^Žádná/.test(n)); },
  "l-fuzzy": g => { const [x, y] = num(g.q, /x hodnotu ([\d,]+) a y hodnotu ([\d,]+)/).map(M); return M(g.fill[0].ok) === Math.min(x, y) && M(g.fill[1].ok) === Math.max(x, y) && Math.abs(M(g.fill[2].ok) - (1 - x)) < 1e-9; },
  "h-vzdalenost": g => { const [a, b] = num(g.q, /slov ([01]+) a ([01]+)/); return [...a].filter((c, i) => c !== b[i]).length === +g.fill[0].ok; },
  "h-dmin": g => { const w = num(g.q, /X = ([01]+), Y = ([01]+), Z = ([01]+)/), d = Math.min(...[[0, 1], [0, 2], [1, 2]].map(([i, j]) => [...w[i]].filter((c, k) => c !== w[j][k]).length)); return d === +g.fill[0].ok && g.fill[1].ok === (d >= 3 ? "samoopravný" : d === 2 ? "zabezpečující" : "obyčejný"); },
  "h-kolik": g => { const d = +num(g.q, /vzdálenost (\d+)/)[0]; return +g.fill[0].ok === d - 1 && +g.fill[1].ok === Math.floor((d - 1) / 2); },
  "h-parita": g => { const w = num(g.q, /slovu ([01]+)/)[0], n = w.split("1").length - 1; return (n + +g.fill[0].ok) % 2 === 0 && (n + +g.fill[1].ok) % 2 === 1; },
  "i-maska": g => { const at = num(g.q, /číslo ([\d, ]+) a/)[0].split(", ").map(Number), o = g.fill[0].ok, m = parseInt(g.fill[1].ok, 16); for (let t = 0; t < 20; t++) { const a = Math.random() * 65536 | 0, r = o === "AND" ? a & m : o === "OR" ? a | m : a ^ m; for (let i = 0; i < 16; i++) { const b = a >> (15 - i) & 1, c = r >> (15 - i) & 1, want = at.includes(i) ? (/vynul/.test(g.q) ? 0 : /nastavit/.test(g.q) ? 1 : 1 - b) : b; if (c !== want) return false; } } return true; },
  "c-rozsah": g => { const n = +num(g.q, /do (\d+)bitov/)[0], h = 2 ** (n - 1), [a, b] = [M(g.fill[0].ok), M(g.fill[1].ok)]; return /přímého/.test(g.q) ? a === 1 - h && b === h - 1 : /posunutou/.test(g.q) ? a === 1 - h && b === h : a === -h && b === h - 1; },
  "c-posun": g => { const [x, n] = num(g.q, /číslo (−?\d+) v (\d+)bitov/); return bin(g.fill[0].ok) === M(x) + 2 ** (n - 1) - 1 && g.fill[0].ok.length === +n; },
  "c-primy": g => { const [a, n] = num(g.q, /číslo −(\d+) uloží v (\d+)bitov/), w = g.fill[0].ok; return w.length === +n && w[0] === "1" && bin(w.slice(1)) === +a; },
  "c-zapis": g => { const [n, a] = num(g.q, /V (\d+)bitov.+číslo −(\d+)\?|v (\d+)bitov.+číslo −(\d+)\?/).filter(Boolean).length === 2 ? num(g.q, /(\d+)bitov.+číslo −(\d+)\?/) : [], w = g.fill[0].ok; return w === twos(-a, +n) && undo(w) === -a && (!g.fill[1] || parseInt(g.fill[1].ok, 16) === bin(w)); },
  "c-cti": g => { const w = num(g.q, /uloženo ([01]+)/)[0]; return undo(w) === M(g.fill[0].ok); },
  "c-soucet": g => { const [x, y] = num(g.q, /X = (−?\d+) a Y = (−?\d+)/).map(M), s = x + y, S = parseInt(g.fill[0].ok, 16).toString(2).padStart(8, "0"), C = parseInt(g.fill[1].ok, 16).toString(2).padStart(9, "0"), a = twos(x, 8), b = twos(y, 8); for (let i = 0; i < 8; i++) if ((+a[i] ^ +b[i] ^ +C[i + 1]) !== +S[i] || +C[i] !== +(+a[i] + +b[i] + +C[i + 1] > 1)) return false; const ok = s >= -128 && s <= 127; return C[8] === "0" && g.fill[2].ok === (ok ? "platný" : "neplatný") && (C[0] === C[1]) === ok && (!ok || undo(S) === s); },
  "c-krat": g => { const [x, k] = num(g.q, /X = (−?\d+)\. Vynásob ho (\d+) /), r = M(x) * +k, ok = r >= -128 && r <= 127; return g.fill[1].ok === (ok ? "platný" : "neplatný") && (!ok || undo(g.fill[0].ok) === r) && g.fill[0].ok === twos(((r % 256) + 256) % 256, 8); },
  "c-deleno": g => { const [x, k] = num(g.q, /X = (−?\d+)\. Urči X div (\d+)/).map(M), d = M(g.fill[0].ok), m = +g.fill[1].ok; return d * k + m === x && m >= 0 && m < k; },
  "f-cti": g => { const h = num(g.q, /\(([\dA-F ]+)\)/)[0].replace(/ /g, ""); return f32(M(g.fill[0].ok)) === h; },
  "f-uloz": g => { const x = M(num(g.q, /číslo (−?[\d,]+) ve/)[0]), h = f32(x); return h === g.fill[1].ok && +g.fill[0].ok === (parseInt(h, 16) >>> 23 & 255); },
  "a-modcyklus": g => { const [a, b] = num(g.q, /A = (\d+) a B = (\d+)/).map(Number); return +g.fill[0].ok === Math.floor(a / b) && +g.fill[1].ok === a % b; },
  "a-diagram": g => { const A = num(g.q, /posloupnost ([\d, ]+)\?/)[0].split(", ").map(Number), t = [...g.fig.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(m => m[1].replace(/&gt;/g, ">")); const cond = t.find(x => /^A\[I\]/.test(x)), a1 = t.find(x => /^Vysl := /.test(x)), a2 = t.find(x => /^Prom := /.test(x)); let Vysl = 0, Prom = 0; A.forEach((v, i) => { const c = /≠ 0/.test(cond) ? v % 2 !== 0 : /= 0/.test(cond) ? v % 2 === 0 : /> Vysl/.test(cond) ? v > Vysl : v > +cond.match(/> (\d+)/)[1]; if (c) { Vysl = /\+/.test(a1) ? Vysl + v : v; Prom = /\+/.test(a2) ? Prom + 1 : i + 1; } }); return Prom === +g.fill[0].ok && Vysl === +g.fill[1].ok; },
  "a-cteni": g => { const S = num(g.q, /hodnot ([\d, ]+)\./)[0].split(", ").map(Number); let p = /Prom1 := 1/.test(g.fig) ? 1 : 0, r = 0; const sum = /Prom2 \+ Číslo/.test(g.fig); for (const c of S) { if (c === 0) break; if (c % 2 === 0) p++; else r += sum ? c : 1; } return p === +g.fill[0].ok && r === +g.fill[1].ok; },
  "p-for": g => cpp(g.code).run().out === g.fill[0].ok + "" || cpp(g.code).run().out === String(g.fill[0].ok),
  "p-dowhile": g => { const r = cpp(g.code.replace(/int I = (\d+), C = 0;/, "I = $1; C = 0;")).run(); return r.c.C === +g.fill[0].ok; },
  "p-odkaz": g => { const [x, y] = num(g.q, /X = (\d+) a Y = (\d+)/).map(Number); return Math.floor(x / y) === +g.fill[0].ok && (/&A/.test(g.code) ? x % y : x) === +g.fill[1].ok; },
  "p-int": g => Math.trunc(+num(g.code, /C = (-?[\d.]+)/)[0]) === M(g.fill[0].ok),
  "p-retezec": g => { const s = num(g.code, /"(.+)"/)[0], i = +num(g.q, /S\[(\d+)\]/)[0]; return +g.fill[0].ok === s.length + 1 && g.fill[1].ok === s[i] && s[i] !== " "; },
  "p-matice": g => { const [N, I, J] = num(g.q, /má (\d+) × .+M\[(\d+)\]\[(\d+)\]/).map(Number), t = { "Na hlavní diagonále": I === J, "Na vedlejší diagonále": I === N - J + 1, "Nad hlavní diagonálou": I < J, "Pod hlavní diagonálou": I > J }; const good = g.ok === "Na vedlejší diagonále" ? t[g.ok] && I !== J : t[g.ok] && !t["Na vedlejší diagonále"]; return good && (g.ok === "Na vedlejší diagonále" || g.no.every(n => !t[n])); },
  "p-ukazatel": g => { const [a, b] = num(g.code, /\*U = (-?\d+);\n\*V = (-?\d+)/).map(Number), op = g.code.split("\n").slice(3).join(""); let u = { v: a }, v = { v: b }; if (op.startsWith("*V = *U")) v.v = u.v; else if (op.startsWith("V = U")) { v = u; v.v = 5; } else u.v++; return u.v === M(g.fill[0].ok) && v.v === M(g.fill[1].ok); },
  "d-zasobnik": g => { const s = []; let o; for (const l of g.code.split("\n")) { const m = l.match(/\((\d+)\)/); if (m) s.push(+m[1]); else o = /Fronty/.test(l) ? s.shift() : s.pop(); } return o === +g.fill[0].ok && s.length === +g.fill[1].ok; },
  "d-fronta": g => { const [m, z, k] = num(g.q, /MAX = (\d+), ZF = (\d+) a KF = (\d+)/).map(Number); let n = 0, i = z; while (i !== k) { i = (i + 1) % m; n++; } return n === +g.fill[0].ok; },
  "r-faktorial": g => { const n = +num(g.q, /R_Fakt\((\d+)\)/)[0]; let c = 0; const f = p => { c++; return p ? p * f(p - 1) : 1; }; return f(n) === +g.fill[0].ok && c === +g.fill[1].ok; },
  "r-test": g => { const n = +num(g.q, /Test\((\d+)\)/)[0], out = cpp(g.code).run(`Test(${n})`).out.trim(); return g.ok === "Výpis posloupnosti " + out; },
  "r-vypis": g => { const l = num(g.q, /zadáš (.+), \*\?/)[0].split(", "); return cpp(g.code, [...l, "*"]).run("Znak()").out.trim() === g.ok; },
  "v-puleni": g => { const n = +num(g.q, /má (\d+) prvků/)[0]; let k = 0, m = n; while (m > 1) { m /= 2; k++; } return n === +g.fill[0].ok && k === +g.fill[1].ok; },
  "v-hash": g => { const N = +num(g.code, /% (\d+) \+ 1;$/)[0]; return g.fill.every(f => ((+f.l.match(/\d+/)[0] + 1) % 128) % N + 1 === +f.ok); },
  "v-bubble": g => { const a = num(g.q, /pole ([\d ]+) po/)[0].split(" ").map(Number); for (let i = 0; i < a.length - 1; i++) if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(" ") === g.ok; },
  "v-quick": g => { const a = num(g.q, /pole ([\d ]+)\./)[0].split(" ").map(Number); return a.filter(x => x < a[0]).length === +g.fill[0].ok && a.filter(x => x > a[0]).length === +g.fill[1].ok; },
  "s-vloz": g => { const K = num(g.q, /postupně ([\d, ]+)\. Kam/)[0].split(", ").map(Number), n = +num(g.q, /zařadí (\d+)\?/)[0], T = {}; const add = k => { let c = K[0], l = null; if (!(c in T)) { T[k] = {}; return; } for (;;) { const s = k > c ? "R" : "L"; if (T[c][s] === undefined) { T[c][s] = k; T[k] = {}; return `Jako ${s === "R" ? "pravý" : "levý"} potomek uzlu ${c}`; } c = T[c][s]; } }; K.forEach(add); return add(n) === g.ok; },
  "s-nahrada": g => { const K = num(g.q, /postupně ([\d, ]+)\. Které/)[0].split(", ").map(Number); return Math.max(...K.filter(k => k < 50)) === +g.fill[0].ok && Math.min(...K.filter(k => k > 50)) === +g.fill[1].ok; },
};
// ---------- společná pravidla ----------
let n = 0; const wide = new Map(), qs = {};
for (const id of Object.keys(GEN)) {
  if (!V[id]) { bad(id, "chybí nezávislý přepočet"); continue; }
  qs[id] = new Set();
  for (let i = 0; i < N; i++) {
    n++; let g; try { g = GEN[id](); } catch (e) { bad(id, "spadne: " + e.message); break; }
    const t = JSON.stringify(g); qs[id].add(g.q + (g.code || "") + (g.ok || g.fill.map(f => f.ok).join()));
    if (/undefined|NaN|null|\[object/.test(t)) bad(id, "v textu je undefined/NaN: " + t.slice(0, 200));
    if (!g.q || !g.ex) bad(id, "chybí otázka nebo vysvětlení");
    if (g.fill) { for (const f of g.fill) { if (f.opts ? !f.opts.includes(f.ok) : !f.k) bad(id, "pole bez druhu nebo správná hodnota není v nabídce: " + f.l); if (!f.opts && norm(f.ok, f.k) !== norm(" " + String(f.ok).toLowerCase() + " ", f.k) && f.k !== "chr") bad(id, "vpis neprojde vlastní kontrolou: " + f.ok); } }
    else { if (!Array.isArray(g.no) || g.no.length !== 3) bad(id, "nejsou tři špatné odpovědi"); const all = [g.ok, ...(g.no || [])].map(String); if (new Set(all).size !== all.length) bad(id, "odpovědi se opakují: " + all.join(" | ")); }
    for (const [k, max] of [["work", 34], ["code", 36]]) for (const l of (g[k] || "").split("\n")) if ([...l].length > max) { const c = wide.get(id + k); if (!c || [...l].length > c[0]) wide.set(id + k, [[...l].length, l, k]); }
    let ok; try { ok = V[id](g); } catch (e) { ok = false; bad(id, "přepočet spadl: " + e.message + " | " + g.q); continue; }
    if (!ok) bad(id, `NESEDÍ: ${g.q} ${g.code ? "[" + g.code.replace(/\n/g, " / ") + "]" : ""} → ${g.ok || g.fill.map(f => f.l + "=" + f.ok).join(", ")}`);
  }
  if (qs[id].size < 4) bad(id, `málo různých zadání: ${qs[id].size}`);
}
// ---------- zkouškové úlohy: vzory a výsledky podruhé jinou cestou (zápis přeložený do JavaScriptu), pokažené vzory neprojdou ----------
{
  const js = src => { const o = "([\\p{L}\\d_]+(?:\\[[^\\]]+\\])*|\\([^)]*\\))", R = x => new RegExp(x, "gu"); return src.replace(/\[([^\],]+), ([^\]]+)\]/g, "[$1][$2]").replace(/(?<=[\p{L}\d\])]) a (zároveň )?(?=[\p{L}(])/gu, " && ").replace(R(`${o} mod ${o}`), "MOD($1,$2)").replace(R(`${o} div ${o}`), "DIV($1,$2)").replace(/ = /g, " === ").replace(/<>/g, "!==").replace(/:=/g, "=").replace(/pro (\S+) od (.+?) do (.+?) opakuj/g, "for ($1 = $2; $1 <= $3; $1++)").replace(/dokud (.+?) opakuj/g, "while ($1)").replace(/jestliže (.+?) pak/g, "if ($1)").replace(/jinak/g, "else ").replace(/začátek/g, "{").replace(/konec[.;]?/g, "}").replace(/čti\([^)]*\)/g, "0").replace(/napiš\(/g, "OUT("); };
  const beh = (src, vst) => { const V = {}, out = []; for (const [k, x] of Object.entries(vst)) V[k] = Array.isArray(x) ? [undefined, ...x.map(r => Array.isArray(r) ? [undefined, ...r] : r)] : x; const S = new Proxy(V, { has: (_, k) => typeof k === "string" && !["MOD", "DIV", "OUT", "Math"].includes(k), get: (t, k) => k === Symbol.unscopables ? undefined : k in t ? t[k] : /^[bPS]$/.test(k) ? (t[k] = []) : k === "N" ? (t[k] = Array.from({ length: 30 }, () => [])) : undefined, set: (t, k, x) => { t[k] = x; return true; } }); new Function("S", "MOD", "DIV", "OUT", `with (S) { ${js(src)} }`)(S, (a, b) => ((a % b) + b) % b, (a, b) => Math.floor(a / b), (...a) => out.push(...a.filter(x => typeof x === "number"))); return { V, out }; };
  for (const [id, f] of Object.entries(ULOHY)) for (let i = 0; i < (/^sest/.test(id) ? 3 : N); i++) {
    n++; const it = f(i === 0), zle = t => bad(id, t); if (/undefined|NaN|\[object/.test(JSON.stringify(it))) zle("v zadání je undefined nebo NaN");
    if (it.alg) { const r = beh(it.alg, it.vst); it.fill.forEach(p => { const m = p.l.match(/^(\w+)\[(\d+)\]$/), x = m ? r.V[m[1]][+m[2]] : r.V[p.l]; if ((x === undefined ? "" : String(x)) !== p.ok) zle(`${p.l} má být ${x}, úloha tvrdí ${p.ok}`); }); }
    it.val = it.fill.map(p => String(p.ok)); if (it.gr) { const v = zhodnot(it); if (!v.ok) zle("správná odpověď neprošla: " + JSON.stringify(v).slice(0, 160)); it.val = it.fill.map(() => ""); if (zhodnot(it).ok) zle("prázdná odpověď prošla"); }
    const p = pruchod(it); if (p) { const s = spust(cti(p.src), p.vst, { kroky: true, volno: p.volno || 0 }); if (s.chyba || s.S.length < 3) zle("krokování nejde"); if (!/čti\((?!x|y|n|r|q|d|k|a1)/.test(p.src) && !/^sest-(5-12|5-14|7)$/.test(id)) { const r = beh(p.src, p.vst); if (r.out.some((x, k) => Math.abs(x - s.cisla[k]) > 1e-9) || r.out.length !== s.cisla.length) zle(`výpis ${r.out} proti ${s.cisla}`); } }
  }
  const SMI = /^(1: |5: pro|9: pro|16: pro|5-4q: počet|11b: |12[abcdfghijklmno]+: |13b: |14[abde]: pro|5-12: pro|5-13: jest|5-14: dokud)/;      // změny, po kterých algoritmus dál počítá správně
  for (const id of Object.keys(ZDROJ.SEST)) { const L = vzorove(id).split("\n"); if (srovnej(vzorove(id)) !== vzorove(id)) bad("sest-" + id, "vzor je špatně odsazený"); let chyceno = 0; for (const [a, b] of [[/:= 0;/, ":= 1;"], [/ > /, " < "], [/ < /, " > "], [/ \+ /, " - "], [/ \* /, " + "], [/od 1 do/, "od 2 do"], [/do (n|\d+) opakuj/, "do $1 - 1 opakuj"]]) L.forEach((x, i) => { if (!a.test(x)) return; const y = [...L]; y[i] = x.replace(a, b); if (zkusAlgoritmus(id, y.join("\n")).ok) { if (!SMI.test(`${id}: ${x.trim()}`)) bad("sest-" + id, `pokažený vzor prošel: ${x.trim()} → ${y[i].trim()}`); } else chyceno++; }); if (!chyceno) bad("sest-" + id, "žádná chyba se nepozná"); }
}
// ---------- ukázky v zápiscích: vyhodnocení formulí a zjednodušení v Karnaughově mapě ----------
for (const f of ["((p ∧ q) ∧ (¬p → q)) → q", "(p ∨ ¬q) ⊕ (q → p)", "¬(p → q) ∨ (p ∧ ¬q)", "(p → q) ⇔ (¬p ∨ q)", "(p → q) → p", "(p ∨ q) → (p ↓ q)", "((p ∨ q) ∧ ¬p) → q"]) {
  const x = parse(f), last = x.ord[x.ord.length - 1], got = [[0, 0], [0, 1], [1, 0], [1, 1]].map(r => x.row(...r)[last]).join("");
  if (got !== truth(f)) bad("formule", `${f}: ukázka ${got}, správně ${truth(f)}`);
}
for (let i = 0; i < 3000; i++) {
  const v = i % 2 ? 3 : 4, on = Array.from({ length: 2 ** v }, (_, m) => m).filter(() => Math.random() < Math.random()), G = minimal(on, v), cov = new Set(G.flatMap(g => g.cells));
  if (cov.size !== on.length || on.some(m => !cov.has(m)) || G.some(g => g.cells.some(c => !on.includes(c)) || g.cells.some(c => (c & ~g.mask) !== g.v))) bad("kmapa", `skupiny nepokrývají jedničky ${on}`);
  if (G.some((g, k) => G.every((h, j) => j === k || !g.cells.every(c => h.cells.includes(c))) === false)) bad("kmapa", `zbytečná skupina ${on}`);
}
// ---------- vpisování: co musí projít a co ne ----------
for (const [a, b, k, ok] of [["ea", "EA", "hex", 1], ["0x0EA", "EA", "hex", 1], [" E A ", "EA", "hex", 1], ["AE", "EA", "hex", 0], ["-75", "−75", "int", 1], ["75", "−75", "int", 0], ["−0", "0", "int", 1], ["2.50", "2,5", "dec", 1], ["2,05", "2,5", "dec", 0], ["0011", "11", "num", 1], ["", "0", "num", 0], ["11,010", "11,01", "dec", 1], ["'h'", "h", "chr", 1], ["H", "h", "chr", 0], ["platný", "platný", undefined, 1], ["neplatný", "platný", undefined, 0]])
  if ((norm(a, k) === norm(b, k) && a !== "") !== !!ok) bad("vpis", `„${a}“ proti „${b}“ (${k})`);
for (const [k, [len, l, w]] of wide) bad(k.replace(w, ""), `řádek ${w === "work" ? "postupu" : "kódu"} má ${len} znaků: ${l}`);
for (const e of err.values()) console.log("  CHYBA " + e);
console.log(`${err.size ? "Chyb: " + err.size : "V pořádku"}: ${Object.keys(GEN).length + Object.keys(ULOHY).length} druhů příkladů, ${n} zadání přepočítaných jinou cestou.`);
process.exit(err.size ? 1 : 0);

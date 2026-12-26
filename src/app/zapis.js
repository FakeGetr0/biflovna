// Zápis algoritmů ze cvičení (začátek … konec, jestliže, pro, dokud): přečte ho, spustí po krocích, odsadí a obarví.
// Díky tomu appka pozná i jiné správné řešení než vzorové. Velikost písmen a háčky nerozhodují, pole začínají od 1.
export const bez = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export class Chyba extends Error { constructor(t, l = -1) { super(t); this.l = l; } }
const err = (t, l) => { throw new Chyba(t, l); };

// ---------- slova ----------
const KW = new Set("zacatek konec jestlize pak jinak pro od do opakuj dokud cti napis krok dolu".split(" "));
const SLOVO = { div: "div", mod: "mod", and: "and", zaroven: "and", or: "or", nebo: "or", not: "not", neni: "not" };
const JINE = { if: "jestliže", then: "pak", else: "jinak", for: "pro", while: "dokud", begin: "začátek", end: "konec", print: "napiš", printf: "napiš", cout: "napiš", write: "napiš", writeln: "napiš", read: "čti", readln: "čti", cin: "čti", scanf: "čti", kdyz: "jestliže", pokud: "jestliže" };
const ZNAK = { "≤": "<=", "≥": ">=", "≠": "<>", "!=": "<>", "==": "=", "∧": "and", "&&": "and", "&": "and", "∨": "or", "||": "or", "¬": "not", "·": "*", "×": "*", "−": "-", "–": "-", "—": "-" };
const RE = /\s+|\/\/.*|"[^"\n]*"|[„“”][^“”"\n]*[“”"]|\d+(?:\.\d+)?|[\p{L}_][\p{L}\d_]*|:=|<=|>=|<>|!=|==|&&|\|\||[^\s]/gu;
export function slova(text) {
  const out = [];
  text.split("\n").forEach((r, l) => {
    for (const m of r.matchAll(RE)) {
      const s = m[0]; if (/^\s|^\/\//.test(s)) continue;
      if (/^["„“”]/.test(s)) { if (s.length < 2) err("Text nemá uzavřené uvozovky", l); out.push({ k: "str", v: s.slice(1, -1), l }); }
      else if (/^\d/.test(s)) out.push({ k: "num", v: +s, l });
      else if (/^[\p{L}_]/u.test(s)) {
        const f = bez(s), p = out[out.length - 1];
        if (f === "zaroven" && p && p.k === "id" && p.f === "a" && p.l === l) { out[out.length - 1] = { k: "op", v: "and", l }; continue; }   // „a zároveň“
        out.push(KW.has(f) ? { k: f, v: s, l } : SLOVO[f] ? { k: "op", v: SLOVO[f], l } : { k: "id", v: s, f, l });
      }
      else out.push({ k: "op", v: ZNAK[s] || s, l });
    }
  });
  for (let i = 0; i < out.length - 1; i++) if (out[i].v === ":" && out[i + 1].v === "=" && out[i].k === "op") out.splice(i, 2, { k: "op", v: ":=", l: out[i].l });
  return out;
}

// ---------- čtení: text → strom ----------
const REL = ["=", "<>", "<", ">", "<=", ">="];
export function cti(text) {
  const T = slova(text), posledni = T.length ? T[T.length - 1].l : 0; let i = 0;
  const at = (n = 0) => T[i + n] || { k: "nic", v: "", l: posledni }, je = (k, v) => at().k === k && (v === undefined || at().v === v), op = v => je("op", v);
  const jak = t => t.k === "nic" ? "konec zápisu" : t.k === "str" ? "text" : `„${t.v}“`;
  const chci = (k, slovo, kde) => { if (!je(k)) err(`${kde} chybí ${slovo}`, at(-1)?.l ?? at().l); return T[i++]; };
  const znak = (v, kde) => { if (!op(v)) err(`${kde} chybí ${v}`, (T[i - 1] || at()).l); i++; };
  // výrazy: nebo < a zároveň < není < porovnání < + − < * / div mod < znaménko
  const bin = (dal, ops) => () => { let a = dal(); for (;;) { const o = at(); if (o.k !== "op" || !ops.includes(o.v)) return a; i++; a = { o: o.v, a, b: dal(), l: o.l }; } };
  const prvek = () => {
    const t = at();
    if (t.k === "num") { i++; return { n: t.v }; }
    if (op("(")) { i++; const e = vyraz(); znak(")", "Za výrazem"); return { ...e, z: 1 }; }
    if (t.k === "id") return misto();
    if (t.k === "str") err("Text patří jen do příkazu napiš", t.l);
    err(t.k === "nic" ? "Výraz není dokončený" : `Tady má být číslo nebo proměnná, ne ${jak(t)}`, t.l);
  };
  const misto = () => {
    const t = T[i++], e = { v: t.f, j: t.v, l: t.l }; if (t.k !== "id") err(`Tady má být proměnná, ne ${jak(t)}`, t.l);
    if (op("[")) { e.i = []; do { i++; e.i.push(soucet()); } while (op(",")); znak("]", "Za indexem"); if (op("[")) { i++; e.i.push(soucet()); znak("]", "Za indexem"); } }
    else if (op("(")) err(JINE[t.f] ? `V tomhle zápisu se píše ${JINE[t.f]}` : `Složka pole se píše do hranatých závorek: ${t.v}[i]`, t.l);
    return e;
  };
  const unar = () => { if (op("-")) { const l = T[i++].l; return { o: "neg", a: unar(), l }; } if (op("+")) i++; return prvek(); };
  const soucin = bin(unar, ["*", "/", "div", "mod"]), soucet = bin(soucin, ["+", "-"]);
  const porov = () => {
    const a = soucet(), o = at(); if (o.k !== "op" || !REL.includes(o.v)) return a;
    i++; const e = { o: o.v, a, b: soucet(), l: o.l };
    if (at().k === "op" && REL.includes(at().v)) err("Dvojitou nerovnost rozděl na dvě podmínky spojené „a zároveň“", at().l);
    return e;
  };
  const neni = () => { if (op("not")) { const l = T[i++].l; return { o: "not", a: neni(), l }; } return porov(); };
  const spojkaA = () => op("and") || (je("id") && at().f === "a" && (["id", "num"].includes(at(1).k) || (at(1).k === "op" && ["(", "not", "-"].includes(at(1).v))));      // i samotné „a“ mezi podmínkami
  const azaroven = () => { let a = neni(); while (spojkaA()) { const l = T[i++].l; a = { o: "and", a, b: neni(), l }; } return a; };
  const vyraz = bin(azaroven, ["or"]);

  const strednik = () => { while (op(";")) i++; };
  const telo = (kde, l) => { if (["jinak", "konec", "nic"].includes(at().k)) err(`${kde} chybí příkaz`, l); return prikaz(); };
  function prikaz() {
    const t = at();
    if (t.k === "zacatek") { i++; const b = blok(t); return b; }
    if (t.k === "jestlize") {
      i++; const c = vyraz(); chci("pak", "pak", "Za podmínkou"); const y = telo("Za pak", t.l), e = { k: "if", c, y, l: t.l };
      let s = 0; while (at(s).k === "op" && at(s).v === ";") s++;                    // středník před jinak se toleruje
      if (at(s).k === "jinak") { i += s + 1; e.l2 = T[i - 1].l; e.n = telo("Za jinak", e.l2); }
      return e;
    }
    if (t.k === "dokud") { i++; const c = vyraz(); chci("opakuj", "opakuj", "Za podmínkou cyklu"); return { k: "while", c, b: telo("Za opakuj", t.l), l: t.l }; }
    if (t.k === "pro") {
      i++; const v = at(); if (v.k !== "id") err("Za pro patří proměnná cyklu, třeba i", t.l); i++;
      if (je("od") || op(":=") || op("=")) i++; else err("Za proměnnou cyklu chybí od", t.l);
      const a = soucet(), d = je("dolu") ? (i++, -1) : 1; chci("do", "do", "Za počáteční hodnotou"); const z = soucet(); let s = { n: d }; if (je("krok")) { i++; s = soucet(); }
      chci("opakuj", "opakuj", "Na konci řádku s pro"); return { k: "for", v: v.f, j: v.v, a, z, s, b: telo("Za opakuj", t.l), l: t.l };
    }
    if (t.k === "cti" || t.k === "napis") {
      i++; znak("(", t.k === "cti" ? "Za čti" : "Za napiš"); const a = [];
      if (!op(")")) for (;;) { if (t.k === "napis" && je("str")) a.push({ s: T[i++].v }); else a.push(t.k === "cti" ? misto() : vyraz()); if (!op(",")) break; i++; }
      znak(")", "Na konci příkazu"); if (!a.length) err(t.k === "cti" ? "Čti potřebuje proměnnou" : "Napiš potřebuje, co má vypsat", t.l); return { k: t.k, a, l: t.l };
    }
    if (t.k === "id") {
      const to = misto(); if (op("=")) err("Přiřazuje se znakem :=, samotné = jen porovnává", t.l);
      if (!op(":=")) err(JINE[t.f] ? `V tomhle zápisu se píše ${JINE[t.f]}` : `Za ${t.v} chybí :=`, t.l); i++; return { k: ":=", to, e: vyraz(), l: t.l };
    }
    if (t.k === "jinak") err("Jinak nemá svoje jestliže", t.l);
    if (t.k === "konec") err("Konec je tu navíc", t.l);
    if (t.k === "pak") err("Pak nemá svoje jestliže", t.l);
    if (t.k === "opakuj") err("Opakuj nemá svoje pro ani dokud", t.l);
    err(`Příkaz nemůže začínat ${t.k === "str" ? "textem" : jak(t)}`, t.l);
  }
  function blok(t) {
    const b = []; strednik(); while (at().k !== "konec") { if (at().k === "nic") err("Ke slovu začátek chybí konec", t.l); b.push(prikaz()); strednik(); }
    const l2 = T[i++].l; return { k: "blok", b, l: t.l, l2 };
  }
  if (!T.length) err("Zatím tu nic není", 0);
  strednik(); let p;
  if (je("zacatek")) { p = blok(T[i++]); if (op(".") || op(";")) i++; if (at().k !== "nic") err("Za posledním konec už nic nepatří", at().l); }
  else { const b = []; while (at().k !== "nic") { b.push(prikaz()); strednik(); } p = { k: "blok", b, l: -1, l2: posledni }; }
  return p;
}
/** Jeden výraz, podmínka nebo porovnávací znak z políčka „doplň“. Vrátí text chyby, nebo null. */
export function vadaVyrazu(text, druh) {
  try {
    if (druh === "rel") { const t = slova(text); return t.length === 1 && REL.includes(t[0].v) ? null : "Sem patří porovnání, třeba < nebo >="; }
    cti(`x := ${text}`); return null;
  } catch (e) { return e.message; }
}

// ---------- běh ----------
const cislo = x => typeof x === "number";
export const M = x => { if (typeof x === "boolean") return x ? "platí" : "neplatí"; if (!cislo(x)) return "?"; const r = Math.round(x * 1000) / 1000; return String(r).replace("-", "−").replace(".", ","); };
/** vstup = { jméno: číslo | [prvky] | [[řádky]], čti: [čísla pro příkaz čti] }; volba volno = kolik složek pole je za koncem volných */
export function spust(strom, vstup = {}, { kroky = false, max = 400000, volno = 0 } = {}) {
  const V = {}, P = {}, J = {}, out = [], S = [], fronta = [...(vstup["čti"] || [])], dano = {}, cteno = new Set(); let n = 0;
  for (const [k, x] of Object.entries(vstup)) {
    if (k === "čti") continue; const f = bez(k); J[f] = k;
    if (Array.isArray(x)) { const d = Array.isArray(x[0]) ? 2 : 1; P[f] = { d, m: x.length + (d === 1 ? volno : 0), n: d === 2 ? x[0].length : 0, v: {} }; x.forEach((r, i) => d === 2 ? r.forEach((c, j) => { P[f].v[`${i + 1},${j + 1}`] = c; }) : r !== null && (P[f].v[i + 1] = r)); dano[f] = 1; }
    else { V[f] = x; dano[f] = 1; }
  }
  const zaber = (l, t, ch) => { if (kroky && S.length < 3000) S.push({ l, t, ch, v: { ...V }, p: Object.fromEntries(Object.entries(P).map(([k, x]) => [k, { ...x, v: { ...x.v } }])), o: out.map(o => o.t).join("\n") }); };
  let ted = -1; const tik = l => { ted = l; if (++n > max) err("Cyklus nikdy neskončí", l); };
  const jm = (f, psano) => J[f] || psano || f;
  const klic = (e, cteni) => {
    const p = P[e.v], ix = e.i.map(hod); for (const x of ix) if (!Number.isInteger(x)) err(`Index pole musí být celé číslo, tady vyšlo ${M(x)}`, e.l);
    if (p && p.d !== ix.length) err(p.d === 2 ? `${e.j} je matice, potřebuje dva indexy: ${e.j}[i, j]` : `${e.j} má jen jeden index`, e.l);
    if (p && p.m && (ix[0] < 1 || ix[0] > p.m || (p.d === 2 && (ix[1] < 1 || ix[1] > p.n)))) err(`${e.j}[${ix.join(", ")}] neexistuje, ${p.d === 2 ? `matice má ${p.m} × ${p.n} prvků` : `pole má složky ${e.j}[1] až ${e.j}[${p.m}]`}`, e.l);
    if (cteni && !p) err(cislo(V[e.v]) ? `${e.j} je číslo, ne pole` : `Pole ${e.j} ještě nic neobsahuje`, e.l);
    return ix.join(",");
  };
  function hod(e) {
    if ("n" in e) return e.n;
    if ("v" in e) {
      if (e.i) { const k = klic(e, 1), x = P[e.v].v[k]; if (x === undefined) err(`${e.j}[${k.replace(",", ", ")}] ještě nemá hodnotu`, e.l); return x; }
      if (P[e.v]) err(`${e.j} je celé pole, chybí index: ${e.j}[i]`, e.l);
      if (V[e.v] === undefined) err(`Proměnná ${e.j} ještě nemá hodnotu`, e.l); return V[e.v];
    }
    if (e.o === "and") return pravda(e.a) && pravda(e.b); if (e.o === "or") return pravda(e.a) || pravda(e.b); if (e.o === "not") return !pravda(e.a);
    const a = hod(e.a); if (!cislo(a)) err("S podmínkou se nedá počítat", e.l); if (e.o === "neg") return -a || 0;
    const b = hod(e.b); if (!cislo(b)) err("S podmínkou se nedá počítat", e.l);
    switch (e.o) {
      case "+": return a + b; case "-": return a - b; case "*": return a * b;
      case "/": if (!b) err("Dělí se nulou", e.l); return a / b;
      case "div": case "mod": if (!b) err("Dělí se nulou", e.l); if (!Number.isInteger(a) || !Number.isInteger(b)) err(`${e.o} jde jen s celými čísly`, e.l); return e.o === "div" ? Math.floor(a / b) : ((a % b) + Math.abs(b)) % Math.abs(b);
      case "=": return Math.abs(a - b) < 1e-9; case "<>": return Math.abs(a - b) >= 1e-9; case "<": return a < b && Math.abs(a - b) >= 1e-9; case ">": return a > b && Math.abs(a - b) >= 1e-9; case "<=": return a <= b + 1e-9; default: return a >= b - 1e-9;
    }
  }
  const pravda = e => { const x = hod(e); if (typeof x !== "boolean") err("Tady má být podmínka", e.l); return x; };
  const TISK = { and: " a zároveň ", or: " nebo ", div: " div ", mod: " mod " };
  const dosad = e => { const s = "n" in e ? M(e.n) : "v" in e ? M(hod(e)) : e.o === "neg" ? "−" + dosad(e.a) : e.o === "not" ? "není " + dosad(e.a) : e.o === "and" && !hod(e.a) ? dosad(e.a) : e.o === "or" && hod(e.a) ? dosad(e.a) : dosad(e.a) + (TISK[e.o] || ` ${e.o.replace("<>", "≠").replace("<=", "≤").replace(">=", "≥").replace("-", "−")} `) + dosad(e.b); return e.z && !("n" in e) && !("v" in e) ? `(${s})` : s; };
  const uloz = (e, x) => { if (e.i) { const k = klic(e); (P[e.v] ||= { d: e.i.length, m: 0, n: 0, v: {} }).v[k] = x; J[e.v] ||= e.j; return `${e.v}[${k}]`; } if (P[e.v]) err(`${e.j} je celé pole, chybí index: ${e.j}[i]`, e.l); V[e.v] = x; J[e.v] ||= e.j; return e.v; };
  const kam = e => e.i ? `${jm(e.v, e.j)}[${e.i.map(x => M(hod(x))).join(", ")}]` : jm(e.v, e.j);
  function del(s) {
    tik(s.l);
    if (s.k === "blok") { for (const x of s.b) del(x); return; }
    if (s.k === ":=") { const x = hod(s.e); if (!cislo(x)) err("Uložit jde jen číslo", s.l); const t = kroky ? `${kam(s.to)} := ${dosad(s.e)}${s.e.o ? ` = ${M(x)}` : ""}` : ""; zaber(s.l, t, uloz(s.to, x)); return; }
    if (s.k === "if") { const c = pravda(s.c); zaber(s.l, kroky ? `${dosad(s.c)} ${M(c)}` : ""); if (c) del(s.y); else if (s.n) del(s.n); return; }
    if (s.k === "while") { for (;;) { tik(s.l); const c = pravda(s.c); zaber(s.l, kroky ? `${dosad(s.c)} ${c ? "platí" : "neplatí, cyklus končí"}` : ""); if (!c) return; del(s.b); } }
    if (s.k === "for") {
      const a = hod(s.a), z = hod(s.z), k = hod(s.s); if (!Number.isInteger(a) || !Number.isInteger(z)) err("Cyklus pro počítá jen s celými čísly", s.l); if (!k) err("Krok cyklu nesmí být nula", s.l); J[s.v] ||= s.j;
      for (let x = a; k > 0 ? x <= z : x >= z; x += k) { tik(s.l); V[s.v] = x; zaber(s.l, kroky ? `${jm(s.v)} = ${M(x)}` : "", s.v); del(s.b); }
      if ((k > 0 ? a > z : a < z)) zaber(s.l, "Cyklus neproběhne ani jednou"); delete V[s.v]; return;
    }
    if (s.k === "cti") { for (const e of s.a) {                                // zadaná proměnná dostane svou hodnotu, ostatní berou čísla ze vstupu popořadě
      const f = e.v; if (dano[f] && !e.i && P[f]) err(`Pole se čte po složkách: čti(${e.j}[i])`, s.l); const m = e.i ? `${f}[${klic(e)}]` : f;
      if (dano[f] && (!cteno.has(m) || !fronta.length)) { cteno.add(m); zaber(s.l, `${kam(e)} přečte ${M(hod(e))}`, m); }
      else if (fronta.length) { const x = fronta.shift(); zaber(s.l, `${kam(e)} přečte ${M(x)}`, uloz(e, x)); } else err("Na vstupu už žádné číslo není", s.l);
    } return; }
    if (s.k === "napis") { const c = [], t = s.a.map(e => { if ("s" in e) return e.s; const x = hod(e); if (!cislo(x)) err("Vypsat jde jen číslo nebo text", s.l); c.push(x); return M(x); }).join(""); out.push({ t, c }); zaber(s.l, `vypíše: ${t}`); }
  }
  const r = { V, P, J, out, S, chyba: null };
  try { del(strom); } catch (e) { if (!(e instanceof Chyba)) throw e; r.chyba = { t: e.message, l: e.l >= 0 ? e.l : ted }; if (kroky && S.length) zaber(e.l, e.message); }
  r.cisla = out.flatMap(o => o.c); r.text = out.map(o => o.t).join(" "); r.n = n;
  return r;
}

// ---------- odsazení podle stavby, ne podle mezer ----------
const druh = r => { const s = slovaTise(r); if (!s.length) return "nic"; const a = s[0].k, z = s.filter(t => t.v !== ";" && t.v !== ".").pop()?.k; return a === "zacatek" || a === "konec" ? a : a === "jinak" ? (z === "jinak" ? "jinak" : z === "pak" || z === "opakuj" ? "jinakotv" : "jinakprikaz") : z === "pak" ? "if" : z === "opakuj" ? "cyklus" : "prikaz"; };
const slovaTise = r => { try { return slova(r); } catch { return [{ k: "?" }]; } };
export function hloubky(radky) {
  const z = [], D = []; let ceka = [];                    // z = otevřené bloky a příkazy s jedním tělem; ceka = právě dokončené, kvůli jinak
  const hl = () => { const t = z[z.length - 1]; return t ? t.d + 1 : 0; };
  const hotovo = () => { ceka = []; while (z.length && z[z.length - 1].k !== "blok") ceka.push(z.pop()); };
  for (const r of radky) {
    const t = druh(r); if (t === "nic") { D.push(hl()); continue; }
    if (t.startsWith("jinak")) {
      const i = ceka.findIndex(x => x.k === "if"); let d = hl();
      if (i >= 0) { d = ceka[i].d; z.push(...ceka.slice(i + 1).reverse()); } ceka = [];
      D.push(d); if (t === "jinakprikaz") hotovo(); else z.push({ k: "jinak", d }); if (t === "jinakotv") z.push({ k: "if", d }); continue;
    }
    if (t === "zacatek") { const p = z[z.length - 1]; if (p && p.k !== "blok") { D.push(p.d); p.blok = 1; z.push({ k: "blok", d: p.d }); } else { const d = hl(); D.push(d); z.push({ k: "blok", d }); } ceka = []; continue; }
    if (t === "konec") { while (z.length && z[z.length - 1].k !== "blok") z.pop(); const b = z.pop(); D.push(b ? b.d : 0); hotovo(); continue; }
    const d = hl(); D.push(d); ceka = [];
    if (t === "prikaz") hotovo(); else z.push({ k: t, d });
  }
  return D;
}
export const srovnej = text => { const r = text.split("\n").map(x => x.trim()), d = hloubky(r); return r.map((x, i) => x ? "  ".repeat(d[i]) + x : "").join("\n"); };

// ---------- barvy: klíčová slova tučně jako v zadání, texty šedě ----------
const TUCNE = new Set("zacatek konec jestlize pak jinak pro od do opakuj dokud".split(" "));
const esc = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
export const barvy = r => [...r.matchAll(/"[^"]*"|[\p{L}_][\p{L}\d_]*|[^\p{L}_"]+|./gu)].map(([s]) => s[0] === '"' ? `<i>${esc(s)}</i>` : TUCNE.has(bez(s)) ? `<b>${s}</b>` : esc(s)).join("");

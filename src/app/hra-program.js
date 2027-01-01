// Ukázky: algoritmy, C++, datové struktury, rekurze, hledání, řazení, strom.
import { def, seg, step, range, act, row, out, say, M, rnd, clamp } from "./hra.js";
import { ALGS, RUN, svg } from "./diagram.js";
import { cpp } from "./jadro.js";
import { barvy } from "./zapis.js";

const vars = (v, was = {}) => `<div class="vars">${Object.entries(v).map(([k, x]) => `<div class="${was[k] !== x ? "chg" : ""}"><small>${k}</small><b>${M(x)}</b></div>`).join("")}</div>`;
const codeBox = (src, now = -1) => `<pre class="wcode">${src.split("\n").map((l, i) => `<span class="${i === now || (Array.isArray(now) && now.includes(i)) ? "now" : ""}">${cpp(l) || " "}</span>`).join("")}</pre>`;

// ---------- krokování algoritmu ve třech zápisech ----------
def("krokovac", p => ({ alg: p || "mod", A: 25, B: 6, k: 0, kind: "vd" }), s => {
  const st = RUN[s.alg](s), k = Math.min(s.k, st.length - 1), [at, v, note] = st[k];
  return seg("kind", KIND, s.kind)
    + `<div class="algo ${s.kind}"><div class="scr">${svg(ALGS[s.alg], s.kind, "", at)}</div>${vars(v, k ? st[k - 1][1] : v)}</div>`
    + say(note || "", "one") + range("k", 0, st.length - 1, k, `krok ${k + 1} z ${st.length}`)
    + row(act("prev", "", { icon: "prev", off: !k }), act("play", s.timer ? "Zastavit" : "Přehrát", { main: 1 }), act("next", "", { icon: "next", off: k === st.length - 1 }))
    + row(step("A", "A", s.A, [s.A <= 1, s.A >= 60]), step("B", "B", s.B, [s.B <= 2, s.B >= 12]));
}, { kind: (s, v) => { s.kind = v; }, k: (s, v) => { s.stop(); s.k = v; }, prev: s => { s.stop(); s.k = Math.max(0, s.k - 1); }, next: s => { s.stop(); s.k++; }, A: (s, v) => { s.stop(); s.A = clamp(s.A + +v, 1, 60); s.k = 0; }, B: (s, v) => { s.stop(); s.B = clamp(s.B + +v, 2, 12); s.k = 0; },
  play: s => { if (s.timer) return s.stop(); const n = RUN[s.alg](s).length; if (s.k >= n - 1) s.k = 0; s.play(x => { x.k++; return x.k < n - 1; }, 750); } });

// ---------- sekvence, selekce, iterace ve třech zápisech ----------
const KIND = [["vd", "Vývojový diagram"], ["ps", "Plošný"], ["ss", "Stromečkový"]];
const STONE = { sekvence: "Jen výkonné bloky za sebou, žádné rozhodování.", selekce: "Rozhodovací blok a dvě větve, které se sejdou ve slučovacím bloku.", iterace: "Nejdřív slučovací blok, pak rozhodovací. Dokud podmínka platí, šipka se vrací zpátky." };
def("kameny", () => ({ a: "selekce", kind: "vd" }), s => seg("a", Object.keys(STONE).map(k => [k, k]), s.a) + seg("kind", KIND, s.kind) + `<div class="scr stone">${svg(ALGS[s.a], s.kind)}</div>` + say(STONE[s.a]),
  { a: (s, v) => { s.a = v; }, kind: (s, v) => { s.kind = v; } });

// ---------- cykly ----------
def("cykly", () => ({ t: "for", a: 1, l: 5, s: 1 }), s => {
  const v = []; let i = s.a; if (s.t === "do") do { v.push(i); i += s.s; } while (i <= s.l && v.length < 40); else while (i <= s.l && v.length < 40) { v.push(i); i += s.s; }
  const src = { for: `for (int I = ${s.a}; I <= ${s.l}; I = I + ${s.s}) {\n  telo;\n}`, while: `int I = ${s.a};\nwhile (I <= ${s.l}) {\n  telo;  I = I + ${s.s};\n}`, do: `int I = ${s.a};\ndo {\n  telo;  I = I + ${s.s};\n} while (I <= ${s.l});` }[s.t];
  return seg("t", [["for", "for"], ["while", "while"], ["do", "do while"]], s.t) + codeBox(src)
    + `<div class="pills">${v.slice(0, 14).map((x, j) => `<b data-k="${j}">${x}</b>`).join("")}${v.length > 14 ? "<i>…</i>" : ""}<i>${i} ukončí cyklus</i></div>`
    + row(step("a", "od", s.a, [s.a <= 0, s.a >= 12]), step("l", "do", s.l, [s.l <= 0, s.l >= 12]), step("s", "krok", s.s, [s.s <= 1, s.s >= 4]))
    + say(`Tělo proběhne <b>${v.length}krát</b>.${s.a > s.l ? s.t === "do" ? " Podmínka od začátku neplatí, ale do while ji testuje až na konci." : " Podmínka neplatí hned na začátku." : ""}`);
}, { t: (s, v) => { s.t = v; }, a: (s, v) => { s.a = clamp(s.a + +v, 0, 12); }, l: (s, v) => { s.l = clamp(s.l + +v, 0, 12); }, s: (s, v) => { s.s = clamp(s.s + +v, 1, 4); } });

// ---------- předání hodnotou a odkazem ----------
def("predani", () => ({ r: 0, k: 0 }), s => {
  const X = 17, Y = 5, n = 3, a = X - Y * Math.min(s.k, n), end = s.k > n, x = s.r ? a : X;
  return seg("r", [[0, "int A"], [1, "int &A"]], s.r) + codeBox(`int deleni(int ${s.r ? "&" : ""}A, int ${s.r ? "&" : ""}B) {\n  int D = 0;\n  while (A >= B) {\n    A = A - B;  D++;\n  }\n  return D;\n}`, s.k === 0 ? 0 : end ? 5 : 3)
    + `<div class="pass ${s.r ? "ref" : ""}"><div class="mem"><small>v programu</small><b class="${s.r && s.k && !end ? "chg" : ""}">X = ${x}</b></div><svg viewBox="0 0 60 24"><path d="M4 12H54M47 6l7 6-7 6"/></svg><div class="mem"><small>ve funkci</small><b class="${s.k && !end ? "chg" : ""}">${s.r ? "A je X" : `A = ${a}`}</b></div><div class="mem"><small>počítadlo</small><b>D = ${Math.min(s.k, n)}</b></div></div>`
    + row(act("k", end ? "Znovu" : s.k === n ? "Vrátit výsledek" : "Další krok", { main: 1 }))
    + say(end ? `Funkce vrátila 3. V X je teď <b>${x}</b>${s.r ? ", funkce ho změnila." : ", stejně jako předtím."}` : s.r ? "Odkaz: funkce pracuje přímo s proměnnou X." : "Hodnota: funkce dostane kopii.");
}, { r: (s, v) => { s.r = +v; s.k = 0; }, k: s => { s.k = s.k > 3 ? 0 : s.k + 1; } });

// ---------- převody typů ----------
def("prevody", () => ({ v: -1.6, c: 65 }), s => {
  const t = Math.trunc(s.v) || 0;
  return range("v", -4, 4, s.v, "číslo", .1) + out([["float C", M(s.v.toFixed(1))], ["int B = C", M(t)], ["bool A = C", s.v ? "true (1)" : "false (0)"]])
    + range("c", 48, 122, s.c, "kód") + out([["int", s.c], ["char D", `'${String.fromCharCode(s.c)}'`]]) + say("Na celé číslo se desetinná část zahodí. Cokoli kromě nuly je pravda. Znak je v paměti jen číslo z tabulky ASCII.");
}, { v: (s, v) => { s.v = Math.round(v * 10) / 10; }, c: (s, v) => { s.c = v; } });

// ---------- stromy na rozklikání: datové struktury, záznam ----------
const TREE = {
  druhy: { n: "Datové struktury", t: "Způsob, jak data v paměti uspořádat.", k: [
    { n: "Statické", t: "Místo v paměti se přidělí před spuštěním a velikost se nemění.", k: [{ n: "Homogenní", t: "Všechny položky mají stejný typ.", k: [{ n: "Pole", t: "Přímý přístup přes index." }, { n: "Proud, soubor", t: "Postupný přístup, čte se až ke koncové značce EOF." }] }, { n: "Nehomogenní", t: "Položky můžou mít různé typy.", k: [{ n: "Záznam", t: "Přístup tečkou: Zbozi.cena" }, { n: "Objekt", t: "Záznam, který má navíc metody." }] }] },
    { n: "Dynamické", t: "Vznikají za běhu, podle potřeby rostou i se zmenšují. Drží je ukazatele.", k: [{ n: "Spojový seznam", t: "Každý prvek ukazuje na dalšího." }, { n: "Zásobník", t: "LIFO: poslední dovnitř, první ven." }, { n: "Fronta", t: "FIFO: první dovnitř, první ven." }, { n: "Strom", t: "Každý uzel má levého a pravého potomka." }] }] },
  kruh: { n: "Studijni_kruh", p: "Studijni_kruh", t: "Celá struktura.", k: [{ n: "Student [25]", p: ".Student[13]", t: "Pole 25 záznamů, tady student číslo 13.", k: [{ n: "Jmeno", p: ".Jmeno", t: "Řetězec, plní se funkcí strcpy." }, { n: "Prijmeni", p: ".Prijmeni", t: "Řetězec." }, { n: "Hodnoceni", p: ".Hodnoceni", t: "Další záznam uvnitř záznamu.", k: [{ n: "Zapocet", p: ".Zapocet", t: "Logická hodnota, třeba true." }, { n: "Zkouska", p: ".Zkouska", t: "Celé číslo, třeba 3." }] }] }] },
};
def("rozklad", p => ({ t: p || "druhy", at: p === "kruh" ? "0.0.2.1" : "0" }), s => {
  const path = [], find = (n, id) => { if (id === s.at || s.at.startsWith(id + ".")) { path.push(n); (n.k || []).forEach((c, i) => find(c, id + "." + i)); } }; find(TREE[s.t], "0"); const cur = path[path.length - 1];
  const node = (n, id) => `<li><button data-a="at" data-v="${id}" class="${id === s.at ? "cur" : s.at.startsWith(id + ".") ? "in" : ""}">${n.n}</button>${n.k ? `<ul>${n.k.map((c, i) => node(c, id + "." + i)).join("")}</ul>` : ""}</li>`;
  return `<ul class="tree">${node(TREE[s.t], "0")}</ul>` + (cur.p ? `<pre class="wcode one">${path.map(x => x.p.replace(/\./g, "<wbr>.")).join("")}</pre>` : "") + say(`<b>${cur.n}</b>. ${cur.t}`);
}, { at: (s, v) => { s.at = v; } });

// ---------- třída: veřejné a soukromé ----------
const TRY = [["Franta.jmeno = \"Franta\";", 1, "Veřejná složka, zapsat jde odkudkoli.", o => { o.jmeno = "Franta"; }], ["Franta.roknar = 1990;", 0, "Soukromá složka, zvenku se k ní nedostaneš."], ["Franta.Narozen(1990);", 1, "Veřejná metoda soukromou složku nastavit smí, je uvnitř třídy.", o => { o.roknar = 1990; }], ["Franta.SetID(7);", 0, "Soukromou metodu smí volat jen třída sama, třeba konstruktor."]];
def("trida", () => ({ o: { id: 125, jmeno: "-", roknar: 0 }, i: -1 }), s => `<div class="cls"><div><small>private</small><p class="${s.i === 1 ? "no" : s.i === 2 ? "chg" : ""}">roknar = ${s.o.roknar}</p><p class="${s.i === 3 ? "no" : ""}">SetID()</p></div><div><small>public</small><p>id = ${s.o.id}</p><p class="${s.i === 0 ? "chg" : ""}">jmeno = "${s.o.jmeno}"</p><p class="${s.i === 2 ? "chg" : ""}">Narozen()</p></div></div>`
  + `<div class="tries">${TRY.map(([c], i) => `<button data-a="t" data-v="${i}" class="${s.i === i ? (TRY[i][1] ? "ok" : "no") : ""}">${cpp(c)}</button>`).join("")}</div>` + say(s.i < 0 ? "Objekt vznikl konstruktorem moje_trida Franta(125). Zkus, co na něj jde." : `<b class="${TRY[s.i][1] ? "ok" : "no"}">${TRY[s.i][1] ? "Jde to" : "Nepřeloží se"}.</b> ${TRY[s.i][2]}`),
{ t: (s, v) => { s.i = +v; const f = TRY[s.i][3]; if (f) f(s.o); } });

// ---------- matice ----------
const MR = { hd: ["Hlavní diagonála", (i, j) => i === j, "I == J"], nh: ["nad ní", (i, j) => j > i, "I < J"], ph: ["pod ní", (i, j) => j < i, "I > J"], vd: ["Vedlejší diagonála", (i, j, n) => j === n - i + 1, "I == N - J + 1"], nv: ["nad ní", (i, j, n) => j < n - i + 1, "I < N - J + 1"], pv: ["pod ní", (i, j, n) => j > n - i + 1, "I > N - J + 1"] };
const ZM = { hd: "i = j", nh: "i < j", ph: "i > j", vd: "i + j = n + 1", nv: "i + j < n + 1", pv: "i + j > n + 1" };      // stejné podmínky v zápisu ze cvičení
def("matice", p => ({ r: "hd", i: 0, j: 0, z: p === "z" }), s => {
  const N = 6, [, f, c] = MR[s.r];
  return `<div class="mrow"><small>Hlavní</small>${seg("r", [["hd", "na"], ["nh", "nad"], ["ph", "pod"]], s.r)}<small>Vedlejší</small>${seg("r", [["vd", "na"], ["nv", "nad"], ["pv", "pod"]], s.r)}</div>`
    + `<div class="mat"><i>${s.z ? "i, j" : "I\\J"}</i>${Array.from({ length: N }, (_, j) => `<i class="${s.j === j + 1 ? "on" : ""}">${j + 1}</i>`).join("")}${Array.from({ length: N }, (_, i) => `<i class="${s.i === i + 1 ? "on" : ""}">${i + 1}</i>` + Array.from({ length: N }, (_, j) => `<button data-a="c" data-v="${i + 1},${j + 1}" class="${f(i + 1, j + 1, N) ? "on" : ""}${s.i === i + 1 && s.j === j + 1 ? " cur" : ""}" aria-label="řádek ${i + 1}, sloupec ${j + 1}"></button>`).join("")).join("")}</div>`
    + `<pre class="wcode one">${s.z ? barvy(`jestliže ${ZM[s.r]} pak`) : cpp(`if (${c})`)}</pre>` + say(s.i ? `${s.z ? `a[${s.i}, ${s.j}]` : `M[${s.i}][${s.j}]`}: ${s.z ? ZM[s.r].replace("n", N).replace("i", s.i).replace("j", s.j) : c.replace("==", "=").replace("N", N).replace("J", s.j).replace("I", s.i).replace(/-/g, "−")} <b class="${f(s.i, s.j, N) ? "ok" : "no"}">${f(s.i, s.j, N) ? "platí" : "neplatí"}</b>` : "Klepni na prvek a dosadí se do podmínky.");
}, { r: (s, v) => { s.r = v; }, c: (s, v) => { [s.i, s.j] = v.split(",").map(Number); } });

// ---------- ukazatele ----------
def("ukazatele", () => ({ u: 0, v: 1, m: [-33, 57], op: "" }), s => {
  const cell = i => `<g class="${s.u === i || s.v === i ? "on" : "off"}"><rect x="190" y="${18 + i * 58}" width="86" height="34" rx="7"/><text x="233" y="${39 + i * 58}" class="big">${M(s.m[i])}</text><text x="284" y="${39 + i * 58}" class="l">${102 + i * 4}</text></g>`, ar = (y, i) => `<path d="M96 ${y}C140 ${y} 146 ${35 + i * 58} 186 ${35 + i * 58}" marker-end="url(#sip)"/>`;
  return `<svg class="ptr" viewBox="0 0 320 122"><text x="233" y="11" class="k">paměť</text><text x="296" y="11" class="k">adresa</text>${[["U", s.u, 18], ["V", s.v, 76]].map(([n, i, y]) => `<rect x="20" y="${y}" width="76" height="34" rx="7"/><text x="42" y="${y + 21}" class="big">${n}</text><text x="72" y="${y + 21}" class="k">${102 + i * 4}</text>`).join("")}${ar(35, s.u)}${ar(93, s.v)}${cell(0)}${cell(1)}</svg>`
    + `<div class="tries">${["*V = *U;", "V = U;", "*V = 5;"].map(o => `<button data-a="op" data-v="${o}" class="${s.op === o ? "ok" : ""}">${cpp(o)}</button>`).join("")}<button data-a="z">Znovu</button></div>`
    + say({ "": "U a V jsou ukazatele. Uložená mají čísla adres, hvězdička znamená obsah na té adrese.", "*V = *U;": "Zkopíroval se obsah. Šipky míří pořád na dvě různá místa.", "V = U;": "Zkopírovala se adresa. Oba ukazatele teď míří na stejné místo.", "*V = 5;": s.u === s.v ? "Změnilo se místo, na které míří oba. Změnu proto vidíš i přes U." : "Změnil se obsah místa, na které míří V." }[s.op]);
}, { op: (s, o) => { s.op = o; if (o === "*V = *U;") s.m[s.v] = s.m[s.u]; else if (o === "V = U;") s.v = s.u; else s.m[s.v] = 5; }, z: s => { s.u = 0; s.v = 1; s.m = [-33, 57]; s.op = ""; } });

// ---------- spojový seznam ----------
def("seznam", () => ({ l: [{ k: 1, v: 47 }, { k: 2, v: 25 }, { k: 3, v: -74 }], c: 2, n: 4, code: "", nw: 0 }), s => {
  const w = 74, i = s.l.findIndex(x => x.k === s.c);
  return `<div class="scr"><svg class="lst" viewBox="0 0 ${Math.max(4, s.l.length + 1) * w + 20} 116" style="width:${Math.max(4, s.l.length + 1) * w + 20}px"><g class="hd"><rect x="2" y="2" width="58" height="22" rx="6"/><text x="31" y="17">Seznam</text><path d="M31 24V44" marker-end="url(#sip)"/></g>
      ${s.l.map((x, j) => `<g data-k="${x.k}" data-a="cur" data-v="${x.k}" class="${x.k === s.c ? "cur" : ""}${x.k === s.nw ? " nw" : ""}" style="transform:translate(${4 + j * w}px,48px)" tabindex="0" role="button" aria-label="prvek ${x.v}"><rect width="54" height="42" rx="8"/><path d="M0 24H54"/><text x="27" y="17" class="big">${M(x.v)}</text><circle cx="27" cy="33" r="3"/><path d="M27 33H${w - 3}" marker-end="url(#sip)" class="ar"/></g>`).join("")}<text data-k="nul" x="0" y="0" class="k" style="transform:translate(${8 + s.l.length * w}px,85px)">NULL</text>${i >= 0 ? `<g data-k="akt" class="ak" style="transform:translate(${4 + i * w}px,96px)"><text x="27" y="13">Aktual</text></g>` : ""}</svg></div>`
    + row(act("st", "Na začátek", { off: s.l.length > 6 }), act("af", "Za aktuální", { off: i < 0 || s.l.length > 6 }), act("bf", "Před aktuální", { off: i < 0 || s.l.length > 6 }), act("del", "Smazat", { off: i < 0 }))
    + (s.code ? codeBox(s.code) : say("Klepni na prvek, ať je aktuální, a vkládej kolem něj."));
}, { cur: (s, v) => { s.c = +v; s.nw = 0; s.code = ""; },
  st: s => { s.l = [{ k: s.nw = s.n++, v: rnd(-99, 99) }, ...s.l]; s.code = "Nov->Dalsi = Seznam;\nSeznam = Nov;"; },
  af: s => { const i = s.l.findIndex(x => x.k === s.c); s.l = [...s.l.slice(0, i + 1), { k: s.nw = s.n++, v: rnd(-99, 99) }, ...s.l.slice(i + 1)]; s.code = "Nov->Dalsi = Aktual->Dalsi;\nAktual->Dalsi = Nov;"; },
  bf: s => { const i = s.l.findIndex(x => x.k === s.c); s.l = [...s.l.slice(0, i), { k: s.nw = s.n++, v: rnd(-99, 99) }, ...s.l.slice(i)]; s.code = i ? "while (Pred->Dalsi != Aktual)  // najít předchozí\n  Pred = Pred->Dalsi;\nNov->Dalsi = Aktual;\nPred->Dalsi = Nov;" : "Nov->Dalsi = Seznam;\nSeznam = Nov;"; },
  del: s => { const i = s.l.findIndex(x => x.k === s.c); s.l = s.l.filter(x => x.k !== s.c); s.c = (s.l[i] || s.l[i - 1] || {}).k; s.nw = 0; s.code = "Pred->Dalsi = Aktual->Dalsi;\ndelete Aktual;"; } });

// ---------- zásobník a fronta ----------
def("zasobnik", () => ({ t: "s", a: [58, -79, 14], zf: 5, f: [58, -79, 14], n: 0, msg: "" }), s => {
  const q = s.t === "f", MAX = 8, kf = (s.zf + s.f.length) % MAX;
  const pic = q ? `<svg class="ring" viewBox="0 0 220 200">${Array.from({ length: MAX }, (_, i) => { const a = i / MAX * 2 * Math.PI - Math.PI / 2, x = 110 + 66 * Math.cos(a), y = 100 + 66 * Math.sin(a), at = (i - s.zf + MAX) % MAX, v = at < s.f.length ? s.f[at] : null, lx = 110 + 95 * Math.cos(a), ly = 104 + 91 * Math.sin(a), lab = [i === s.zf ? "ZF" : "", i === kf ? "KF" : ""].filter(Boolean).join(" "); return `<g class="${v !== null ? "on" : ""}"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y + 5}">${v !== null ? M(v) : ""}</text><text x="${lx}" y="${ly}" class="l${lab ? " z" : ""}">${lab || i}</text></g>`; }).join("")}<text x="110" y="97" class="big">${s.f.length}</text><text x="110" y="114" class="k">prvků</text></svg>`
    : `<div class="stack">${s.a.map((v, i) => `<b data-k="${i}" class="${i === s.a.length - 1 ? "topp" : ""}">${M(v)}${i === s.a.length - 1 ? "<i>vrchol</i>" : ""}</b>`).join("")}${s.a.length ? "" : "<em>prázdný</em>"}</div>`;
  return seg("t", [["s", "Zásobník (LIFO)"], ["f", "Fronta (FIFO)"]], s.t) + pic + row(act("in", "Vložit", { off: (q ? s.f.length : s.a.length) >= (q ? MAX - 1 : 6), main: 1 }), act("out", "Vyjmout", { off: !(q ? s.f.length : s.a.length) }))
    + (q ? `<pre class="wcode one">DF = (KF − ZF + MAX) % MAX\n   = (${kf} − ${s.zf} + ${MAX}) % ${MAX} = ${s.f.length}</pre>` : "") + say(s.msg || (q ? "Vkládá se na konec (KF), vyjímá ze začátku (ZF). Za posledním místem se pokračuje od nuly." : "Vkládá se i vyjímá jen na vrcholu."));
}, { t: (s, v) => { s.t = v; s.msg = ""; }, in: s => { const v = rnd(-99, 99); if (s.t === "f") s.f = [...s.f, v]; else s.a = [...s.a, v]; s.msg = `Vloženo <b>${M(v)}</b>.`; }, out: s => { let v; if (s.t === "f") { v = s.f[0]; s.f = s.f.slice(1); s.zf = (s.zf + 1) % 8; } else { v = s.a[s.a.length - 1]; s.a = s.a.slice(0, -1); } s.msg = `Vyjmuto <b>${M(v)}</b>: ${s.t === "f" ? "bylo tam nejdéle." : "přišlo poslední."}`; } });

// ---------- rekurze ----------
function rec(t, n) {                                   // události: volání, výpis, návrat
  const o = [], st = [], pr = []; const snap = (l, m) => o.push({ st: st.map(x => ({ ...x })), pr: [...pr], l, m });
  if (t === "f") { const f = p => { st.push({ p, r: null }); snap(p ? 1 : 1, `Volá se R_Fakt(${p}).`); let r = 1; if (p) r = p * f(p - 1); st[st.length - 1].r = r; snap(p ? 2 : 1, p ? `Návrat: ${p} · ${r / p} = ${r}.` : "Nula vrací 1, tady se rekurze zastaví."); st.pop(); return r; }; const r = f(n); snap(-1, `Výsledek je ${r}.`); }
  else { const f = p => { st.push({ p }); snap(0, `Volá se Test(${p}).`); if (t === "b") { pr.push(p); snap(1, `Vypíše se ${p}.`); } if (p > 0) f(p - 1); if (t === "a") { pr.push(p); snap(2, `Vypíše se ${p}.`); } st.pop(); }; f(n); snap(-1, "Hotovo."); }
  return o;
}
def("rekurze", () => ({ t: "a", n: 3, k: 0 }), s => {
  const ev = rec(s.t, s.n), k = Math.min(s.k, ev.length - 1), e = ev[k], src = { a: "void Test(int Param) {\n  if (Param > 0) Test(Param - 1);\n  cout << Param << \" \";\n}", b: "void Test(int Param) {\n  cout << Param << \" \";\n  if (Param > 0) Test(Param - 1);\n}", f: "long R_Fakt(int P) {\n  if (P == 0) return 1;\n  return P * R_Fakt(P - 1);\n}" }[s.t];
  return seg("t", [["a", "výpis za voláním"], ["b", "před voláním"], ["f", "faktoriál"]], s.t) + codeBox(src, e.l)
    + `<div class="two rec"><div class="stack">${e.st.map((x, i) => `<b data-k="${i}" class="${i === e.st.length - 1 ? "topp" : ""}">${s.t === "f" ? "R_Fakt" : "Test"}(${x.p})${x.r ? `<i>= ${x.r}</i>` : ""}</b>`).join("") || "<em>prázdný</em>"}</div><div class="scrn"><small>${s.t === "f" ? "stav" : "obrazovka"}</small><p>${s.t === "f" ? e.m : e.pr.join(" ") || "_"}</p></div></div>`
    + range("k", 0, ev.length - 1, k, `krok ${k + 1} z ${ev.length}`) + row(act("prev", "", { icon: "prev", off: !k }), act("play", s.timer ? "Zastavit" : "Přehrát", { main: 1 }), act("next", "", { icon: "next", off: k === ev.length - 1 }), step("n", s.t === "f" ? "P" : "Param", s.n, [s.n <= 1, s.n >= 5]))
    + say(s.t === "f" ? "Každé volání čeká, až se vrátí to nad ním." : e.m);
}, { t: (s, v) => { s.stop(); s.t = v; s.k = 0; }, n: (s, v) => { s.stop(); s.n = clamp(s.n + +v, 1, 5); s.k = 0; }, k: (s, v) => { s.stop(); s.k = v; }, prev: s => { s.stop(); s.k--; }, next: s => { s.stop(); s.k++; }, play: s => { if (s.timer) return s.stop(); const n = rec(s.t, s.n).length; if (s.k >= n - 1) s.k = 0; s.play(x => { x.k++; return x.k < n - 1; }, 700); } });

// ---------- hledání v poli ----------
const SORTED = [3, 7, 12, 18, 21, 26, 33, 38, 44, 51, 57, 62, 70, 76, 83, 90];
function find(t, x) { const o = [], N = 16; if (t === "p") { for (let i = 1; i <= N; i++) { o.push([i, 0]); if (SORTED[i - 1] === x) break; } } else { let K = N, I = N; o.push([I, K]); while (SORTED[I - 1] !== x && K > 0) { K >>= 1; I += x < SORTED[I - 1] ? -K : K; o.push([I, K]); } } return o; }
def("hledani", () => ({ t: "b", x: 26, k: 0 }), s => {
  const st = find(s.t, s.x), k = Math.min(s.k, st.length - 1), [I, K] = st[k], seen = new Set(st.slice(0, k + 1).map(a => a[0])), done = SORTED[I - 1] === s.x;
  return seg("t", [["p", "Přímá metoda"], ["b", "Binární půlení"]], s.t) + `<div class="arr">${SORTED.map((v, i) => `<button data-a="x" data-v="${v}" class="${v === s.x ? "goal" : ""}${seen.has(i + 1) ? " seen" : ""}${I === i + 1 ? " cur" : ""}"><b>${v}</b><small>${i + 1}</small></button>`).join("")}</div>`
    + out([["hledám", s.x], ["pozice I", I], s.t === "b" ? ["skok K", K] : ["zbývá", 16 - I], ["kroků", k]])
    + row(act("play", s.timer ? "Zastavit" : done ? "Znovu" : "Hledat", { main: 1 }), act("next", "Krok", { off: done }))
    + say(done ? `Nalezeno po <b>${k}</b> krocích.${s.t === "p" ? " Přímá metoda jde jeden po druhém." : " Skok se pokaždé zmenší na polovinu: 8, 4, 2, 1."}` : s.t === "b" ? (s.x < SORTED[I - 1] ? `${s.x} &lt; ${SORTED[I - 1]}, skočí se doleva.` : `${s.x} &gt; ${SORTED[I - 1]}, skočí se doprava.`) : "Klepnutím vybereš jiné hledané číslo.");
}, { t: (s, v) => { s.stop(); s.t = v; s.k = 0; }, x: (s, v) => { s.stop(); s.x = +v; s.k = 0; }, next: s => { s.stop(); s.k++; }, play: s => { if (s.timer) return s.stop(); const n = find(s.t, s.x).length; if (s.k >= n - 1) s.k = 0; s.play(x => { x.k++; return x.k < n - 1; }, s.t === "p" ? 260 : 800); } });

// ---------- růst složitosti ----------
def("slozitost", () => ({ n: 32 }), s => {
  const F = [["N²", x => x * x], ["N · log N", x => x * Math.log2(x)], ["N", x => x], ["log N", x => Math.log2(x)]], W = 300, H = 150, Y = 400, px = x => 8 + x / 64 * (W - 16), py = y => H - 6 - Math.min(y, Y * 1.1) / Y * (H - 16);
  return `<svg class="grow" viewBox="0 0 ${W} ${H + 12}"><path d="M8 ${H - 6}H${W - 8}" class="ax"/>${F.map(([, f], i) => `<path class="c${i}" d="M${Array.from({ length: 64 }, (_, k) => k + 1).filter(k => f(k) <= Y * 1.05).map(k => `${px(k).toFixed(1)} ${py(f(k)).toFixed(1)}`).join("L")}"/>`).join("")}<path d="M${px(s.n)} 8V${H - 6}" class="cr"/>${F.map(([, f], i) => f(s.n) <= Y ? `<circle cx="${px(s.n)}" cy="${py(f(s.n))}" r="4" class="c${i}"/>` : "").join("")}<text x="${px(20) + 6}" y="16">N²</text><text x="${px(57)}" y="${py(330) - 4}" class="e">N · log N</text><text x="${px(63)}" y="${py(64) - 6}" class="e">N</text></svg>`
    + range("n", 2, 64, s.n, "prvků N") + out(F.map(([l, f]) => [l, Math.round(f(s.n))])) + say("Tolik kroků zhruba udělá metoda s danou složitostí.");
}, { n: (s, v) => { s.n = v; } });

// ---------- rozptýlená tabulka ----------
const hsh = K => (K + 1) % 128 % 10 + 1;
def("hash", () => ({ t: {}, k: 0, msg: "" }), s => `<div class="hash">${Array.from({ length: 10 }, (_, i) => `<div class="${s.k && hsh(s.k) === i + 1 ? "cur" : ""}"><small>${i + 1}</small><b>${s.t[i + 1] || ""}</b></div>`).join("")}</div>` + row(act("in", "Vložit klíč", { main: 1 }), act("z", "Vyprázdnit")) + say(s.msg || "Řádek pro klíč se rovnou spočítá: ((K + 1) % 128) % 10 + 1."),
{ in: s => { let K; do { K = rnd(10, 120); } while (Object.values(s.t).includes(K)); s.k = K; const r = hsh(K); if (s.t[r]) s.msg = `Klíč ${K} patří do řádku ${r}, tam už je ${s.t[r]}. To je <b class="no">kolize</b>.`; else { s.t[r] = K; s.msg = `Klíč ${K}: (${K + 1} % 128) % 10 + 1 = <b>${r}</b>. Najde se na první pokus.`; } }, z: s => { s.t = {}; s.k = 0; s.msg = ""; } });

// ---------- řazení ----------
const SORT = {
  bubble: ["Bubble", (a, f) => { let ok = false; while (!ok) { ok = true; for (let i = 0; i < a.length - 1; i++) { if (a[i].v > a[i + 1].v) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; ok = false; } f([i, i + 1]); } } }, "Porovnává sousedy a prohazuje je, dokud není co. Seřazené pole pozná hned.", n => n * n, "N²"],
  merge: ["Merge", (a, f) => { const go = (l, r) => { if (l >= r) return; const m = (l + r) >> 1; go(l, m); go(m + 1, r); const o = []; let i = l, j = m + 1; while (i <= m || j <= r) o.push(j > r || (i <= m && a[i].v < a[j].v) ? a[i++] : a[j++]); o.forEach((x, k) => { a[l + k] = x; }); for (let k = l; k <= r; k++) f([l, r], 1); }; go(0, a.length - 1); }, "Rozdělí pole na poloviny, každou seřadí a slije dohromady. Potřebuje pomocné pole.", n => 2 * n * Math.log2(n), "N · log N"],
  quick: ["Quick", (a, f) => { const go = (l, r) => { if (l >= r) return; let p = l; for (let i = l + 1; i <= r; i++) { if (a[i].v < a[l].v) { p++; [a[p], a[i]] = [a[i], a[p]]; } f([l, i]); } [a[l], a[p]] = [a[p], a[l]]; f([p]); go(l, p - 1); go(p + 1, r); }; go(0, a.length - 1); }, "Zvolí pivot, menší prvky dá vlevo, větší vpravo a obě části řadí stejně. Na seřazeném poli je pomalý.", n => n * Math.log2(n), "N · log N"],
  count: ["Count", (a, f) => { const s = [...a].sort((x, y) => x.v - y.v); a.forEach((_, i) => f([i])); s.forEach((x, k) => { const i = a.indexOf(x); a.splice(i, 1); a.splice(k, 0, x); f([k]); }); }, "Spočítá, kolikrát se která hodnota vyskytuje, a podle toho prvky rovnou umístí. Musí znát rozsah hodnot.", n => 3 * n, "k · N"],
  radix: ["Radix", (a, f) => { for (const d of [1, 10]) { const o = Array.from({ length: 10 }, () => []); a.forEach((x, i) => { o[Math.floor(x.v / d) % 10].push(x); f([i]); }); const s = o.flat(); s.forEach((x, k) => { const i = a.indexOf(x); a.splice(i, 1); a.splice(k, 0, x); }); f([], 1); } }, "Rozhazuje prvky do přihrádek podle jednotek, pak podle desítek. Žádné porovnávání.", n => 3 * n, "k · N"],
};
const mix = n => { const p = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = rnd(0, i); [p[i], p[j]] = [p[j], p[i]]; } return p.map(k => ({ k, v: 8 + k * 6 })); };
const frames = (alg, a0) => { const a = [...a0], o = [{ a: [...a], h: [] }]; SORT[alg][1](a, h => o.push({ a: [...a], h })); o.push({ a: [...a], h: [], end: 1 }); return o; };
def("razeni", () => { const s = { g: "bubble", k: 0, a: mix(16) }; s.f = frames(s.g, s.a); return s; }, s => {
  const e = s.f[Math.min(s.k, s.f.length - 1)], n = s.a.length, [, , txt, th, o] = SORT[s.g], total = s.f.length - 2;
  return seg("g", Object.entries(SORT).map(([k, x]) => [k, x[0]]), s.g) + `<div class="bars" style="--n:${n}">${e.a.map((x, i) => `<i data-k="${x.k}" class="${e.end ? "fin" : e.h.length === 2 && s.g === "merge" ? (i >= e.h[0] && i <= e.h[1] ? "h" : "") : e.h.includes(i) ? "h" : ""}" style="transform:translateX(${i / n * 100}%);--h:${x.v}%"></i>`).join("")}</div>`
    + range("k", 0, s.f.length - 1, s.k, "průběh") + row(act("play", s.timer ? "Zastavit" : e.end ? "Znovu" : "Seřadit", { main: 1 }), act("mix", "Zamíchat"), act("srt", "Už seřazené"))
    + out([["kroků", Math.min(s.k, total)], ["celkem", total], [`${o}`, Math.round(th(n))]]) + say(txt);
}, { g: (s, v) => { s.stop(); s.g = v; s.k = 0; s.f = frames(v, s.a); }, k: (s, v) => { s.stop(); s.k = v; }, mix: s => { s.stop(); s.a = mix(16); s.k = 0; s.f = frames(s.g, s.a); }, srt: s => { s.stop(); s.a = [...s.a].sort((x, y) => x.v - y.v); s.k = 0; s.f = frames(s.g, s.a); }, play: s => { if (s.timer) return s.stop(); if (s.k >= s.f.length - 1) s.k = 0; s.play(x => { x.k++; return x.k < x.f.length - 1; }, 90); } });

// ---------- vyhledávací strom ----------
const ins = (t, v) => { if (!t) return { v, l: null, r: null }; return v === t.v ? t : v > t.v ? { ...t, r: ins(t.r, v) } : { ...t, l: ins(t.l, v) }; };
const walk = (t, d = 0, o = []) => { if (t) { walk(t.l, d + 1, o); o.push({ v: t.v, d, t }); walk(t.r, d + 1, o); } return o; };
const pathTo = (t, v) => { const p = []; while (t) { p.push(t.v); if (t.v === v) break; t = v > t.v ? t.r : t.l; } return p; };
const seedTree = () => [50, 25, 75, 12, 37, 62, 87].reduce(ins, null);
def("strom", () => ({ t: seedTree(), p: [50, 25, 37], sel: 37, del: 0, msg: "" }), s => {
  const N = walk(s.t), W = 320, dx = W / N.length, D = Math.max(...N.map(n => n.d)), pos = new Map(N.map((n, i) => [n.v, [dx * (i + .5), 18 + n.d * 38]])), sel = N.find(n => n.v === s.sel), big = t => { while (t.r) t = t.r; return t.v; }, small = t => { while (t.l) t = t.l; return t.v; };
  const sub = s.del && sel ? (sel.t.l && sel.t.r ? [big(sel.t.l), small(sel.t.r)] : sel.t.l ? [sel.t.l.v] : sel.t.r ? [sel.t.r.v] : []) : [];
  const edge = (a, b) => { const [x1, y1] = pos.get(a), [x2, y2] = pos.get(b), L = Math.hypot(x2 - x1, y2 - y1), r = 13 / L; return `<path data-k="e${b}" d="M${(x1 + (x2 - x1) * r).toFixed(1)} ${(y1 + (y2 - y1) * r).toFixed(1)}L${(x2 - (x2 - x1) * r).toFixed(1)} ${(y2 - (y2 - y1) * r).toFixed(1)}" class="${!s.del && s.p.includes(a) && s.p.includes(b) ? "p" : ""}"/>`; };
  return `<svg class="bst" viewBox="0 0 ${W} ${40 + D * 38}">${N.flatMap(n => [n.t.l, n.t.r].filter(Boolean).map(c => edge(n.v, c.v))).join("")}${N.map(n => `<g data-k="${n.v}" data-a="s" data-v="${n.v}" class="${s.del ? (n.v === s.sel ? "del" : sub.includes(n.v) ? "p" : "") : s.p.includes(n.v) ? "p" : ""}" style="transform:translate(${pos.get(n.v)[0].toFixed(1)}px,${pos.get(n.v)[1]}px)" tabindex="0" role="button" aria-label="uzel ${n.v}"><circle r="13"/><text y="4">${n.v}</text></g>`).join("")}</svg>`
    + seg("d", [[0, "hledat"], [1, "smazat"]], s.del) + row(act("in", "Vložit klíč", { main: 1, off: N.length > 12 }), act("z", "Od začátku"))
    + say(s.del && sel ? (sub.length === 2 ? `Uzel ${s.sel} má oba potomky. Nahradí ho největší zleva <b>${sub[0]}</b>, nebo nejmenší zprava <b>${sub[1]}</b>.` : sub.length ? `Uzel ${s.sel} má jednoho potomka, ten ho nahradí: <b>${sub[0]}</b>.` : `Uzel ${s.sel} je list, stačí ho odebrat.`) : s.msg || `Hledám ${s.sel}: ${s.p.join(" → ")}, porovnání <b>${s.p.length}</b>.`);
}, { s: (s, v) => { s.sel = +v; s.p = pathTo(s.t, s.sel); s.msg = ""; }, d: (s, v) => { s.del = +v; if (s.del && s.sel === 37) s.sel = 50; s.p = pathTo(s.t, s.sel); s.msg = ""; }, z: s => { s.t = seedTree(); s.sel = s.del ? 50 : 37; s.p = pathTo(s.t, s.sel); s.msg = ""; },
  in: s => { const have = new Set(walk(s.t).map(n => n.v)); let v; do { v = rnd(3, 97); } while (have.has(v) || pathTo(s.t, v).length > 4); const p = pathTo(s.t, v); s.t = ins(s.t, v); s.del = 0; s.sel = v; s.p = [...p, v]; s.msg = `${v}: ${p.map(x => `${v > x ? "&gt;" : "&lt;"} ${x} ${v > x ? "doprava" : "doleva"}`).join(", ")}. Tady je volno.`; } });

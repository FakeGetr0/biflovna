// Vykreslení zkouškových úloh (zadání a hodnocení jsou v algoritmy.js): políčka v kódu, tabulka pole, skládání algoritmu, bity, instrukce, krokování.
import { esc, fmt, ic, store } from "./jadro.js";
import { barvy, spust, cti, srovnej, bez, M } from "./zapis.js";
import { slozit, zMasky, pruchod, vzorove, hodnota, ULOHY } from "./algoritmy.js";
import { def, range, act, row, say } from "./hra.js";

// ---------- zápis algoritmu: dlouhý řádek se zalomí pod sebe, odsazení zůstane ----------
const radek = (r, extra = "", html = null) => { const d = r.length - r.trimStart().length; return `<div style="--d:${d}"${extra}>${html ?? (barvy(r.trimStart()) || "&nbsp;")}</div>`; };
export const zapis = (src, now = -1) => `<div class="zap">${src.split("\n").map((r, i) => radek(r, i === now ? ' class="now"' : "")).join("")}</div>`;

const box = (f, j, v, shown, cls, extra = "") => `<input id="f${j}" data-f="${j}" value="${esc(v)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" aria-label="${esc(f.l)}" ${shown ? "disabled" : ""} class="${cls}" ${extra}>`;
const stav = (it, j, shown) => !shown ? "" : it.v?.per[j] ? "ok" : "bad";
const oprava = (it, j, shown, t) => shown && !it.v?.per[j] ? `<em>${esc(t ?? it.fill[j].ok)}</em>` : "";

// ---------- bity: klepnutím se otáčejí ----------
const bity = (it, f, j, shown) => {
  const v = zMasky(it.val[j], f.n), po = f.n > 8 ? 8 : f.n, cisla = f.n > 8;
  return `<div class="bity ${stav(it, j, shown)}" style="--n:${po}">${[...v].map((b, i) => `<button class="bit${b === "1" ? " on" : ""}" data-do="bit" data-j="${j}" data-v="${i}" aria-label="${esc(f.l)}, bit ${i}, teď ${b}" ${shown ? "disabled" : ""}><b>${b}</b>${cisla ? `<small>${i}</small>` : ""}</button>`).join("")}</div>`;
};
const vyber = (it, f, j, shown) => `<span class="seg ${stav(it, j, shown)}" role="group" aria-label="${esc(f.l)}">${f.opts.map(o => `<button data-do="fopt" data-j="${j}" data-v="${esc(o)}" aria-pressed="${it.val[j] === o}" ${shown ? "disabled" : ""}>${esc(o)}</button>`).join("")}</span>`;

// ---------- sestavení algoritmu: z řádků, nebo psaním ----------
const nevyslo = it => it.v && !it.v.ok && !it.done ? `<div class="fb bad" role="status"><h2>Tohle ještě nevychází</h2>${vada(it)}<button class="lnk" data-do="vzdat">Ukázat řešení</button></div>` : "";
export const KOSTRA = "začátek\n  \nkonec.";
export const pise = it => it.psat ?? store.get("biflovna.psat", matchMedia("(hover:hover) and (pointer:fine)").matches);
function stavba(it, shown) {
  if (shown) return it.val[0] ? `<div class="sklo stavba">${zapis(it.val[0])}</div>` : "";
  const psat = pise(it), kde = it.v && !it.v.ok && it.v.l >= 0 ? it.v.l : -1;
  const volba = `<div class="seg" role="group">${[[0, "Složit z řádků"], [1, "Napsat"]].map(([v, l]) => `<button data-do="psat" data-v="${v}" aria-pressed="${+psat === v}">${l}</button>`).join("")}</div>`;
  if (psat) return `${volba}<textarea id="f0" data-f="0" class="psani" rows="${Math.max(9, (it.text ?? KOSTRA).split("\n").length + 1)}" aria-label="Algoritmus" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" wrap="off">${esc(it.text ?? KOSTRA)}</textarea>${nevyslo(it)}`;
  const src = slozit(it).split("\n"), n = it.seq.length, kam = `<i class="kam" aria-hidden="true"></i>`, zbyva = new Map(); it.sklad.forEach((r, i) => { if (!it.seq.includes(i)) zbyva.set(r, [...(zbyva.get(r) || []), i]); });
  return `${volba}<div class="dilna"><div class="sklo stavba"><div class="zap">${radek(src[0])}${n ? "" : `<p class="note">Klepej na řádky dole v pořadí, jak půjdou za sebou.</p>`}${it.seq.map((_, i) => `${i === it.kur && n ? kam : ""}<button data-do="vyndat" data-j="${i}" class="${i + 1 === kde ? "vad" : ""}" style="--d:${src[i + 1].length - src[i + 1].trimStart().length}">${barvy(src[i + 1].trimStart())}</button>`).join("")}${it.kur === n && n ? kam : ""}${n && it.kur < n ? `<button data-do="nakonec" style="--d:0">${barvy(src[n + 1])}</button>` : radek(src[n + 1])}</div></div>
    ${nevyslo(it)}<div class="sklad"><div>${[...zbyva].map(([r, i]) => `<button data-do="pridat" data-v="${i[0]}">${barvy(r)}${i.length > 1 ? `<small>${i.length}×</small>` : ""}</button>`).join("")}${zbyva.size ? "" : `<p class="note">Všechny řádky jsou v algoritmu.</p>`}</div></div></div>`;
}

// Řádky k složení mají rozostřený podklad, jen když drží dole nad obsahem.
export function usad() {
  const k = document.querySelector(".sklad");
  if (k) k.classList.toggle("drzi", Math.abs(k.getBoundingClientRect().bottom - (innerHeight - (parseFloat(getComputedStyle(k).bottom) || 0))) < 1.5);
}

// ---------- sled instrukcí: klepáním na jména ----------
const instrukce = (it, f, j, shown) => {
  const S = (it.val[j] || "").split(";").filter(Boolean), r = S.map(s => { const [o, a, b] = s.split(/[ ,]+/); return `<div style="--d:0">${o} ${a || "·"}, ${b || "·"}</div>`; }), hotova = !S.length || S[S.length - 1].split(/[ ,]+/).filter(Boolean).length === 3;
  return `<div class="instr ${stav(it, j, shown)}"><div class="zap">${r.join("") || `<p class="note">${shown ? "nic" : "Vyber instrukci a dva registry."}</p>`}</div>${shown ? oprava(it, j, shown, f.ok.replace(/;/g, "\n").replace(/,/g, ", ")) : `<div class="klavesy">${["AND", "OR", "XOR"].map(o => `<button data-do="ins" data-j="${j}" data-v="${o}" ${hotova ? "" : "disabled"}>${o}</button>`).join("")}${[..."ABCD"].map(o => `<button data-do="ins" data-j="${j}" data-v="${o}" ${hotova ? "disabled" : ""}>${o}</button>`).join("")}<button data-do="ins" data-j="${j}" data-v="" aria-label="Smazat poslední" ${S.length ? "" : "disabled"}>${ic("prev")}</button></div>`}</div>`;
};
export function pridejInstr(v, x) {
  const S = v.split(";").filter(Boolean), z = (S.pop() || "").split(/[ ,]+/).filter(Boolean);
  const slep = a => a[0] + (a[1] ? " " + a[1] : "") + (a[2] ? "," + a[2] : "");
  if (!x) z.pop(); else if (/^[A-D]$/.test(x)) { if (z.length === 1 || (z.length === 2 && z[1] !== x)) z.push(x); } else { if (z.length === 3) S.push(slep(z)); return [...S, x].join(";"); }
  return (z.length ? [...S, slep(z)] : S).join(";");
}
export const otocBit = (it, j, i) => { const v = zMasky(it.val[j], it.fill[j].n); return v.slice(0, i) + (v[i] === "1" ? "0" : "1") + v.slice(i + 1); };

// ---------- tělo úlohy podle rozvržení ----------
const krokuj = it => `<div data-w="alg" data-p="ukol" data-k="kroky${it.kr}"></div>`;
export function telo(it, shown, field) {
  const P = it.fill, kod = it.alg ? (it.kr && shown ? krokuj(it) : zapis(it.alg)) : "";
  switch (it.lay) {
    case "rada": return `${kod}<div class="rada sklo">${P.map((f, j) => `<div class="pole1 ${stav(it, j, shown)}"><label for="f${j}">${fmt(f.l)}</label>${box(f, j, it.val[j], shown, "", `inputmode="${f.k === "hex" ? "text" : "numeric"}"`)}${oprava(it, j, shown)}</div>`).join("")}</div>`;
    case "tab": {
      const a = it.vst.a, b = it.cil !== "a";
      return `${kod}<div class="ptab sklo" style="--n:${a.length}"><i></i>${a.map((_, i) => `<small>${b ? "" : "a"}[${i + 1}]</small>`).join("")}<i>${b ? "a" : "před"}</i>${a.map(x => `<span>${M(x)}</span>`).join("")}<i>${b ? "b" : "po"}</i>${P.map((f, j) => `<span>${box(f, j, it.val[j], shown, stav(it, j, shown), 'inputmode="numeric"')}${oprava(it, j, shown, f.ok || "–")}</span>`).join("")}</div>`;
    }
    case "kod": return `<div class="zap mezery">${it.kusy.map(r => { const uvod = typeof r[0] === "string" ? r[0] : ""; return radek(uvod || " ", "", r.map((x, i) => typeof x === "string" ? barvy(i ? x : x.trimStart()) : box(P[x], x, it.val[x], shown, stav(it, x, shown), `style="--s:${Math.max(3, Math.min(24, Math.max(P[x].ok.length + 1, shown ? it.val[x].length : 0)))}"`) + oprava(it, x, shown)).join("")); }).join("")}</div>`;
    case "alg": return stavba(it, shown);
    case "slova": { const o = P.findIndex(f => f.k === "bity"), n = P[o].n; return `${o ? `<div class="fill sklo">${P.slice(0, o).map((f, j) => field(it, f, j, shown)).join("")}</div>` : ""}<div class="slova sklo${n < 5 ? " dva" : ""}">${P.slice(o).map((f, i) => `<div><label>${esc(f.l)}</label>${bity(it, f, o + i, shown)}</div>`).join("")}</div>`; }
    case "instr": return `<div class="sklo stavba">${instrukce(it, P[0], 0, shown)}</div><div class="fill sklo">${field(it, P[1], 1, shown)}</div>`;
    case "masky": return P.map((f, j) => f.k === "bity" ? "" : `<div class="maska sklo"><div>${vyber(it, f, j, shown)}<b>${f.l}, ${f.do}</b>${P[j + 1]?.k === "bity" && !shown ? `<button class="wbtn" data-do="otoc" data-j="${j + 1}">Otočit</button>` : ""}</div>${P[j + 1]?.k === "bity" ? bity(it, P[j + 1], j + 1, shown) : ""}${shown && P[j + 1]?.k === "bity" && !(it.v?.per[j] && it.v?.per[j + 1]) ? `<em>${f.ok}, ${P[j + 1].ok.replace(/(....)(?=.)/g, "$1 ")}</em>` : shown && P[j + 1]?.k !== "bity" ? oprava(it, j, shown) : ""}</div>`).join("");
  }
  return `${kod}<div class="fill sklo">${P.map((f, j) => field(it, f, j, shown)).join("")}</div>`;
}

// ---------- co nevyšlo: vstup, co mělo vyjít a co vyšlo ----------
const vstupy = v => Object.entries(v.vstup).filter(([k]) => !(k === "n" && v.k)).map(([k, x]) => [k === "čti" ? "na vstupu" : k, hodnota(x)]);
export function vada(it) {
  const v = it.v; if (!v || v.ok) return "";
  const r = v.l >= 0 && (it.lay !== "alg" || pise(it) || it.done) ? (v.src || it.val[0] || "").split("\n")[v.l]?.trim() : "", radky = v.vstup ? [...vstupy(v), ...(v.mel !== undefined ? [["má vyjít", (v.co && !/^Pole/.test(v.co) ? v.co + " = " : "") + v.mel, "ok"], ["tobě vyšlo", v.tvuj, "bad"]] : [])] : [];
  return (v.t ? `<p>${v.l >= 0 && it.lay === "alg" ? `Řádek ${v.l + 1}: ` : ""}${fmt(v.t)}.${r ? ` <code>${esc(r)}</code>` : ""}</p>` : "") + (radky.length ? `<dl class="srov">${radky.map(([a, b, c]) => `<dt>${esc(a)}</dt><dd class="${c || ""}">${esc(b)}</dd>`).join("")}</dl>` : "");
}
export const reseni = it => it.lay === "slova" && !it.v?.ok ? `<h3>Třeba takhle</h3><pre class="code">${it.fill.filter(f => f.k === "bity").map(f => `${f.l} = ${f.ok}`).join("\n")}</pre>` : it.lay === "alg" && !it.kr && vzorove(it.gr.id) === it.val[0].trim() ? "" : it.lay === "alg" ? `<h3>${it.v?.ok ? "Jedno z řešení" : "Vzorové řešení"}</h3>${it.kr ? krokuj(it) : zapis(vzorove(it.gr.id))}` : it.lay === "kod" && it.kr ? krokuj(it) : "";
export const jdeKrokovat = it => !!(it.alg || (it.gr && (it.gr.f === "dopl" || it.gr.f === "sest")));

// ---------- lišta znaků nad klávesnicí telefonu; | je místo pro kurzor ----------
const SLOVA = ["pro i od 1 do n opakuj\n", "jestliže | pak\n", "jinak\n", "dokud | opakuj\n", "začátek\n", "konec;\n", "napiš(|);", "čti(|);"], ZNAKY = ["a[i]", "[|]", ":=", "<", ">", "=", "+", "-", "*", "(|)", "i", "j", "n", ";", " mod ", " div ", " a zároveň "];
export const lista = it => it.lay === "kod" || (it.lay === "alg" && pise(it)) ? `<div class="klav${it.lay === "alg" ? " sama" : ""}" role="toolbar" aria-label="Znaky">${(it.lay === "alg" ? [...ZNAKY.slice(0, 4), ...SLOVA, ...ZNAKY.slice(4)] : ZNAKY.filter(x => x !== ":=" && x !== ";")).map(x => `<button data-do="znak" data-v="${esc(x)}" tabindex="-1">${esc(x.replace("|", "").trim())}</button>`).join("")}</div>` : "";
export function vloz(el, x) {
  const [a, b = ""] = x.split("|"), od = el.selectionStart, zac = el.value.slice(0, od), odsad = el.nodeName === "TEXTAREA" ? zac.split("\n").pop().match(/^ */)[0] : "";
  const t = (s, i) => s.replace(/\n/g, "\n" + odsad + (/^(pro|jestliže|jinak|dokud|začátek)/.test(x) && i ? "  " : "")); el.focus(); el.setRangeText(t(a, 1) + t(b, 1), od, el.selectionEnd, "end");
  if (b) { const k = od + t(a, 1).length; el.setSelectionRange(k, k); } el.dispatchEvent(new Event("input", { bubbles: true }));
}
export function novyRadek(el) {                        // Enter v psaní: pokračuje na stejném odsazení, za pak, opakuj, jinak a začátek o kousek dál
  const r = el.value.slice(0, el.selectionStart).split("\n").pop(), dal = /(pak|opakuj|jinak|začátek)\s*$/i.test(r) ? "  " : ""; el.setRangeText("\n" + r.match(/^ */)[0] + dal, el.selectionStart, el.selectionEnd, "end"); el.dispatchEvent(new Event("input", { bubbles: true }));
}
export { srovnej };

// ---------- krokování: řádek, proměnné a pole v každém kroku ----------
let UKOL = null;
export const nastavUkol = it => { UKOL = it; };
const vst2 = s => Object.values(s.P).some(p => p.d === 2), jmenoIndexu = k => k.split(",").map(Number);
def("alg", p => {
  const it = p === "ukol" ? UKOL : ULOHY[p](true), { src, vst, volno, kratke } = pruchod(it, it.v), r = spust(cti(src), vst, { kroky: true, volno: volno || 0 }), V = [], P = {};
  for (const s of r.S) { for (const k of Object.keys(s.v)) if (!V.includes(k)) V.push(k); for (const [k, x] of Object.entries(s.p)) { P[k] ||= { d: x.d, m: 0, n: 0 }; for (const i of Object.keys(x.v)) { const [a, b = 0] = jmenoIndexu(i); P[k].m = Math.max(P[k].m, a); P[k].n = Math.max(P[k].n, b); } } }
  const skryt = Object.keys(vst).filter(k => typeof vst[k] === "number" && !new RegExp(`(^|[^\\p{L}\\d_])${k}($|[^\\p{L}\\d_])`, "iu").test(src)).map(bez);
  return { src, r, kratke, V: V.filter(k => !skryt.includes(k)), P, k: 0 };
}, s => {
  const S = s.r.S, k = Math.min(s.k, S.length - 1), x = S[k], j = f => s.r.J[f] || f;
  const cela = Object.entries(s.P).map(([f, p]) => {
    const q = x.p[f]?.v || {}, b = i => `<b class="${x.ch === `${f}[${i}]` ? "chg" : p.d === 2 && J && i === `${x.v[I]},${x.v[J]}` ? "zde" : ""}">${q[i] === undefined ? "" : M(q[i])}</b>`;
    const uk = i => s.V.filter(n => x.v[n] === i && new RegExp(`${j(f)}\\[${j(n)}\\]`, "iu").test(s.src)).map(j).join(" "), I = s.V.find(n => new RegExp(`${j(f)}\\[${j(n)},`, "iu").test(s.src)), J = s.V.find(n => I && n !== I && new RegExp(`${j(f)}\\[${j(I)}, ${j(n)}\\]`, "iu").test(s.src));
    return `<div class="polek" data-k="${f}"><small>${esc(j(f))}</small><div style="--n:${p.d === 2 ? p.n : p.m}">${p.d === 2 ? Array.from({ length: p.m * p.n }, (_, i) => b(`${(i / p.n | 0) + 1},${i % p.n + 1}`)).join("") : Array.from({ length: p.m }, (_, i) => `<span>${b(String(i + 1))}<small>${i + 1}</small><u>${esc(uk(i + 1))}</u></span>`).join("")}</div></div>`;
  }).join("");
  return (s.kratke ? `<p class="note">Pro ukázku zkrácené na ${s.kratke} ${vst2(s) ? `řádk${s.kratke < 5 ? "y" : "ů"}` : s.kratke < 5 ? "čísla" : "čísel"}.</p>` : "") + zapis(s.src, x.l) + `<div class="vars">${s.V.map(f => `<div data-k="${f}" class="${x.ch === f ? "chg" : ""}"><small>${esc(j(f))}</small><b>${x.v[f] === undefined ? "–" : M(x.v[f])}</b></div>`).join("")}</div>${cela}` + say(esc(x.t) || "&nbsp;", "one")
    + range("k", 0, S.length - 1, k, `krok ${k + 1} z ${S.length}`) + row(act("prev", "", { icon: "prev", off: !k }), act("play", s.timer ? "Zastavit" : "Přehrát", { main: 1 }), act("next", "", { icon: "next", off: k === S.length - 1 }));
}, { k: (s, v) => { s.stop(); s.k = v; }, prev: s => { s.stop(); s.k = Math.max(0, s.k - 1); }, next: s => { s.stop(); s.k = Math.min(s.r.S.length - 1, s.k + 1); }, play: s => { if (s.timer) return s.stop(); const n = s.r.S.length; if (s.k >= n - 1) s.k = 0; s.play(x => { x.k++; return x.k < n - 1; }, 800); } });

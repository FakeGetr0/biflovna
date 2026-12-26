// Diagramy algoritmů. Jeden zápis → vývojový diagram (vd), plošný strukturogram (ps) nebo stromečkový strukturogram (ss).
// Zápis: řetězec = akce, { w: podmínka, do: […] } = cyklus, { i: podmínka, y: […], n: […] } = výběr.
// Kreslí do seznamu tvarů, ze kterého je SVG na obrazovce i kresba v PDF.
const CH = 7.2, H = 27, G = 15;                        // šířka znaku (Plex Mono 12 px), výška pole, mezera
const tw = s => Math.max(...s.split("\n").map(x => [...x].length)) * CH;

// ---------- vývojový diagram: bloky se skládají pod sebe, vstup a výstup můžou mít jiné x ----------
function seq(list, term, id = "") {
  const P = []; let x = 0, y = 0, l = 0, r = 0, first = true;
  const put = b => {
    if (!first) { P.push({ t: "l", p: [x, y, x, y + G], a: 1 }); y += G; } first = false;
    b.P.forEach(q => P.push(move(q, x, y))); l = Math.min(l, x + b.l); r = Math.max(r, x + b.r); y += b.h; x += b.out;
  };
  if (term) put(circ("Z"));
  list.forEach((n, i) => put(typeof n === "string" ? act(n, id + i) : n.w ? loop(n, id + i) : branch(n, id + i)));
  if (term) put(circ("K"));
  return { P, l, r, h: y, out: x };
}
const move = (q, dx, dy) => q.p ? { ...q, p: q.p.map((v, i) => v + (i % 2 ? dy : dx)) } : { ...q, x: q.x + dx, y: q.y + dy };
const circ = s => ({ P: [{ t: "c", x: 0, y: 10, r: 10 }, { t: "s", x: 0, y: 10, s }], l: -10, r: 10, h: 20, out: 0 });
const act = (s, id) => { const w = Math.max(54, tw(s) + 18), h = H + (s.split("\n").length - 1) * 15; return { P: [{ t: "r", x: -w / 2, y: 0, w, h, n: id }, { t: "s", x: 0, y: h / 2, s, n: id }], l: -w / 2, r: w / 2, h, out: 0 }; };
const diamond = s => ({ w: tw(s) + 42, h: 36 });
function branch(n, id) {
  const d = diamond(n.i), Y = seq(n.y, 0, id + "."), N = n.n && n.n.length ? seq(n.n, 0, id + "/") : null, P = [{ t: "d", x: 0, y: d.h / 2, w: d.w, h: d.h, n: id }, { t: "s", x: 0, y: d.h / 2, s: n.i, n: id }];
  const yx = -Math.max(d.w / 2 + 12, Y.r + 9), nx = Math.max(d.w / 2 + 12, N ? 9 - N.l : 0), top = d.h + 8, m = top + Math.max(Y.h, N ? N.h : 0) + 12;
  P.push({ t: "l", p: [-d.w / 2, d.h / 2, yx, d.h / 2, yx, top], a: 1 }, { t: "s", x: -d.w / 2 - 6, y: d.h / 2 - 9, s: "+", k: 1 }, { t: "s", x: d.w / 2 + 6, y: d.h / 2 - 9, s: "−", k: 1 });
  Y.P.forEach(q => P.push(move(q, yx, top)));
  P.push({ t: "l", p: [yx + Y.out, top + Y.h, yx + Y.out, m, -4, m], a: 1 });
  if (N) { P.push({ t: "l", p: [d.w / 2, d.h / 2, nx, d.h / 2, nx, top], a: 1 }); N.P.forEach(q => P.push(move(q, nx, top))); P.push({ t: "l", p: [nx + N.out, top + N.h, nx + N.out, m, 4, m], a: 1 }); }
  else P.push({ t: "l", p: [d.w / 2, d.h / 2, nx, d.h / 2, nx, m, 4, m], a: 1 });
  P.push({ t: "c", x: 0, y: m, r: 4 });
  return { P, l: Math.min(yx + Y.l, -d.w / 2), r: Math.max(nx + (N ? N.r : 0), d.w / 2), h: m + 4, out: 0 };
}
function loop(n, id) {
  const d = diamond(n.w), B = seq(n.do, 0, id + "."), bx = -(d.w / 2 + 12), dy = 8 + 12, top = dy + d.h + 8, e = Math.max(d.w / 2 + 12, bx + B.r + 14), L = bx + B.l - 13, m = top + B.h + 12;
  const P = [{ t: "c", x: 0, y: 4, r: 4 }, { t: "l", p: [0, 8, 0, dy], a: 1 }, { t: "d", x: 0, y: dy + d.h / 2, w: d.w, h: d.h, n: id }, { t: "s", x: 0, y: dy + d.h / 2, s: n.w, n: id },
    { t: "s", x: -d.w / 2 - 6, y: dy + d.h / 2 - 9, s: "+", k: 1 }, { t: "s", x: d.w / 2 + 6, y: dy + d.h / 2 - 9, s: "−", k: 1 }, { t: "l", p: [-d.w / 2, dy + d.h / 2, bx, dy + d.h / 2, bx, top], a: 1 }];
  B.P.forEach(q => P.push(move(q, bx, top)));
  P.push({ t: "l", p: [bx + B.out, top + B.h, bx + B.out, m, L, m, L, 4, -4, 4], a: 1 }, { t: "l", p: [d.w / 2, dy + d.h / 2, e, dy + d.h / 2, e, m] });
  return { P, l: L, r: e, h: m, out: e };
}

// ---------- plošný strukturogram ----------
function flat(list, w, id = "") {
  const P = []; let y = 0;
  for (const [i, n] of list.entries()) {
    const at = id + i;
    if (typeof n === "string") for (const s of n.split("\n")) { P.push({ t: "r", x: 0, y, w, h: H, n: at }, { t: "s", x: 10, y: y + H / 2, s, l: 1, n: at }); y += H; }
    else if (n.w) {
      const b = flat(n.do, w - 26, at + "."), h = H + b.h + 5;
      P.push({ t: "r", x: 0, y, w, h }, { t: "r", x: 0, y, w, h: H, n: at, q: 1 }, { t: "s", x: 10, y: y + H / 2, s: "dokud " + n.w, l: 1, n: at }); b.P.forEach(q => P.push(move(q, 26, y + H))); y += h;
    } else {
      const a = w / 2, A = flat(n.y, a, at + "."), N = flat(n.n && n.n.length ? n.n : [""], w - a, at + "/"), h = Math.max(A.h, N.h), t = 40;
      P.push({ t: "r", x: 0, y, w, h: t + h }, { t: "l", p: [0, y, a, y + t, w, y] }, { t: "l", p: [0, y + t, w, y + t] }, { t: "s", x: a, y: y + 12, s: n.i, n: at }, { t: "s", x: 9, y: y + 29, s: "+" }, { t: "s", x: w - 9, y: y + 29, s: "−" }, { t: "l", p: [a, y + t, a, y + t + h] });
      A.P.forEach(q => P.push(move(q, 0, y + t))); N.P.filter(q => q.s !== "").forEach(q => P.push(move(q, a, y + t))); y += t + h;
    }
  }
  return { P, h: y };
}
const flatW = list => Math.max(...list.map(n => typeof n === "string" ? tw(n) + 22 : n.w ? Math.max(tw("dokud " + n.w) + 22, flatW(n.do) + 26) : Math.max(tw(n.i) + 60, 2 * Math.max(flatW(n.y), n.n && n.n.length ? flatW(n.n) : 40))));

// ---------- stromečkový strukturogram: * opakování, ○ výběr ----------
function tree(name, kids) {                            // { s: název, k: [děti], m: "*" | "o", c: podmínka }
  const kid = id => (n, i) => typeof n === "string" ? { s: n, k: [], n: id + i } : n.w ? { s: "Cyklus", k: [{ s: n.b || "Krok", m: "*", c: n.w, n: id + i, k: n.do.map(kid(id + i + ".")) }] } : { s: n.b || "Výběr", n: id + i, k: [...n.y.map((x, j) => ({ ...kid(id + i + ".")(x, j), m: "o", c: n.i })), ...(n.n || []).map((x, j) => ({ ...kid(id + i + "/")(x, j), m: "o", c: n.j || "jinak" }))] };
  const P = [], V = 34;
  const lay = (n, y) => {                              // vrátí šířku a střed, kreslí relativně k levému okraji
    const w = tw(n.s) + 14, below = n.c ? 16 : 0, kidsL = n.k.map(k => lay(k, y + H + V + below)); let x = 0; const gap = 9;
    const items = kidsL.map(k => { const o = { ...k, x }; x += k.w + gap; return o; }); const kw = Math.max(0, x - gap), cw = n.c ? tw(n.c) * .92 + 8 : 0, W = Math.max(w, kw, cw), kx = (W - kw) / 2, c = items.length ? kx + (items[0].x + items[0].c + items[items.length - 1].x + items[items.length - 1].c) / 2 : W / 2;
    const Q = [{ t: "r", x: c - w / 2, y, w, h: H, n: n.n }, { t: "s", x: c, y: y + H / 2, s: n.s, n: n.n }];
    if (n.m) Q.push({ t: "s", x: c + w / 2 + (n.m === "*" ? 1 : 0), y: y + (n.m === "*" ? -1 : 0), s: n.m === "*" ? "*" : "", k: 2 }, ...(n.m === "o" ? [{ t: "c", x: c + w / 2, y, r: 4.5, f: 1 }] : []));
    if (n.c) Q.push({ t: "s", x: c, y: y + H + 10, s: n.c, k: 1 });
    items.forEach(k => { const kc = kx + k.x + k.c, y0 = y + H + below, y1 = y + H + V + below; Q.push({ t: "l", p: [c, y0 + (below ? 3 : 0), c, y0 + V / 2, kc, y0 + V / 2, kc, y1] }); k.Q.forEach(q => Q.push(move(q, kx + k.x, 0))); });
    return { w: W, c, Q, h: Math.max(y + H + below, ...items.map(k => k.h)) };
  };
  const t = lay({ s: name, k: kids.map(kid("")) }, 0); P.push(...t.Q);
  return { P, w: t.w, h: t.h };
}

export function shapes(alg, kind) {
  const { name = "Algoritmus", list, plain } = Array.isArray(alg) ? { list: alg } : alg;
  let P, l = 0, r, h;
  if (kind === "ps") { r = Math.max(180, flatW(list)); ({ P, h } = flat(list, r)); }
  else if (kind === "ss") ({ P, w: r, h } = tree(name, list));
  else ({ P, l, r, h } = seq(list, !plain));
  return { P: P.map(q => move(q, 1.5 - l, 1.5 + (kind === "ss" ? 5 : 0))), w: r - l + (kind === "ss" ? 9 : 3), h: h + (kind === "ss" ? 8 : 3) };
}
const e = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const f = v => Math.round(v * 10) / 10;
export function svg(alg, kind = "vd", label = "", cur = null) {
  const { P, w, h } = shapes(alg, kind);
  const on = q => cur !== null && q.n === cur ? " now" : "";
  const one = q => {
    if (q.t === "l") return `<path d="M${q.p.map(f).join(" ")}"${q.a ? ' marker-end="url(#sip)"' : ""}/>`;
    if (q.t === "r") return `<rect class="b${q.q ? "q" : ""}${on(q)}" x="${f(q.x)}" y="${f(q.y)}" width="${f(q.w)}" height="${f(q.h)}"/>`;
    if (q.t === "d") return `<path d="M${f(q.x - q.w / 2)} ${f(q.y)} ${f(q.x)} ${f(q.y - q.h / 2)} ${f(q.x + q.w / 2)} ${f(q.y)} ${f(q.x)} ${f(q.y + q.h / 2)}Z" class="b${on(q)}"/>`;
    if (q.t === "c") return `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${q.r}"${q.f ? ' class="f"' : ""}/>`;
    const ls = q.s.split("\n");
    return ls.map((s, i) => `<text x="${f(q.x)}" y="${f(q.y + 4.2 + (i - (ls.length - 1) / 2) * 15)}" class="${q.l ? "l" : q.k ? "k" + q.k : ""}${on(q)}">${e(s)}</text>`).join("");
  };
  return `<svg class="alg" viewBox="0 0 ${f(w)} ${f(h)}" style="width:100%;max-width:${f(w)}px;min-width:${f(w * .74)}px" role="img" aria-label="${e(label || "Diagram algoritmu")}">${P.map(one).join("")}</svg>`;
}

// algoritmy, na které se odkazují zápisky: <figure class="fig" data-alg="mod:vd">
export const ALGS = {
  sekvence: ["Akce 1", "Akce 2", "Akce 3"],
  selekce: [{ i: "podmínka", y: ["Akce 1"], n: ["Akce 2"], b: "Selekce", j: "jinak" }],
  iterace: [{ w: "podmínka", do: ["Akce"] }],
  mod: { name: "Mod", list: ["Čti A, B", "MOD := A", { w: "MOD ≥ B", do: ["MOD := MOD − B"] }, "Piš MOD"] },
  div: { name: "Div", list: ["Čti A, B", "MOD := A\nDIV := 0", { w: "MOD ≥ B", do: ["MOD := MOD − B\nDIV := DIV + 1"] }, "Piš DIV, MOD"] },
  max: ["I := 2, MAX := P[1]", { w: "I ≤ 100", do: [{ i: "P[I] > MAX", y: ["MAX := P[I]"] }, "I := I + 1"] }, "Piš MAX"],
};
export const RUN = {
  mod: ({ A, B }) => { const o = [["0", { A, B }]]; let m = A; o.push(["1", { A, B, MOD: m }]); for (;;) { o.push(["2", { A, B, MOD: m }, `${m} ≥ ${B} ${m >= B ? "platí" : "neplatí, konec cyklu"}`]); if (m < B) break; m -= B; o.push(["2.0", { A, B, MOD: m }]); } o.push(["3", { A, B, MOD: m }, `výsledek ${m}`]); return o; },
  div: ({ A, B }) => { const o = [["0", { A, B }]]; let m = A, d = 0; o.push(["1", { A, B, MOD: m, DIV: d }]); for (;;) { o.push(["2", { A, B, MOD: m, DIV: d }, `${m} ≥ ${B} ${m >= B ? "platí" : "neplatí, konec cyklu"}`]); if (m < B) break; m -= B; d++; o.push(["2.0", { A, B, MOD: m, DIV: d }]); } o.push(["3", { A, B, MOD: m, DIV: d }, `${A} : ${B} = ${d}, zbytek ${m}`]); return o; },
};
export const algSvg = key => { const [k, kind] = key.split(":"); return ALGS[k] ? svg(ALGS[k], kind) : ""; };

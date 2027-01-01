// Zápisky do PDF (skutečný text, funguje offline). Samostatný soubor, appka si ho načte, až když ho někdo chce.
// Tisk přes prohlížeč nejde použít: v appce z plochy na iPhonu ani v Androidu nefunguje.
// Umí bloky ze zápisků: h3, p, p.hl, ul, ol, pre.code, table, .cmp, .grid2 a diagram [data-alg]. Interaktivní ukázky (data-w) vynechá.
import { jsPDF } from "jspdf/dist/jspdf.umd.min.js";
import { PDF_FONTS } from "../assets/pdf-fonts.js";
import { ALGS, shapes } from "./app/diagram.js";

export function make(subject, keys) {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  for (const [k, n, st] of [["r", "Inter", "normal"], ["b", "Inter", "bold"], ["m", "Mono", "normal"]]) { doc.addFileToVFS(k + ".ttf", PDF_FONTS[k]); doc.addFont(k + ".ttf", n, st); }
  const W = 210, H = 297, M = 18, CW = W - 2 * M, BOTTOM = H - 20, PT = .3528;
  const INK = "#1a1d23", MUTED = "#666d7a", LINE = "#dcdfe5", HEAD = "#c5c9d1", GOLD = "#8a5a00", RIB = "#1c5cc9", TINT = "#fdf1d6", SOFT = "#f3f4f7", AMB = "#d99a1c", HLB = "#e9f0fc", OK = "#0b6d40", BAD = "#b1271f";
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  let y = M;
  const lh = size => size * PT * 1.45;
  const font = (r, size) => { doc.setFont(r.m ? "Mono" : "Inter", r.b && !r.m ? "bold" : "normal"); doc.setFontSize(r.s ? size * .72 : r.m ? size * .94 : size); };
  const width = (t, r, size) => { font(r, size); return doc.getTextWidth(t); };
  const fill = c => doc.setFillColor(...rgb(c)), stroke = (c, w = .2) => { doc.setDrawColor(...rgb(c)); doc.setLineWidth(w); };
  const newPage = () => { doc.addPage(); y = M; };
  const need = h => { if (y + h > BOTTOM && y > M) { newPage(); return true; } return false; };

  // text s tučným, kódem a indexy → úseky se stylem
  function runs(node, st = {}, out = []) {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { const t = n.nodeValue.replace(/[ \t\r\n]+/g, " "); if (t) out.push({ t, ...st }); continue; }
      if (n.nodeType !== 1) continue; const tag = n.tagName;
      if (tag === "BR") out.push({ br: 1 }); else if (tag === "B" || tag === "STRONG") runs(n, { ...st, b: 1 }, out); else if (tag === "CODE") runs(n, { ...st, m: 1 }, out);
      else if (tag === "SUP") runs(n, { ...st, s: 1 }, out); else if (tag === "SUB") runs(n, { ...st, s: -1 }, out); else if (tag === "SMALL") { out.push({ br: 1 }); runs(n, { ...st, b: 0, c: MUTED }, out); } else runs(n, st, out);
    }
    return out;
  }
  // zalomení do řádků; pevná mezera drží pohromadě
  function wrap(rs, w, size) {
    const lines = [[]]; let x = 0; const brk = () => { lines.push([]); x = 0; }, put = (t, r) => { lines[lines.length - 1].push({ ...r, t, x }); x += width(t, r, size); };
    for (const r of rs) {
      if (r.br) { brk(); continue; }
      for (const tok of r.t.match(/[^ ]+ *| +/g) || []) {
        if (!x && !tok.trim()) continue; const ww = width(tok.trimEnd(), r, size);
        if (x + ww > w && x > 0 && !/^[,.;:)]/.test(tok)) brk();
        if (ww > w) { for (const ch of tok) { if (x + width(ch, r, size) > w) brk(); put(ch, r); } continue; }
        put(tok, r);
      }
    }
    return lines.filter((l, i) => l.length || i === 0);
  }
  const textH = (lines, size) => lines.length * lh(size);
  function draw(lines, x, top, size, color = INK) { lines.forEach((line, i) => { const base = top + i * lh(size) + size * PT * 1.06; for (const s of line) { font(s, size); doc.setTextColor(...rgb(s.c || color)); doc.text(s.t, x + s.x, base - (s.s > 0 ? size * PT * .34 : s.s < 0 ? -size * PT * .14 : 0)); } }); }

  const S = 10;
  const after = el => { let n = el.nextElementSibling; while (n && n.dataset.w) n = n.nextElementSibling; return n ? n.tagName === "TABLE" ? 34 : n.tagName === "PRE" ? 26 : n.nextElementSibling?.classList.contains("pr") ? 46 : 16 : 0; };   // nadpis nezůstane sám dole na stránce
  function chapter(name) {
    const lines = wrap([{ t: name, b: 1 }], CW - 9, 17); need(textH(lines, 17) + 40); if (y > M) y += 9;
    fill(RIB); doc.triangle(M, y, M + 4, y, M, y + 9, "F"); doc.triangle(M + 4, y, M + 4, y + 9, M, y + 9, "F"); fill("#ffffff"); doc.triangle(M, y + 9.1, M + 4, y + 9.1, M + 2, y + 7.2, "F");
    draw(lines, M + 8, y + .2, 17); y += Math.max(9, textH(lines, 17)) + 3.5;
  }
  function h3(el) { const l = wrap(runs(el, { b: 1 }), CW, 11.5); need(textH(l, 11.5) + after(el)); y += 2.6; draw(l, M, y, 11.5); y += textH(l, 11.5) + 1.2; }
  function para(el) {
    const poz = el.classList.contains("poz"), hl = poz || el.classList.contains("hl"), p = hl ? 3 : 0, l = wrap([...(poz ? [{ t: "Pozor. ", b: 1, c: GOLD }] : []), ...runs(el)], CW - 2 * p, S), h = textH(l, S); need(h + 2 * p + 1);
    if (hl) { fill(poz ? TINT : HLB); doc.roundedRect(M, y, CW, h + 2 * p - 1, 1.4, 1.4, "F"); fill(poz ? AMB : RIB); doc.rect(M, y, .9, h + 2 * p - 1, "F"); draw(l, M + p + .6, y + p - .5, S); y += h + 2 * p + 1; } else { draw(l, M, y, S); y += h + 1.6; }
  }
  function list(el) {
    [...el.children].forEach((li, i) => {
      if (li.classList.contains("hl")) return para(li);
      const l = wrap(runs(li), CW - 6, S), h = textH(l, S); need(h + 1);
      if (el.tagName === "OL") { font({ b: 1 }, S); doc.setTextColor(...rgb(GOLD)); doc.text(String(i + 1), M + .4, y + S * PT * 1.06); } else { stroke(RIB, .45); doc.line(M + .6, y + 2.7, M + 2.4, y + 2.7); }
      draw(l, M + 6, y, S); y += h + 1;
    }); y += 1;
  }
  function priklad(el) {                               // vyřešený příklad: vlevo co dělám, vpravo výpočet
    const t = wrap(runs(el.querySelector("strong"), { b: 1 }), CW - 8, S); need(textH(t, S) + 22); y += 1; const top = y, pg = doc.getNumberOfPages(); draw(t, M + 4, y, S); y += textH(t, S) + 1.4;
    for (const c of el.children) {
      if (c.tagName === "PRE") pre(c); else if (c.tagName === "TABLE") table(c); else if (c.tagName === "OL") for (const li of c.children) {
        const a = wrap(runs(li.querySelector("span")), 84, S), b = wrap([{ t: li.querySelector("code").textContent, m: 1, b: 0, c: li.classList.contains("v") ? OK : INK }], CW - 96, S), h = Math.max(textH(a, S), textH(b, S)); need(h + 1.2); draw(a, M + 4, y, S); draw(b, M + 92, y, S); y += h + 1.2;
      }
    }
    if (doc.getNumberOfPages() === pg && !el.querySelector("table,pre")) { stroke(RIB, .5); doc.line(M + .6, top + .4, M + .6, y - .6); } y += 2.6;
  }
  function tahak(el) { const t = wrap(runs(el.querySelector("strong"), { b: 1 }), CW, 11.5); need(textH(t, 11.5) + 30); y += 2; draw(t, M, y, 11.5); y += textH(t, 11.5) + 1.2; list(el.querySelector("ul")); }
  function pre(el) {
    const rows = el.textContent.replace(/^\n|\n$/g, "").split("\n"), size = 9, h = rows.length * lh(size) + 5; need(Math.min(h, BOTTOM - M));
    fill(SOFT); doc.roundedRect(M, y, CW, h, 1.6, 1.6, "F"); font({ m: 1 }, size); doc.setTextColor(...rgb(INK)); rows.forEach((r, i) => { font({ m: 1 }, size); doc.text(r.replace(/\t/g, "  "), M + 4, y + 2.2 + i * lh(size) + size * PT * 1.06); }); y += h + 2.6;
  }
  function pairs(el, box) {                            // .cmp = dva rámečky vedle sebe, .grid2 = dvojice ve sloupcích
    const gap = 4, pad = box ? 3 : 0, w = (CW - gap) / 2, it = [...el.children], size = 9.5;
    for (let i = 0; i < it.length; i += 2) {
      const c = [it[i], it[i + 1]].filter(Boolean).map(d => { const col = d.classList.contains("yes") ? OK : d.classList.contains("no") ? BAD : INK, t = box ? wrap(runs(d.querySelector("strong"), { b: 1, c: col }), w - 2 * pad, 10) : [], ps = (box ? [...d.querySelectorAll("p")] : [d]).map(p => wrap(runs(p), w - 2 * pad, size)); return { t, ps, h: textH(t, 10) + ps.reduce((a, p) => a + textH(p, size) + .8, 0) + 2 * pad }; }), h = Math.max(...c.map(x => x.h)) + (box ? 0 : 1.4);
      need(h + 2); c.forEach((b, j) => { const x = M + j * (w + gap); let t = y + pad; if (box) { fill(SOFT); doc.roundedRect(x, y, w, h, 1.6, 1.6, "F"); draw(b.t, x + pad, t, 10); t += textH(b.t, 10) + .4; } for (const p of b.ps) { draw(p, x + pad, t, size); t += textH(p, size) + .8; } });
      if (!box) { stroke(LINE); doc.line(M, y + h, M + CW, y + h); } y += h + (box ? 2.6 : 1);
    }
  }
  function table(el) {
    const size = 9.3, px = 1.8, py = 1.35, rows = [...el.rows], occ = [], cells = [];
    rows.forEach((tr, r) => {
      let c = 0; occ[r] ||= [];
      for (const td of tr.cells) {
        while (occ[r][c]) c++; const rs = td.rowSpan || 1; for (let i = 0; i < rs; i++) (occ[r + i] ||= [])[c] = 1;
        const head = td.tagName === "TH", first = c === 0, col = head ? MUTED : tr.classList.contains("r") ? BAD : tr.classList.contains("g") && first ? OK : undefined;
        cells.push({ r, c, rs, head, rr: runs(td, { b: head || first ? 1 : 0, c: col }) }); c++;
      }
    });
    const n = Math.max(...cells.map(c => c.c)) + 1, mx = Array(n).fill(0), mn = Array(n).fill(0);
    for (const q of cells) { let line = 0; for (const x of q.rr) { if (x.br) { mx[q.c] = Math.max(mx[q.c], line); line = 0; continue; } line += width(x.t, x, size); for (const w of x.t.split(" ")) mn[q.c] = Math.max(mn[q.c], width(w, x, size)); } mx[q.c] = Math.max(mx[q.c], line); }
    const inner = CW - 2 * px * n, a = mn.reduce((x, v) => x + v, 0), b = mx.reduce((x, v) => x + v, 0), cols = b <= inner ? mx.map(v => v + (inner - b) / n) : mx.map((v, i) => mn[i] + (v - mn[i]) * Math.max(0, inner - a) / Math.max(.01, b - a)), xs = [M]; cols.forEach((w, i) => xs.push(xs[i] + w + 2 * px));
    const hs = rows.map(() => 0); for (const q of cells) { q.l = wrap(q.rr, xs[q.c + 1] - xs[q.c] - 2 * px, size); q.h = textH(q.l, size) + 2 * py; if (q.rs === 1) hs[q.r] = Math.max(hs[q.r], q.h); }
    for (const q of cells.filter(q => q.rs > 1)) { const have = hs.slice(q.r, q.r + q.rs).reduce((x, v) => x + v, 0); if (have < q.h) hs[q.r + q.rs - 1] += q.h - have; }
    const row = (r, top) => {
      for (const q of cells.filter(q => q.r === r)) { const full = hs.slice(r, r + q.rs).reduce((x, v) => x + v, 0); draw(q.l, xs[q.c] + (q.c ? px : 0), top + (q.rs > 1 ? (full - textH(q.l, size)) / 2 : py), size); }
      const last = r === rows.length - 1; stroke(cells.some(q => q.r === r && q.head) ? HEAD : LINE, last ? .2 : .2); for (let c = 0; c < n; c++) { const o = cells.find(x => x.c === c && x.r <= r && r < x.r + x.rs); if (!o || r === o.r + o.rs - 1) doc.line(xs[c], top + hs[r], xs[c + 1], top + hs[r]); }
    };
    const header = cells.some(q => q.r === 0 && q.head); need(hs[0] + (hs[1] || 0) + (hs[2] || 0)); y += .6; let r = 0;
    while (r < rows.length) {
      let end = r; for (let i = r; i <= end; i++) for (const q of cells) if (q.r === i && q.rs > 1) end = Math.max(end, i + q.rs - 1);       // řádky spojené buňkou se nedělí mezi stránky
      const h = hs.slice(r, end + 1).reduce((x, v) => x + v, 0); if (y + h > BOTTOM) { newPage(); if (header && r) { row(0, y); y += hs[0]; } }
      for (let i = r; i <= end; i++) { row(i, y); y += hs[i]; } r = end + 1;
    }
    y += 3;
  }
  function figure(key) {
    const [k, kind] = key.split(":"); if (!ALGS[k]) return; const { P, w, h } = shapes(ALGS[k], kind), z = Math.min(.24, CW / w), x0 = M + (CW - w * z) / 2; need(h * z + 4);
    const X = v => x0 + v * z, Y = v => y + v * z; stroke(MUTED, .25); const poly = p => { for (let i = 0; i + 3 < p.length; i += 2) doc.line(X(p[i]), Y(p[i + 1]), X(p[i + 2]), Y(p[i + 3])); };
    for (const q of P) {
      if (q.t === "l") { poly(q.p); if (q.a) { const n = q.p.length, [ax, ay, bx, by] = q.p.slice(n - 4), d = Math.atan2(by - ay, bx - ax), t = 7; fill(MUTED); doc.triangle(X(bx), Y(by), X(bx - t * Math.cos(d - .42)), Y(by - t * Math.sin(d - .42)), X(bx - t * Math.cos(d + .42)), Y(by - t * Math.sin(d + .42)), "F"); } }
      else if (q.t === "r" && !q.q) doc.rect(X(q.x), Y(q.y), q.w * z, q.h * z); else if (q.t === "c") doc.circle(X(q.x), Y(q.y), q.r * z);
      else if (q.t === "d") poly([q.x - q.w / 2, q.y, q.x, q.y - q.h / 2, q.x + q.w / 2, q.y, q.x, q.y + q.h / 2, q.x - q.w / 2, q.y]);
      else if (q.t === "s") { doc.setFont("Mono", "normal"); doc.setFontSize(12 * z / PT); doc.setTextColor(...rgb(q.k ? MUTED : INK)); const ls = q.s.split("\n"); ls.forEach((t, i) => doc.text(t, X(q.x), Y(q.y + 4.2 + (i - (ls.length - 1) / 2) * 15), { align: q.l ? "left" : "center" })); }
    }
    y += h * z + 4;
  }

  // ---------- titulek a kapitoly ----------
  const all = Object.keys(subject.topics);
  doc.setProperties({ title: `${subject.name}, zápisky`, creator: "Biflovna" });
  const title = wrap([{ t: subject.name, b: 1 }], CW, 24); draw(title, M, y, 24); y += textH(title, 24) + 1;
  draw(wrap([{ t: [subject.teacher, keys.length === all.length ? "" : `${keys.length} z ${all.length} kapitol`].filter(Boolean).join(", ") || " " }], CW, 10), M, y, 10, MUTED); y += 6;
  const tpl = document.createElement("template"); tpl.innerHTML = subject.learn;
  for (const k of keys) {
    const card = tpl.content.getElementById("L-" + k); if (!card) continue;
    chapter(subject.topics[k].n);
    for (const el of card.children) {
      const t = el.tagName, c = el.classList;
      if (t === "H2" || el.dataset.w || c.contains("uk")) continue;
      if (el.dataset.alg) figure(el.dataset.alg); else if (t === "H3") h3(el); else if (t === "P") para(el); else if (t === "UL" || t === "OL") list(el); else if (t === "PRE") pre(el); else if (t === "TABLE") table(el); else if (c.contains("cmp")) pairs(el, 1); else if (c.contains("grid2")) pairs(el, 0); else if (c.contains("pr")) priklad(el); else if (c.contains("tahak")) tahak(el);
      else throw new Error("PDF nezná blok " + t + "." + el.className);
    }
  }
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) { doc.setPage(i); font({}, 8.5); doc.setTextColor(...rgb(MUTED)); doc.text(subject.name, M, H - 10); doc.text(`${i} z ${pages}`, W - M, H - 10, { align: "right" }); }
  return doc;
}

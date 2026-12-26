// Snímky appky. node snimky.mjs <výstup.png> <phone|small|light|desk|desklight> [názvy obrazovek nebo k:<kapitola>[:<posun>] u:<kapitola>…]
import path from "node:path";
import { ROOT, serve, browser, sheet, PHONE, DESKTOP } from "./prohlizec.mjs";
const [out, mode = "phone", ...only] = process.argv.slice(2);
const s = await serve(process.env.UKAZKA ? path.join(ROOT, "dist", "ukazka") : undefined);
const desk = mode.startsWith("desk"), light = mode.includes("light");
const br = await browser(desk ? "edge" : "webkit");
const cxo = desk ? { ...DESKTOP, viewport: { width: 1280, height: 820 } } : mode === "small" ? { ...PHONE, viewport: { width: 320, height: 640 } } : PHONE;
const seed = light => {
  if (light) localStorage.setItem("biflovna.theme", '"light"');
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  for (const S of window.__biflovna.SUBJECTS) { const st = {}; let i = 0; const ks = Object.keys(S.topics); for (const e of S.pool) { i++; const r = (i * 7919) % 100, lim = 95 - ks.indexOf(e.t) * 3.4; if (r < lim) st[e.key] = { s: 2, c: r % 5 ? 2 : 1, w: r % 5 ? 0 : 1, d: day - 2 }; } localStorage.setItem("biflovna.v1." + S.id, JSON.stringify({ stats: st, off: [] })); localStorage.setItem("biflovna.days." + S.id, JSON.stringify(Object.fromEntries([14, 40, 0, 22, 61, 35, 28].map((n, i) => [day - 6 + i, n])))); }
  const d = Date.now(); for (const id of ["pt", "upcs"]) localStorage.setItem("biflovna.hist." + id, JSON.stringify([60, 55, 70, 65, 75, 80, 70, 85].map((p, i) => ({ d: d - (9 - i) * 7e7, n: 20, s: p / 5, e: i === 5 ? 1 : 0, t: i === 5 ? 740 : 0 }))));
  localStorage.setItem("biflovna.last", JSON.stringify({ s: "pt", h: "#/s/pt/learn/cel", n: "Celá čísla v počítači" })); localStorage.setItem("biflovna.read.pt", '"cel"');
};
const wait = (pg, ms) => pg.waitForTimeout(ms);
const run = (id, keys, opt = "{}") => async pg => { await pg.evaluate(([id, keys, opt]) => { const b = window.__biflovna, S = b.SUBJECTS.find(x => x.id === id), l = keys.map(k => S.pool.find(e => e.key.includes(k))).filter(Boolean); while (l.length < 12) l.push(S.pool[(l.length * 13) % S.pool.length]); b.test.start(S, l, JSON.parse(opt)); }, [id, keys, opt]); await pg.waitForSelector("#act .btn"); };
const fillIn = right => async pg => { await pg.evaluate(right => { const T = window.__biflovna.test.T, it = T.items[0]; it.fill.forEach((f, j) => { const ok = right || j === 0; if (f.opts) { const v = ok ? f.ok : f.opts.find(o => o !== f.ok); document.querySelector(`[data-do=fopt][data-j="${j}"][data-v="${v}"]`).click(); } else { const i = document.querySelector("#f" + j); i.value = ok ? f.ok : "1F"; i.dispatchEvent(new Event("input", { bubbles: true })); } }); }, right); };
const go = sel => pg => pg.evaluate(q => document.querySelector(q).click(), sel);
const scroll = y => async pg => { await pg.evaluate(v => scrollTo(0, v), y); await wait(pg, 300); };
const all = {
  uvod: ["#/"], prvni: ["#/", null, "bez"], predmet: ["#/s/pt"], predmet2: ["#/s/pt", scroll(560)], predmet0: ["#/s/pt", null, "bez"], sit: ["#/s/upcs"], konec: ["#/s/upcs", scroll(1e6)],
  volby: ["#/s/pt", async pg => { await go("[data-do=opts]")(pg); await wait(pg, 450); }], postup: ["#/s/pt", async pg => { await go("[data-do=progress]")(pg); await wait(pg, 450); }],
  otazka: ["#/s/pt", run("pt", ["rek|"])], spravne: ["#/s/pt", async pg => { await run("pt", ["rek|"])(pg); await pg.evaluate(() => { const it = window.__biflovna.test.T.items[0]; window.__biflovna.test.pick(window.__biflovna.SUBJECTS.find(x => x.id === "pt"), it.ci); }); await wait(pg, 500); }],
  spatne: ["#/s/pt", async pg => { await run("pt", ["ope|"])(pg); await pg.evaluate(() => { const it = window.__biflovna.test.T.items[0]; window.__biflovna.test.pick(window.__biflovna.SUBJECTS.find(x => x.id === "pt"), (it.ci + 1) % 4); }); await wait(pg, 500); }],
  vpis: ["#/s/pt", run("pt", ["gen:c-soucet"])], vpisok: ["#/s/pt", async pg => { await run("pt", ["gen:c-soucet"])(pg); await fillIn(true)(pg); await go("[data-do=check]")(pg); await wait(pg, 500); }],
  vpisno: ["#/s/pt", async pg => { await run("pt", ["gen:c-soucet"])(pg); await fillIn(false)(pg); await go("[data-do=check]")(pg); await wait(pg, 500); }], diagram: ["#/s/pt", run("pt", ["gen:a-diagram"])], plosny: ["#/s/pt", run("pt", ["gen:a-cteni"])], zkouska: ["#/s/pt", async pg => { await run("pt", ["ope|"], '{"exam":true}')(pg); await go(".opt:nth-child(2)")(pg); }],
  vysledek: ["#/s/pt", async pg => { await run("pt", ["ope|", "gen:c-soucet", "gen:c-zapis"])(pg); await pg.evaluate(() => { const b = window.__biflovna, S = b.SUBJECTS.find(x => x.id === "pt"); for (let i = 0; i < 12; i++) { const it = b.test.T.items[i]; if (it.fill) { it.fill.forEach((f, j) => b.test.typed(S, j, i % 3 === 1 ? "12" : f.ok)); b.test.check(S); } else b.test.pick(S, i % 4 ? it.ci : (it.ci + 1) % 4); b.test.step(S, 1); } }); await wait(pg, 400); }], vysledek2: null,
  hledat: ["#/s/upcs", async pg => { await pg.fill("#lq", "smerov"); await wait(pg, 300); await scroll(330)(pg); }], nastaveni: ["#/nastaveni"], seminar: ["#/s/upcs/sem/9"], pdf: ["#/s/pt", async pg => { await go("[data-do=pdf]")(pg); await wait(pg, 450); }],
};
all.vysledek2 = ["#/s/pt", async pg => { await all.vysledek[1](pg); await scroll(700)(pg); }];
const names = only.length ? only : ["uvod", "predmet", "volby", "vpis"];
const shots = await Promise.all(names.map(async n => {
  const m = n.match(/^([ku]):(\w+)(?::(\w+))?$/);
  const [hash, act, bare] = m ? [`#/s/${m[1] === "k" ? "pt" : "upcs"}/learn/${m[2]}`, m[3] ? scroll(+m[3]) : null] : all[n], cx = await br.newContext(cxo), pg = await cx.newPage(), errs = [];
  pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/version\.json|ERR_|CORS|Failed to load|access control/i.test(m.text())) errs.push(m.text()); });
  await pg.route(/^https:/, r => r.abort());
  await pg.goto(s.url); if (!bare) await pg.evaluate(seed, light); else if (light) await pg.evaluate(() => localStorage.setItem("biflovna.theme", '"light"'));
  await pg.evaluate(() => { document.getElementById("boot")?.remove(); localStorage.setItem("biflovna.at", Date.now()); });
  await pg.goto(s.url + "?1" + hash); await wait(pg, 400);
  if (act) await act(pg); await wait(pg, 350);
  const ow = await pg.evaluate(() => { const o = document.documentElement.scrollWidth - innerWidth; if (o <= 0) return ""; const w = [...document.querySelectorAll("#view *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".tw,.code,.wcode,.scr,.hero,.wseg,.ftab,.qfig,.fig")).slice(0, 3).map(e => e.tagName + "." + (e.className.baseVal ?? e.className)); return `přesah ${o}: ${w.join(", ")}`; });
  const buf = await pg.screenshot({ fullPage: !!(m && !m[3]) }); await cx.close();
  if (errs.length || ow) console.log(n, ow, [...new Set(errs)].join(" | "));
  return { name: n, buf };
}));
console.log(await sheet(br, shots, path.join(ROOT, "_pomocne", "vzhled", out), { cols: desk ? Math.min(2, names.length) : Math.min(4, names.length), w: desk ? 960 : 390 }));
await br.close(); s.close();

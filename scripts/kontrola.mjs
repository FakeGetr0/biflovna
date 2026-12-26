// Kontrola sestavené appky (dist/www) v prohlížeči bez okna: všechny obrazovky, ukázky, testy, zkouška, záloha, PDF, aktualizace, načítání.
// Spuštění: node scripts/build-web.mjs && node scripts/kontrola.mjs        (asi minuta, části běží zároveň)
import fs from "node:fs";
import path from "node:path";
import { ROOT, serve, browser, PHONE, DESKTOP } from "./prohlizec.mjs";

const s = await serve(), T0 = Date.now(), errs = [], done = [];
const fail = (where, what) => { errs.push(`${where}: ${what}`); };
const [wk, ed] = await Promise.all([browser("webkit"), browser("edge")]);
const NOISE = /version\.json|subjects\.json|ERR_|CORS|Failed to load|access control|Not allowed to request/i;

async function open(br, opts, { theme = "", boot = false, route = null, name }) {
  const cx = await br.newContext(opts), pg = await cx.newPage();
  pg.on("pageerror", e => fail(name, "chyba JS " + e.message + (e.stack || "").split("\n").slice(0, 2).join(" ").slice(0, 160)));
  pg.on("console", m => { if (m.type() === "error" && !NOISE.test(m.text())) fail(name, "konzole " + m.text().slice(0, 200)); });
  if (route) await pg.route(/^https:/, route); else await pg.route(/^https:/, r => r.abort());
  await pg.addInitScript(([theme, boot]) => { if (!boot) localStorage.setItem("biflovna.at", Date.now()); if (theme) localStorage.setItem("biflovna.theme", JSON.stringify(theme)); }, [theme, boot]);
  await pg.goto(s.url);
  await pg.waitForFunction(() => window.__biflovna && document.querySelector("#view").children.length);
  return { cx, pg };
}
// věci, které nesmí být na žádné obrazovce
const LOOK = () => {
  const o = [], de = document.documentElement, ow = de.scrollWidth - innerWidth;
  if (ow > 0) o.push(`přesah ${ow} px: ` + [...document.querySelectorAll("#view *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".tw,.code,.wcode,.scr,.hero,.wseg,.ftab,.qfig,.fig,svg")).slice(0, 3).map(e => e.tagName + "." + e.className).join(", "));
  const t = document.querySelector("#view").innerText; const m = t.match(/undefined|NaN|\[object|\bnull\b/); if (m) o.push("v textu je " + m[0] + ": " + t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\n/g, " "));
  for (const b of document.querySelectorAll("#view button,#view a,#act button")) { const r = b.getBoundingClientRect(); if (!r.width || !r.height || b.closest("svg")) continue; if (!(b.textContent.trim() || b.getAttribute("aria-label"))) o.push("tlačítko bez jména: " + b.outerHTML.slice(0, 80)); if (b.scrollWidth > b.clientWidth + 2 && getComputedStyle(b).overflow !== "hidden" && !b.closest(".wseg")) o.push("text se nevejde do tlačítka: " + b.textContent.trim().slice(0, 40)); }
  for (const i of document.images) if (i.closest("#view") && i.complete && !i.naturalWidth && i.src) o.push("obrázek se nenačetl: " + i.getAttribute("src"));
  return o;
};

// ---------- 1. obrazovky a ukázky ----------
async function screens(br, opts, name, theme) {
  const { cx, pg } = await open(br, opts, { theme, name });
  const list = await pg.evaluate(() => { const o = ["#/", "#/nastaveni"]; for (const S of window.__biflovna.SUBJECTS) { o.push(`#/s/${S.id}`); S.chapters.forEach(c => o.push(`#/s/${S.id}/learn/${c.k}`)); (S.seminars || []).forEach(m => o.push(`#/s/${S.id}/sem/${m.n}`)); } return o; });
  let widgets = 0, clicks = 0;
  for (const h of list) {
    await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(25);
    if (/sem\//.test(h)) await pg.waitForFunction(() => [...document.images].filter(i => i.closest("#view") && i.getBoundingClientRect().top < innerHeight).every(i => i.complete)).catch(() => {});
    for (const e of await pg.evaluate(LOOK)) fail(`${name} ${h}`, e);
    if (!/learn/.test(h)) continue;
    const r = await pg.evaluate(async seed => {       // naslepo, ale pokaždé stejně: tlačítka i posuvníky
      const o = []; let x = seed, n = 0; const rnd = k => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x % k; }, tick = () => new Promise(r => requestAnimationFrame(() => r()));
      const ws = [...document.querySelectorAll(".w")];
      for (const w of ws) for (let i = 0; i < 45; i++) {
        const id = w.dataset.w, bs = [...w.querySelectorAll("[data-a]")].filter(b => !b.disabled), rs = [...w.querySelectorAll("input[type=range]")]; if (!bs.length && !rs.length) { o.push(id + ": nejde na nic klepnout"); break; }
        const k = rnd(bs.length + rs.length * 2);
        if (k < bs.length) bs[k].dispatchEvent(new MouseEvent("click", { bubbles: true })); else { const r = rs[(k - bs.length) % rs.length]; r.value = [r.min, r.max, +r.min + rnd(+r.max - +r.min + 1)][rnd(3)]; r.dispatchEvent(new Event("input", { bubbles: true })); }
        n++; await tick(); if (i % 9 === 0) await tick();
        const t = w.innerText + w.innerHTML.replace(/<[^>]*(style|d|x|y|transform|cx|cy|width|points|viewBox)="[^"]*NaN[^>]*>/, " NaN(kresba) "), m = t.match(/undefined|NaN(\(kresba\))?|\[object|Infinity/); if (m) { o.push(`${id}: ${m[0]} po ${i + 1}. kroku`); break; }
        if (w.scrollWidth > w.clientWidth + 1) { o.push(`${id}: obsah přeteče o ${w.scrollWidth - w.clientWidth} px`); break; }
      }
      return { o: [...new Set(o)], w: ws.length, n };
    }, 7 + h.length);
    widgets += r.w; clicks += r.n; for (const e of r.o) fail(`${name} ${h}`, e);
    for (const e of await pg.evaluate(LOOK)) fail(`${name} ${h} po hraní`, e);
  }
  done.push(`${name}: ${list.length} obrazovek, ${widgets} ukázek, ${clicks} klepnutí`); await cx.close();
}

// ---------- 2. test ze všech otázek, zkouška, návraty ----------
async function tests(br, opts, name) {
  const { cx, pg } = await open(br, opts, { name });
  for (const id of await pg.evaluate(() => window.__biflovna.SUBJECTS.map(s => s.id))) {
    const r = await pg.evaluate(async id => {
      const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === id), $ = q => document.querySelector(q), o = [], tick = () => new Promise(r => setTimeout(r, 0));
      B.test.start(S, S.pool); await tick(); await tick(); const T = B.test.T, n = T.items.length; let want = 0;
      for (let i = 0; i < n; i++) {
        const it = T.items[i], right = i % 3 !== 1; if (right) want++;
        if (document.documentElement.scrollWidth > innerWidth) o.push("přesah u otázky " + it.key);
        if (it.fill) {
          it.fill.forEach((f, j) => { const v = right ? (f.k === "hex" ? f.ok.toLowerCase() : f.ok) : f.opts ? f.opts.find(x => x !== f.ok) : f.k === "chr" ? "~" : "99999"; if (f.opts) $(`[data-do=fopt][data-j="${j}"][data-v="${v}"]`).click(); else { const e = $("#f" + j); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); } });
          if (!/Zkontrolovat/.test($("#act").textContent)) o.push("chybí Zkontrolovat u " + it.key); $("#act [data-do=check]").click();
        } else { if ($("#act [data-do=next]:not(:disabled)")) o.push("jde přeskočit otázku bez odpovědi " + it.key); document.querySelectorAll(".opt")[right ? it.ci : (it.ci + 1) % 4].click(); }
        const fb = $(".fb"); if (!fb) o.push("chybí vyhodnocení u " + it.key); else if (fb.classList.contains("ok") !== right) o.push("špatné vyhodnocení u " + it.key);
        if (/undefined|NaN/.test($("#view").innerText)) o.push("undefined u " + it.key);
        $("#act [data-do=next]").click(); if (i % 40 === 0) await tick();
      }
      await tick(); await tick();
      if (!/\/result$/.test(location.hash)) o.push("po testu nejsem na výsledku, ale na " + location.hash);
      if (B.test.score() !== want) o.push(`skóre ${B.test.score()}, čekám ${want}`);
      if (!$("#view").innerText.includes(`${want} z ${n} správně`)) o.push("výsledek neukazuje " + want);
      const st = JSON.parse(localStorage.getItem("biflovna.v1." + id)).stats; if (Object.keys(st).length !== S.pool.length) o.push(`statistiky mají ${Object.keys(st).length} záznamů z ${S.pool.length}`);
      $("[data-do=retry]").click(); await tick(); await tick(); if (B.test.T.items.length !== n - want) o.push(`opakování chyb má ${B.test.T.items.length} otázek, čekám ${n - want}`);
      B.test.drop(); location.hash = "#/s/" + id; await tick(); await tick();
      return { o, n };
    }, id);
    for (const e of [...new Set(r.o)].slice(0, 12)) fail(`${name} test ${id}`, e); done.push(`${name}: test ${id} ze všech ${r.n} otázek`);
  }
  // rozdělaný test přežije zavření appky, i rozepsané pole
  await pg.evaluate(() => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); B.test.start(S, S.pool.filter(e => e.g).slice(0, 6)); }); await pg.waitForSelector("#f0");
  await pg.fill("#f0", "12"); await pg.goto(s.url + "?znovu#/s/pt/test"); await pg.waitForSelector("#f0"); if (await pg.inputValue("#f0") !== "12") fail(name, "rozepsaná odpověď se po znovuotevření ztratila");
  await pg.goto(s.url + "?znovu2"); await pg.waitForSelector(".cont"); if (!/Test, 0 z 6/.test(await pg.innerText(".cont"))) fail(name, "úvod nenabízí pokračování v testu");
  await pg.click(".cont"); await pg.waitForSelector("#f0"); await pg.click("[data-do=quit]"); await pg.waitForFunction(() => location.hash === "#/s/pt"); if (await pg.evaluate(() => localStorage.getItem("biflovna.run"))) fail(name, "ukončený test zůstal uložený");
  // zkouška: odpovědi jdou měnit, nic se neprozradí, odevzdání se ptá, čas ji odevzdá sám
  await pg.evaluate(() => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); B.test.setMode({ per: 30 }); B.test.start(S, [...S.pool.filter(e => !e.g).slice(0, 3), S.pool.find(e => e.g === "c-soucet")], { exam: true }); }); await pg.waitForSelector(".opt");
  if (!/^\d+:\d\d$/.test(await pg.innerText("#qClock"))) fail(name, "zkouška neukazuje čas");
  await pg.click(".opt >> nth=1"); await pg.click(".opt >> nth=2"); if (await pg.locator(".fb").count()) fail(name, "zkouška prozradila odpověď"); if (await pg.locator('.opt[aria-pressed="true"]').count() !== 1) fail(name, "ve zkoušce má být vybraná právě jedna odpověď");
  for (let i = 0; i < 3; i++) await pg.click("[data-do=next]"); await pg.fill("#f0", "EA"); await pg.click("[data-do=next]"); await pg.waitForSelector("#dlg[open]");
  if (!/2 otázky/.test(await pg.innerText("#dlgP"))) fail(name, "dotaz před odevzdáním: " + await pg.innerText("#dlgP")); await pg.click("#dlgNo");
  await pg.evaluate(() => { window.__biflovna.test.T.end = Date.now() + 700; }); await pg.waitForFunction(() => /result$/.test(location.hash), null, { timeout: 5000 }).catch(() => fail(name, "po vypršení času se zkouška neodevzdala"));
  for (const e of await pg.evaluate(LOOK)) fail(name + " výsledek zkoušky", e);
  // nastavení testu: počet, druhy, kapitoly
  await pg.evaluate(() => { location.hash = "#/s/pt"; }); await pg.waitForSelector("[data-do=opts]"); await pg.click("[data-do=opts]"); await pg.waitForSelector("#sheet[open]");
  await pg.click('[data-do=what][data-v=gen]'); await pg.click('[data-do="topic-g"][data-v="2"]'); await pg.click('[data-do="topic-g"][data-v="3"]'); await pg.waitForTimeout(350); await pg.click("[data-do=sheet-x]"); await pg.waitForFunction(() => !document.querySelector("#sheet").open);
  const lab = await pg.innerText("[data-do=start]"); await pg.click("[data-do=start]"); await pg.waitForSelector("#act button"); const only = await pg.evaluate(() => window.__biflovna.test.T.items.every(x => /gen:/.test(x.key) && ["sou", "spo", "for", "boo", "ham", "ins", "cel", "ope", "flo"].includes(x.t))); if (!only || !/2\d otáz|20/.test(lab)) fail(name, `nastavení testu se nepoužilo (${lab.trim()})`);
  await pg.evaluate(() => { window.__biflovna.test.drop(); window.__biflovna.test.setMode({ what: "all", per: 0 }); location.hash = "#/s/pt"; }); await pg.waitForSelector(".over");
  await pg.click("[data-do=progress]"); await pg.waitForSelector("#sheet[open]"); if (!/Jak ti to jde/.test(await pg.innerText("#sheet"))) fail(name, "okno s vývojem se neotevřelo"); await pg.waitForTimeout(350); await pg.click("[data-do=sheet-x]");
  await cx.close();
}

// ---------- 3. klávesnice, hledání, záloha, mazání, PDF ----------
async function tools(br, opts, name) {
  const { cx, pg } = await open(br, { ...opts, acceptDownloads: true }, { name });
  await pg.evaluate(() => { location.hash = "#/s/upcs"; }); await pg.waitForSelector("#lq"); await pg.keyboard.press("/"); await pg.keyboard.type("směrov"); await pg.waitForSelector(".hit"); await pg.click(".hit >> nth=0"); await pg.waitForSelector("mark[data-hit]").catch(() => fail(name, "nález se v kapitole nezvýraznil"));
  await pg.evaluate(() => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); B.test.start(S, [S.pool.find(e => e.g === "c-soucet"), ...S.pool.filter(e => !e.g).slice(0, 2)]); }); await pg.waitForSelector("#f0"); await pg.waitForTimeout(80);
  if (await pg.evaluate(() => document.activeElement.id) !== "f0") fail(name, "první pole nemá kurzor");
  const ok = await pg.evaluate(() => window.__biflovna.test.T.items[0].fill.map(f => f.ok)); await pg.keyboard.type(ok[0].toLowerCase()); await pg.keyboard.press("Enter"); await pg.keyboard.type("0" + ok[1]); await pg.click(`[data-do=fopt][data-v="${ok[2]}"]`); await pg.focus("#f1"); await pg.keyboard.press("Enter"); await pg.waitForSelector(".fb.ok").catch(() => fail(name, "vpis z klávesnice nevyšel jako správný")); if (!/bez nul na začátku/.test(await pg.innerText(".fb"))) fail(name, "chybí upozornění na nuly na začátku");
  await pg.keyboard.press("Enter"); await pg.waitForSelector(".opt"); await pg.keyboard.press("b"); await pg.waitForSelector(".fb"); await pg.keyboard.press("ArrowRight"); await pg.keyboard.press("4"); await pg.waitForSelector(".fb"); await pg.keyboard.press("Enter"); await pg.waitForFunction(() => /result$/.test(location.hash)).catch(() => fail(name, "test z klávesnice nedošel na výsledek"));
  // záloha a zpátky
  await pg.evaluate(() => { location.hash = "#/nastaveni"; }); await pg.waitForSelector("[data-do=backup]"); const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("[data-do=backup]")]); const f = path.join(ROOT, "_pomocne", "zaloha-kontrola.json"); await dl.saveAs(f); const before = await pg.evaluate(() => localStorage.getItem("biflovna.v1.pt"));
  await pg.click('[data-do=wipe][data-id=pt]'); await pg.click("#dlgOk"); await pg.waitForFunction(() => JSON.parse(localStorage.getItem("biflovna.v1.pt")).stats && !Object.keys(JSON.parse(localStorage.getItem("biflovna.v1.pt")).stats).length); await pg.setInputFiles("#impFile", f); await pg.click("#dlgOk"); await pg.waitForFunction(b => localStorage.getItem("biflovna.v1.pt") === b, before, { timeout: 4000 }).catch(() => fail(name, "záloha nevrátila statistiky")); fs.rmSync(f);
  // vzhled a písmo
  await pg.click('[data-do=theme][data-v=light]'); if (await pg.evaluate(() => document.documentElement.dataset.theme) !== "light") fail(name, "světlý vzhled se nezapnul"); await pg.click('[data-do=font][data-v="17"]'); if (await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--fs")) !== "17px") fail(name, "velikost písma se nezměnila");
  for (const id of ["pt", "upcs"]) {
    const r = await pg.evaluate(async id => { location.hash = "#/s/" + id; await new Promise(r => setTimeout(r, 60)); document.querySelector("[data-do=pdf]").click(); for (let i = 0; i < 100 && !window.BiflovnaPdf; i++) await new Promise(r => setTimeout(r, 40)); const S = window.__biflovna.SUBJECTS.find(x => x.id === id), t = performance.now(), d = window.BiflovnaPdf.make(S, S.chapters.map(c => c.k)); const b = d.output("datauristring"); document.querySelector("#sheet").close(); return { n: d.getNumberOfPages(), ms: Math.round(performance.now() - t), b: b.slice(b.indexOf(",") + 1) }; }, id);
    const out = path.join(ROOT, "_pomocne", "vzhled", `zapisky-${id}.pdf`); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, Buffer.from(r.b, "base64")); if (r.n < 5) fail(name, `PDF ${id} má jen ${r.n} stran`); done.push(`${name}: PDF ${id} ${r.n} stran, ${Math.round(r.b.length * .75 / 1024)} KB, ${r.ms} ms`);
  }
  await cx.close();
}

// ---------- 4. aktualizace obsahu a appky, chybný obsah, bez internetu ----------
async function updates(br, opts, name) {
  const subs = JSON.parse(fs.readFileSync(path.join(ROOT, "dist", "www", "subjects.json"), "utf8")), H = { "access-control-allow-origin": "*", "content-type": "application/json" };
  const more = structuredClone(subs); more[0].questions.push([Object.keys(more[0].topics)[0], "Nová otázka z aktualizace?", "ano", ["ne", "možná", "jindy"], null]);
  const run = async (v, list, label, check) => {
    const { cx, pg } = await open(br, opts, { name: `${name} ${label}`, route: r => /version\.json/.test(r.request().url()) ? r.fulfill({ headers: H, body: JSON.stringify(v) }) : /subjects\.json/.test(r.request().url()) ? r.fulfill({ headers: H, body: typeof list === "string" ? list : JSON.stringify(list) }) : r.abort() });
    await pg.waitForTimeout(1500); await check(pg); await cx.close();
  };
  const base = { version: "2.0.0", minApp: "2.0.0", contentHash: "jiny", contentDate: "2099-01-01T00:00:00Z", pc: "x", android: "x", linux: "x" };
  await Promise.all([
    run(base, more, "nový obsah", async pg => { if (!await pg.evaluate(() => window.__biflovna.SUBJECTS.some(s => s.pool.some(e => e.key.endsWith("Nová otázka z aktualizace?"))))) fail(name, "nový obsah se nepoužil"); }),
    run(base, "[{\"id\":", "poškozený obsah", async pg => { if (await pg.evaluate(() => window.__biflovna.SUBJECTS.length) !== subs.length) fail(name, "poškozený obsah smazal předměty"); }),
    run({ ...base, minApp: "9.0.0" }, more, "obsah pro novější appku", async pg => { if (await pg.evaluate(() => !!localStorage.getItem("biflovna.content"))) fail(name, "stáhl se obsah, který tahle appka neumí"); }),
    run({ ...base, version: "9.9.9" }, more, "nová verze", async pg => { if (!/Nová verze 9\.9\.9/.test(await pg.innerText("#view"))) fail(name, "nová verze se nenabídla"); for (const e of await pg.evaluate(LOOK)) fail(name + " nová verze", e); }),
    run({ ...base, version: "1.4.1", contentDate: "2000-01-01T00:00:00Z" }, more, "starší verze", async pg => { if (/Nová verze/.test(await pg.innerText("#view"))) fail(name, "nabízí se starší verze"); }),
  ]);
  done.push(`${name}: 5 situací s aktualizací`);
}

// ---------- 5. načítací animace ----------
async function boot(br, opts, name) {
  for (const [label, o] of [["", {}], [" bez pohybu", { reducedMotion: "reduce" }]]) {
    const { cx, pg } = await open(br, { ...opts, ...o }, { name: name + label, boot: true }), t = Date.now();
    await pg.waitForFunction(() => !document.getElementById("boot"), null, { timeout: 5000 }).catch(() => fail(name + label, "načítání nezmizelo do 5 s"));
    const ms = Date.now() - t; if (!label && (ms < 500 || ms > 3200)) fail(name, `načítání trvalo ${ms} ms`); done.push(`${name}${label}: načítání ${ms} ms`);
    const op = await pg.evaluate(() => { const i = document.querySelector(".hero img"), r = i.getBoundingClientRect(); return { w: r.width, vis: getComputedStyle(i).visibility, ov: document.querySelector(".hero").style.overflow }; }); if (op.w < 100 || op.vis !== "visible" || op.ov) fail(name + label, "kniha na úvodu nesedí " + JSON.stringify(op));
    await pg.goto(s.url + "?podruhe"); await pg.waitForTimeout(60); if (await pg.locator("#boot").count()) fail(name + label, "podruhé za chvíli se načítání nemá ukazovat"); await cx.close();
  }
  const { cx, pg } = await open(br, opts, { name: name + " přeskočení", boot: true }); await pg.waitForTimeout(150); await pg.mouse.click(200, 300); const t = Date.now(); await pg.waitForFunction(() => !document.getElementById("boot")); if (Date.now() - t > 1200) fail(name, "klepnutí načítání nepřeskočí"); await cx.close();
}

const SMALL = { ...PHONE, viewport: { width: 320, height: 640 } }, jobs = {
  telefon: () => screens(wk, PHONE, "telefon", ""), "malý telefon": () => screens(wk, SMALL, "malý telefon", ""), počítač: () => screens(ed, DESKTOP, "počítač", ""), světlý: () => screens(wk, PHONE, "světlý", "light"),
  testy: () => tests(wk, PHONE, "testy"), "testy na počítači": () => tests(ed, DESKTOP, "testy na počítači"), nástroje: () => tools(ed, DESKTOP, "nástroje"), aktualizace: () => updates(wk, PHONE, "aktualizace"), načítání: () => boot(wk, PHONE, "načítání"), "načítání na počítači": () => boot(ed, DESKTOP, "načítání na počítači"),
};
const pick = process.argv.slice(2), names = Object.keys(jobs).filter(n => !pick.length || pick.includes(n));
await Promise.all(names.map(n => jobs[n]().catch(e => fail(n, "kontrola spadla: " + String(e.message).split("\n")[0]))));
await Promise.all([wk.close(), ed.close()]); s.close();
for (const d of done) console.log("  " + d);
const uniq = [...new Set(errs)]; for (const e of uniq.slice(0, 60)) console.log("  CHYBA " + e);
console.log(uniq.length ? `\nChyb: ${uniq.length}` : `\nV pořádku za ${Math.round((Date.now() - T0) / 1000)} s.`);
process.exit(uniq.length ? 1 : 0);

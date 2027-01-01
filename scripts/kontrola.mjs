// Kontrola sestavené appky (dist/www) v prohlížeči bez okna: všechny obrazovky, ukázky, testy, zkouška, záloha, PDF, aktualizace, načítání.
// Spuštění: node scripts/build-web.mjs && node scripts/kontrola.mjs        (asi minuta, části běží zároveň)
import fs from "node:fs";
import path from "node:path";
import { ROOT, serve, browser, PHONE, DESKTOP } from "./prohlizec.mjs";
import { TREFA } from "./trefa.mjs";

const s = await serve(), T0 = Date.now(), errs = [], done = [];
const fail = (where, what) => { errs.push(`${where}: ${what}`); };
const [wk, ed] = await Promise.all([browser("webkit"), browser("edge")]);
const NOISE = /version\.json|subjects\.json|ERR_|CORS|Failed to load|access control|Not allowed to request/i;

async function open(br, opts, { theme = "", boot = false, route = null, name }) {
  const cx = await br.newContext(opts); cx.setDefaultTimeout(8000); const pg = await cx.newPage();
  pg.on("pageerror", e => fail(name, "chyba JS " + e.message + (e.stack || "").split("\n").slice(0, 2).join(" ").slice(0, 160)));
  pg.on("console", m => { if (m.type() === "error" && !NOISE.test(m.text())) fail(name, "konzole " + m.text().slice(0, 200)); });
  if (route) await pg.route(/^https:/, route); else await pg.route(/^https:/, r => r.abort());
  await pg.addInitScript(([theme, boot]) => { localStorage.setItem("biflovna.verze", '"99.0.0"'); if (!boot) localStorage.setItem("biflovna.at", Date.now()); if (theme) localStorage.setItem("biflovna.theme", JSON.stringify(theme)); }, [theme, boot]);
  await pg.goto(s.url);
  await pg.waitForFunction(() => window.__biflovna && document.querySelector("#view").children.length);
  return { cx, pg };
}
// věci, které nesmí být na žádné obrazovce
const LOOK = () => {
  const o = [], de = document.documentElement, ow = de.scrollWidth - innerWidth;
  if (ow > 0) o.push(`přesah ${ow} px: ` + [...document.querySelectorAll("#view *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".tw,.code,.wcode,.scr,.wseg,.ftab,.qfig,.fig,svg")).slice(0, 3).map(e => e.tagName + "." + e.className).join(", "));
  const t = document.querySelector("#view").innerText; const m = t.match(/undefined|NaN|\[object|\bnull\b/); if (m) o.push("v textu je " + m[0] + ": " + t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\n/g, " "));
  for (const b of document.querySelectorAll("#view button,#view a,#act button")) { const r = b.getBoundingClientRect(); if (!r.width || !r.height || b.closest("svg")) continue; if (!(b.textContent.trim() || b.getAttribute("aria-label"))) o.push("tlačítko bez jména: " + b.outerHTML.slice(0, 80)); if (b.scrollWidth > b.clientWidth + 2 && getComputedStyle(b).overflow !== "hidden" && !b.closest(".wseg")) o.push("text se nevejde do tlačítka: " + b.textContent.trim().slice(0, 40)); }
  for (const i of document.images) if (i.closest("#view") && i.complete && !i.naturalWidth && i.src) o.push("obrázek se nenačetl: " + i.getAttribute("src"));
  return o;
};

// ---------- 1. obrazovky a ukázky ----------
async function screens(br, opts, name, theme) {      // tři stránky zároveň, každá projde svou třetinu
  const r = await Promise.all([0, 1, 2].map(i => tretina(br, opts, name, theme, i))), s = k => r.reduce((a, x) => a + x[k], 0);
  done.push(`${name}: ${s(0)} obrazovek, ${s(1)} ukázek, ${s(2)} klepnutí`);
}
async function tretina(br, opts, name, theme, dil) {
  const { cx, pg } = await open(br, opts, { theme, name });
  const list = await pg.evaluate(() => { const o = ["#/", "#/nastaveni"]; for (const S of window.__biflovna.SUBJECTS) { o.push(`#/s/${S.id}`); S.chapters.forEach(c => o.push(`#/s/${S.id}/learn/${c.k}`)); (S.seminars || []).forEach(m => o.push(`#/s/${S.id}/sem/${m.n}`)); } return o; }).then(l => l.filter((_, i) => i % 3 === dil));
  let widgets = 0, clicks = 0;
  for (const h of list) {
    await pg.evaluate(h => new Promise(r => { if (location.hash === h) return r(); addEventListener("hashchange", () => requestAnimationFrame(() => r()), { once: true }); location.hash = h; }), h);
    if (/sem\//.test(h)) await pg.waitForFunction(() => [...document.images].filter(i => i.closest("#view") && i.getBoundingClientRect().top < innerHeight).every(i => i.complete)).catch(() => {});
    for (const e of await pg.evaluate(LOOK)) fail(`${name} ${h}`, e);
    if (!/learn/.test(h)) continue;
    const r = await pg.evaluate(async seed => {       // naslepo, ale pokaždé stejně: tlačítka i posuvníky
      const o = []; let x = seed, n = 0; const rnd = k => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x % k; }, tick = () => new Promise(r => requestAnimationFrame(() => r()));
      const ws = [...document.querySelectorAll(".w")];
      for (const w of ws) for (let i = 0; i < (w.dataset.w === "otazka" ? 6 : 45); i++) {      // rychlá otázka má jen odpověď a další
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
  await cx.close(); return [list.length, widgets, clicks];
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
        if (it.lay === "alg") {                       // algoritmus: napíše se, špatný se dá opravovat, dokud se člověk nevzdá
          it.psat = true; B.test.typed(S, 0, right ? it.fill[0].ok : "začátek\nx := 1;\nkonec."); $("#act [data-do=check]").click();
          if (!right) { if (!$(".fb.bad") || it.done) o.push("špatný algoritmus se má dát opravit " + it.key); $("[data-do=vzdat]").click(); }
        } else if (it.fill) {
          it.fill.forEach((f, j) => { if (["bity", "instr"].includes(f.k)) return B.test.choice(S, j, right ? f.ok : f.k === "bity" ? "0".repeat(f.n) : "AND A,B"); const v = right ? (f.k === "hex" ? f.ok.toLowerCase() : f.ok) : f.opts ? f.opts.find(x => x !== f.ok) : f.k === "chr" ? "~" : "99999"; if (f.opts) $(`[data-do=fopt][data-j="${j}"][data-v="${v}"]`).click(); else { const e = $("#f" + j); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); } });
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
  await pg.evaluate(() => { localStorage.setItem("biflovna.tab", '"t"'); location.hash = "#/s/pt"; }); await pg.waitForSelector(".druhy details"); await pg.evaluate(() => document.querySelectorAll(".druhy details").forEach(d => { d.open = true; })); await pg.waitForSelector("[data-do=opts]"); await pg.click("[data-do=opts]"); await pg.waitForSelector("#sheet[open]");
  await pg.click('[data-do="topic-g"][data-v="2"]'); await pg.click('[data-do="topic-g"][data-v="3"]'); await pg.waitForTimeout(350);
  const lab = await pg.innerText("#sheet .step b"); await pg.click("#sheet [data-do=start]"); await pg.waitForSelector("#act button"); const only = await pg.evaluate(() => window.__biflovna.test.T.items.every(x => !/gen:/.test(x.key) && ["sou", "cel", "ope", "flo", "ins", "ham", "typ", "rid", "pol", "zaz", "uka", "dat", "zas", "vyh", "raz", "str"].includes(x.t))); if (!only || lab.trim() !== "20") fail(name, `nastavení testu se nepoužilo (${lab.trim()})`);
  await pg.evaluate(() => { window.__biflovna.test.drop(); window.__biflovna.test.setMode({ what: "all", per: 0 }); location.hash = "#/s/pt"; }); await pg.waitForSelector("[data-do=progress]");
  await pg.click("[data-do=progress]"); await pg.waitForSelector("#sheet[open]"); if (!/Jak ti to jde/.test(await pg.innerText("#sheet"))) fail(name, "okno s vývojem se neotevřelo"); await pg.waitForTimeout(350); await pg.click("[data-do=sheet-x]");
  await cx.close();
}

// ---------- zkouškové úlohy tak, jak je dělá člověk: skládání z řádků, psaní se znaky, krokování, zkouška nanečisto ----------
async function ukoly(br, opts, name) {
  const { cx, pg } = await open(br, opts, { name }), look = async kde => { for (const e of await pg.evaluate(LOOK)) fail(`${name} ${kde}`, e); };
  const zacni = async g => { await pg.evaluate(g => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); B.test.start(S, [S.pool.find(e => e.g === g), S.pool.find(e => e.g === "prom-18a")]); }, g); await pg.waitForFunction(g => window.__biflovna.test.T.items[0].key.endsWith(g) && document.querySelector("#act button"), g); };
  const vyber = r => pg.evaluate(r => { const it = window.__biflovna.test.T.items[0], b = [...document.querySelectorAll("[data-do=pridat]")].find(x => it.sklad[+x.dataset.v] === r); if (!b) return false; b.click(); return true; }, r);
  await zacni("sest-8"); if (await pg.locator("[data-do=psat][data-v='1'][aria-pressed=true]").count()) await pg.click("[data-do=psat][data-v='0']"); await look("skládání");
  const R = (await pg.evaluate(() => window.__biflovna.test.T.items[0].fill[0].ok)).split("\n").slice(1, -1).map(x => x.trim());
  for (const r of R.filter((_, i) => i !== 2)) if (!await vyber(r)) fail(name, "chybí řádek " + r);      // jeden řádek chybí
  await pg.click("#act [data-do=check]"); if (!await pg.locator(".fb.bad .srov, .fb.bad p").count()) fail(name, "u chybného algoritmu není vidět, co nevyšlo"); await look("chyba");
  const kryje = await pg.evaluate(() => { const f = document.querySelector(".fb h2").getBoundingClientRect(), k = document.querySelector(".sklad").getBoundingClientRect(); return innerWidth < 900 && f.bottom > k.top; }); await pg.waitForTimeout(400); if (kryje && await pg.evaluate(() => document.querySelector(".fb h2").getBoundingClientRect().bottom > document.querySelector(".sklad").getBoundingClientRect().top)) fail(name, "řádky zakrývají, co nevyšlo");
  await pg.evaluate(() => { const b = [...document.querySelectorAll("[data-do=vyndat]")][2]; b.click(); }); await vyber(R[2]); await vyber(R[3]); await pg.click("#act [data-do=check]"); await pg.waitForSelector(".fb.ok", { timeout: 3000 }).catch(() => fail(name, "správně složený algoritmus neprošel"));
  await pg.click("[data-do=krok]"); await pg.waitForSelector("[data-w=alg] .now"); for (let i = 0; i < 12; i++) await pg.evaluate(() => document.querySelector("[data-w=alg] [data-a=next]:not(:disabled)")?.click()); await look("krokování");
  await zacni("sest-6"); if (!await pg.locator("#f0").count()) await pg.click("[data-do=psat][data-v='1']"); await pg.focus("#f0"); await pg.evaluate(() => { const f = document.querySelector("#f0"); f.value = ""; f.dispatchEvent(new Event("input", { bubbles: true })); });
  await pg.keyboard.type("začátek"); await pg.keyboard.press("Enter"); await pg.keyboard.type("pro i od 1 do n opakuj"); await pg.keyboard.press("Enter"); await pg.keyboard.type("jestliže a[i] mod 2 = 1 pak"); await pg.keyboard.press("Enter"); await pg.keyboard.type("a[i] := 2 * a[i] jinak a[i] := a[i] / 2;"); const psano = await pg.inputValue("#f0"); if (!/\n {6}a\[i\]/.test(psano)) fail(name, "Enter neodsadil další řádek: " + JSON.stringify(psano));
  await pg.evaluate(() => { const f = document.querySelector("#f0"); f.focus(); f.setSelectionRange(f.value.length, f.value.length); const b = [...document.querySelectorAll(".klav button")].find(x => x.textContent === "konec;"); b.click(); }); if (!/konec;/.test(await pg.inputValue("#f0"))) fail(name, "lišta znaků nic nevložila"); await look("psaní");
  await pg.click("#act [data-do=check]"); await pg.waitForSelector(".fb.ok", { timeout: 3000 }).catch(async () => fail(name, "vlastní řešení neprošlo: " + await pg.innerText(".fb")));
  // vlastní složení zkoušky: co tam nechci, zmizí, co chci, přibude; návrat na původní
  await pg.evaluate(() => { window.__biflovna.test.drop(); localStorage.setItem("biflovna.tab", '"t"'); location.hash = "#/s/pt"; }); await pg.waitForSelector("[data-do=zk-opts]"); await pg.click("[data-do=zk-opts]"); await pg.waitForSelector("#sheet .zkr"); await pg.waitForTimeout(250); await look("nastavení zkoušky"); const zk = async (v, n = 1) => { for (let i = 0; i < n; i++) await pg.click(`#sheet [data-v="${v}"]`); };
  await zk("tab|-1", 2); await zk("sest|-1"); await zk("cpp|1", 3); await zk("abcd|5"); if (await pg.isEnabled('#sheet [data-v="tab|-1"]')) fail(name, "počet úloh jde pod nulu"); if (!/15 úloh/.test(await pg.innerText("#sheet footer"))) fail(name, "součet úloh nesedí: " + await pg.innerText("#sheet footer")); await pg.click("#sheet [data-do=zkouska]"); await pg.waitForSelector("#act button");
  const slozeni = await pg.evaluate(() => { const o = {}; for (const it of window.__biflovna.test.T.items) { const k = it.z || it.fill || /:/.test(it.key) ? it.key.replace(/^.*:/, "").split("-")[0] : "abcd"; o[k] = (o[k] || 0) + 1; } return { n: window.__biflovna.test.T.items.length, tab: o.tab || 0, sest: o.sest || 0, prom: o.prom || 0 }; }); if (slozeni.n !== 15 || slozeni.tab || slozeni.sest || slozeni.prom !== 2) fail(name, "složení zkoušky neodpovídá nastavení " + JSON.stringify(slozeni));
  await pg.evaluate(() => { window.__biflovna.test.drop(); location.hash = "#/s/pt"; }); await pg.waitForSelector("[data-do=zk-opts]"); if (!/15 úloh/.test(await pg.innerText(".zk"))) fail(name, "karta neukazuje vlastní počet úloh"); await pg.click("[data-do=zk-opts]"); await pg.click('#sheet .lnk[data-do="zk-n"]'); if (!/10 úloh/.test(await pg.innerText("#sheet footer"))) fail(name, "návrat na složení jako u zkoušky nefunguje"); await pg.click("#sheet [data-do=sheet-x]"); await pg.waitForTimeout(300);
  // zkouška nanečisto z tlačítka, prázdná i částečná, až do výsledku
  await pg.evaluate(() => { window.__biflovna.test.drop(); localStorage.setItem("biflovna.tab", '"t"'); location.hash = "#/s/pt"; }); await pg.waitForSelector("[data-do=zkouska]"); await look("záložka Test"); await pg.click("[data-do=zkouska]"); await pg.waitForSelector("#act button");
  const n = await pg.evaluate(() => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); B.test.T.items.forEach((it, i) => { if (i % 2 === 0) { B.test.T.i = i; if (it.lay === "alg") it.psat = true; it.fill ? it.fill.forEach((f, j) => B.test.typed(S, j, f.ok)) : B.test.pick(S, it.ci); } }); return B.test.T.items.length; });
  if (n !== 10) fail(name, `zkouška má ${n} úloh`); if (await pg.locator(".fb").count()) fail(name, "zkouška prozradila výsledek"); await pg.evaluate(() => { const B = window.__biflovna; B.test.submit(true); }); await pg.waitForSelector(".score"); if (!/5 z 10 správně/.test(await pg.innerText("#view"))) fail(name, "výsledek zkoušky: " + (await pg.innerText("#view h1"))); await look("výsledek zkoušky");
  done.push(`${name}: skládání, psaní, krokování a zkouška nanečisto`); await cx.close();
}
// ---------- prst: na každé obrazovce, v každém listu a stavu testu se musí jít na každé tlačítko opravdu trefit (nic neviditelného přes něj neleží) ----------
async function prst(br, opts, name, lista = "") {
  let celkem = 0; const zkus = async (pg, kde) => { const r = await pg.evaluate(`(${TREFA})(${JSON.stringify(kde)})`); celkem += r.n; r.o.forEach(x => fail(name, x)); };
  const dalsi = async () => { const x = await open(br, { ...opts, reducedMotion: "reduce" }, { name }); if (lista) await x.pg.addStyleTag({ content: `:root{--top:${lista.split(" ")[0]}!important;--bot:${lista.split(" ")[1]}!important}` }); return x; };
  const jdi = (pg, h) => pg.evaluate(h => new Promise(r => { if (location.hash === h) return r(); addEventListener("hashchange", () => requestAnimationFrame(() => requestAnimationFrame(() => r())), { once: true }); location.hash = h; }), h);
  // všechny obrazovky, nahoře i po odjetí dolů a kousek zpátky (tam se vrací lišta)
  await Promise.all([0, 1, 2].map(async dil => { const { cx, pg } = await dalsi();
    const list = await pg.evaluate(() => { const o = ["#/", "#/nastaveni"]; for (const S of window.__biflovna.SUBJECTS) { o.push(`#/s/${S.id}`, `#/s/${S.id}/progress`); S.chapters.forEach(c => o.push(`#/s/${S.id}/learn/${c.k}`)); (S.seminars || []).forEach(m => o.push(`#/s/${S.id}/sem/${m.n}`)); } return o; });
    for (const h of list.filter((_, i) => i % 3 === dil)) { await jdi(pg, h); await pg.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; })); await zkus(pg, h); await pg.evaluate(async () => { scrollTo(0, 700); await new Promise(r => setTimeout(r, 40)); scrollTo(0, 560); await new Promise(r => setTimeout(r, 60)); });
      const zpet = await pg.evaluate(() => { const b = document.querySelector(".top .back"); if (!b || !b.offsetParent) return ""; const r = b.getBoundingClientRect(); if (r.bottom < 0) return ""; return b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) ? "" : "po posunu"; }); if (zpet) fail(name, `${h}: ${zpet} se nejde trefit na Zpět`);
      if (await pg.evaluate(() => { const b = document.querySelector(".skb"); b?.click(); return !!b; })) await zkus(pg, h + ", rozehraná tabulka"); }
    await cx.close(); }));
  // listy, dialogy a stavy testu
  const { cx, pg } = await dalsi(), klik = async (q, i = 0) => { const l = pg.locator(q).nth(i); try { await l.scrollIntoViewIfNeeded({ timeout: 4000 }); await (opts.hasTouch ? l.tap({ timeout: 4000 }) : l.click({ timeout: 4000 })); } catch (e) { throw new Error("nejde klepnout na " + q + " (" + await pg.evaluate(() => location.hash) + ")"); } await pg.waitForTimeout(60); }, zavri = async () => { await klik("#sheet [data-do=sheet-x]"); await pg.waitForFunction(() => !document.querySelector("#sheet").open); };
  const start = (id, vyber, volby = "{}") => pg.evaluate(`(()=>{const B=window.__biflovna,S=B.SUBJECTS.find(x=>x.id===${JSON.stringify(id)});B.test.start(S,(${vyber})(S),${volby})})()`).then(() => pg.waitForTimeout(80));
  await pg.evaluate(() => { localStorage.setItem("biflovna.tab", '"t"'); }); await jdi(pg, "#/s/pt"); await klik("[data-do=zk-opts]"); await klik('#sheet [data-v="abcd|5"]'); await zkus(pg, "list Co ve zkoušce bude"); await klik("#sheet [data-do=opts]"); await zkus(pg, "list Nastavení testu (pt)"); await zavri();
  await jdi(pg, "#/s/upcs"); if (await pg.locator('[data-do=tab][data-v="t"]').isVisible()) await klik('[data-do=tab][data-v="t"]'); await klik("[data-do=opts]"); await zkus(pg, "list Nastavení testu (upcs)"); await zavri(); if (await pg.locator('[data-do=tab][data-v="z"]').isVisible()) await klik('[data-do=tab][data-v="z"]'); await klik('[data-do="pdf"]'); await pg.waitForSelector("#sheet[open]"); await zkus(pg, "list PDF"); await zavri();
  for (const [kde, id, vyber, volby] of [["otázka A až D", "upcs", "S=>S.pool.filter(e=>!e.g).slice(0,3)"], ["zkouška A až D", "upcs", "S=>S.pool.filter(e=>!e.g).slice(3,6)", "{exam:true}"], ["příklad s políčky", "pt", "S=>[S.pool.find(e=>e.g==='c-soucet')]"], ["hodnoty proměnných", "pt", "S=>[S.pool.find(e=>/^prom-/.test(e.g||''))]"], ["tabulka pole", "pt", "S=>[S.pool.find(e=>/^tab-/.test(e.g||''))]"], ["doplň algoritmus", "pt", "S=>[S.pool.find(e=>/^dopl-/.test(e.g||''))]"], ["kódy", "pt", "S=>[S.pool.find(e=>/^kody-/.test(e.g||''))]"], ["registry", "pt", "S=>[S.pool.find(e=>/^reg-/.test(e.g||''))]"], ["sestroj algoritmus", "pt", "S=>[S.pool.find(e=>e.g==='sest-8')]"]]) {
    await start(id, vyber, volby); await zkus(pg, kde); if (kde === "sestroj algoritmus") { await klik("[data-do=psat][data-v='0']"); await klik("[data-do=pridat]"); await klik("[data-do=pridat]", 1); await zkus(pg, kde + ", složené řádky"); await klik("[data-do=psat][data-v='1']"); await zkus(pg, kde + ", psaní"); }
    if (kde.includes("A až D")) await klik(".opt"); if (volby) { await klik(".qt .vyp"); } else if (await pg.locator("#act [data-do=check]").count()) { if (kde === "sestroj algoritmus") await pg.evaluate(() => { const B = window.__biflovna; B.test.check(B.SUBJECTS.find(x => x.id === "pt"), true); }); else await klik("#act [data-do=check]"); } await pg.waitForSelector(".fb"); await zkus(pg, kde + ", vyhodnocené");
    if (kde === "otázka A až D") { await klik("[data-do=quit]"); await pg.waitForSelector("#dlg[open]"); await zkus(pg, "dialog Ukončit test"); await klik("#dlgNo"); }
  }
  await pg.evaluate(() => document.querySelector("#act [data-do=next]").click()); await pg.waitForSelector(".score"); await pg.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; })); await zkus(pg, "výsledek");
  // cesta appkou skutečným prstem: tam a zpátky přes tlačítko Zpět
  await pg.evaluate(() => { localStorage.setItem("biflovna.tab", '"z"'); location.hash = "#/"; }); await pg.waitForSelector(".book"); const kde = () => pg.evaluate(() => location.hash || "#/");
  await klik(".book"); if (!/^#\/s\/\w+$/.test(await kde())) fail(name, "karta předmětu neotevřela předmět"); await klik(".chap"); if (!/learn/.test(await kde())) fail(name, "řádek kapitoly neotevřel kapitolu");
  if (await pg.locator(".top .back").first().isVisible()) { await klik(".top .back"); if (!/^#\/s\/\w+$/.test(await kde())) fail(name, "Zpět z kapitoly nevede na předmět"); await klik(".top .back"); if ((await kde()) !== "#/") fail(name, "Zpět z předmětu nevede na úvod"); await klik('.hlava a[href="#/nastaveni"]'); await klik(".top .back"); if ((await kde()) !== "#/") fail(name, "Zpět z nastavení nevede na úvod"); }
  await jdi(pg, "#/nastaveni"); await klik("[data-do=theme][data-v=light]"); if (await pg.evaluate(() => document.documentElement.dataset.theme) !== "light") fail(name, "klepnutí na Světlý nepřepnulo vzhled"); await klik("[data-do=theme][data-v=dark]"); if (await pg.evaluate(() => document.documentElement.dataset.theme) !== "dark") fail(name, "klepnutí na Tmavý nepřepnulo vzhled");
  await jdi(pg, "#/s/pt"); await klik("#lq"); await pg.keyboard.type("zásobník"); await pg.waitForSelector(".hit"); await klik(".hit"); if (!/learn/.test(await kde())) fail(name, "nález hledání neotevřel kapitolu");
  await jdi(pg, "#/s/pt/learn/sou"); await klik(".dalsi"); if (!/learn\/cel$/.test(await kde())) fail(name, "Další kapitola nevede dál: " + await kde()); await klik(".zpet1"); if (!/learn\/sou$/.test(await kde())) fail(name, "předchozí kapitola nevede zpátky"); await klik("[data-do=chapter]"); if (!/test$/.test(await kde())) fail(name, "Test z kapitoly se nespustil"); await klik("[data-do=quit]"); if (await pg.locator("#dlg[open]").count()) await klik("#dlgOk"); if (!/learn\/sou$/.test(await kde())) fail(name, "křížek testu nevede zpátky do kapitoly: " + await kde());
  await jdi(pg, "#/s/upcs/sem/6"); const obr = pg.locator("#view img").first(); if (await obr.count()) { await obr.scrollIntoViewIfNeeded(); await (opts.hasTouch ? obr.tap() : obr.click()); await pg.waitForTimeout(150); if (await pg.locator("#lb[open]").count()) { await zkus(pg, "zvětšený obrázek"); await klik("#lb [aria-label=Zavřít]"); } else fail(name, "obrázek v semináři nejde zvětšit"); }
  done.push(`${name}: ${celkem} tlačítek, na každé se jde trefit`); await cx.close();
}
// ---------- vyhodnotit hned: vypínač na kartě, v nastavení i uprostřed testu; do statistik jde každá odpověď jednou ----------
async function hned(br, opts, name) {
  const { cx, pg } = await open(br, opts, { name }), je = q => pg.locator(q).count(), chci = async (ok, co) => { if (!await ok) fail(name, co); }, stav = () => pg.evaluate(() => { const T = window.__biflovna.test.T; return { hned: T.hned, i: T.i, done: T.items.map(x => !!x.done), ch: T.items.map(x => x.ch) }; });
  const vyber = spravne => pg.evaluate(spravne => { const it = window.__biflovna.test.T.items[window.__biflovna.test.T.i]; document.querySelector(`.opt[data-j="${spravne ? it.ci : (it.ci + 1) % 4}"]`).click(); }, spravne), dal = () => pg.click("#act [data-do=next]");
  await pg.evaluate(() => { localStorage.setItem("biflovna.tab", '"t"'); location.hash = "#/s/pt"; }); await pg.waitForSelector(".zk .vyp[role=switch]"); await chci(/až na konci/.test(await pg.innerText(".zk")), "karta zkoušky má mít vypnuto");
  await pg.click(".zk .vyp[role=switch]"); await pg.waitForSelector('.zk .vyp[aria-checked="true"]'); await chci(/hned vidíš/.test(await pg.innerText(".zk")), "karta zkoušky nezměnila popis"); await pg.click("[data-do=zkouska]"); await pg.waitForSelector(".qt .vyp"); await chci((await stav()).hned === true, "zkouška nezačala s okamžitým vyhodnocením");
  await pg.evaluate(() => { const f = window.__biflovna.test.T; document.querySelector("#act [data-do=check]").click(); }); await pg.waitForSelector(".fb").catch(() => fail(name, "ve zkoušce se po odpovědi neukázalo vyhodnocení"));
  // test A až D: zkouška s časem na pozadí, přehazuje se uprostřed
  await pg.evaluate(() => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "upcs"); B.test.setMode({ hnedZk: false }); B.test.start(S, S.pool.filter(e => !e.g).slice(0, 6), { exam: true }); }); await pg.waitForSelector(".opt");
  await vyber(true); await chci(!await je(".fb") && await je(".opt.sel"), "vypnuté vyhodnocení prozradilo výsledek"); await dal(); await vyber(false); await chci(!await je(".fb"), "druhá otázka prozradila výsledek");
  await pg.click(".qt .vyp"); await pg.waitForSelector(".fb.bad").catch(() => fail(name, "po zapnutí se zodpovězená otázka nevyhodnotila")); await chci((await stav()).done.join() === "true,true,false,false,false,false", "po zapnutí mají být vyhodnocené obě odpovědi"); await chci(await pg.evaluate(() => (document.querySelector(".fb p")?.textContent || "").length > 0 || !window.__biflovna.test.T.items[1].ex), "chybí vysvětlení");
  await dal(); await chci(await pg.isDisabled("#act [data-do=next]"), "bez odpovědi se nemá jít dál"); await vyber(true); await pg.waitForSelector(".fb.ok").catch(() => fail(name, "správná odpověď se hned neukázala")); await dal();
  await pg.click(".qt .vyp"); await vyber(true); await chci(!await je(".fb"), "po vypnutí se výsledek pořád ukazuje"); await pg.click('#act [data-do="prev"]'); await chci(await je(".fb.ok"), "už vyhodnocená otázka se po vypnutí schovala"); await dal(); await vyber(false); await dal(); await vyber(true); await dal(); await vyber(true); await dal();
  await pg.click("#dlgOk"); await pg.waitForSelector(".score"); await chci(/4 z 6 správně/.test(await pg.innerText("#view")), "výsledek po přehazování nesedí: " + (await pg.innerText(".score")).replace(/\n/g, " "));
  await chci(await pg.evaluate(() => { const S = window.__biflovna.SUBJECTS.find(x => x.id === "upcs"), st = JSON.parse(localStorage.getItem("biflovna.v1.upcs")).stats; return Object.values(st).length === 6 && Object.values(st).every(x => x.s === 1); }), "odpověď se do statistik zapsala víckrát nebo vůbec");
  // obyčejný test: vypnuto v nastavení, výsledek až na konci
  await pg.evaluate(() => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "upcs"); B.test.setMode({ hnedTest: false }); B.test.start(S, S.pool.filter(e => !e.g).slice(6, 8)); }); await pg.waitForSelector(".opt"); await vyber(true); await chci(!await je(".fb"), "test s vypnutým vyhodnocením ho ukázal"); await dal(); await vyber(true); await dal(); await pg.click("#dlgOk"); await pg.waitForSelector(".score"); await chci(/2 z 2 správně/.test(await pg.innerText("#view")), "test s výsledkem na konci nesedí");
  // rozdělaný test ze starší verze (bez značky hned) se načte a pokračuje
  await pg.evaluate(() => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "upcs"); B.test.setMode({ hnedTest: true }); B.test.start(S, S.pool.filter(e => !e.g).slice(8, 11)); B.test.pick(S, B.test.T.items[0].ci); const T = JSON.parse(localStorage.getItem("biflovna.run")); delete T.hned; T.items.forEach(x => delete x.done); localStorage.setItem("biflovna.run", JSON.stringify(T)); }); await pg.reload(); await pg.waitForSelector(".fb.ok").catch(() => fail(name, "rozdělaný test ze starší verze ztratil odpověď"));
  await pg.evaluate(() => document.querySelector("[data-do=quit]").click()); done.push(`${name}: zapnuto, vypnuto, uprostřed testu, statistiky, starší verze`); await cx.close();
}
// ---------- tabulky jako hra: každá se vysype, jednou se zkusí špatný pojem a pak se celá poskládá zpátky ----------
async function tabulky(br, opts, name) {
  const { cx, pg } = await open(br, { ...opts, reducedMotion: "reduce" }, { name });
  const r = await pg.evaluate(async () => {
    const ceka = ms => new Promise(r => setTimeout(r, ms)), zle = [], kde = []; let n = 0;
    for (const S of window.__biflovna.SUBJECTS) for (const { k } of S.chapters) {
      location.hash = `#/s/${S.id}/learn/${k}`; await ceka(40); let tady = 0;
      for (const pod of document.querySelectorAll(".tabh")) {
        const w = pod.parentNode, t = w.querySelector("table"), pred = t.innerText, bad = x => zle.push(`${S.id}/${k}: ${x}`), sirka = w.scrollWidth, muj = b => b.textContent === w.querySelector("tr.ted .poj").textContent, kostky = () => [...w.querySelectorAll(".tabz button:not(.pryc)")]; n++; tady++;
        w.querySelector("[data-h=start]").click(); await ceka(0); if (document.documentElement.scrollWidth > innerWidth || w.scrollWidth > Math.max(sirka, w.clientWidth) + 1) bad("vysypaná tabulka přetéká"); { const a = w.querySelector("tr.ted").getBoundingClientRect(), z = w.querySelector(".tabz").getBoundingClientRect(); if (a.top < 0 || a.bottom > z.top + 1 || (w.classList.contains("volne") && z.bottom > innerHeight + 1)) bad(`vyplňovaný řádek není vidět (${Math.round(a.top)}–${Math.round(a.bottom)}, kostky ${Math.round(z.top)}–${Math.round(z.bottom)})`); } for (const b of kostky()) if (b.scrollWidth > b.clientWidth + 1 || b.offsetHeight < 40) bad("kostka je malá nebo přetéká: " + b.textContent);
        kostky().find(b => !muj(b)).click(); if (w.querySelectorAll("tr.prazd").length !== kostky().length || !w.querySelector(".tabz .ne")) bad("špatný pojem se přijal");
        for (let i = 0; i < 12 && w.querySelector("tr.ted"); i++) kostky().find(muj).click(); await ceka(20); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        if (w.querySelector(".prazd,.tabz") || !/1 pokus vedle/.test(pod.innerText)) bad("tabulka se nedoskládala: " + pod.innerText); if (t.innerText !== pred) bad("po poskládání je v tabulce jiný text: " + JSON.stringify([pred, t.innerText]));
      }
      if (tady) kde.push(k + tady);
    }
    return { n, zle, kde };
  });
  r.zle.forEach(x => fail(name, x)); if (r.n < 30) fail(name, "her s tabulkou je jen " + r.n); done.push(`${name}: ${r.n} tabulek poskládáno (${r.kde.join(" ")})`); await cx.close();
}
// ---------- pozadí se při posouvání nesmí hnout ani překrýt ----------
async function pozadi(br, opts, name) {
  await Promise.all(["dark", "light"].map(async tema => {
    const { cx, pg } = await open(br, opts, { theme: tema, name }), okraj = pg.viewportSize(), vyrez = [0, okraj.width - 8].map(x => ({ x, y: 64, width: 8, height: okraj.height - 164 })), foto = async () => (await Promise.all(vyrez.map(clip => pg.screenshot({ clip, animations: "disabled" })))).map(b => b.toString("base64"));
    const lisi = (a, b) => pg.evaluate(async ([a, b]) => { const L = async x => { const i = new Image(); i.src = "data:image/png;base64," + x; await i.decode(); const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }; let m = 0; for (let k = 0; k < a.length; k++) { const A = await L(a[k]), B = await L(b[k]); for (let i = 0; i < A.length; i++) m = Math.max(m, Math.abs(A[i] - B[i])); } return m; }, [a, b]);
    for (const h of ["#/s/pt", "#/s/upcs/learn/zak", "#/s/pt/learn/vzo"]) {
      await pg.evaluate(h => { location.hash = h; }, h); await pg.waitForTimeout(800); await pg.evaluate(() => { document.querySelectorAll("details").forEach(d => { d.open = true; }); document.querySelector("#view").style.paddingBottom = "900px"; const c = document.querySelector(".cteni"); if (c) c.style.visibility = "hidden"; /* čára postupu se měnit má */ }); const a = await foto();
      for (const y of [30, 300]) { await pg.evaluate(y => scrollTo(0, y), y); await pg.waitForTimeout(260); const d = await lisi(a, await foto()); if (d > 12) fail(name, `${tema} ${h}: pozadí se při posunu o ${y} px změní o ${d}`); }
    }
    // šev: okraj obrazovky musí být stejný jako samotné pozadí bez obsahu (kromě lišt nahoře a dole, tam se pozadí rozostřuje)
    const skryj = on => pg.evaluate(on => { for (const q of ["#view", "#act", "#side", ".clock"]) { const e = document.querySelector(q); if (e) e.style.visibility = on ? "hidden" : ""; } }, on), dno = () => pg.evaluate(() => Math.min(...["#act", ".sklad"].map(q => document.querySelector(q)?.getBoundingClientRect().top || innerHeight)) - 44);
    for (const [g, radku, posun] of [["sest-5-11f", 0, 0], ["sest-12c", 0, 0], ["sest-12c", 9, 0], ["sest-12c", 14, 120], ["reg-9", 0, 90], ["prom-18a", 0, 0]]) {
      await pg.evaluate(([g, n]) => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); localStorage.setItem("biflovna.psat", "false"); B.test.start(S, [S.pool.find(e => e.g === g)]); }, [g]); await pg.waitForTimeout(250);
      await pg.evaluate(async ([n, y]) => { for (let i = 0; i < n; i++) { document.querySelector("[data-do=pridat]")?.click(); await new Promise(r => requestAnimationFrame(() => r())); } if (y) scrollTo(0, y); }, [radku, posun]); await pg.waitForTimeout(420);
      const d = await dno(), pruh = async () => (await Promise.all([0, okraj.width - 5].map(x => pg.screenshot({ clip: { x, y: 120, width: 5, height: Math.max(40, d - 120) }, animations: "disabled" })))).map(b => b.toString("base64")), a = await pruh(); await skryj(true); const b = await pruh(); await skryj(false); const m = await lisi(a, b); if (m > 12) fail(name, `${tema} ${g} (${radku} řádků, posun ${posun}): na okraji je něco navíc, rozdíl ${m}`);
    }
    await cx.close();
  }));
  done.push(`${name}: drží v tmavém i světlém vzhledu, bez zlomů`);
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
  await pg.click('[data-do=theme][data-v=light]'); await pg.waitForFunction(() => document.documentElement.dataset.theme === "light", null, { timeout: 3000 }).catch(() => fail(name, "světlý vzhled se nezapnul"));      // změna přijde až s prolnutím await pg.click('[data-do=font][data-v="17"]'); if (await pg.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--fs")) !== "17px") fail(name, "velikost písma se nezměnila");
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
    run({ ...base, version: "9.9.9", news: { added: ["Zkušební novinka"], fixed: [] } }, more, "nová verze", async pg => { if (!/Nová verze 9\.9\.9/.test(await pg.innerText("#view"))) fail(name, "nová verze se nenabídla"); await pg.waitForSelector("#sheet[open] .nove", { timeout: 4000 }).catch(() => fail(name, "nová verze se sama neohlásila")); if (!/Zkušební novinka/.test(await pg.innerText("#sheet"))) fail(name, "v hlášení chybí, co je nového"); await pg.click("#sheet [data-do=sheet-x]"); await pg.waitForTimeout(350);
      await pg.evaluate(() => { location.hash = "#/s/pt/learn/sou"; }); await pg.waitForSelector(".top #stitek"); await pg.click("#stitek"); await pg.waitForSelector("#sheet[open] .nove"); await pg.click("#sheet [data-do=sheet-x]"); await pg.waitForTimeout(300); await pg.goto(s.url + "?znovu"); await pg.waitForSelector(".hlava #stitek", { timeout: 4000 }).catch(() => fail(name, "po novém spuštění chybí štítek")); await pg.waitForTimeout(1900); if (await pg.locator("#sheet[open]").count()) fail(name, "stejná verze se ohlásila podruhé"); for (const e of await pg.evaluate(LOOK)) fail(name + " nová verze", e); }),
    run({ ...base, version: "1.4.1", contentDate: "2000-01-01T00:00:00Z" }, more, "starší verze", async pg => { if (/Nová verze/.test(await pg.innerText("#view"))) fail(name, "nabízí se starší verze"); }),
  ]);
  // první spuštění po aktualizaci ukáže novinky jednou, čistá instalace nic
  for (const [stara, chci] of [["2.0.0", 1], ["", 0]]) { const cx = await br.newContext(opts), pg = await cx.newPage(); await pg.route(/^https:/, r => r.abort()); await pg.goto(s.url); if (stara) { await pg.evaluate(v => localStorage.setItem("biflovna.verze", JSON.stringify(v)), stara); await pg.reload(); } await pg.waitForTimeout(3200); const je = await pg.locator("#sheet[open] .nove").count(); if (je !== chci) fail(name, stara ? "po aktualizaci se neukázalo, co je nového" : "čistá instalace ukazuje novinky"); if (chci) { await pg.reload(); await pg.waitForTimeout(1500); if (await pg.locator("#sheet[open]").count()) fail(name, "novinky se ukázaly podruhé"); } await cx.close(); }
  done.push(`${name}: 5 situací s aktualizací, hlášení nové verze a novinky po ní`);
}

// ---------- 5. načítací animace ----------
async function boot(br, opts, name) {
  for (const [label, o] of [["", {}], [" bez pohybu", { reducedMotion: "reduce" }]]) {
    const { cx, pg } = await open(br, { ...opts, ...o }, { name: name + label, boot: true }), t = Date.now();
    await pg.waitForFunction(() => !document.getElementById("boot"), null, { timeout: 5000 }).catch(() => fail(name + label, "načítání nezmizelo do 5 s"));
    const ms = Date.now() - t; if (!label && (ms < 500 || ms > 2400)) fail(name, `načítání trvalo ${ms} ms`); done.push(`${name}${label}: načítání ${ms} ms`);
    const op = await pg.evaluate(() => { const i = document.querySelector(".hlava .znacka"), r = i.getBoundingClientRect(); return { w: r.width, vis: getComputedStyle(i).visibility, ov: "" }; }); if (op.w < 30 || op.vis !== "visible" || op.ov) fail(name + label, "kniha na úvodu nesedí " + JSON.stringify(op));
    await pg.goto(s.url + "?podruhe"); await pg.waitForTimeout(60); if (await pg.locator("#boot").count()) fail(name + label, "podruhé za chvíli se načítání nemá ukazovat"); await cx.close();
  }
  const { cx, pg } = await open(br, opts, { name: name + " přeskočení", boot: true }); await pg.waitForTimeout(150); await pg.mouse.click(200, 300); const t = Date.now(); await pg.waitForFunction(() => !document.getElementById("boot")); if (Date.now() - t > 1200) fail(name, "klepnutí načítání nepřeskočí"); await cx.close();
}

// ---------- klávesnice iPhonu: nejdřív zmenší výřez (resize), pak stránku ještě posune (scroll); čísla jsou ze skutečného snímku ----------
async function klavesnice(br, opts, name) {
  const cx = await br.newContext({ ...opts, viewport: { width: 402, height: 874 } }); cx.setDefaultTimeout(8000); const pg = await cx.newPage(); pg.on("pageerror", e => fail(name, "chyba JS " + e.message)); await pg.route(/^https:/, r => r.abort());
  await pg.addInitScript(() => { localStorage.setItem("biflovna.at", Date.now()); localStorage.setItem("biflovna.psat", "true"); const v = Object.assign(new EventTarget(), { width: 402, height: 874, offsetTop: 0, offsetLeft: 0, scale: 1 }); Object.defineProperty(window, "visualViewport", { value: v }); });
  await pg.goto(s.url); await pg.waitForFunction(() => window.__biflovna && document.querySelector("#view").children.length);
  const vv = (o, e) => pg.evaluate(([o, e]) => { Object.assign(visualViewport, o); visualViewport.dispatchEvent(new Event(e)); }, [o, e]), mer = () => pg.evaluate(() => { const a = document.querySelector("#act").getBoundingClientRect(), f = document.activeElement, r = f.getBoundingClientRect(), c = getComputedStyle(f), n = f.nodeName === "TEXTAREA" ? f.value.slice(0, f.selectionStart).split("\n").length : 0; return { dole: Math.round(a.bottom), nahore: Math.round(a.top), vyska: Math.round(a.height), klavesy: !!document.querySelector(".klav")?.offsetHeight, tlacitko: !!document.querySelector("#act .btn:not(.sq)")?.offsetHeight, radek: Math.round(n ? r.top + parseFloat(c.paddingTop) + n * parseFloat(c.lineHeight) - f.scrollTop : r.bottom) }; });
  for (const [g, sama] of [["sest-6", true], ["dopl-18g", false], ["prom-18a", false]]) {
    await pg.evaluate(g => { const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); B.test.start(S, [S.pool.find(e => e.g === g), S.pool.find(e => e.g === "prom-18a")]); }, g); await pg.waitForSelector("#f0"); await pg.focus("#f0");
    await vv({ height: 515 }, "resize"); await pg.waitForTimeout(60); await vv({ offsetTop: 152 }, "scroll"); await pg.waitForTimeout(260);
    let m = await mer(); if (Math.abs(m.dole - 667) > 1) fail(name, `${g}: lišta končí na ${m.dole}, klávesnice začíná na 667`); if (m.vyska > (sama ? 72 : 150)) fail(name, `${g}: lišta je při psaní vysoká ${m.vyska}`); if (sama && (!m.klavesy || m.tlacitko)) fail(name, g + ": nad klávesnicí mají být jen znaky");
    if (sama) { for (let i = 0; i < 16; i++) { await pg.keyboard.type("x := 1;"); await pg.keyboard.press("Enter"); } await pg.waitForTimeout(80); m = await mer(); if (m.radek > m.nahore) fail(name, `psaná řádka je pod lištou (${m.radek} > ${m.nahore})`); await pg.screenshot({ path: path.join(ROOT, "_pomocne", "vzhled", "klavesnice.png") }); }
    await pg.evaluate(() => document.activeElement.blur()); await vv({ height: 874, offsetTop: 24 }, "resize"); await pg.waitForTimeout(260); m = await mer(); if (m.dole !== 874 || !m.tlacitko) fail(name, `${g}: po zavření klávesnice se lišta nevrátila (${m.dole})`); await vv({ offsetTop: 0 }, "scroll");
  }
  await cx.close();
  // Android okno rovnou zmenší; když člověk klávesnici schová a políčko zůstane vybrané, tlačítka se musí vrátit
  const { cx: ca, pg: pa } = await open(ed, { ...opts, viewport: { width: 412, height: 867 } }, { name: name + " na Androidu" }); await pa.evaluate(() => { localStorage.setItem("biflovna.psat", "true"); const B = window.__biflovna, S = B.SUBJECTS.find(x => x.id === "pt"); B.test.start(S, [S.pool.find(e => e.g === "sest-6")]); }); await pa.waitForSelector("#f0"); await pa.focus("#f0");
  const stav = () => pa.evaluate(() => ({ dole: Math.round(document.querySelector("#act").getBoundingClientRect().bottom), tl: !!document.querySelector("#act .btn:not(.sq)").offsetHeight, kl: !!document.querySelector(".klav").offsetHeight })), chci = async (w, kde) => { await pa.waitForTimeout(300); const m = await stav(); if (JSON.stringify(m) !== JSON.stringify(w)) fail(name, `Android ${kde}: ${JSON.stringify(m)}`); };
  await chci({ dole: 867, tl: true, kl: true }, "před klávesnicí"); await pa.setViewportSize({ width: 412, height: 540 }); await chci({ dole: 540, tl: false, kl: true }, "s klávesnicí"); await pa.setViewportSize({ width: 412, height: 867 }); await chci({ dole: 867, tl: true, kl: true }, "po schování klávesnice"); await ca.close();
  done.push(name + ": lišta drží nad klávesnicí i po posunu stránky, na iPhonu i Androidu");
}

// ---------- zápisky podle nové stavby: přehled částí, „zkus si to“ a hlášení nové verze ----------
async function zapisky(br, opts, name, id) {
  const { cx, pg } = await open(br, opts, { name }), kap = await pg.evaluate(id => window.__biflovna.SUBJECTS.find(s => s.id === id).chapters.map(c => c.k), id); let uloh = 0;
  for (const k of kap) {
    await pg.evaluate(([id, k]) => { location.hash = `#/s/${id}/learn/${k}`; }, [id, k]); await pg.waitForFunction(k => location.hash.endsWith("/" + k) && document.querySelector("#doc .part"), k); await pg.waitForTimeout(40);
    const m = await pg.evaluate(() => ({ uvod: !!document.querySelector("#doc .part > .uvod"), cast: document.querySelectorAll(".mapa button").length, h3: document.querySelectorAll("#doc h3").length, tahak: document.querySelectorAll(".tahak li").length, zkusit: document.querySelectorAll("[data-w=zkus],[data-w=otazka]").length, pr: [...document.querySelectorAll(".pr")].filter(p => !p.querySelector("strong") || !p.querySelector("li.v code")).length }));
    if (!m.uvod || m.cast !== m.h3 || m.cast < 3 || m.tahak < 4 || !m.zkusit && !/^(vzo|zap)$/.test(k) || m.pr) fail(name, `kapitola ${k}: ${JSON.stringify(m)}`);
    await pg.click(`.mapa button:nth-child(${m.cast})`); await pg.waitForFunction(() => { const h = [...document.querySelectorAll("#doc h3")].pop().getBoundingClientRect(); return h.top > 0 && h.top < innerHeight; }, null, { timeout: 2500 }).catch(() => fail(name, `kapitola ${k}: přehled neskočil na poslední část`));
    for (let i = 0, n = await pg.locator("[data-w=zkus]").count(); i < n; i++, uloh++) {
      const w = pg.locator("[data-w=zkus]").nth(i), druh = await w.getAttribute("data-p"), verdikt = () => w.locator(".verdikt").waitFor(), dal = async () => { await w.locator("[data-a=dal]").click(); await w.locator(".verdikt").waitFor({ state: "detached" }); };
      if (await w.locator("[data-a=moznost]").count()) { await w.locator("[data-a=moznost]").first().click(); await verdikt(); if (await w.locator(".odpo .ok").count() !== 1) fail(name, druh + ": po odpovědi není vidět správná možnost"); await dal(); continue; }
      for (const g of await w.locator(".zv").all()) await g.locator("button").first().click(); const pole = await w.locator("[data-z]").count(); for (let j = 0; j < pole; j++) await w.locator("[data-z]").nth(j).fill("77");
      await w.locator("[data-a=over]").click(); await verdikt(); if (pole && await w.locator("[data-z]").first().inputValue() !== "77") fail(name, druh + ": po kontrole zmizela odpověď"); if (!await w.locator("em").count()) fail(name, druh + ": u špatné odpovědi chybí správná");
      await dal(); if (pole && await w.locator("[data-z]").first().inputValue()) fail(name, druh + ": v nové úloze zůstala stará odpověď");
      await w.locator("[data-a=nevim]").click(); await verdikt(); if (await w.locator("em").count() !== await w.locator(".zf").count()) fail(name, druh + ": postup neukázal všechny výsledky"); await dal();
    }
    for (const e of await pg.evaluate(LOOK)) fail(`${name} ${k} po vyplnění`, e);
  }
  await cx.close(); done.push(`${name}: ${kap.length} kapitol, ${uloh} úloh „Zkus si to“`);
}

const SMALL = { ...PHONE, viewport: { width: 320, height: 640 } }, jobs = {
  telefon: () => screens(wk, PHONE, "telefon", ""), "malý telefon": () => screens(wk, SMALL, "malý telefon", ""), počítač: () => screens(ed, DESKTOP, "počítač", ""), světlý: () => screens(wk, PHONE, "světlý", "light"),
  testy: () => tests(wk, PHONE, "testy"), "testy na počítači": () => tests(ed, DESKTOP, "testy na počítači"), úlohy: () => ukoly(wk, PHONE, "úlohy"), "úlohy na počítači": () => ukoly(ed, DESKTOP, "úlohy na počítači"), pozadí: () => pozadi(wk, PHONE, "pozadí"), "pozadí na počítači": () => pozadi(ed, DESKTOP, "pozadí na počítači"),
  prst: () => prst(wk, PHONE, "prst", "59px 34px"), "prst na malém telefonu": () => prst(wk, SMALL, "prst na malém telefonu"), "prst na Androidu": () => prst(ed, { ...PHONE, viewport: { width: 412, height: 867 } }, "prst na Androidu", "24px 0px"), "prst naležato": () => prst(wk, { ...PHONE, viewport: { width: 844, height: 390 } }, "prst naležato", "0px 21px"), "myš na počítači": () => prst(ed, DESKTOP, "myš na počítači"),
  zápisky: () => Promise.all([zapisky(wk, SMALL, "zápisky", "pt"), zapisky(wk, SMALL, "zápisky k sítím", "upcs")]), "zápisky na počítači": () => Promise.all([zapisky(ed, DESKTOP, "zápisky na počítači", "pt"), zapisky(ed, DESKTOP, "zápisky k sítím na počítači", "upcs")]),
  klávesnice: () => klavesnice(wk, PHONE, "klávesnice"),
  hned: () => hned(wk, PHONE, "hned"), "hned na počítači": () => hned(ed, DESKTOP, "hned na počítači"),
  tabulky: () => tabulky(wk, SMALL, "tabulky"), "tabulky na počítači": () => tabulky(ed, DESKTOP, "tabulky na počítači"),
  nástroje: () => tools(ed, DESKTOP, "nástroje"), aktualizace: () => updates(wk, PHONE, "aktualizace"), načítání: () => boot(wk, PHONE, "načítání"), "načítání na počítači": () => boot(ed, DESKTOP, "načítání na počítači"),
};
const arg = process.argv.slice(2), pick = arg.filter(a => a[0] !== "-"), krome = arg.filter(a => a[0] === "-").map(a => a.slice(1)), names = Object.keys(jobs).filter(n => (!pick.length || pick.includes(n)) && !krome.includes(n));      // „-telefon“ = všechno kromě téhle části
await Promise.all(names.map(n => jobs[n]().catch(e => fail(n, "kontrola spadla: " + String(e.message).split("\n")[0]))));
await Promise.all([wk.close(), ed.close()]); s.close();
for (const d of done) console.log("  " + d);
const uniq = [...new Set(errs)]; for (const e of uniq.slice(0, 60)) console.log("  CHYBA " + e);
console.log(uniq.length ? `\nChyb: ${uniq.length}` : `\nV pořádku za ${Math.round((Date.now() - T0) / 1000)} s.`);
process.exit(uniq.length ? 1 : 0);

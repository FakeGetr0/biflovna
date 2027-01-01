// Zkouška okna pro Windows přesně tak, jak ho dostanou lidé. Běží na skryté ploše (pc/examples/plocha.rs), na obrazovce se nic neukáže.
// Spuštění:  node scripts/kontrola-pc.mjs [okno] [nacitani] [schovane] [ukladani] [podruhe] [aktualizace] [pad] [instalator]      (bez výběru všechno, asi půl minuty)
// Předtím:   cd pc && cargo build --release && cargo build --examples
import { spawn, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { ROOT, chromiumPW } from "./prohlizec.mjs";

const at = (...p) => path.join(ROOT, ...p);
const EXE = process.env.BIFLOVNA_EXE || at("build/cargo/release/Biflovna.exe"), HELPER = at("build/cargo/debug/examples/plocha.exe"), FAKE = at("build/cargo/debug/examples/instalator.exe");
const TMP = at("_pomocne/pc"), only = process.argv.slice(2), errors = [], info = [];
const sleep = ms => new Promise(r => setTimeout(r, ms)), kb = b => Math.round(b / 1024) + " KB", mb = b => (b / 1048576).toFixed(0) + " MB";
const VERSION = JSON.parse(fs.readFileSync(at("package.json"), "utf8")).version;
fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });

let port = 9410;
async function desk(name) {                                         // jedna skrytá plocha, vlastní složka s daty, vlastní port
  const data = path.join(TMP, name), cdp = port++; fs.mkdirSync(data, { recursive: true });
  const p = spawn(HELPER, ["Biflovna-" + name + "-" + process.pid], { env: { ...process.env, BIFLOVNA_DATA: data, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${cdp}` }, stdio: ["pipe", "pipe", "inherit"] });
  const lines = readline.createInterface({ input: p.stdout }), queue = []; lines.on("line", l => queue.shift()?.(JSON.parse(l)));
  const next = () => new Promise(r => queue.push(r)), ready = next();
  const say = (...a) => { const r = next(); p.stdin.write(a.join("\t") + "\n"); return r; };
  await ready;
  const d = {
    data, say, bad: t => errors.push(`${name}: ${t}`), note: t => info.push(`${name}: ${t}`),
    wins: async f => (await say("okna")).filter(w => w.visible && (!f || f(w))),
    main: () => d.wait(async () => (await d.wins(w => w.class === "Biflovna.Okno"))[0], 15000, "okno"),
    async wait(f, ms = 8000, what = "podmínka") { const end = Date.now() + ms; for (;;) { const v = await f(); if (v) return v; if (Date.now() > end) throw new Error("nedočkal jsem se: " + what); await sleep(40); } },
    async open(exe = EXE, pw = true) {
      const s = exe ? await say("start", exe) : { pid: (await d.main()).pid, t: Date.now() }; if (s.error) throw new Error(s.error); d.pid = s.pid; d.t = s.t; d.win = await d.main(); d.shown = Date.now() - s.t; if (!pw) return null;
      let br; await d.wait(async () => { try { br = await chromiumPW.connectOverCDP(`http://127.0.0.1:${cdp}`, { timeout: 4000 }); return true; } catch { return false; } }, 15000, "WebView2");
      d.br = br; const c = br.contexts()[0]; d.page = await d.wait(() => c.pages()[0], 5000, "stránka");
      d.page.setDefaultTimeout(8000); d.page.on("pageerror", e => d.bad("chyba ve stránce: " + e.message)); d.page.on("console", m => { if (m.type() === "error" && !/github\.io|neni\.txt|win\.ini/.test(m.text() + m.location().url)) d.bad("konzole: " + m.text()); });
      return d.page;
    },
    big: async () => { d.win = await d.wait(async () => { const w = (await d.main()); return w.h >= 500 && w; }, 12000, "velké okno"); },          // načítání běží v malém okně, to se pak změní na velké
    ready: async () => { await d.page.waitForFunction(() => window.__biflovna && !document.querySelector("#boot"), null, { polling: 50 }); await d.big(); },
    old: (min = 60) => { const f = path.join(d.data, "okno.txt"), t = Date.now() / 1000 - min * 60; fs.utimesSync(f, t, t); },                     // jako by se appka zavřela už dávno
    async close(how = [16, 0, 0]) { await say("posli", d.win.hwnd, ...how); await d.wait(async () => !(await say("zije", d.pid)).alive, 8000, "konec programu"); await d.br?.close().catch(() => {}); },
    shot: f => say("snimek", d.win.hwnd, path.join(TMP, f + ".bmp")),
    end: () => new Promise(r => { p.on("exit", r); p.stdin.end("konec\n"); setTimeout(() => p.kill(), 3000).unref(); }),
  };
  return d;
}
const go = (p, h) => p.evaluate(x => { location.hash = x; }, h).then(() => sleep(120));
const offline = p => p.route(/^https:\/\/[^/]*github\.io\//, r => r.abort());

const PARTS = {
  async okno(d) {
    const p = await d.open(), m0 = d.win; const k0 = m0.dpi / 96; if (Math.abs(m0.w - 380 * k0) > 2 || Math.abs(m0.h - 300 * k0) > 2) d.bad(`načítací okno má ${m0.w}×${m0.h}`); await d.ready();
    d.note(`velké okno za ${Date.now() - d.t} ms`); const w = d.win, t = await p.evaluate(() => ({ url: location.href, plat: window.__biflovna.PLATFORM, o: performance.timeOrigin, fcp: performance.getEntriesByType("paint").find(x => x.name === "first-contentful-paint")?.startTime || 0, t0: window.__T0, bg: getComputedStyle(document.documentElement).backgroundColor, w: innerWidth, dpr: devicePixelRatio, touch: isSecureContext }));
    const lost = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 400)); return [...document.images].filter(i => i.getAttribute("src")).filter(i => i.complete ? !i.naturalWidth : i.offsetParent).map(i => i.src.slice(0, 60)); });
    if (t.url !== "https://biflovna.localhost/" && !t.url.startsWith("https://biflovna.localhost/#")) d.bad("adresa " + t.url);
    if (t.plat !== "pc") d.bad("stránka nepoznala okno: " + t.plat); if (lost.length) d.bad("chybí obrázky: " + lost); if (!t.touch) d.bad("není zabezpečená adresa");
    if (w.title !== "Biflovna") d.bad("titulek " + w.title);
    const m = await d.say("pamet", d.pid);
    d.note(`okno za ${Math.round(d.shown)} ms, stránka za ${Math.round(t.o + (t.fcp || t.t0) - d.t)} ms, paměť ${mb(m.private)} v ${m.processes} procesech, ${w.w}×${w.h} při ${w.dpi} DPI`);
    await d.shot("okno");
    // obrázky seminářů z exe, neznámý soubor 404
    const img = await p.evaluate(async () => { const r = []; for (const s of window.__biflovna.SUBJECTS) for (const m of s.seminars || []) for (const x of m.html.matchAll(/src="(sem\/[^"]+)"/g)) r.push((await fetch(x[1])).status); return [r.length, r.filter(x => x !== 200).length, (await fetch("neni.txt")).status]; });
    if (!img[0] || img[1] || img[2] !== 404) d.bad("soubory z exe: " + img); else d.note(`${img[0]} obrázků seminářů z exe`);
    // cizí adresa se v okně neotevře
    await p.evaluate(() => { location.href = "file:///C:/Windows/win.ini"; }); await sleep(250); if (!p.url().startsWith("https://biflovna.localhost/")) d.bad("okno odešlo na " + p.url());
    // nejmenší velikost, zmenšení a návrat
    await d.say("velikost", w.hwnd, 60, 60, 100, 100); const s = (await d.wins(x => x.hwnd === w.hwnd))[0], k = w.dpi / 96;
    if (s.w < 380 * k - 1 || s.h < 560 * k - 1) d.bad(`okno jde zmenšit na ${s.w}×${s.h}`); const iw = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth]); if (iw[1] > iw[0]) d.bad("v nejmenším okně stránka přetéká"); await sleep(300); await d.shot("nejmensi");
    await d.say("velikost", w.hwnd, 40, 40, 1300, 900); await sleep(200); const big = await p.evaluate(() => innerWidth * devicePixelRatio); if (big < 1200) d.bad("stránka se nezvětšila s oknem: " + big);
    // druhé spuštění ukáže to první
    await d.say("stav", w.hwnd, 6); const two = await d.say("start", EXE); await d.wait(async () => !(await d.say("zije", two.pid)).alive, 8000, "konec druhého spuštění");
    const ws = (await d.say("okna")).filter(x => x.class === "Biflovna.Okno"); if (ws.length !== 1) d.bad(`po druhém spuštění je ${ws.length} oken`); await d.wait(async () => !(await d.wins(x => x.hwnd === w.hwnd))[0]?.min, 3000, "druhé spuštění má okno ukázat");
    const t0 = Date.now(); await d.close(); d.note(`zavření ${Date.now() - t0} ms`);
  },
  // malé okno s kreslenou ikonou, pak na místě velké, při každém spuštění; po zavření nezůstane žádný proces
  async nacitani(d) {
    const place = path.join(d.data, "okno.txt"), text = "120 90 1010 733 0 0", small = w => w.h < 500 * w.dpi / 96;
    let p = await d.open(); const a = d.win; if (!small(a)) d.bad("první start nezačal malým oknem"); await p.waitForFunction(() => document.querySelector("#boot .okno1"));
    const s = await p.evaluate(() => ({ c: document.documentElement.classList.contains("okenko"), w: innerWidth, h: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight })); if (!s.c || Math.abs(s.w - 380) > 2 || Math.abs(s.h - 300) > 2) d.bad("stránka malé okno nepoznala: " + JSON.stringify(s));
    for (let i = 1; i < 5; i++) { await d.shot("nacitani" + i); await sleep(330); }
    await d.ready(); const b = d.win; if (b.hwnd !== a.hwnd) d.bad("velké okno je jiné okno"); if (await p.evaluate(() => document.documentElement.classList.contains("okenko") || innerHeight < 420)) d.bad("stránka zůstala v malém režimu"); await sleep(1100); await d.shot("nacitani5"); await d.close();
    if (!fs.existsSync(place)) d.bad("po zavření se neuložila poloha");
    p = await d.open(); if (!small(d.win)) d.bad("hned po zavření chybí načítání"); await p.waitForFunction(() => document.querySelector("#boot .okno1")).catch(() => d.bad("druhý start je bez kreslené ikony")); await d.ready(); await d.close();                       // druhý start hned potom
    const bezi = () => execFileSync("powershell", ["-NoProfile", "-Command", "Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.Name -match 'Biflovna|msedgewebview2' -and ($_.ExecutablePath -eq '" + EXE + "' -or $_.CommandLine -like '*" + d.data + "*') } | ForEach-Object { $_.Name }"], { encoding: "utf8" }).trim();
    let zbylo = ""; for (let i = 0; i < 8 && (zbylo = bezi()); i++) await sleep(400); if (zbylo) d.bad("po zavření běží dál: " + zbylo.replace(/\s+/g, ", ")); else d.note("po zavření neběží nic");
    fs.writeFileSync(place, text); d.old(); p = await d.open(); if (!small(d.win)) d.bad("po hodině má být načítání"); await d.close(); if (fs.readFileSync(place, "utf8").trim() !== text) d.bad("zavření během načítání přepsalo polohu: " + fs.readFileSync(place, "utf8"));
    d.old(); await d.open(); await d.ready(); const w = d.win; if (w.x !== 120 || w.y !== 90 || w.w !== 1010 || w.h !== 733) d.bad(`velké okno je na ${w.x},${w.y} ${w.w}×${w.h}`); await d.close();
    fs.writeFileSync(place, "120 90 1010 733 1 1"); d.old(); await d.open(); await d.shot("nacitani-svetle"); await d.ready(); if (!d.win.zoomed) d.bad("zvětšené okno se po načtení nezvětšilo"); await d.close(); d.note("malé okno, velké na svém místě, zavření v půlce");
  },
  async schovane(d) {                                                 // Playwright drží stránku „viditelnou“, proto přímo přes DevTools
    await d.open(EXE, false); const pageUrl = await d.wait(async () => (await fetch(`http://127.0.0.1:${d.cdp}/json`).then(r => r.json()).catch(() => [])).find(x => x.type === "page")?.webSocketDebuggerUrl, 15000, "WebView2");
    const ws = new WebSocket(pageUrl); await new Promise(r => { ws.onopen = r; }); let n = 0; const ask = e => new Promise(r => { const id = ++n; ws.addEventListener("message", m => { const x = JSON.parse(m.data); if (x.id === id) r(x.result.result.value); }); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression: e, awaitPromise: true, returnByValue: true } })); });
    const look = "new Promise(r=>{let n=0;const f=()=>{n++;requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>r(document.visibilityState+' '+(n>5)),350)})"; await d.big(); await sleep(1200);
    const a = await ask(look), m0 = await d.say("pamet", d.pid); await d.say("stav", d.win.hwnd, 6); await sleep(700); const b = await ask(look); await sleep(1500); const m1 = await d.say("pamet", d.pid); await d.say("stav", d.win.hwnd, 9); await sleep(400); const c = await ask(look);
    if (a !== "visible true" || b !== "hidden false" || c !== "visible true") d.bad(`kreslení: otevřené ${a}, schované ${b}, vrácené ${c}`); d.note(`schované okno nekreslí, paměť ${mb(m0.private)} → ${mb(m1.private)}`); ws.close(); await d.close();
  },
  async ukladani(d) {
    const p = await d.open(); await offline(p); await d.ready();
    const dialog = () => d.wait(async () => (await d.wins(w => w.class === "#32770"))[0], 15000, "dialog Uložit");
    const save = async (name, act) => {
      await act(); const g = await dialog(), kids = await d.say("deti", g.hwnd), ed = kids.filter(c => c.class === "Edit" && c.visible)[0];
      await d.shot2?.(); if (!ed) { d.bad("v dialogu není políčko"); return ""; }
      await d.wait(async () => (await d.say("deti", g.hwnd)).find(c => c.hwnd === ed.hwnd)?.title, 3000, "předvyplněné jméno").catch(() => {});
      const given = (await d.say("deti", g.hwnd)).find(c => c.hwnd === ed.hwnd).title; await d.say("snimek", g.hwnd, path.join(TMP, "dialog-" + name + ".bmp"));
      const f = path.join(d.data, given); await d.say("text", ed.hwnd, f); await d.say("posli", g.hwnd, 0x111, 1, 0); await d.wait(async () => !(await d.wins(w => w.class === "#32770")).length, 5000, "zavření dialogu"); return f;
    };
    const toast = () => p.waitForFunction(() => document.querySelector(".toast")?.textContent, null, { timeout: 4000 }).then(h => h.jsonValue()).catch(() => "");
    await go(p, "#/s/pt"); await p.evaluate(() => document.querySelector('[data-do="pdf"]').click()); await p.waitForSelector('[data-do="pdf-go"]');
    const f = await save("pdf", () => p.evaluate(() => document.querySelector('[data-do="pdf-go"]').click())); const t = await toast();
    const b = f && fs.existsSync(f) ? fs.readFileSync(f) : Buffer.alloc(0); if (b.subarray(0, 5).toString() !== "%PDF-" || !b.subarray(-8).includes("%%EOF")) d.bad("PDF se neuložilo celé"); else d.note(`PDF ${path.basename(f)} ${kb(b.length)}, hláška „${t}“`);
    // zrušený dialog nic nehlásí
    await sleep(2600); await p.evaluate(() => { document.querySelector(".toast")?.remove(); document.querySelector('[data-do="pdf"]').click(); }); await p.waitForSelector('[data-do="pdf-go"]'); await p.evaluate(() => document.querySelector('[data-do="pdf-go"]').click());
    const g = await dialog(); await sleep(150); await d.say("posli", g.hwnd, 0x111, 2, 0); await d.wait(async () => !(await d.wins(w => w.class === "#32770")).length, 5000, "zrušení dialogu"); await sleep(250);
    const c = await p.evaluate(() => document.querySelector(".toast")?.textContent || ""); if (c) d.bad("po zrušení se ukázalo „" + c + "“");
    await d.close();
  },
  async podruhe(d) {
    let p = await d.open(); await offline(p); await d.ready();
    await d.say("velikost", d.win.hwnd, 111, 77, 1010, 733); await sleep(150);
    await go(p, "#/nastaveni"); await p.evaluate(() => { document.querySelector('[data-do="theme"][data-v="light"]').click(); localStorage.setItem("biflovna.zkouska", JSON.stringify({ ahoj: "ěščř" })); });
    await sleep(200); await d.shot("svetle"); await d.close();                                            // hned zavřít: poslední zápis se nesmí ztratit
    p = await d.open(); await offline(p); await d.ready(); const w = d.win;
    if (w.x !== 111 || w.y !== 77 || w.w !== 1010 || w.h !== 733) d.bad(`poloha po druhém startu ${w.x},${w.y} ${w.w}×${w.h}`);
    const s = await p.evaluate(() => [localStorage.getItem("biflovna.zkouska"), document.documentElement.dataset.theme]); if (s[0] !== '{"ahoj":"ěščř"}' || s[1] !== "light") d.bad("data po druhém startu: " + s);
    await sleep(200); await d.shot("svetle2"); await d.say("stav", w.hwnd, 3); await sleep(150); await d.close();
    p = await d.open(); await offline(p); await d.ready(); if (!d.win.zoomed) d.bad("zvětšené okno se neotevřelo zvětšené"); await d.close();
    fs.writeFileSync(path.join(d.data, "okno.txt"), "-30000 -30000 900 700 0 0"); await d.open(); if (d.win.x < -10000) d.bad("okno se otevřelo mimo obrazovku"); await d.close();        // odpojený monitor
    fs.writeFileSync(path.join(d.data, "okno.txt"), "nesmysl"); await d.open(); await d.ready(); await d.close(); d.note("poloha, zvětšení, světlý vzhled i data vydrží");
  },
  async aktualizace(d) {
    const nova = path.join(d.data, "nova"), bytes = fs.readFileSync(FAKE), sha = crypto.createHash("sha256").update(bytes).digest("hex"), log = path.join(nova, "spusteno.txt");
    const put = () => { fs.mkdirSync(nova, { recursive: true }); fs.writeFileSync(path.join(nova, "Biflovna-99.0.0.exe"), bytes); fs.writeFileSync(path.join(nova, "Biflovna-1.0.0.exe"), "staré"); };
    const start = async (v, h) => { put(); const p = await d.open(); await p.route(/^https:\/\/[^/]*github\.io\/.*version\.json/, r => r.fulfill({ json: { version: v, minApp: "2.0.0", contentHash: "x", contentDate: "2000-01-01", pc: "https://github.com/FakeGetr0/biflovna/releases/latest/download/neni-" + Date.now() + ".exe", pcSha256: h }, headers: { "access-control-allow-origin": "*" } })); await p.reload(); await d.ready(); await go(p, "#/nastaveni"); return p; };
    const offer = p => p.waitForSelector('[data-do="update"]', { timeout: 5000 }).then(() => true, () => false);
    // zavření okna: nainstaluje potichu a znovu se neotevře
    let p = await start("99.0.0", sha); if (!await offer(p)) d.bad("nabídka nové verze se neukázala"); if (fs.existsSync(path.join(nova, "Biflovna-1.0.0.exe"))) d.bad("starý instalátor se neuklidil");
    await sleep(300); await d.shot("aktualizace"); await d.close(); await d.wait(() => fs.existsSync(log), 4000, "spuštění instalátoru").catch(e => d.bad(e.message)); await sleep(100);
    let a = fs.existsSync(log) ? fs.readFileSync(log, "utf8") : ""; if (a !== "/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /NORELAUNCH") d.bad("po zavření: " + a); fs.rmSync(log, { force: true });
    // tlačítko Restartovat: totéž, ale appka se pak otevře
    p = await start("99.0.0", sha); if (await offer(p)) { await p.evaluate(() => document.querySelector('[data-do="update"]').click()); await d.wait(async () => !(await d.say("zije", d.pid)).alive, 8000, "zavření po Restartovat"); await d.br.close().catch(() => {}); await d.wait(() => fs.existsSync(log), 4000, "spuštění instalátoru").catch(e => d.bad(e.message)); await sleep(100); }
    a = fs.existsSync(log) ? fs.readFileSync(log, "utf8") : ""; if (a !== "/VERYSILENT /SUPPRESSMSGBOXES /NORESTART") d.bad("po Restartovat: " + a); fs.rmSync(log, { force: true });
    // špatný otisk, chybějící otisk a starší verze se nenabídnou ani nespustí
    for (const [v, h] of [["99.0.0", "0".repeat(64)], ["99.0.0", ""], ["1.0.0", sha]]) { p = await start(v, h); await sleep(1700); if (await p.$('[data-do="update"]')) d.bad(`nabídla se verze ${v} s otiskem „${h.slice(0, 6)}“`); await d.close(); await sleep(150); if (fs.existsSync(log)) { d.bad(`spustil se instalátor verze ${v} s otiskem „${h.slice(0, 6)}“`); fs.rmSync(log, { force: true }); } }
    d.note("po zavření, po Restartovat, špatný otisk, bez otisku, starší verze");
  },
  async pad(d) {
    const p = await d.open(); await offline(p); await d.ready(); await go(p, "#/s/pt/learn/ham"); const s = await p.context().newCDPSession(p);
    s.send("Page.crash").catch(() => {}); await sleep(300); await d.br.close().catch(() => {});
    const again = async what => { let ok = false; await d.wait(async () => { try { const b = await chromiumPW.connectOverCDP(`http://127.0.0.1:${d.cdp}`, { timeout: 2500 }), q = b.contexts()[0].pages()[0]; ok = await q.evaluate(() => window.__biflovna && (location.hash || "#/")); await b.close(); return ok; } catch { return false; } }, 15000, what).catch(e => d.bad(e.message)); return ok; };
    d.note(`po pádu stránky zpátky na ${await again("návrat po pádu stránky")}`);
    const kids = (await d.say("okna")).length; 
    const list = JSON.parse(execFileSync("powershell", ["-NoProfile", "-Command", `Get-CimInstance Win32_Process -Filter "ParentProcessId=${d.pid}" | Select-Object ProcessId,Name | ConvertTo-Json -AsArray`.replace(" -AsArray", "")], { encoding: "utf8" }) || "[]"); const br = [list].flat().find(x => /msedgewebview2/i.test(x.Name));
    if (!br) d.bad("nenašel jsem WebView2 (oken " + kids + ")"); else { process.kill(br.ProcessId); await sleep(500); d.note(`po pádu WebView2 zpátky na ${await again("návrat po pádu WebView2") }`); }
    if (!(await d.say("zije", d.pid)).alive) d.bad("okno po pádu skončilo"); else await d.close();
  },
  // celý život instalace vedle té skutečné: přes verzi 1.x, tichá aktualizace z appky, odinstalace
  async instalator(d) {
    const iscc = at("_nastroje/inno/ISCC.exe"), setup = path.join(TMP, "Biflovna-Setup.exe"), app = path.join(process.env.LOCALAPPDATA, "Programs", "Biflovna zkouska"), exe = path.join(app, "Biflovna.exe"), menu = path.join(process.env.APPDATA, "Microsoft/Windows/Start Menu/Programs/Biflovna zkouska.lnk");
    execFileSync(iscc, ["/Q", "/DAppVersion=99.0.0", "/DZkouska=1", at("installer/Biflovna.iss")]); d.note(`instalátor ${kb(fs.statSync(setup).size)}`);
    const run = async (file, ...a) => { const s = await d.say("start", file, ...a), t = Date.now(); if (s.error) throw new Error(s.error); await d.wait(async () => !(await d.say("zije", s.pid)).alive, 30000, "konec instalátoru"); return Date.now() - t; };
    const quiet = ["/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART"];
    fs.mkdirSync(path.join(app, "_internal", "www"), { recursive: true }); fs.writeFileSync(path.join(app, "_internal", "www", "index.html"), "1.x"); fs.writeFileSync(exe, "staré exe");
    try {
      const ms = await run(setup, ...quiet, "/NORELAUNCH"); if (fs.existsSync(path.join(app, "_internal"))) d.bad("po staré verzi zůstala složka _internal"); if (!fs.existsSync(exe) || fs.statSync(exe).size !== fs.statSync(EXE).size) d.bad("exe se nepřepsalo"); if (!fs.existsSync(menu)) d.bad("chybí zástupce v nabídce Start");
      await sleep(400); if ((await d.wins(w => w.class === "Biflovna.Okno")).length) d.bad("s /NORELAUNCH se appka otevřela");
      d.note(`instalace přes 1.x ${ms} ms, na disku ${kb(fs.readdirSync(app).reduce((s, f) => s + fs.statSync(path.join(app, f)).size, 0))}`);
      // stará 1.x ještě běží, drží svoje soubory a sama spustila nový instalátor: ten počká a appku zase otevře
      fs.mkdirSync(path.join(app, "_internal"), { recursive: true }); fs.copyFileSync("C:/Windows/System32/version.dll", path.join(app, "_internal", "drzena.dll")); fs.copyFileSync(FAKE, exe); const t1 = Date.now(), o = await d.say("start", exe, setup); if (o.error) throw new Error(o.error);
      await d.wait(() => fs.existsSync(path.join(app, "_internal", "stav.txt")), 5000, "stará appka"); if (fs.readFileSync(path.join(app, "_internal", "stav.txt"), "utf8") !== "true") d.bad("zkouška: stará appka svůj soubor nedrží");
      d.win = await d.wait(async () => (await d.wins(w => w.class === "Biflovna.Okno"))[0], 30000, "nová appka po přechodu z 1.x"); d.pid = d.win.pid; if (fs.existsSync(path.join(app, "_internal"))) d.bad("po přechodu z běžící 1.x zůstala složka _internal"); if (fs.statSync(exe).size !== fs.statSync(EXE).size) d.bad("po přechodu z běžící 1.x je tam pořád staré exe");
      d.note(`přechod z běžící 1.x za ${((Date.now() - t1) / 1000).toFixed(1)} s`); await sleep(900); await d.close();
      // aktualizace z běžící appky: skutečný instalátor, Restartovat, appka se sama vrátí
      const nova = path.join(d.data, "nova"), b = fs.readFileSync(setup), sha = crypto.createHash("sha256").update(b).digest("hex"), link = fs.statSync(menu).mtimeMs; fs.mkdirSync(nova, { recursive: true }); fs.writeFileSync(path.join(nova, "Biflovna-99.0.0.exe"), b);
      const p = await d.open(exe); await p.route(/^https:\/\/[^/]*github\.io\/.*version\.json/, r => r.fulfill({ json: { version: "99.0.0", minApp: "2.0.0", contentHash: "x", contentDate: "2000-01-01", pc: "https://github.com/x/neni.exe", pcSha256: sha }, headers: { "access-control-allow-origin": "*" } })); await p.reload(); await d.ready(); await go(p, "#/nastaveni"); await p.waitForSelector('[data-do="update"]');
      const old = d.pid, t = Date.now(); await p.evaluate(() => document.querySelector('[data-do="update"]').click()); await d.wait(async () => { const w = (await d.wins(w => w.class === "Biflovna.Okno"))[0]; return w && w.pid !== old && w; }, 30000, "návrat appky po aktualizaci"); d.note(`Restartovat: za ${((Date.now() - t) / 1000).toFixed(1)} s zpátky v nové verzi`); if (fs.statSync(menu).mtimeMs !== link) d.bad("aktualizace přepsala zástupce");
      await d.br.close().catch(() => {}); d.win = await d.main(); d.pid = d.win.pid; d.br = null; await sleep(900); await d.close();
      // průvodce stránku po stránce (bez zástupce na ploše, ten by na chvíli viděl uživatel); na konci spustí appku
      await d.say("start", setup, "/MERGETASKS=!desktopicon"); const w = await d.wait(async () => (await d.wins(w => w.class === "TWizardForm"))[0], 10000, "průvodce");
      const kids = async () => (await d.say("deti", w.hwnd)).filter(c => c.visible), snap = async n => { await sleep(350); await d.say("snimek", w.hwnd, path.join(TMP, `pruvodce${n}.bmp`)); };
      const press = async re => { const b = (await kids()).find(c => c.class === "TNewButton" && re.test(c.title.replace("&", ""))); if (!b) throw new Error("v průvodci chybí tlačítko " + re); await d.say("posli", b.hwnd, 0xf5, 0, 0); };
      await snap(1); await press(/^Další/); await snap(2); if (!(await kids()).some(c => c.class === "TNewCheckListBox")) d.bad("průvodce se neptá na zástupce"); await press(/^(Instalovat|Další)/);
      await d.wait(async () => (await kids()).some(c => /Dokončit/.test(c.title.replace("&", ""))), 15000, "konec průvodce"); await snap(3); await press(/^Dokončit/); d.win = await d.main(); d.pid = d.win.pid; await sleep(900); await d.close();
    } finally {
      await sleep(300); const un = path.join(app, "unins000.exe"); if (fs.existsSync(un)) { await run(un, ...quiet).catch(e => d.bad("odinstalace: " + e.message)); await d.wait(() => !fs.existsSync(app), 12000, "smazání složky").catch(() => d.bad("po odinstalaci zůstalo: " + fs.readdirSync(app))); } if (fs.existsSync(menu)) d.bad("po odinstalaci zůstal zástupce v nabídce Start");
    }
  },
};

const t0 = Date.now(), run = Object.keys(PARTS).filter(k => !only.length || only.includes(k));
for (const f of [EXE, HELPER, FAKE]) if (!fs.existsSync(f)) { console.error("Chybí " + f + " (cd pc && cargo build --release && cargo build --examples)"); process.exit(1); }
// dvě vlny: v první se měří start a velikost okna, osm oken naráz by se brzdilo navzájem
const PRVNI = ["okno", "nacitani"], jedno = async k => { const d = await desk(k); d.cdp = 9410 + run.indexOf(k); try { await PARTS[k](d); } catch (e) { d.bad(e.message.split("\n")[0]); await d.shot("chyba-" + k).catch(() => {}); } await d.end(); };
for (const vlna of [run.filter(k => PRVNI.includes(k)), run.filter(k => !PRVNI.includes(k))]) await Promise.all(vlna.map(jedno));
console.log([...info, ...errors.map(e => "CHYBA " + e)].map(x => "  " + x).join("\n"));
console.log(errors.length ? `\nChyb: ${errors.length}` : `\nV pořádku za ${Math.round((Date.now() - t0) / 1000)} s (verze ${VERSION}, exe ${kb(fs.statSync(EXE).size)}).`);
process.exit(errors.length ? 1 : 0);

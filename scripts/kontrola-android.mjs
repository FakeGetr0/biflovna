// Zkouška APK ve virtuálních telefonech bez okna (Android 14 se starším WebView 113 a Android 16). Na obrazovce se nic neukáže.
// Spuštění:  node scripts/kontrola-android.mjs [34|36] [--nech]      (po jednom, každý asi 80 s; dva najednou se na počítači perou o výkon. --nech = nechat běžet)
// Emulátor a obrazy systému stáhne:  node scripts/setup-tools.mjs --telefony
import { execFile, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, T, androidTestApk, pkg } from "./tools.mjs";

const at = (...p) => path.join(ROOT, ...p), SDK = path.join(T, "android-sdk"), HOME = path.join(T, "android-home"), AVD = path.join(HOME, "avd"), ADB = path.join(SDK, "platform-tools", "adb.exe"), OUT = at("_pomocne", "android");
Object.assign(process.env, { ANDROID_USER_HOME: HOME, ANDROID_AVD_HOME: AVD, ANDROID_SDK_ROOT: SDK, ANDROID_ADB_SERVER_PORT: "5039" });
const { _android } = await import(pathToFileURL(path.join(T, "pw", "node_modules", "playwright-core", "index.mjs")));
const args = process.argv.slice(2), PHONES = [["34", "default", 5580], ["36", "google_apis", 5582]].filter(p => !args.some(a => /^\d+$/.test(a)) || args.includes(p[0]));
const PKG = "cz.biflovna.app", APK = at("Instalace", "Android", "Biflovna.apk"), OLD = at("_pomocne", "stare-1.4.1", "Biflovna-1.4.1.apk"), errors = [], info = [], sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

function avd(api, tag) {                                                // virtuální telefon 1080×2400
  const dir = path.join(AVD, "bif" + api + ".avd"); if (fs.existsSync(path.join(dir, "config.ini"))) return; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(AVD, "bif" + api + ".ini"), `avd.ini.encoding=UTF-8\npath=${dir}\ntarget=android-${api}\n`);
  fs.writeFileSync(path.join(dir, "config.ini"), Object.entries({ AvdId: "bif" + api, "PlayStore.enabled": "false", "abi.type": "x86_64", "disk.dataPartition.size": "2G", "hw.audioInput": "no", "hw.audioOutput": "no", "hw.camera.back": "none", "hw.camera.front": "none", "hw.cpu.arch": "x86_64", "hw.cpu.ncore": 4, "hw.gps": "no", "hw.gpu.enabled": "yes", "hw.gpu.mode": "auto", "hw.keyboard": "no", "hw.lcd.density": 420, "hw.lcd.height": 2400, "hw.lcd.width": 1080, "hw.mainKeys": "no", "hw.ramSize": 2560, "hw.sdCard": "no", "image.sysdir.1": `system-images/android-${api}/${tag}/x86_64/`, "tag.id": tag }).map(x => x.join("=")).join("\n"));
}

// Emulátor se spouští se schovanou konzolí. Bez ní (detached) si k jeho potomkovi Windows otevřou na obrazovce okno Terminálu.
const ps = c => new Promise(r => execFile("powershell", ["-NoProfile", "-Command", c], { windowsHide: true, timeout: 20000 }, (e, o) => r(String(o || "").trim())));
const emulator = a => ps(`Start-Process -WindowStyle Hidden -FilePath '${path.join(SDK, "emulator", "emulator.exe")}' -ArgumentList '${a.join(" ")}'`), okna = async () => +await ps("@(Get-Process WindowsTerminal -ErrorAction SilentlyContinue).Count") || 0;

async function phone([api, tag, port], newer) {
  const id = "emulator-" + port, name = "Android " + { 34: 14, 36: 16 }[api], bad = t => errors.push(`${name}: ${t}`), note = t => info.push(`${name}: ${t}`);
  const adb1 = (...a) => new Promise((res, no) => execFile(ADB, ["-s", id, ...a], { encoding: "buffer", maxBuffer: 1 << 26, timeout: 60000 }, (e, o, er) => e && !o.length ? no(new Error(er.toString().trim().split("\n").pop() || e.message)) : res(o)));
  const adb = async (...a) => { for (let i = 0; ; i++) try { return await adb1(...a); } catch (e) { if (i > 4 || !/closed|offline|protocol fault/.test(e.message)) throw e; await sleep(1500); } };      // spojení s virtuálním telefonem občas na okamžik vypadne
  const sh = async (...a) => (await adb("shell", ...a)).toString().replace(/\r/g, "").trim();
  const wait = async (f, ms, what) => { const end = Date.now() + ms; for (;;) { const v = await Promise.resolve().then(f).catch(() => null); if (v) return v; if (Date.now() > end) throw new Error("nedočkal jsem se: " + what); await sleep(120); } };
  if ((await sh("getprop", "sys.boot_completed").catch(() => "")) !== "1") {
    avd(api, tag); const terminaly = await okna(); await emulator(["-avd", "bif" + api, "-no-window", "-no-audio", "-no-boot-anim", "-no-snapshot", "-gpu", "host", "-no-metrics", "-ports", `${port},${port + 1}`]);
    for (let i = 0; i < 5; i++) { await sleep(1200); if (await okna() > terminaly) { await adb1("emu", "kill").catch(() => {}); execFile("taskkill", ["/F", "/IM", "qemu-system-x86_64-headless.exe"], { windowsHide: true }, () => {}); throw new Error("virtuální telefon otevřel na obrazovce okno, vypínám ho"); } }
    setTimeout(() => execFile("powershell", ["-NoProfile", "-Command", "Get-Process qemu-system* | ForEach-Object { $_.PriorityClass = 'BelowNormal' }"], { windowsHide: true }, () => {}), 4000);       // hra nebo práce na počítači má přednost
    await wait(async () => (await sh("getprop", "sys.boot_completed")) === "1", 150000, "naběhnutí telefonu");
  }
  await adb("root").catch(() => {}); await adb("wait-for-device");
  for (const c of ["settings put global window_animation_scale 0", "settings put global transition_animation_scale 0", "settings put system accelerometer_rotation 0", "wm user-rotation lock 0", "settings put system font_scale 1.0", "rm -rf /sdcard/Download/Biflovna*", "pm clear com.android.providers.downloads", "pm clear com.android.documentsui", "pm clear com.google.android.documentsui", "svc power stayon true", "wm dismiss-keyguard", "cmd connectivity airplane-mode disable", `cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.${api === "36" ? "gestural" : "threebutton"}`]) await sh(c).catch(() => {});      // 16 gesta, 14 tři tlačítka

  let dev = null, p = null, last = Date.now(); const times = [], lap = n => { times.push(`${n} ${((Date.now() - last) / 1000).toFixed(0)}`); last = Date.now(); };
  const start = () => sh("am", "start", "-W", "-n", PKG + "/.MainActivity"), top = async () => ((await sh("dumpsys activity activities | grep -E 'topResumedActivity|ResumedActivity:' | head -1")).match(/ ([\w.]+\/[\w.]+)/) || [])[1] || "";
  const page = async () => { if (dev) await dev.close().catch(() => {}); dev = (await _android.devices({ port: 5039 })).find(d => d.serial() === id); dev.setDefaultTimeout(15000); p = await (await dev.webView({ pkg: PKG })).page(); p.setDefaultTimeout(9000); p.on("pageerror", e => bad("chyba ve stránce: " + e.message)); await p.waitForFunction(() => window.__biflovna && !document.querySelector("#boot"), null, { polling: 100 }); return p; };
  const shot = async f => fs.writeFileSync(path.join(OUT, `${api}-${f}.png`), await adb("exec-out", "screencap", "-p"));
  const ui = async () => { await sh("uiautomator", "dump", "/data/local/tmp/u.xml"); return [...(await sh("cat", "/data/local/tmp/u.xml")).matchAll(/<node [^>]*>/g)].map(m => { const g = k => (m[0].match(new RegExp(` ${k}="([^"]*)"`)) || [])[1] || "", b = g("bounds").match(/\d+/g).map(Number); return { text: g("text"), desc: g("content-desc"), id: g("resource-id"), x: (b[0] + b[2]) >> 1, y: (b[1] + b[3]) >> 1, on: g("enabled") === "true" }; }); };
  const tap = async (re, ms = 9000) => { const n = await wait(async () => (await ui()).find(n => n.on && (re.test(n.text) || re.test(n.desc))), ms, "tlačítko " + re); await sh("input", "tap", n.x, n.y); };
  const go = h => p.evaluate(x => { location.hash = x; }, h).then(() => sleep(150)), click = s => p.evaluate(x => document.querySelector(x).click(), s), toast = () => p.waitForFunction(() => document.querySelector(".toast")?.textContent, null, { timeout: 6000 }).then(h => h.jsonValue()).catch(() => "");
  const turn = async n => { for (let i = 0; i < 8; i++) { await sh("wm", "user-rotation", "lock", n); await sleep(900); if (await p.evaluate(() => innerWidth > innerHeight) === !!n) return; } };      // po změně nastavení si systém otočení chvíli vrací zpátky
  // Zpět a počkat, až nastane, co nastat má (pevná pauza by na přetíženém počítači nestačila)
  const back = async (ok, what) => { await sh("input", "keyevent", "BACK"); if (ok) await wait(ok, 6000, what).catch(() => bad(what)); }, hash = () => p.evaluate(() => location.hash);

  // ---------- přechod z vydané 1.4.1 ----------
  if (/Success/.test((await adb("uninstall", PKG).catch(() => "")).toString())) await sleep(3000);       // systém po odinstalaci chvíli uklízí a nově spuštěnou appku by ukončil
  if (fs.existsSync(OLD)) {
    await adb("install", "-r", OLD); await start(); const d0 = (await _android.devices({ port: 5039 })).find(d => d.serial() === id), q = await (await d0.webView({ pkg: PKG })).page(); await q.evaluate(() => localStorage.setItem("biflovna.zkouska", '"z 1.4.1"')); await sleep(6500); await sh("input", "keyevent", "HOME"); await d0.close();
  }
  await sh("logcat", "-c"); const out = (await adb("install", "-r", APK)).toString(); if (!/Success/.test(out)) throw new Error("instalace přes 1.4.1: " + out);
  const ms = +((await start()).match(/TotalTime: (\d+)/) || [])[1]; await sleep(500); await shot("nacitani"); await page();
  const s = await p.evaluate(() => ({ keep: localStorage.getItem("biflovna.zkouska"), plat: window.__biflovna.PLATFORM, ua: navigator.userAgent.match(/Chrome\/(\d+)/)[1], top: getComputedStyle(document.documentElement).getPropertyValue("--top"), bot: getComputedStyle(document.documentElement).getPropertyValue("--bot"), w: innerWidth, h: innerHeight }));
  if (fs.existsSync(OLD) && s.keep !== '"z 1.4.1"') bad("po přechodu z 1.4.1 zmizela data"); if (s.plat !== "android") bad("stránka nepoznala Android"); if (parseFloat(s.top) < 20 || (api === "36" ? parseFloat(s.bot) < 10 : parseFloat(s.bot) !== 0 || s.h > 880)) bad(`okraje pod lištami: ${s.top}, ${s.bot}`);
  note(`WebView ${s.ua}, okno za ${ms} ms, stránka ${s.w}×${s.h}, okraje ${s.top} a ${s.bot}`); await shot("uvod");

  if (fs.existsSync(OLD)) { await p.waitForSelector("#sheet[open] .nove", { timeout: 7000 }).catch(() => bad("po aktualizaci se neukázalo, co je nového")); await sleep(350); await shot("novinky"); await p.evaluate(() => document.querySelector("#sheet [data-do=sheet-x]")?.click()); await sleep(400); }

  lap("přechod"); // ---------- všechny obrazovky a obrázky ----------
  const list = await p.evaluate(() => window.__biflovna.SUBJECTS.flatMap(s => ["#/s/" + s.id, ...s.chapters.map(c => `#/s/${s.id}/learn/${c.k}`), ...(s.seminars || []).map(m => `#/s/${s.id}/sem/${m.n}`)]).concat("#/nastaveni", "#/"));
  for (const h of list) { await p.evaluate(x => { location.hash = x; }, h); await sleep(70); const o = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelector("#view").textContent.length]); if (o[0] > 0) bad(`${h} přetéká o ${o[0]}`); if (o[1] < 40) bad(`${h} je prázdná`); }
  const img = await p.evaluate(async () => { const r = []; for (const s of window.__biflovna.SUBJECTS) for (const m of s.seminars || []) for (const x of m.html.matchAll(/src="(sem\/[^"]+)"/g)) r.push((await fetch(x[1])).status); return [r.length, r.filter(x => x !== 200).length, (await fetch("neni.txt")).status]; }); if (!img[0] || img[1] || img[2] !== 404) bad("soubory z APK: " + img);
  note(`${list.length} obrazovek, ${img[0]} obrázků`);

  lap("obrazovky"); // ---------- Zpět ----------
  await go("#/"); await go("#/s/pt"); await go("#/s/pt/learn/ham"); await back(async () => (await hash()).endsWith("/s/pt"), "Zpět z kapitoly nevede na předmět");
  await click('[data-do="opts"]'); await sleep(350); await back(() => p.evaluate(() => !document.querySelector("#sheet").open), "Zpět nezavřelo list"); if ((await hash()) !== "#/s/pt") bad("Zpět s otevřeným listem odešlo ze stránky");
  await back(async () => ["", "#/"].includes(await hash()), "Zpět z předmětu nevede na úvod"); await back(async () => !(await top()).startsWith(PKG), "Zpět na úvodu appku neschovalo"); await start(); await sleep(500);

  lap("zpět"); // ---------- klávesnice: tlačítko zůstane nad ní ----------
  await p.evaluate(() => { const b = window.__biflovna, s = b.SUBJECTS.find(x => x.id === "pt"); b.test.doChapter(s, "ham", true); }); await sleep(300);
  for (let i = 0; i < 25 && !(await p.$("#view input[data-f]")); i++) { await p.evaluate(() => { (document.querySelector("#view .opt") || document.querySelector("#view .seg button"))?.click(); }); await sleep(60); await p.evaluate(() => (document.querySelector('#act [data-do="check"]') || document.querySelector('#act [data-do="next"]'))?.click()); await sleep(90); }
  if (await p.$("#view input[data-f]")) {
    const h0 = await p.evaluate(() => innerHeight), box = await p.evaluate(() => { const r = document.querySelector("#view input[data-f]").getBoundingClientRect(); return [(r.left + 30) * devicePixelRatio, (r.top + r.height / 2) * devicePixelRatio]; }); await sh("input", "tap", ...box.map(Math.round));
    await wait(async () => /mInputShown=true/.test(await sh("dumpsys input_method | grep mInputShown")), 8000, "klávesnice").catch(e => bad(e.message)); await p.waitForFunction(h => innerHeight < h - 100, h0, { timeout: 8000, polling: 100 }).catch(() => {}); await sleep(400);      // první naběhnutí klávesnice trvá
    const k = await p.evaluate(() => { const a = document.querySelector("#act").getBoundingClientRect(), i = document.activeElement.getBoundingClientRect(); return { h: innerHeight, vh: visualViewport.height, act: a.bottom, top: a.top, inp: i.bottom, bot: getComputedStyle(document.documentElement).getPropertyValue("--bot"), kb: getComputedStyle(document.documentElement).getPropertyValue("--kb") }; }); await shot("klavesnice");
    if (k.h >= h0 - 100 || k.act > k.vh + 2 || k.inp > k.top + 1) bad(`klávesnice zakrývá: ${JSON.stringify(k)}`); await sh("input", "text", "101"); await p.waitForFunction(() => document.activeElement.value === "101", null, { timeout: 6000, polling: 100 }).catch(async () => bad("do políčka nejde psát, je tam „" + await p.evaluate(() => document.activeElement.value) + "“")); await back(); await sleep(400); await p.waitForFunction(h => innerHeight === h, h0, { timeout: 5000, polling: 100 }).catch(() => bad("po schování klávesnice se stránka nevrátila"));
  } else bad("nenašel jsem otázku s políčkem");
  await go("#/");

  lap("klávesnice"); // ---------- uložit PDF, zrušit, záloha a její načtení ----------
  await go("#/s/pt"); await click('[data-do="pdf"]'); await sleep(500); await click('[data-do="pdf-go"]'); await wait(async () => /documentsui/.test(await top()), 9000, "Uložit jako"); await sleep(500); await shot("ulozit"); await tap(/^(save|uložit)$/i); const t1 = await toast(); const f = await sh("ls /sdcard/Download/"); const pdf = f.split("\n").find(x => /^Biflovna-PT.*\.pdf$/.test(x));
  if (!pdf) bad("PDF v telefonu není: " + f); else { const b = await adb("exec-out", "cat", "/sdcard/Download/" + pdf); if (b.subarray(0, 5).toString() !== "%PDF-" || !b.subarray(-8).includes("%%EOF")) bad("PDF je poškozené"); else note(`PDF ${pdf} ${Math.round(b.length / 1024)} KB, hláška „${t1}“`); }
  await sleep(3500); await click('[data-do="pdf"]'); await sleep(400); await click('[data-do="pdf-go"]'); await wait(async () => /documentsui/.test(await top()), 9000, "Uložit jako podruhé"); await sleep(400); await back(async () => (await top()).startsWith(PKG), "po zrušení ukládání se appka nevrátila"); await sleep(400); const t2 = await p.evaluate(() => document.querySelector(".toast")?.textContent || ""); if (t2) bad("po zrušení hlásí „" + t2 + "“");
  await p.evaluate(() => { localStorage.setItem("biflovna.font", "17"); location.hash = "#/nastaveni"; }); await sleep(300); await click('[data-do="backup"]'); await tap(/^(save|uložit)$/i); await toast(); await sleep(300); await p.evaluate(() => { localStorage.removeItem("biflovna.font"); document.querySelector(".toast")?.remove(); });
  await p.evaluate(() => document.querySelector('[data-do="import"]').click()); await wait(async () => /documentsui/.test(await top()), 9000, "výběr souboru"); await sleep(700); for (let i = 0; i < 3; i++) { await tap(/^Biflovna-zaloha.*json$/); if (await p.waitForSelector("#dlg[open]", { timeout: 6000 }).then(() => true, () => false) || !/documentsui/.test(await top())) break; }      // seznam souborů se po otevření ještě překresluje a klepnutí se občas ztratí
  if (!(await p.$("#dlg[open]"))) throw new Error("po výběru zálohy se appka na nic nezeptala"); await click("#dlgOk"); const t3 = await toast(); const font = await p.evaluate(() => localStorage.getItem("biflovna.font")); if (font !== "17") bad(`záloha se nenačetla („${t3}“)`); else note("záloha uložená i načtená"); await p.evaluate(() => localStorage.removeItem("biflovna.font"));

  lap("soubory"); // ---------- bílý vzhled, větší písmo, otočení ----------
  await go("#/nastaveni"); await click('[data-do="theme"][data-v="light"]'); await sleep(400); await shot("bile-nastaveni"); await go("#/"); await sleep(400); await shot("bile-uvod"); await go("#/nastaveni"); await click('[data-do="theme"][data-v="dark"]');
  await sh("settings", "put", "system", "font_scale", "1.3"); await sleep(900); for (const h of ["#/", "#/s/pt", "#/s/pt/learn/ham", "#/s/upcs/learn/osi", "#/nastaveni"]) { await go(h); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) bad(`${h} s velkým písmem přetéká o ${o}`); } await go("#/s/pt"); await shot("velke-pismo"); await sh("settings", "put", "system", "font_scale", "1.0");
  await go("#/s/pt/learn/ham"); await turn(1); await sleep(500); const l = await p.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollWidth, location.hash]); await shot("nalezato"); if (l[0] < l[1] || l[2] > l[0] || !l[3].endsWith("ham")) bad("naležato: " + l); const br = await p.evaluate(() => { const b = document.querySelector("#side .brand"), c = document.querySelector(".clock").getBoundingClientRect(); return b && b.offsetParent ? b.getBoundingClientRect().top - c.bottom : 1; }); if (br < 0) bad("naležato je název pod hodinami"); await turn(0); await sleep(300);

  lap("vzhled"); // ---------- pád stránky, zabití na pozadí, bez internetu ----------
  const ren = (await sh("ps -A -o PID,NAME | grep -i 'webview.*sandboxed' | tail -1")).trim().split(/\s+/)[0]; if (ren) { await sh("kill", "-9", ren); await sleep(1500); if (!(await top()).startsWith(PKG)) bad("po pádu stránky appka spadla"); await page(); const h = await p.evaluate(() => location.hash); if (!h.endsWith("ham")) bad("po pádu stránky je appka na " + (h || "úvodu"));
    const r2 = (await sh("ps -A -o PID,NAME | grep -i 'webview.*sandboxed' | tail -1")).trim().split(/\s+/)[0]; await sh("kill", "-9", r2); await sleep(1500); await page(); const h3 = await p.evaluate(() => location.hash); if (h3.endsWith("ham")) note("druhý pád přišel až po pojistce"); await go("#/s/pt/learn/ham"); } else bad("nenašel jsem proces stránky");
  await sh("input", "keyevent", "HOME"); await sleep(1200); await sh("am", "kill", PKG); await sleep(600); const dead = !(await sh("pidof", PKG).catch(() => "")); await start(); await page(); const h2 = await p.evaluate(() => location.hash); if (!dead) note("systém appku na pozadí neukončil"); else if (!h2.endsWith("ham")) bad("po zabití na pozadí je appka na " + (h2 || "úvodu")); else note("po pádu i po zabití na pozadí zpátky ve stejné kapitole");
  // psaní algoritmu: nad klávesnicí jsou jen znaky, po schování klávesnice se tlačítka vrátí
  await p.evaluate(() => { localStorage.setItem("biflovna.psat", "true"); const b = window.__biflovna, s = b.SUBJECTS.find(x => x.id === "pt"); b.test.drop?.(); b.test.start(s, [s.pool.find(e => e.g === "sest-6")]); }); await p.waitForSelector("textarea#f0"); await sleep(500); const plna = await p.evaluate(() => innerHeight), tb = await p.evaluate(() => { const r = document.querySelector("#f0").getBoundingClientRect(); return [(r.left + 60) * devicePixelRatio, (r.top + 40) * devicePixelRatio]; }); await sh("input", "tap", ...tb.map(Math.round)); await p.waitForFunction(h => innerHeight < h - 100, plna, { timeout: 9000, polling: 100 }).catch(() => bad("u algoritmu nenaskočila klávesnice")); await sleep(500);
  const lis = () => p.evaluate(() => { const a = document.querySelector("#act").getBoundingClientRect(); return { dole: Math.round(innerHeight - a.bottom), znaky: !!document.querySelector(".klav").offsetHeight, tl: !!document.querySelector("#act .btn:not(.sq)").offsetHeight }; }), l1 = await lis(); await shot("psani"); if (Math.abs(l1.dole) > 2 || !l1.znaky || l1.tl) bad("lišta při psaní: " + JSON.stringify(l1));
  await sh("input", "keyevent", "BACK"); await p.waitForFunction(h => innerHeight > h - 40, plna, { timeout: 6000, polling: 100 }).catch(() => {}); await sleep(400); const l2 = await lis(); if (!l2.tl) bad("po schování klávesnice chybí tlačítka: " + JSON.stringify(l2)); await p.evaluate(() => { window.__biflovna.test.drop?.(); location.hash = "#/s/pt"; }); await sleep(300);

  await sh("cmd", "connectivity", "airplane-mode", "enable"); await sh("am", "force-stop", PKG); await start(); await page(); await go("#/nastaveni"); await sleep(1500); const net = await p.evaluate(() => document.querySelector("#ver")?.textContent); if (!/Bez internetu/.test(net)) bad("bez internetu hlásí „" + net + "“"); await sh("cmd", "connectivity", "airplane-mode", "disable");

  lap("pády"); // ---------- aktualizace: špatný otisk neprojde, správný nainstaluje novější verzi ----------
  const offer = async (v, sha) => { await p.route(/^https:\/\/[^/]*github\.io\/.*version\.json/, r => r.fulfill({ json: { version: v, minApp: "2.0.0", contentHash: "x", contentDate: "2000-01-01", android: "https://github.com/FakeGetr0/biflovna/releases/latest/download/neni.apk", androidSha256: sha }, headers: { "access-control-allow-origin": "*" } })); await p.reload(); await p.waitForFunction(() => window.__biflovna); await go("#/nastaveni"); await p.waitForSelector('[data-do="update"]'); await click('[data-do="update"]'); };
  await offer("99.0.0", "0".repeat(64)); const t4 = await toast(); if (!/nepovedlo/.test(t4) || !(await top()).startsWith(PKG)) bad("špatný otisk: „" + t4 + "“, " + await top());
  const uid = (await sh("stat", "-c", "%U", "/data/data/" + PKG)); await adb("push", newer, "/data/local/tmp/nova.apk"); await sh(`cp /data/local/tmp/nova.apk /data/data/${PKG}/cache/nova.apk && chown ${uid}:${uid} /data/data/${PKG}/cache/nova.apk && restorecon /data/data/${PKG}/cache/nova.apk && chmod 600 /data/data/${PKG}/cache/nova.apk`);
  await sh("appops", "set", PKG, "REQUEST_INSTALL_PACKAGES", "allow"); await offer("99.0.0", crypto.createHash("sha256").update(fs.readFileSync(newer)).digest("hex")); await wait(async () => /packageinstaller/i.test(await top()), 9000, "systémová instalace"); await sleep(500); await shot("instalace"); await dev.close().catch(() => {}); dev = null; await tap(/^(update|aktualizovat|install|instalovat)$/i, 15000);
  await wait(async () => (await sh(`dumpsys package ${PKG} | grep versionName`)).includes("versionName=" + pkg().version.replace(/\d+$/, "99")), 25000, "nainstalovaná novější verze"); await sleep(600); await shot("po-instalaci"); note("špatný otisk odmítla, novější verzi nainstalovala");
  lap("aktualizace"); note("vteřiny: " + times.join(", ")); await adb("uninstall", PKG);
  const log = (await sh("logcat -d | grep -E 'FATAL EXCEPTION|ANR in cz.biflovna|E AndroidRuntime' | head -5").catch(() => "")); if (log) bad("pád v záznamu: " + log.split("\n").slice(0, 3).join(" / "));
}

// Když se první telefon vypne, přeruší se i spojení, které si k němu drží Playwright. Chyba v běžícím telefonu se pozná dál: jeho kroky by se nedočkaly.
process.on("uncaughtException", e => { if (e.code === "ECONNRESET" || e.code === "EPIPE") return info.push("spojení s vypnutým telefonem se přerušilo (" + e.code + ")"); console.error(e); process.exit(1); });
const t0 = Date.now(); for (const f of [APK, ADB]) if (!fs.existsSync(f)) { console.error("Chybí " + f); process.exit(1); }
const stray = path.join(process.env.USERPROFILE || "", ".android"), before = new Set(fs.existsSync(stray) ? fs.readdirSync(stray) : []);      // emulátor si píše i mimo projekt, nakonec se to po něm uklidí
execFileSync(ADB, ["start-server"], { stdio: "ignore" }); const newer = androidTestApk();
for (const x of PHONES) {
  await phone(x, newer).catch(e => { errors.push(`Android ${x[0]}: ${e.message.split("\n")[0]}`); try { fs.writeFileSync(path.join(OUT, x[0] + "-chyba.png"), execFileSync(ADB, ["-s", "emulator-" + x[2], "exec-out", "screencap", "-p"], { maxBuffer: 1 << 26 })); } catch { /* bez snímku */ } });
  if (!args.includes("--nech")) try { execFileSync(ADB, ["-s", "emulator-" + x[2], "emu", "kill"], { stdio: "ignore" }); } catch { /* už neběží */ }
}
if (!args.includes("--nech")) { try { execFileSync(ADB, ["kill-server"], { stdio: "ignore" }); } catch { /* neběží */ } await sleep(1500); if (fs.existsSync(stray)) for (const f of fs.readdirSync(stray)) if (!before.has(f) && /^(adbkey|emu-|modem-nv-ram)/.test(f)) fs.rmSync(path.join(stray, f), { force: true, recursive: true }); }
console.log([...info, ...errors.map(e => "CHYBA " + e)].map(x => "  " + x).join("\n")); console.log(errors.length ? `\nChyb: ${errors.length}` : `\nV pořádku za ${Math.round((Date.now() - t0) / 1000)} s.`);
process.exit(errors.length ? 1 : 0);

// Načítání a přeliv vzhledu po okamžicích (animace se zastaví a posune přesně na daný čas): node scripts/nacitani.mjs <výstup.png> [phone|desk] [složka v dist]
import path from "node:path"; import { ROOT, serve, browser, sheet, PHONE, DESKTOP } from "./prohlizec.mjs";
const [out, mode = "desk", slozka = "www"] = process.argv.slice(2), desk = mode === "desk", s = await serve(path.join(ROOT, "dist", slozka)), br = await browser(desk ? "edge" : "webkit");
const nova = async (klid = false) => { const pg = await (await br.newContext(desk ? DESKTOP : PHONE)).newPage(); pg.on("pageerror", e => console.log("CHYBA", e.message)); await pg.route(/^https:/, r => r.abort()); await pg.addInitScript(klid => { if (klid) localStorage.setItem("biflovna.at", Date.now()); else { const o = window.setTimeout; window.setTimeout = (f, ms, ...a) => ms <= 1020 && document.getElementById("boot") ? 0 : o(f, ms, ...a); } }, klid); await pg.goto(s.url); await pg.waitForFunction(() => window.__biflovna); return pg; };
const okamzik = async (t, konec) => {
  const pg = await nova(); await pg.waitForTimeout(150);
  await pg.evaluate(([t, konec]) => { const set = x => document.getAnimations().forEach(a => { a.pause(); a.currentTime = x; }); set(konec ? 1020 : t); if (konec) { dispatchEvent(new PointerEvent("pointerdown")); set(t); } }, [t, konec]);
  await pg.waitForTimeout(100); const buf = await pg.screenshot(); await pg.context().close(); return { name: (konec ? "konec " : "") + t + " ms", buf };
};
const preliv = async t => {                            // přepnutí na světlý vzhled v nastavení
  const pg = await nova(true); await pg.evaluate(() => { location.hash = "#/nastaveni"; }); await pg.waitForSelector("[data-do=theme][data-v=light]"); if (!await pg.evaluate(() => !!document.startViewTransition)) { await pg.context().close(); return null; }
  await pg.evaluate(async t => { document.querySelector("[data-do=theme][data-v=light]").click(); for (let i = 0; i < 60; i++) { const L = document.getAnimations().filter(a => /view-transition/.test(a.effect.pseudoElement || "")); if (L.length) { L.forEach(a => { a.pause(); a.currentTime = t; }); return; } await new Promise(r => requestAnimationFrame(r)); } }, t);
  await pg.waitForTimeout(100); const buf = await pg.screenshot(); await pg.context().close(); return { name: "přeliv " + t + " ms", buf };
};
const shots = (await Promise.all([...[80, 240, 400, 560, 720, 980].map(t => okamzik(t)), ...[60, 170, 320].map(t => okamzik(t, 1)), ...[60, 130, 200].map(preliv)])).filter(Boolean);
console.log(await sheet(br, shots, path.join(ROOT, "_pomocne", "vzhled", out), desk ? { cols: 3, w: 640 } : { cols: 6, w: 300 })); await br.close(); s.close();

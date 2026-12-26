// Načítací animace po okamžicích: node scripts/nacitani.mjs <výstup.png> [phone|desk]. Animace se zastaví a posune přesně na daný čas.
import path from "node:path"; import { ROOT, serve, browser, sheet, PHONE, DESKTOP } from "./prohlizec.mjs";
const [out, mode = "phone"] = process.argv.slice(2), desk = mode === "desk", s = await serve(), br = await browser(desk ? "edge" : "webkit"), A = [0, 250, 450, 650, 900, 1200, 1440], B = [0, 160, 320, 440, 560, 760];
const shot = async (t, fly) => {
  const pg = await (await br.newContext(desk ? DESKTOP : PHONE)).newPage(); pg.on("pageerror", e => console.log("CHYBA", e.message)); await pg.route(/^https:/, r => r.abort());
  await pg.addInitScript(() => { const o = window.setTimeout; window.setTimeout = (f, ms, ...a) => ms > 800 && ms <= 1500 ? 0 : o(f, ms, ...a); });
  await pg.goto(s.url); await pg.waitForFunction(() => window.__biflovna && document.querySelector(".hero img").complete);
  await pg.evaluate(([t, fly]) => { const set = x => document.getAnimations().forEach(a => { a.pause(); a.currentTime = x; }); set(1450); if (fly) { window.dispatchEvent(new PointerEvent("pointerdown")); set(t); document.querySelectorAll("#boot *").forEach(e => e.getAnimations().forEach(a => { if (a.animationName) a.currentTime = 1450; })); } else set(t); }, [t, fly]);
  await pg.waitForTimeout(120); const buf = await pg.screenshot(); await pg.context().close(); return { name: (fly ? "přelet " : "") + t + " ms", buf };
};
const shots = await Promise.all([...A.map(t => shot(t)), ...B.map(t => shot(t, 1))]);
console.log(await sheet(br, shots, path.join(ROOT, "_pomocne", "vzhled", out), desk ? { cols: 4, w: 480 } : { cols: 7, w: 220 })); await br.close(); s.close();

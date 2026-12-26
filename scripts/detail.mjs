// Výřez jedné ukázky ve velkém: node detail.mjs <výstup.png> <hash> <css výběr> [skript v prohlížeči]
import path from "node:path"; import { ROOT, serve, browser, PHONE, DESKTOP } from "./prohlizec.mjs";
const [out, hash, sel, js = "", kind = "webkit"] = process.argv.slice(2);
const s = await serve(), br = await browser(kind), pg = await (await br.newContext(kind === "edge" ? DESKTOP : PHONE)).newPage();
pg.on("pageerror", e => console.log("CHYBA", e.message)); await pg.route(/^https:/, r => r.abort());
await pg.goto(s.url); await pg.evaluate(() => { document.getElementById("boot")?.remove(); localStorage.setItem("biflovna.at", Date.now()); }); await pg.goto(s.url + "?1" + hash); await pg.waitForTimeout(400);
if (js) console.log(JSON.stringify(await pg.evaluate(js))); await pg.waitForTimeout(500);
const f = path.join(ROOT, "_pomocne", "vzhled", out); await pg.locator(sel).first().screenshot({ path: f }); console.log(f); await br.close(); s.close();

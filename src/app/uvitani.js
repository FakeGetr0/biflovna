// Načítání (asi vteřina): malé skleněné okno, písmeno se napíše jedním tahem, spadne záložka, dojede čára a ikona dosedne do hlavičky úvodu.
// Klepnutím nebo klávesou se přeskočí. Kdo appku zavřel před chvílí, dostane ji rovnou (rozhoduje skript hned za #boot v index.html).
import { $, store, calm } from "./jadro.js";
import { velikost } from "./platforma.js";

const LONG = 1020;
export function welcome() {
  const seen = () => store.set("biflovna.at", Date.now());
  seen(); document.addEventListener("visibilitychange", seen);
  const b = $("#boot"); if (!b) return;
  let done = false;
  const end = () => {
    if (done) return; done = true; clearTimeout(timer); removeEventListener("pointerdown", end, true); removeEventListener("keydown", end, true);
    b.style.pointerEvents = "none"; b.style.animation = "none"; const okno = $(".okno1", b);
    if (document.documentElement.classList.contains("okenko")) return zvetsi(b, okno);
    if (!b.animate || calm()) return b.remove();
    okno.getAnimations({ subtree: true }).forEach(a => a.finish());
    // na úvodu ikona přeletí na svoje místo v hlavičce, jinde se okno jen rozplyne
    const z = $(".znacka", b), cil = $(".hlava .znacka"); let leti = null;
    if (cil) {
      const a = z.getBoundingClientRect(), c = cil.getBoundingClientRect(), k = z.cloneNode(true); $(".z4", k)?.parentNode.remove(); k.style.cssText = `position:fixed;z-index:2;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;transform-origin:0 0`; b.append(k); z.style.visibility = cil.style.visibility = "hidden"; b.style.background = "none";
      leti = k.animate([{ transform: "none" }, { transform: `translate(${c.left - a.left}px,${c.top - a.top}px) scale(${c.width / a.width})` }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
    } else b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 60, easing: "ease-out", fill: "forwards" });
    okno.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: cil ? "scale(.97)" : "scale(1.05)" }], { duration: 180, easing: "ease-out", fill: "forwards" });
    setTimeout(() => { if (cil) cil.style.visibility = ""; b.remove(); }, leti ? 425 : 290);
    nastup(cil ? 90 : 60);
  };
  const timer = setTimeout(end, Math.max(0, (calm() ? 400 : LONG) - performance.now() + (window.__T0 || 0)));
  addEventListener("pointerdown", end, true); addEventListener("keydown", end, true);
}

// appka pro Windows: načítání běží v malém okně, okno se pak změní na velké a appka se v něm poskládá
async function zvetsi(b, okno) {
  const cekej = ms => new Promise(r => setTimeout(r, ms)), snimek = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  if (!calm()) await Promise.race([okno.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.04)" }], { duration: 130, easing: "ease-out", fill: "forwards" }).finished, cekej(400)]);
  const velke = new Promise(r => addEventListener("resize", function f() { if (innerHeight >= 420) { removeEventListener("resize", f); r(); } })); velikost("velke"); await Promise.race([velke, cekej(1200)]);
  document.documentElement.classList.remove("okenko"); b.remove(); dispatchEvent(new Event("velke")); nastup(0); await Promise.race([snimek(), cekej(250)]); velikost("ukaz");
}
const nastup = od => { if (!calm()) document.querySelectorAll(".hlava,.vitej,.home>*,.read .ch,.subj .h1,.duo>*").forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: od + Math.min(i, 7) * 28, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" })); };

// ---------- přepnutí mezi tmavým a světlým vzhledem: krátké prolnutí ----------
export function prelij(zmen) {
  const h = document.documentElement; if (!document.startViewTransition || calm()) return zmen(); h.classList.add("prelev");
  const t = document.startViewTransition(async () => { zmen(); const m = getComputedStyle(document.body, "::before").backgroundImage.match(/url\("([^"]+)"\)/); if (m) { const i = new Image(); i.src = m[1]; await Promise.race([i.decode().catch(() => {}), new Promise(k => setTimeout(k, 400))]); } });      // počká na druhé pozadí, ať neblikne
  t.finished.finally(() => h.classList.remove("prelev"));
}

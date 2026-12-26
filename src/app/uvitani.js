// Načítání: z knihy vyjede stužka, naskočí jméno a dojede čára (vše v CSS, běží i během načítání stránky). Pak se kniha usadí na úvodu.
// Klepnutím nebo klávesou se přeskočí. Kdo appku zavřel před chvílí, dostane ji rovnou (rozhoduje skript hned za #boot v index.html).
import { $, store, calm } from "./jadro.js";

const LONG = 1450;
export function welcome() {
  const seen = () => store.set("biflovna.at", Date.now());
  seen(); document.addEventListener("visibilitychange", seen);
  const b = $("#boot"); if (!b) return;
  let done = false;
  const end = () => {
    if (done) return; done = true; clearTimeout(timer); removeEventListener("pointerdown", end, true); removeEventListener("keydown", end, true);
    b.style.pointerEvents = "none"; b.style.animation = "none";
    const fade = (el, ms) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-out", fill: "forwards" });
    const img = $(".start .hero img"), box = img && img.closest(".hero");
    if (!img || calm() || !img.complete || !img.naturalWidth || !b.animate) { fade(b, 260).onfinish = () => b.remove(); return; }
    // stejný obraz na úvodu začne přesně tam, kde je kniha teď, a přejede na své místo
    const a = $(".bk", b).getBoundingClientRect(), t = img.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(img).transform), k = a.width / t.width;
    const dx = a.left + a.width / 2 - t.left - t.width / 2 + (1 - k) * m.e, dy = a.top + a.height / 2 - t.top - t.height / 2 + (1 - k) * m.f;
    box.style.overflow = "visible"; box.style.zIndex = 95; $(".bk", b).style.visibility = "hidden";
    [$(".nm", b), $(".ln", b)].forEach(x => fade(x, 160));
    b.style.background = "none"; const cover = document.createElement("div"); cover.style.cssText = "position:fixed;inset:0;z-index:90;background:#000;pointer-events:none"; document.body.append(cover);
    b.style.zIndex = 96; fade(cover, 420).onfinish = () => cover.remove();
    img.animate([{ translate: `${dx}px ${dy}px`, scale: k }, { translate: "0px 0px", scale: 1 }], { duration: 640, easing: "cubic-bezier(.77,0,.175,1)" }).onfinish = () => { box.style.overflow = ""; box.style.zIndex = ""; b.remove(); };
    document.querySelectorAll(".hero header,.home>*").forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 240 + i * 45, easing: "cubic-bezier(.23,1,.32,1)", fill: "backwards" }));
  };
  const timer = setTimeout(end, Math.max(0, (calm() ? 400 : LONG) - performance.now() + (window.__T0 || 0)));
  addEventListener("pointerdown", end, true); addEventListener("keydown", end, true);
}

// Dá se na každé tlačítko opravdu trefit prstem? Běží ve stránce, používá ji kontrola.mjs i zkouska-iphone.mjs (skutečné Safari).
// Hledá, co na místě tlačítka doopravdy leží: neviditelná vrstva, přilepená lišta, moc nízké tlačítko, políčko, které by iPhone přiblížil.
export const TREFA = async kde => {
  const o = [], co = "a[href],button,input:not([type=file]),textarea,summary,select,[data-a],[data-do],[role=button],[role=switch],[role=checkbox]", koren = document.querySelector("dialog[open]") || document; let n = 0;
  for (const e of koren.querySelectorAll(co)) {
    if (e.disabled || (e.closest(".top") && document.body.classList.contains("away")) || e.closest("[hidden],[inert],#boot") || (e.closest("details:not([open])") && !e.closest("summary")) || getComputedStyle(e).visibility === "hidden" || getComputedStyle(e).pointerEvents === "none") continue; let r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    if (r.top < 90 || r.bottom > innerHeight - 110 || r.left < 0 || r.right > innerWidth) { e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); await new Promise(r => requestAnimationFrame(r)); r = e.getBoundingClientRect(); } n++;
    const zmer = () => [[.5, .5], [.25, .5], [.75, .5], [.5, .25], [.5, .75]].map(([a, b]) => document.elementFromPoint(r.left + r.width * a, r.top + r.height * b)); let body = zmer(); const jde = h => h && (e.contains(h) || h.closest(co) === e || h.closest("label")?.control === e), svg = e instanceof SVGElement;
    if (body.filter(jde).length < 4) { e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); await new Promise(r => requestAnimationFrame(r)); r = e.getBoundingClientRect(); body = zmer(); if (body.filter(jde).length < 4) { e.scrollIntoView({ block: "start", behavior: "instant" }); scrollBy(0, -96); await new Promise(r => requestAnimationFrame(r)); r = e.getBoundingClientRect(); body = zmer(); } }      // pod přilepenou lištou nebo patičkou listu: napřed k němu dojet, jako člověk
    if (svg ? !body.some(jde) : body.filter(jde).length < 4) { const h = body.find(x => !jde(x)); o.push(`${kde}: na „${(e.getAttribute("aria-label") || e.textContent || e.id || e.outerHTML).trim().replace(/\s+/g, " ").slice(0, 40)}“ se nejde trefit, leží přes něj ${h ? h.tagName.toLowerCase() + "." + (h.className.baseVal ?? h.className) : "okraj obrazovky"}`); }
    if (innerWidth < 900 && e.matches("input:not([type=range],[type=checkbox],[type=file]),textarea,select") && parseFloat(getComputedStyle(e).fontSize) < 16) o.push(`${kde}: políčko „${e.getAttribute("aria-label") || e.placeholder || e.id}“ má písmo ${getComputedStyle(e).fontSize}, iPhone by stránku přiblížil`);
    if (!svg && innerWidth < 900 && Math.min(r.height, 99) < 30 && !/^(INPUT)$/.test(e.tagName) && !e.closest("p,li,td")) o.push(`${kde}: „${(e.getAttribute("aria-label") || e.textContent).trim().slice(0, 40)}“ je na prst moc nízké (${Math.round(r.height)} px)`);
  }
  return { o, n };
};

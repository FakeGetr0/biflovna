// Tekuté sklo: na okrajích karet se pozadí ohne jako v čočce.
// Ohyb umí jen jádro Chromium (Edge, Brave, okno appky, Android). Jinde zůstane rozostřené sklo ze stylů.
const LOM = /Chrome\//.test(navigator.userAgent) && window.CSS?.supports("backdrop-filter", "url(#a)") && !matchMedia("(prefers-reduced-transparency: reduce)").matches;
const KDE = ".hlava,.cont,.book,.ch,.dalsi,.zk,.top", FILTRY = new Map();

// mapa ohybu: červená posouvá do stran, modrá nahoru a dolů, šedý střed neposouvá nic
const mapa = (w, h, r, e) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="a" x1="1" x2="0" y1="0" y2="0"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient><filter id="c" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${e * .45}"/></filter></defs><rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#a)"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#b)" style="mix-blend-mode:screen"/><rect x="${e}" y="${e}" width="${Math.max(1, w - 2 * e)}" height="${Math.max(1, h - 2 * e)}" rx="${Math.max(2, r - e)}" fill="#800080" filter="url(#c)"/></svg>`);
function filtr(w, h, r) {
  const k = `${w}x${h}x${r}`; if (FILTRY.has(k)) return FILTRY.get(k);
  let s = document.getElementById("lom"); if (!s) { s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.id = "lom"; s.setAttribute("width", 0); s.setAttribute("height", 0); s.setAttribute("aria-hidden", "true"); s.style.cssText = "position:absolute"; document.body.append(s); }
  if (FILTRY.size > 40) { FILTRY.clear(); s.replaceChildren(); }
  const id = "lom" + FILTRY.size, e = Math.min(26, Math.round(h * .3));
  s.insertAdjacentHTML("beforeend", `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${mapa(w, h, r, e)}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${-Math.min(90, h * .7)}" xChannelSelector="R" yChannelSelector="B"/></filter>`);
  FILTRY.set(k, id); return id;
}
function nasad(el) {
  const w = Math.round(el.offsetWidth / 4) * 4, h = Math.round(el.offsetHeight / 4) * 4; if (w < 40 || h < 30) return;
  const v = `url(#${filtr(w, h, Math.min(h / 2, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0))}) blur(3px) saturate(1.5)`; if (el.style.backdropFilter !== v) el.style.backdropFilter = v;
}
const HLIDAC = LOM && window.ResizeObserver ? new ResizeObserver(es => es.forEach(e => e.target.isConnected && nasad(e.target))) : null;
export function sklo() { if (!LOM) return; HLIDAC?.disconnect(); document.querySelectorAll(KDE).forEach(el => { if (el.classList.contains("top") && innerWidth >= 900) { el.style.backdropFilter = ""; return; } if (el.offsetParent !== null || getComputedStyle(el).position === "fixed") { nasad(el); HLIDAC?.observe(el); } }); }


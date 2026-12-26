// Semináře: návody ke cvičením (jen předměty s polem seminars) a zvětšené obrázky.
import { $, $$, esc, screen, bookmark, top, UPDATE_URL } from "./jadro.js";
import { dress } from "./zapisky.js";

const url = (s, n) => `#/s/${s.id}/sem/${n}`;
export function detail(s, n) {
  const i = s.seminars.findIndex(x => String(x.n) === n), m = s.seminars[i];
  const prev = s.seminars[i - 1], next = s.seminars[i + 1];
  screen(`${top(`#/s/${s.id}`, s.name)}
    <header class="ch"><span class="tile n">${esc(m.n)}</span><h1>${esc(m.title)}</h1></header>
    <div class="doc sem" id="doc">${m.html}</div>
    <div class="rows" style="margin-top:18px">${[[next, "Další"], [prev, "Předchozí"]].map(([x, l]) => x ? `<a class="row chap" href="${url(s, x.n)}"><span class="tile n">${esc(x.n)}</span><span class="gr"><small>${l} seminář</small>${esc(x.title)}</span></a>` : "").join("")}</div>`,
  { title: m.title, cls: "read" });
  dress($("#doc")); bookmark(s, url(s, m.n), "Seminář: " + m.title);
  $$("#doc .sf img").forEach(img => {
    const w = +img.getAttribute("width"), h = +img.getAttribute("height");
    if (w) img.style.width = `min(100%, ${Math.round(Math.min(w * 1.3, h ? 640 * w / h : Infinity))}px)`;   // malé snímky trochu zvětšit, vysoké omezit
    img.loading = "lazy"; img.tabIndex = 0; img.setAttribute("role", "button"); img.setAttribute("aria-label", "Zvětšit: " + img.alt);
    img.addEventListener("error", () => {               // nový seminář přišel jen v aktualizaci obsahu → obrázek z webu
      if (UPDATE_URL && !img.dataset.web) { img.dataset.web = 1; img.src = UPDATE_URL + img.getAttribute("src"); } else img.closest(".sf").classList.add("broken");
    });
  });
}

// ---------- zvětšený obrázek: klepnutím přiblíží místo pod prstem ----------
function fit(zoom) {
  const im = $("#lbImg"), box = $("#lbS"), nw = im.naturalWidth, nh = im.naturalHeight; if (!nw) return;
  const f = Math.min((box.clientWidth - 20) / nw, (box.clientHeight - 70) / nh, 3);
  im.style.width = Math.round(nw * (zoom ? Math.min(Math.max(f * 2.2, 1.5), 6) : f)) + "px"; $("#lb").classList.toggle("z", !!zoom);
}
export function openImg(img) {
  if (img.closest(".broken")) return;
  const d = $("#lb"), im = $("#lbImg"); im.style.width = ""; im.onload = () => fit(false);
  im.src = img.currentSrc || img.src; im.alt = img.alt;
  $("#lbCap").textContent = img.closest(".sf")?.querySelector("figcaption")?.textContent || img.alt;
  d.showModal(); history.pushState({ lb: 1 }, ""); if (im.complete) fit(false);       // Zpět zavře obrázek, ne stránku
}
export function initImg() {
  const d = $("#lb");
  d.addEventListener("close", () => { if (history.state?.lb) history.back(); });
  addEventListener("popstate", () => { if (d.open) d.close(); });
  addEventListener("resize", () => { if (d.open) fit(d.classList.contains("z")); });
  d.addEventListener("click", e => {
    if (e.target.id !== "lbImg") return d.close();
    const im = e.target, b = $("#lbS"), rx = e.offsetX / im.clientWidth, ry = e.offsetY / im.clientHeight, z = !d.classList.contains("z");
    fit(z); if (z) { b.scrollLeft = rx * im.clientWidth - b.clientWidth / 2; b.scrollTop = ry * im.clientHeight - b.clientHeight / 2; }
  });
}

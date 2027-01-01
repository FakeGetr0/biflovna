// Aktualizace: otázky a zápisky se stáhnou samy, nová verze appky se ohlásí jednou hned po zapnutí (co je v ní a tlačítko), pak zůstane štítek nahoře na každé obrazovce.
// Do rozdělaného testu se neskáče. Po aktualizaci se jednou ukáže, co je nového.
import { $, esc, ic, store, toast, sheet, closeSheet, useContent, VERSION, CONTENT, UPDATE_URL } from "./jadro.js";
import { NEWS } from "./novinky.js";
import { PLATFORM, HOSTED, pc, host } from "./platforma.js";

export const NET = { s: "check", v: null, at: null, ready: false, busy: "" };
const newer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
let onChange = () => {}, onContent = () => {};
export const listen = (a, b) => { onChange = a; onContent = b; };

export function loadCached() {                         // dřív stažený obsah, když je novější než vestavěný
  const c = store.get("biflovna.content", null);
  if (c && c.date > CONTENT.date && c.minApp && !newer(c.minApp, VERSION)) useContent(c.subjects); else if (c) store.del("biflovna.content");
}
export const stateText = () => NET.v ? `Nová verze ${NET.v.version}` : { ok: "Aktuální", off: "Bez internetu, všechno funguje dál", check: "Zjišťuji…" }[NET.s];

const TEXT = {
  pc: ["Nainstaluje se sama, až appku zavřeš", "Restartovat"], android: ["Stáhne se tady a jen potvrdíš instalaci", "Aktualizovat"],
  linux: ["Stáhne se balíček .deb, ten otevři", "Stáhnout"], web: ["Stačí klepnout, nic se neinstaluje", "Načíst"],
};
const jde = () => NET.v && (PLATFORM !== "pc" || NET.ready), novinky = n => `<ul class="nove">${[...(n?.added || []), ...(n?.fixed || [])].map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
export function updateLabel() {
  if (!jde()) return "";
  const [t, b] = TEXT[PLATFORM];
  return `<div class="news sklo"><span class="gr">Nová verze ${esc(NET.v.version)}<small>${t}</small></span><button class="btn main sm" data-do="update" ${NET.busy ? "disabled" : ""}>${NET.busy || b}</button></div>`;
}
// štítek v horní liště: je vidět všude kromě testu
export function stitek() {
  $("#stitek")?.remove(); const kam = $("#view .top, #view .hlava"); if (!NET.v || !kam || /\/(test|result)$/.test(location.hash)) return;
  const b = document.createElement("button"); b.id = "stitek"; b.dataset.do = "verze"; b.disabled = !jde(); b.textContent = jde() ? "Nová verze" : "Stahuji novou verzi"; const pred = kam.querySelector(".gap + *"); pred ? pred.before(b) : kam.append(b);
}
export const novaVerze = () => { if (!jde()) return; store.set("biflovna.videl", NET.v.version); const [t, b] = TEXT[PLATFORM]; sheet(`Nová verze ${esc(NET.v.version)}`, novinky(NET.v.news) + `<p class="note">${t}.</p>`, { zavrit: "Později", foot: `<button class="btn main" data-do="update">${b}</button>` }); };
const volno = () => !$("#boot") && !$("dialog[open]") && !document.hidden && !/\/(test|result)$/.test(location.hash) && !document.activeElement?.matches("input,textarea");
// každou novou verzi ohlásí jednou sama; když se to zrovna nehodí, počká
export function ohlas() { stitek(); if (!jde() || store.get("biflovna.videl", "") === NET.v.version) return; if (volno()) novaVerze(); else { clearTimeout(ohlas.t); ohlas.t = setTimeout(ohlas, 1500); } }
// první spuštění po aktualizaci: co je nového
export function poAktualizaci() {
  const byla = store.get("biflovna.verze", Object.keys(localStorage).some(k => /^(biflovna|kviz)/.test(k)) ? "0" : VERSION), n = NEWS.find(x => x.v === VERSION); store.set("biflovna.verze", VERSION); if (!n || !newer(VERSION, byla)) return;
  const ukaz = () => volno() ? sheet(`Máš novou verzi ${esc(VERSION)}`, novinky(n), { zavrit: "Zavřít", foot: `<button class="btn main" data-do="sheet-x">Jdeme na to</button>` }) : setTimeout(ukaz, 700); setTimeout(ukaz, 300);
}
export async function runUpdate() {
  const v = NET.v; if (!v || NET.busy) return; closeSheet(); if (__UKAZKA__) return toast("V ukázce se nic neinstaluje");
  const busy = t => { NET.busy = t; onChange(); };
  if (PLATFORM === "pc") { busy("Instaluji…"); const r = await pc("apply"); if (!r.ok) { busy(""); toast("Instalace se nespustila, zkus to za chvíli"); } return; }
  if (PLATFORM === "linux") { location.href = v.linux; return; }
  if (PLATFORM === "android") {
    busy("Stahuji…");
    const r = await host("update", { url: v.android, sha256: v.androidSha256 || "" }, p => { const b = $("[data-do=update]"); if (b) b.textContent = `Stahuji ${p} %`; });
    busy(""); if (!r.ok) toast("Stažení se nepovedlo. Zkontroluj internet a zkus to znovu"); return;
  }
  busy("Načítám…"); try { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); } catch { /* načte se i bez toho */ }
  location.reload();
}

// Kontrola při startu, pak každých 15 minut a při návratu do okna. Rozdělaný test se nepřeruší.
let busy = false;
export async function check() {
  if (busy) return;
  if (!UPDATE_URL || !navigator.onLine) { if (!NET.v) { NET.s = "off"; onChange(); } return; }
  busy = true;
  try {
    const get = async u => { const r = await fetch(UPDATE_URL + u, { cache: "no-store", signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined }); if (!r.ok) throw new Error(r.status); return r.json(); };
    const v = await get("version.json?t=" + Date.now()); NET.at = Date.now();
    const cur = store.get("biflovna.content", null), have = cur && cur.date > CONTENT.date ? cur : CONTENT;
    if (!HOSTED && !/\/test$/.test(location.hash) && v.contentHash !== have.hash && v.contentDate > have.date && !newer(v.minApp || "0.0.0", VERSION)) {
      const list = await get("subjects.json?h=" + v.contentHash);
      if (Array.isArray(list) && list.length) {
        store.set("biflovna.content", { hash: v.contentHash, date: v.contentDate, minApp: v.minApp || "0.0.0", subjects: list });
        if (useContent(list)) { onContent(); toast("Otázky a zápisky jsou aktualizované"); }
      }
    }
    if (newer(v.version, VERSION)) {
      const first = !NET.v || NET.v.version !== v.version; NET.v = v; NET.s = "new";
      if (first && PLATFORM === "pc") { NET.ready = false; pc("prepare", v.pc, `${v.pcSha256 || ""} ${v.version}`).then(r => { NET.ready = !!r.ok; onChange(); }); }
    } else { NET.v = null; NET.s = "ok"; }
  } catch { if (!NET.v) NET.s = "off"; }
  finally { busy = false; onChange(); }
}
export function initUpdates() {
  if (__UKAZKA__) return void setTimeout(() => { NET.v = { version: VERSION, news: NEWS[0] }; NET.s = "new"; NET.ready = true; onChange(); }, 2600);
  setTimeout(check, 300);
  setInterval(() => { if (!document.hidden) check(); }, 9e5);
  const back = () => { if (!document.hidden && NET.at && Date.now() - NET.at > 3e5) check(); };
  document.addEventListener("visibilitychange", back); addEventListener("focus", back);
  addEventListener("online", check); addEventListener("offline", () => { if (!NET.v) { NET.s = "off"; onChange(); } });
}

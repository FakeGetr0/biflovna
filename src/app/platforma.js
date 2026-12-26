// Co umí okolí appky: uložit soubor a nainstalovat novou verzi. PC okno (Rust), Android, Linux a web.
import { toast } from "./jadro.js";

const chromeHost = window.chrome && window.chrome.webview, droid = window.AndroidHost, gtk = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.biflovna;
export const PLATFORM = chromeHost ? "pc" : droid ? "android" : gtk ? "linux" : "web";
export const HOSTED = /github\.io$/.test(location.hostname);     // web se aktualizuje přes service worker

let seq = 0; const wait = new Map();
// ---------- PC (pc/src/web.rs): zpráva je text „id, příkaz, A, B“ po řádcích, odpověď {id, ok} ----------
if (chromeHost) chromeHost.addEventListener("message", e => { const m = e.data; if (m && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } });
export const pc = (cmd, a = "", b = "") => new Promise(res => { const id = ++seq; wait.set(id, res); chromeHost.postMessage([id, cmd, a, b].join("\n")); });
// ---------- Android (MainActivity.java) a Linux (biflovna.py): zpráva je JSON, odpověď chodí do window.__host(id, výsledek) ----------
window.__host = (id, m) => { const f = wait.get(id); if (!f) return; if (m.progress !== undefined) return f.progress?.(m.progress); wait.delete(id); f(m); };
export const host = (cmd, data = {}, progress) => new Promise(res => { const id = ++seq, m = JSON.stringify({ id, cmd, ...data }); res.progress = progress; wait.set(id, res); if (droid) droid.post(m); else gtk.postMessage(m); });
// lišta okna a lišty telefonu mají barvu stránky; nahoře na úvodu je i ve světlém vzhledu černý obraz
export const tint = light => { if (chromeHost) chromeHost.postMessage(`0\nlook\n${light ? "light" : "dark"}`); else if (droid) droid.look(light, light); };

export const velikost = cmd => { if (chromeHost) chromeHost.postMessage("0\n" + cmd); };      // „velke“ a „ukaz“: malé načítací okno se změní na velké

const b64 = bytes => { let r = ""; for (let i = 0; i < bytes.length; i += 0x8000) r += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(r); };

// data = text, Uint8Array nebo jsPDF; na iPhonu musí sdílení začít hned po klepnutí, proto se nečeká na nic navíc
export async function saveFile(name, mime, data, done) {
  try {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data.output ? new Uint8Array(data.output("arraybuffer")) : data;
    if (PLATFORM === "pc") {
      const r = await pc("save", name, b64(bytes));
      if (r.ok) toast(done); else if (!r.cancel) toast("Soubor se nepodařilo uložit");
    } else if (PLATFORM !== "web") {                                                // Android se zeptá kam, Linux ukládá do Stažených
      const r = await host("save", { name, mime, data: b64(bytes) });
      if (r.ok) toast(done + (r.where ? ` ve složce ${r.where}` : "")); else if (!r.cancel) toast("Soubor se nepodařilo uložit");
    } else {
      const file = new File([bytes], name, { type: mime });
      if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] });
      const a = document.createElement("a"), url = URL.createObjectURL(file);
      a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast(done);
    }
  } catch (e) { if (!e || e.name !== "AbortError") toast("Soubor se nepodařilo uložit"); }
}

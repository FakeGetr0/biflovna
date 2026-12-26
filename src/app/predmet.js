// Stránka předmětu: kolik umíš, test, kapitoly, semináře. Všechno o předmětu je na jednom místě.
import { esc, ic, plural, store, state, time, tally, topic, hist, screen, sheet, top } from "./jadro.js";
import { glyph, glyphOf } from "./znaky.js";
import * as test from "./test.js";
import { toc } from "./zapisky.js";

const tab = () => store.get("biflovna.tab", "z");
export function subject(s, keep) {
  const x = tally(s), run = test.running(s), n = test.planned(s), last = store.get("biflovna.last", null), t = tab(), p = x.all ? Math.round(x.know / x.all * 100) : 0;
  const row = (act, a, b, off) => `<button class="row" data-do="${act}" ${off ? "disabled" : ""}><span class="gr">${a}</span><span class="v num">${b}</span>${ic("next")}</button>`;
  const off = Object.keys(s.topics).filter(k => state(s).off.has(k)).length;
  const notes = `<div class="zp" ${t === "z" ? "" : "hidden"}>
      ${last && last.s === s.id && /\/learn\//.test(last.h) ? `<a class="cont sklo" href="${esc(last.h)}"><span class="gr"><small>Pokračovat ve čtení</small>${esc(last.n)}</span>${ic("next")}</a>` : ""}
      <label class="find">${ic("search")}<input id="lq" type="search" placeholder="Hledat v zápiscích" aria-label="Hledat v zápiscích" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label>
      <div id="lr">${toc(s)}</div>
      ${s.seminars && s.seminars.length ? `<details class="fold"><summary><span class="gr">Semináře</span><small>${s.seminars.length}</small>${ic("down")}</summary><div>${s.seminars.map(m => `<a class="row chap" href="#/s/${s.id}/sem/${m.n}"><span class="gr">${esc(m.n)}. ${esc(m.title)}</span></a>`).join("")}</div></details>` : ""}
      <button class="lnk" data-do="pdf" style="margin-top:14px">Uložit zápisky do PDF</button></div>`;
  const ukoly = !s.tasks.length ? "" : `<div class="tp" ${t === "t" ? "" : "hidden"}>
      <section class="zk sklo"><h2>Zkouška nanečisto</h2><p>${test.hnedZk() ? "Úlohy jako u zkoušky. Po každé odpovědi hned vidíš výsledek a vysvětlení." : "Úlohy jako u zkoušky. Výsledek uvidíš až na konci."}</p>${run ? `<button class="btn main" data-do="resume">${test.T.name === "zkouska" ? "Pokračovat ve zkoušce" : "Pokračovat v testu"}<span class="num">${test.answered()} z ${test.T.items.length}</span></button>` : `<button class="vyp" data-do="zk-opts"><span>Co v ní bude</span><b>${plural(test.zkCelkem(s), "úloha", "úlohy", "úloh")}${ic("next")}</b></button>${test.vypinac(test.hnedZk(), "hned-zk", "Vyhodnotit hned")}<button class="btn main" data-do="zkouska" ${test.zkCelkem(s) ? "" : "disabled"}>Začít</button>`}</section>
      <div class="druhy">${Object.entries(s.skupiny).map(([g, nazev], i) => { const st = state(s).stats, radky = s.tasks.filter(u => String(u.g) === g); return `<details class="fold" ${i ? "" : "open"}><summary><span class="gr">${esc(nazev)}</span>${ic("down")}</summary><div data-h="${[0, 8, 4][i % 3]}">${radky.map(u => { const um = u.pool.filter(e => st[e.key] && !st[e.key].w).length; return `<button class="row chap" data-do="uloha" data-v="${u.k}"><span class="tile">${glyph(u.i)}</span><span class="gr">${esc(u.n)}</span><span class="v num">${um ? `${um} z ${u.pool.length}` : ""}</span></button>`; }).join("")}${i === Object.keys(s.skupiny).length - 1 ? `<button class="row chap" data-do="opts"><span class="tile">${glyph("kniha")}</span><span class="gr">Otázky A až D</span></button>` : ""}</div></details>`; }).join("")}</div>
      ${x.seen ? `<div class="rows">${x.wrong ? row("wrong", "Procvičit chyby", x.wrong) : ""}${row("progress", "Jak ti to jde", "")}</div>` : ""}</div>`;
  const tests = ukoly || `<div class="tp" ${t === "t" ? "" : "hidden"}>
      <div class="big"><span class="pct">${p}<small>%</small></span><span>${x.seen ? `Umíš ${x.know} z ${plural(x.all, "otázky", "otázek", "otázek")}` : `${plural(x.all, "otázka", "otázky", "otázek")} čeká na první test`}</span></div>
      <div class="bar" aria-hidden="true"><i style="width:${p}%"></i></div>
      <div class="go">${run ? `<button class="btn main" data-do="resume">Pokračovat v testu<span class="num">${test.answered()} z ${test.T.items.length}</span></button>` : `<button class="btn main" data-do="start" ${n ? "" : "disabled"}>Začít test</button>`}</div>
      <div class="rows">${run ? row("start", "Nový test", "") : ""}${row("opts", "Co v něm bude", `${plural(n, "otázka", "otázky", "otázek")}${off ? ", část kapitol" : ""}`)}${row("exam", "Zkouška nanečisto", "s časem", !n)}${x.wrong ? row("wrong", "Procvičit chyby", x.wrong) : ""}${x.seen ? row("progress", "Jak ti to jde", "") : ""}</div></div>`;
  screen(`${top("#/", "Předměty")}<h1 class="h1">${esc(s.name)}</h1>
    <div class="duo"><div class="seg tabs" role="group">${[["z", "Zápisky"], ["t", "Test"]].map(([v, l]) => `<button data-do="tab" data-v="${v}" aria-pressed="${t === v}">${l}</button>`).join("")}</div>${notes}${tests}</div>`, { title: s.name, keep, cls: "subj" });
}

// ---------- jak ti to jde: vývoj testů, nejslabší kapitoly, poslední testy ----------
const pc = r => Math.round(r.s / r.n * 100);
function chart(h) {
  const r = h.slice(-16).map(pc), n = r.length, X = i => n > 1 ? 5 + i * 272 / (n - 1) : 5, Y = v => 100 - v * .76, last = r[n - 1];
  return `<svg class="lin" viewBox="0 0 320 106" role="img" aria-label="Úspěšnost posledních testů v procentech: ${r.join(", ")}"><path class="ax" d="M0 ${Y(100)}H284M0 ${Y(50)}H284M0 ${Y(0)}H284"/><text x="290" y="${Y(100) + 4}">100 %</text><text x="290" y="${Y(50) + 4}">50 %</text>
    <path d="M${r.map((v, i) => `${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("L")}"/>${r.map((v, i) => i === n - 1 || n < 9 ? `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4"/>` : "").join("")}<text class="now" x="${n > 1 ? 280 : 0}" y="${(Y(last) - 10).toFixed(1)}" text-anchor="${n > 1 ? "end" : "start"}">${last} %</text></svg>`;
}
const when = d => {
  const x = new Date(d), dd = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5);
  return (dd === 0 ? "dnes" : dd === 1 ? "včera" : x.toLocaleDateString("cs-CZ", { day: "numeric", month: "numeric" })) + " " + x.toLocaleTimeString("cs-CZ", { hour: "2-digit", minute: "2-digit" });
};
export function progress(s) {
  const h = hist(s), last = h.slice(-5), prev = h.slice(-10, -5), avg = a => Math.round(a.reduce((x, r) => x + pc(r), 0) / a.length), diff = prev.length ? avg(last) - avg(prev) : 0;
  const weak = Object.keys(s.topics).map(k => ({ k, ...tally(s, k) })).filter(x => x.n >= 4 && x.acc < 80).sort((a, b) => a.acc - b.acc).slice(0, 4);
  sheet("Jak ti to jde", `${h.length ? `${chart(h)}<p class="note">${h.length > 1 ? `Průměr posledních ${plural(last.length, "testu", "testů", "testů")} je ${avg(last)} %${diff ? `, o ${Math.abs(diff)} ${diff > 0 ? "lepší" : "horší"} než předtím` : ""}.` : "Po dalším testu tu uvidíš, jestli se zlepšuješ."}</p>` : `<p class="note">Až dokončíš první test, uvidíš tu, jak se zlepšuješ.</p>`}
    ${weak.length ? `<h2 class="h2">Co ti jde nejhůř</h2><div class="rows">${weak.map(x => `<a class="row chap" href="#/s/${s.id}/learn/${x.k}"><span class="tile">${glyphOf(s, x.k)}</span><span class="gr">${esc(topic(s, x.k).n)}</span><span class="v num">${x.acc} %</span></a>`).join("")}</div>` : ""}
    ${h.length ? `<h2 class="h2">Poslední testy</h2><div class="rows">${h.slice(-5).reverse().map(r => `<div class="row"><span class="gr">${r.s} z ${r.n}<small>${r.e ? "Zkouška, " : ""}${when(r.d)}${r.t ? ", " + time(r.t) : ""}</small></span><span class="v num">${pc(r)} %</span></div>`).join("")}</div>` : ""}`);
}

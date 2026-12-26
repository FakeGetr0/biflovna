// Stránka předmětu: kolik umíš, test, kapitoly, semináře. Všechno o předmětu je na jednom místě.
import { esc, ic, plural, time, tally, topic, hist, week, edge, screen, sheet, top } from "./jadro.js";
import { glyphOf } from "./znaky.js";
import * as test from "./test.js";
import { toc } from "./zapisky.js";

export function subject(s, keep) {
  const x = tally(s), run = test.running(s), n = test.planned(s), d = week(s), mx = Math.max(1, ...d.map(v => v.n));
  const wrong = x.wrong ? `<button class="btn" data-do="wrong">Chyby<span class="num">${x.wrong}</span></button>` : "";
  const over = x.seen ? `<button class="over sklo" data-do="progress"><span class="t"><span class="pct">${Math.round(x.know / x.all * 100)}<small>%</small></span><span class="tx">Umíš <b>${x.know}</b><br>z ${x.all}<span class="ot"> ${plural(x.all, "otázky", "otázek", "otázek").replace(/^\d+ /, "")}</span></span>
      <span class="week" role="img" aria-label="Odpovědi za posledních 7 dní: ${d.map(v => v.w + " " + v.n).join(", ")}">${d.map((v, i) => `<span class="${i === 6 ? "now" : ""}"><i style="--h:${(v.n / mx).toFixed(2)}"></i>${v.w}</span>`).join("")}</span></span>${edge(s, 1)}</button>`
    : `<div class="over sklo"><span class="t"><span class="tx">${plural(x.all, "otázka", "otázky", "otázek")}, ${plural(s.chapters.length, "kapitola", "kapitoly", "kapitol")}</span></span>${edge(s, 1)}</div>`;
  screen(`${top("#/", "Předměty")}
    <h1 class="h1">${esc(s.name)}</h1>
    ${over}
    <div class="go">${run ? `<button class="btn main" data-do="resume">Pokračovat v testu<span class="num">${test.answered()} z ${test.T.items.length}</span></button>`
      : `<button class="btn main" data-do="start" ${n ? "" : "disabled"}>Začít test<span class="num">${plural(n, "otázka", "otázky", "otázek")}</span></button>`}<button class="btn sq" data-do="opts" aria-label="Nastavení testu">${ic("opts")}</button></div>
    <div class="go">${run ? `<button class="btn" data-do="start">Nový test</button>` : `<button class="btn" data-do="exam" ${n ? "" : "disabled"}>Zkouška nanečisto</button>`}${wrong}</div>
    ${s.chapters.length ? `<label class="find">${ic("search")}<input id="lq" type="search" placeholder="Hledat v zápiscích" aria-label="Hledat v zápiscích" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label>` : ""}
    <div id="lr"><div class="list2">${toc(s)}</div></div>
    ${s.seminars && s.seminars.length ? `<h2 class="h2">Semináře</h2><div class="rows">${s.seminars.map(m => `<a class="row chap" href="#/s/${s.id}/sem/${m.n}"><span class="tile n">${esc(m.n)}</span><span class="gr">${esc(m.title)}</span></a>`).join("")}</div>` : ""}
    ${s.chapters.length ? `<div class="acts"><button class="btn" data-do="pdf">Uložit zápisky do PDF</button></div>` : ""}`,
  { title: s.name, keep });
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

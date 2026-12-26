// Úvod: obraz knihy, kde pokračovat a předměty. Ořízka pod každým předmětem se zlatí podle toho, kolik z něj umíš.
import { esc, ic, plural, SUBJECTS, tally, store, screen, edge, $ } from "./jadro.js";
import { T, running, answered } from "./test.js";
import { NET, updateLabel } from "./aktualizace.js";

export function home(keep) {
  const last = store.get("biflovna.last", null), run = running(), s0 = SUBJECTS.find(s => s.id === (run ? T.sid : last && last.s));
  const cont = s0 ? `<a class="cont sklo" href="${esc(run ? `#/s/${s0.id}/test` : last.h)}"><span class="rib"></span><span class="gr"><small>Pokračovat</small>${run ? `${T.exam ? "Zkouška" : "Test"}, ${answered()} z ${T.items.length}` : esc(last.n)}</span>${ic("next")}</a>` : "";
  const book = s => {
    const x = tally(s);
    return `<a class="book sklo" href="#/s/${s.id}"><header><h2>${esc(s.name)}</h2>${x.seen ? `<span class="pct">${Math.round(x.know / x.all * 100)}<small>%</small></span>` : ""}</header>
      <p>${x.seen ? `Umíš ${x.know} z ${plural(x.all, "otázky", "otázek", "otázek")}` : `${plural(x.all, "otázka", "otázky", "otázek")}, ${plural(s.chapters.length, "kapitola", "kapitoly", "kapitol")}`}</p>${edge(s)}</a>`;
  };
  const order = [...SUBJECTS].sort((a, b) => (s0 === b) - (s0 === a));
  screen(`<div class="hero"><img src="obrazy/kniha.webp" width="1500" height="696" alt=""><header><h1>Biflovna</h1><a class="ib${NET.v ? " new" : ""}" href="#/nastaveni" aria-label="Nastavení">${ic("gear")}</a></header></div>
    <div class="home"><div id="news">${updateLabel()}</div>${cont}${order.map(book).join("")}</div>`, { cls: "start", keep });
}
export const refreshNews = () => { const n = $("#news"); if (n) n.innerHTML = updateLabel(); };

// Úvod: kde pokračovat a předměty.
import { esc, ic, SUBJECTS, tally, store, screen, VERSION, $ } from "./jadro.js";
import { glyphOf } from "./znaky.js";
import { T, running, answered } from "./test.js";
import { NET, updateLabel, stateText } from "./aktualizace.js";

export function home(keep) {
  const last = store.get("biflovna.last", null), run = running(), s0 = SUBJECTS.find(s => s.id === (run ? T.sid : last && last.s));
  const cont = s0 ? `<a class="cont sklo" href="${esc(run ? `#/s/${s0.id}/test` : last.h)}"><span class="rib"></span><span class="gr"><small>Pokračovat</small>${run ? `${T.exam ? "Zkouška" : "Test"}, ${answered()} z ${T.items.length}` : esc(last.n)}</span>${ic("next")}</a>` : "";
  const book = (s, i) => {
    const x = tally(s), p = x.all ? Math.round(x.know / x.all * 100) : 0, k = Object.keys(s.topics);
    return `<a class="book sklo" data-h="${i ? 1 : 0}" href="#/s/${s.id}"><span class="tile">${glyphOf(s, k[s.id === "pt" ? 9 : 0])}</span><h2>${esc(s.name)}</h2>
      <p><b>${s.questions.length}</b> otázek${s.tasks.length ? ` a <b>${x.all - s.questions.length}</b> úloh` : ""}, ${x.seen ? `umíš <b>${p} %</b>` : `${s.chapters.length} kapitol`}</p><div class="bar"><i style="width:${p}%"></i></div><span class="ot">Otevřít ${ic("next")}</span></a>`;
  };
  const order = [...SUBJECTS].sort((a, b) => (s0 === b) - (s0 === a));
  screen(`<header class="hlava sklo"><svg class="znacka" viewBox="0 0 100 100" aria-hidden="true"><rect class="z1" x="2" y="2" width="96" height="96" rx="26"/><path class="z2" d="M38 25.500H55.500a11.700 11.700 0 0 1 0 23.400H38H58.500a12.300 12.300 0 0 1 0 24.600H38" pathLength="1"/><path class="z5" d="M38 25.500H55.500a11.700 11.700 0 0 1 0 23.400H38H58.500a12.300 12.300 0 0 1 0 24.600H38" pathLength="1"/><path class="z3" d="M25 25a5.700 5.700 0 0 1 5.700-5.700H39.500V87l-7.250-7L25 87z"/></svg><span>Biflovna</span><span class="gap"></span><a class="ib${NET.v ? " new" : ""}" href="#/nastaveni" aria-label="Nastavení">${ic("gear")}</a></header>
    <h1 class="vitej">Co si dnes <em>zopakuješ?</em></h1>
    <div class="home"><div id="news">${updateLabel()}</div>${cont}${order.map(book).join("")}</div><a class="stav" href="#/updates">Verze ${VERSION}<span id="stav">${stateText()}</span></a>`, { cls: "dom", keep });
}
export const refreshNews = () => { const n = $("#news"); if (n) n.innerHTML = updateLabel(); const v = $("#stav"); if (v) v.textContent = stateText(); };

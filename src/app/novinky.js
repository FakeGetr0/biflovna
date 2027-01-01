// Co je nového: při každém vydání přidej nahoru záznam. Krátce, lidsky, jen to, co pozná uživatel. Bez záznamu build spadne.
export const NEWS = [
  { v: "2.2.0",
    added: [
      "Všechny zápisky jsou napsané znovu: nejdřív normální řečí, o co jde, pak vyřešený příklad krok za krokem a hned si to zkusíš",
      "Na konci kapitoly je tahák, na začátku přehled, co v ní najdeš",
      "Nové klidnější barvy, tmavé i světlé, a kapitoly v pěti menších skupinách s popisem, co v nich je",
      "Nová verze se ohlásí hned po zapnutí a řekne, co přinesla",
    ],
    fixed: [] },
  { v: "2.1.2",
    added: [],
    fixed: [
      "Na iPhonu už lišta se znaky nezakrývá políčko, do kterého píšeš, drží přesně nad klávesnicí",
      "Políčko na algoritmus roste s textem a psaná řádka je pořád vidět",
      "Ve Windows se načítání ukáže při každém spuštění",
    ] },
  { v: "2.1.1",
    added: [],
    fixed: [
      "Na telefonu zase funguje tlačítko Zpět vlevo nahoře",
      "V kapitole Výroky jde klepnout na měsíc",
      "Při skládání algoritmu na malém telefonu jde vyndat i poslední řádek a naležato nabídka nezakrývá zadání",
    ] },
  { v: "2.1.0",
    added: [
      "Nový vzhled: klidná tmavě modrá, nebo světlá, karty jako ze skla a každá kapitola má svou barvu",
      "Programovací techniky mají úlohy jako u zkoušky: hodnoty proměnných, tabulka pole, doplnit a sestavit algoritmus, kódy a registry. Vlastní řešení se opravdu spustí a uvidíš, kde se rozešlo",
      "Zkouška nanečisto: vybereš si, kolik kterých úloh v ní bude",
      "Vypínač Vyhodnotit hned: po odpovědi rovnou vidíš, jestli je správně, a vysvětlení. Jde přepnout i uprostřed testu",
      "Kapitola se čte plynule shora dolů, mezi částmi jsou rychlé otázky a tabulky jdou poskládat z pojmů",
      "Nové kapitoly Zápis algoritmu a Vzory algoritmů",
      "Nové logo a krátké načítání v malém okně",
    ],
    fixed: [
      "Barvy v pozadí při posouvání neblikají a nemají švy",
      "Obrázky v seminářích se vejdou na šířku",
    ] },
  { v: "2.0.0",
    added: [
      "Nový předmět Programovací techniky: 21 kapitol, 257 otázek a příklady, které mají pokaždé jiná čísla a ukážou celý postup",
      "Celá appka je nová: černá, menší písmo a tlačítka, na telefonu se toho vejde víc",
      "Zápisky jsou kratší a mají ukázky, na které jde klepnout: bity, stromy, fronty, sítě, cesta paketu",
      "Výsledek jde napsat přímo do políčka, jako v Moodlu",
      "Na počítači i v telefonu je appka mnohem menší a rychleji se otevře",
    ],
    fixed: [
      "Horní lišta s kapitolami v zápiscích už nepřekáží",
    ] },
  { v: "1.4.1",
    added: [],
    fixed: [
      "Na telefonu sedí úvod testu: žádné prázdné místo mezi nastavením a tlačítky, tlačítka záloh jsou zarovnaná na střed",
    ] },
  { v: "1.4.0",
    added: [
      "Úvod do počítačových sítí: přednášky 6 až 10 v testech i ve výpiscích",
      "Nová sekce Semináře: návody ke cvičením 6 až 10 s obrázky, které jdou přiblížit",
      "Černý skleněný vzhled (světlý jde dál zapnout tlačítkem nahoře)",
      "Zkouška nanečisto: vyhodnocení až na konci, volitelně s časovým limitem",
      "Historie testů s průměrem a tím, jestli se zlepšuješ",
      "Hledání ve výpiscích, lišta témat ukazuje, co právě čteš",
      "U špatné odpovědi odkaz rovnou do výpisků k tématu",
      "Záloha statistik do souboru, třeba při přechodu na nový telefon",
      "Na telefonu jsou tlačítka Zpět a Další dole u palce",
      "Témata testu jdou zapínat po skupinách přednášek",
    ],
    fixed: [
      "Stažení nových otázek už neshodí rozdělaný test ani výsledek",
      "Při spuštění už neblikne světlá obrazovka",
      "Prázdné pole s vlastním počtem otázek ukáže počet, který test opravdu použije",
      "Hlášky se už nepřekrývají",
    ] },
  { v: "1.3.4",
    added: [
      "Novou verzi appka ohlásí sama i za běhu, není potřeba ji kvůli tomu restartovat",
    ],
    fixed: [] },
  { v: "1.3.3",
    added: [
      "Chytřejší výběr otázek: do nových testů se častěji vrací ty, které opakovaně kazíš",
    ],
    fixed: [
      "PC: šedý posuvník okna nahradil tenký průsvitný, který ladí se vzhledem aplikace",
    ] },
  { v: "1.3.2",
    added: [
      "Verze pro Linux (Mint, Ubuntu): instalační balíček .deb",
    ],
    fixed: [] },
  { v: "1.3.1",
    added: [
      "Vlastní počet otázek v testu (nebo rovnou všechny)",
      "Tlačítko Vybrat vše / Zrušit výběr u témat testu",
    ],
    fixed: [
      "iPhone: pruh s hodinami nahoře už ladí s tmavým režimem",
      "Hezčí výběr počtu otázek místo rozbalovacího seznamu",
      "Potvrzovací okna (ukončení testu, smazání statistik) ladí se vzhledem aplikace",
    ] },
  { v: "1.3.0",
    added: [
      "Nový skleněný vzhled s plynulými animacemi a čitelnějším písmem",
      "Tlačítko Zpět v testu: můžeš se vracet k předchozím otázkám",
      "Témata jsou v každém testu zastoupená rovnoměrně",
      "Víc otázek na kategorie kabelů (Cat.5 až Cat.8)",
      "Rozdělaný test jde znovu otevřít tlačítkem Pokračovat v testu",
    ],
    fixed: [
      "Pryč jsou výpočty podsítí a otázky na konkrétní IP adresy",
      "PC: nabídka nové verze se už neztratí při pomalejším startu",
      "Výběr témat pro PDF už nemění témata testu",
    ] },
  { v: "1.2.10",
    added: [
      "Nové otázky na látku, která chyběla (firewally, NAT, kabely, optika, WiFi)",
    ],
    fixed: [
      "Chybné a duplicitní otázky",
    ] },
  { v: "1.2.9",
    added: [
      "Export výpisků do PDF: v Learningu si vybereš témata a uložíš je",
    ],
    fixed: [] },
  { v: "1.2.8",
    added: [
      "Přehlednější Learning: nadpisy, srovnávací rámečky, barevné klíčové pojmy",
    ],
    fixed: [
      "Výpisky jsou srozumitelnější, hesla jsou celé krátké věty",
    ] },
  { v: "1.2.7",
    added: [],
    fixed: [
      "Lepší ovládání a čitelnost na telefonu, v tmavém režimu sedí horní lišta",
      "Hlavička i domovská stránka se vejdou i na malé telefony",
      "Výběr počtu otázek už na iPhonu nepřibližuje stránku",
    ] },
  { v: "1.2.6",
    added: [
      "Praktické otázky: výpočty podsítí, hledání poruch a volba kabelu nebo firewallu",
    ],
    fixed: [
      "Vyřazené otázky typu barva vodiče nebo rok a odpovědi, které šly poznat bez učení",
    ] },
  { v: "1.2.5",
    added: [],
    fixed: [
      "Přehlednější tabulky v Learningu, OSI se vejde na displej telefonu",
    ] },
  { v: "1.2.4",
    added: [],
    fixed: [
      "Co je nového: záznamy se už nepřekrývají",
    ] },
  { v: "1.2.3",
    added: [
      "Sekce Co je nového",
    ],
    fixed: [
      "PC: aktualizace se po restartu už neopakuje dokola",
      "iPhone: aplikace správně pozná novou verzi a funguje i bez internetu",
    ] },
  { v: "1.2.2",
    added: [],
    fixed: [
      "Learning na mobilu: tabulky se vejdou do karty a lišta témat nepřekrývá text",
    ] },
  { v: "1.2.1",
    added: [
      "Ukazatel v hlavičce: online/offline a jestli máš nejnovější verzi",
    ],
    fixed: [] },
  { v: "1.2.0",
    added: [
      "Aktualizace přímo v aplikaci na PC a Androidu",
      "Nová ikona",
    ],
    fixed: [] },
  { v: "1.1.0",
    added: [
      "Verze pro iPhone",
      "Otázky a výpisky se stahují samy",
    ],
    fixed: [] },
];

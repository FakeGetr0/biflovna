/* Předmět: Programovací techniky. Podklady: cvičení, cvičebnice a ukázkové programy (PDF), PEF ČZU.
 * Otázka: [téma, otázka, správně, [3 špatně], vysvětlení | null, { code, mono, alg }?]; `kód`, ^{horní}, _{dolní}.
 * gen u tématu = příklady s náhodnými čísly ze src/app/priklady.js, i = znak kapitoly ze src/app/znaky.js.
 * V zápiscích: <div data-w="…"> = interaktivní ukázka (src/app/hra-*.js), <figure data-alg="…"> = diagram (src/app/diagram.js).
 */
Biflovna.subject({
  id: "pt",
  name: "Programovací techniky",
  short: "PT",
  teacher: "Ing. David Buchtela, Ph.D., Ing. David Novák",
  groups: { 1: "Čísla a logika", 2: "Algoritmy a C++", 3: "Hledání a řazení" },
  topics: {
    sou: { n: "Číselné soustavy", g: 1, i: "soustavy", gen: ["z-do10", "z-10do", "z-bin-hex", "z-bin-oct", "z-desetinne"] },
    spo: { n: "Výroky a logické spojky", g: 1, i: "spojky", gen: ["l-hodnota", "l-dusledek"] },
    for: { n: "Formule a ekvivalence", g: 1, i: "tabulka", gen: ["l-druh", "l-ekviv"] },
    boo: { n: "Booleova algebra a normální formy", g: 1, i: "mapa", gen: ["l-dnf", "l-fuzzy"] },
    ham: { n: "Hammingova vzdálenost a parita", g: 1, i: "krychle", gen: ["h-vzdalenost", "h-dmin", "h-kolik", "h-parita", "kody-*"] },
    ins: { n: "Logické instrukce a masky", g: 1, i: "hradlo", gen: ["i-maska", "reg-*"] },
    cel: { n: "Celá čísla v počítači", g: 1, i: "kolo", gen: ["c-rozsah", "c-posun", "c-primy", "c-zapis", "c-cti"] },
    ope: { n: "Počítání v doplňkovém kódu", g: 1, i: "soucet", gen: ["c-soucet", "c-krat", "c-deleno"] },
    flo: { n: "Reálná čísla, IEEE 754", g: 1, i: "carka", gen: ["f-cti", "f-uloz"] },
    alg: { n: "Algoritmus a strukturogramy", g: 2, i: "diagram", gen: ["a-diagram", "a-cteni", "a-modcyklus"] },
    zap: { n: "Zápis algoritmu", g: 2, i: "terminal", gen: ["prom-*", "tab-*"] },
    vzo: { n: "Vzory algoritmů", g: 2, i: "rozcestnik", gen: ["dopl-*", "sest-*"] },
    typ: { n: "Proměnné a datové typy", g: 2, i: "promenna", gen: ["p-int"] },
    rid: { n: "Podmínky, cykly a funkce", g: 2, i: "cyklus", gen: ["p-for", "p-dowhile", "p-odkaz"] },
    dat: { n: "Datové struktury a soubory", g: 2, i: "rozklad" },
    pol: { n: "Pole, řetězce a matice", g: 2, i: "matice", gen: ["p-retezec", "p-matice"] },
    zaz: { n: "Záznam, objekt a třída", g: 2, i: "zaznam" },
    uka: { n: "Ukazatele a spojový seznam", g: 2, i: "ukazatel", gen: ["p-ukazatel"] },
    zas: { n: "Zásobník a fronta", g: 2, i: "zasobnik", gen: ["d-zasobnik", "d-fronta"] },
    rek: { n: "Rekurze", g: 2, i: "rekurze", gen: ["r-faktorial", "r-test", "r-vypis"] },
    vyh: { n: "Vyhledávání", g: 3, i: "lupa", gen: ["v-puleni", "v-hash"] },
    raz: { n: "Řazení", g: 3, i: "razeni", gen: ["v-bubble", "v-quick"] },
    str: { n: "Vyhledávací strom", g: 3, i: "strom", gen: ["s-vloz", "s-nahrada"] },
  },
  skupiny: { 1: "Algoritmy", 2: "Čísla a logika", 3: "C++ a otázky" },
  // úlohy jako ve zkoušce: g = skupina, gen = druhy příkladů, z = kolik jich je ve zkoušce nanečisto, n1 = kolik jich je v jednom procvičení
  ulohy: [
    { k: "prom", g: 1, n: "Hodnoty proměnných", i: "promenna", gen: ["prom-*"], z: 2 },
    { k: "tab", g: 1, n: "Tabulka pole", i: "tabulka", gen: ["tab-*"], z: 2 },
    { k: "dopl", g: 1, n: "Doplň algoritmus", i: "terminal", gen: ["dopl-*"], z: 2 },
    { k: "sest", g: 1, n: "Sestroj algoritmus", i: "rozcestnik", gen: ["sest-*"], z: 1, n1: 5 },
    { k: "kody", g: 2, n: "Kódy", i: "krychle", gen: ["kody-*", "h-*"], z: 1 },
    { k: "reg", g: 2, n: "Registry a masky", i: "hradlo", gen: ["reg-*", "i-maska"], z: 1 },
    { k: "sou", g: 2, n: "Číselné soustavy", i: "soustavy", gen: ["z-*"], z: 1 },
    { k: "log", g: 2, n: "Logika", i: "spojky", gen: ["l-*"] },
    { k: "cis", g: 2, n: "Čísla v počítači", i: "kolo", gen: ["c-*", "f-*"] },
    { k: "cpp", g: 3, n: "Diagramy, C++ a struktury", i: "diagram", gen: ["a-*", "p-*", "d-*", "r-*", "v-*", "s-*"] },
  ],
  questions: [
// ---------- číselné soustavy ----------
["sou","Proč počítače pracují ve dvojkové soustavě?","Dva stavy se rozliší snáz než deset",["Dvojkový zápis čísla je vždy nejkratší","Desítkové číslo dvojkově uložit nejde","Ve dvojkové soustavě nevzniká přenos"],"Kratší zápis má naopak osmičková a šestnáctková soustava."],
["sou","Které číslice může obsahovat číslo v osmičkové soustavě?","0 až 7",["0 až 8","1 až 8","0 až 9"],"Soustava se základem Z má číslice 0 až Z − 1."],
["sou","Jakou hodnotu má šestnáctková číslice D?","13",["12","14","15"],"A = 10, B = 11, C = 12, D = 13, E = 14, F = 15."],
["sou","K čemu je v informatice šestnáctková soustava?","Krátce zapisuje čtveřice bitů",["Procesor v ní počítá rychleji než ve dvojkové","Vejdou se do ní i čísla, která dvojkově nejdou","Umožňuje zapsat čísla bez použití mocnin"],"Jedna šestnáctková číslice jsou přesně čtyři bity, převod je proto velmi snadný."],
["sou","Kolik bitů odpovídá jedné osmičkové číslici?","3",["2","4","8"],"Trojice bitů má 2^{3} = 8 možností."],
["sou","Které číslo je zapsané špatně?","(1382)_{8}",["(1011)_{2}","(7F0)_{16}","(905)_{10}"],"Osmičková soustava nemá číslici 8."],
["sou","Jak převedeš číslo z osmičkové soustavy do šestnáctkové?","Přes dvojkovou soustavu",["Každou číslici vynásobíš dvěma","Rozdělíš ho na čtveřice číslic","Otočíš pořadí číslic"],"Osmičkové číslice rozepíšeš na trojice bitů a bity přeskupíš zprava po čtyřech."],
["sou","Odkud se dělí celé dvojkové číslo na čtveřice při převodu do šestnáctkové soustavy?","Zprava, od nejnižšího řádu",["Zleva, od nejvyššího řádu","Od první jedničky zleva","Odkudkoli, vyjde to stejně"],"Chybějící místa vlevo se doplní nulami."],
["sou","Číslo má v desítkové soustavě konečný počet desetinných míst. Co platí ve dvojkové?","Rozvoj může být nekonečný",["Rozvoj je vždy konečný","Počet míst je vždy stejný","Takové číslo převést nejde"],"Třeba 0,1 nebo 0,853 mají ve dvojkové soustavě nekonečný rozvoj."],
["sou","Při převodu desetinné části násobíš dvěma a vyjde 1,412. Co uděláš?","Napíšeš 1 a pokračuješ s 0,412",["Napíšeš 1 a pokračuješ s 1,412","Napíšeš 0 a pokračuješ s 0,412","Napíšeš 1 a pokračuješ s 0,706"],"Vyšlo aspoň 1, takže se jednička zapíše a odečte."],
["sou","Jaká je desítková hodnota čísla (10,1)_{2}?","2,5",["2,1","10,5","3,0"],"1 · 2 + 0 · 1 + 1 · 0,5 = 2,5."],
["sou","Co určuje poloha číslice v čísle?","Mocninu základu, kterou se násobí",["Kolikrát se číslice v čísle opakuje","Základ soustavy, ve které je číslo","Zbytek po dělení čísla základem"],"V čísle (375)_{8} má trojka váhu 8^{2}, sedmička 8^{1} a pětka 8^{0}."],

// ---------- výroky a spojky ----------
["spo","Co je výrok?","Tvrzení, které je pravdivé, nebo nepravdivé",["Tvrzení, které je za všech okolností pravdivé","Jakákoli věta, tedy i otázka nebo rozkaz","Věta složená aspoň ze dvou jednoduchých vět"],null],
["spo","Která věta je výrok?","Číslo 8 je liché.",["Kolik je hodin?","Zavři, prosím, okno!","Kéž by nepršelo."],"Je nepravdivý, ale pravdivost má. Otázka, rozkaz ani přání ji nemají."],
["spo","Kdy je implikace p → q nepravdivá?","Když p platí a q neplatí",["Když p neplatí a q platí","Kdykoli neplatí p","Když neplatí p ani q"],"Je to jediný řádek tabulky, kde vyjde 0."],
["spo","Která spojka odpovídá větě „Buď prší, nebo svítí slunce“?","⊕",["∨","→","⇔"],"Vylučující nebo: platí právě jedno z obojího."],
["spo","Která spojka je Shefferův operátor (NAND)?","↑",["↓","⊕","→"],"p ↑ q je negace konjunkce: není pravda, že p a zároveň q."],
["spo","Kdy je pravdivé p ↓ q (Piercova šipka)?","Když neplatí p ani q",["Když neplatí aspoň jedno","Když platí právě jedno","Když platí p i q"],"Je to negace disjunkce."],
["spo","Jak se čte formule p ⇔ q?","p právě tehdy, když q",["jestliže p, pak q","buď p, nebo q","p a zároveň q"],"Platí, když mají p a q stejnou hodnotu."],
["spo","Kdy výrok d logicky vyplývá z výroků v1 a v2?","Když platí pokaždé, kdy platí v1 i v2",["Když platí aspoň v jednom řádku tabulky","Když platí pokaždé, kdy platí v1 nebo v2","Když v1 i v2 platí pokaždé, kdy platí d"],"Rozhodují jen řádky, kde jsou pravdivé všechny předpoklady."],
["spo","Závěr d vyplývá z výroků v1 a v2. Co je formule (v1 ∧ v2) → d?","Tautologie",["Kontradikce","Jen splnitelná formule","Negace závěru d"],null],
["spo","Závěr d vyplývá z výroků v1 a v2. Co je formule v1 ∧ v2 ∧ ¬d?","Kontradikce",["Tautologie","Jen splnitelná formule","Ekvivalentní s d"],"Kdyby v některém řádku vyšla 1, předpoklady by platily a závěr ne."],
["spo","„Jestliže prší, vezmu si deštník. Vzal jsem si deštník.“ Co z toho plyne o dešti?","Nic, pršet může i nemusí",["Prší","Neprší","Prší jen někdy, když mám deštník"],"Implikace platí i tehdy, když neprší a deštník mám."],
["spo","Která věta je negace věty „Prší a svítí slunce“?","Neprší nebo nesvítí slunce.",["Neprší a nesvítí slunce.","Neprší a svítí slunce.","Buď prší, nebo svítí slunce."],"De Morganův zákon: negace konjunkce je disjunkce negací."],

// ---------- formule ----------
["for","Formule má ve výsledném sloupci samé jedničky. Co to je?","Tautologie",["Kontradikce","Negace","Implikace"],"Je pravdivá pro každé ohodnocení proměnných."],
["for","Kdy je formule splnitelná?","Když vyjde 1 aspoň v jednom řádku",["Když vyjde 1 ve všech řádcích","Když vyjde 0 aspoň v jednom řádku","Když vyjde 0 i 1 stejně často"],null],
["for","Co platí o každé tautologii?","Je zároveň splnitelná",["Je zároveň kontradikce","Obsahuje jen jednu proměnnou","Její negace je splnitelná"],"Vyjde vždy 1, tedy určitě aspoň jednou."],
["for","V jakém pořadí se formule vyhodnocuje?","Od vnitřních závorek ven, negace první",["Zleva doprava bez ohledu na závorky","Od vnějších závorek dovnitř, negace první","Od vnitřních závorek ven, negace poslední"],"Unární spojka (negace) má přednost před binárními."],
["for","Čemu se rovná ¬(p ∧ q)?","¬p ∨ ¬q",["¬p ∧ ¬q","¬p ∧ q","p ∨ q"],"De Morganův zákon: negace konjunkce je disjunkce negací."],
["for","Čemu se rovná p ∨ (p ∧ q)?","p",["q","p ∧ q","p ∨ q"],"Zákon absorpce."],
["for","Čím jde nahradit implikaci p → q?","¬p ∨ q",["p ∨ ¬q","¬p ∧ q","¬q ∨ ¬p"],"Obě formule jsou nepravdivé jen pro p = 1 a q = 0."],
["for","U které spojky záleží na pořadí p a q?","→",["∧","⊕","⇔"],"p → q není totéž co q → p. Ostatní tři jsou komutativní."],
["for","Kdy jsou dvě formule tautologicky ekvivalentní?","Když mají stejnou pravdivostní funkci",["Když obsahují stejné logické spojky","Když mají stejný počet proměnných","Když je jejich konjunkce tautologie"],null],
["for","Formule A a B jsou ekvivalentní. Co je formule A ⇔ B?","Tautologie",["Kontradikce","Jen splnitelná formule","Stejná formule jako A"],null],
["for","Jak se jmenuje zákon p ∨ ¬p = 1?","O vyloučeném třetím",["O dvojí negaci","O idempotenci","O absorpci"],"Buď platí p, nebo jeho negace, nic mezi tím není."],
["for","Čemu se rovná p ∧ 0?","0",["p","1","¬p"],"Agresivita nuly: s nulou vyjde konjunkce vždy 0."],
["for","Co je negace tautologie?","Kontradikce",["Tautologie","Implikace","Jen splnitelná formule"],"Ze samých jedniček se stanou samé nuly."],

// ---------- Booleova algebra ----------
["boo","Jaká je priorita operací v Booleově algebře od nejvyšší?","′ · +",["+ · ′","· ′ +","′ + ·"],"Proto stačí psát x · y + z′ bez závorek."],
["boo","Které logické spojce odpovídá + v Booleově algebře?","∨",["∧","¬","⊕"],"Součet je disjunkce, součin konjunkce a doplněk negace."],
["boo","Ze kterých řádků tabulky se skládá disjunktivní normální forma (DNF)?","Z řádků, kde funkce vyšla 1",["Z řádků, kde funkce vyšla 0","Ze všech řádků tabulky","Z řádků, kde je p rovno q"],null],
["boo","Jak vypadá konjunktivní normální forma (KNF)?","Závorky s ∨ spojené pomocí ∧",["Závorky s ∧ spojené pomocí ∨","Závorky s → spojené pomocí ∧","Závorky s ∨ spojené pomocí ⊕"],"DNF je přesně naopak: závorky s ∧ spojené pomocí ∨."],
["boo","V řádku p = 0, q = 1 vyšla funkce 1. Jaký člen z něj bude v DNF?","(¬p ∧ q)",["(p ∨ ¬q)","(p ∧ ¬q)","(¬p ∨ q)"],"Nula znamená negaci a uvnitř závorky je ∧."],
["boo","V řádku p = 0, q = 1 vyšla funkce 0. Jaký člen z něj bude v KNF?","(p ∨ ¬q)",["(¬p ∨ q)","(¬p ∧ q)","(p ∧ ¬q)"],"U KNF znamená negaci jednička a uvnitř závorky je ∨."],
["boo","K čemu slouží Karnaughova mapa?","Ke zjednodušení logického výrazu",["K převodu čísla do jiné soustavy","K výpočtu Hammingovy vzdálenosti","K opravě chyby při přenosu"],null],
["boo","Proč jsou sloupce Karnaughovy mapy v pořadí 00, 10, 11, 01?","Sousedé se liší jen v jedné proměnné",["Jdou od nejmenšího čísla po největší","Jedničky se tak vždy sejdou uprostřed","Mapa pak má méně polí než tabulka"],"Díky tomu z každé skupiny sousedů vypadne proměnná, která se v ní mění."],
["boo","Kolik polí má Karnaughova mapa pro 4 proměnné?","16",["4","8","32"],"Jedno pole za každou kombinaci: 2^{4} = 16."],
["boo","Jak se ve fuzzy logice počítá součin x · y?","Jako menší z obou hodnot",["Jako větší z obou hodnot","Jako jejich průměr","Vynásobením obou hodnot"],"Součet x + y je naopak větší z obou hodnot a doplněk je 1 − x."],
["boo","Čím se fuzzy logika liší od klasické?","Pravdivost může být i mezi 0 a 1",["Nepoužívá logické spojky","Zná jen hodnoty pravda a neznámo","Každý výrok v ní je pravdivý"],null],

// ---------- Hammingova vzdálenost ----------
["ham","Co je Hammingova vzdálenost dvou binárních slov?","Počet bitů, ve kterých se liší",["Počet jedniček v obou slovech","Rozdíl jejich desítkových hodnot","Počet bitů, ve kterých se shodují"],null],
["ham","Tříbitová slova jsou vrcholy krychle. Co je na ní Hammingova vzdálenost?","Nejmenší počet hran mezi vrcholy",["Délka úhlopříčky mezi vrcholy","Počet stěn mezi vrcholy","Počet vrcholů celé krychle"],"Jedna hrana = změna jednoho bitu."],
["ham","Kód má d_{min} = 1. Co udělá s chybou v jednom bitu?","Nepozná ji",["Pozná ji, ale neopraví","Pozná ji a opraví","Opraví ji, jen když je v posledním bitu"],"Změnou jednoho bitu může vzniknout jiné platné slovo."],
["ham","Jakou nejmenší d_{min} musí mít samoopravný kód?","3",["1","2","4"],"Od 2 je kód zabezpečující, od 3 samoopravný."],
["ham","Kolik chyb kód s d_{min} = 4 detekuje a kolik opraví?","Detekuje 3, opraví 1",["Detekuje 4, opraví 2","Detekuje 3, opraví 3","Detekuje 2, opraví 1"],"Detekuje d_{min} − 1, opraví (d_{min} − 1) div 2."],
["ham","K čemu slouží jeden paritní bit?","Pozná se podle něj chyba v jednom bitu",["Opraví se podle něj chyba v jednom bitu","Zkrátí kódové slovo o jeden bit","Určuje znaménko uloženého čísla"],"Kde chyba je, z něj nezjistíš, takže ji neopraví."],
["ham","Kolik jedniček má slovo s lichou paritou včetně paritního bitu?","Vždy lichý počet",["Vždy sudý počet","Vždy právě jednu","Stejně jako nul"],null],
["ham","Na kterých pozicích leží v Hammingově kódu paritní bity?","1, 2, 4, 8, …",["1, 3, 5, 7, …","2, 4, 6, 8, …","1, 2, 3, 4, …"],"Na mocninách dvou, zbytek zaplní datové bity."],
["ham","Jaká podmínka platí v kódu SEC pro m datových a k paritních bitů?","m + k + 1 ≤ 2^{k}",["m + k ≤ 2^{m}","m + 1 ≤ 2k","k + 1 ≤ 2^{m}"],"Kontroly musí rozlišit každou pozici a k tomu stav bez chyby."],
["ham","Kolik paritních bitů potřebuje Hammingův kód pro 8 datových bitů?","4",["2","3","8"],"8 + 4 + 1 = 13 ≤ 16. Tři nestačí: 8 + 3 + 1 = 12 > 8."],
["ham","V Hammingově kódu nesedí kontroly 1 a 4. Kde je chyba?","Na pozici 5",["Na pozici 3","Na pozici 4","Na pozicích 1 a 4"],"Čísla kontrol, které nesedí, se sečtou."],
["ham","Co umí kód SEC-DED navíc proti SEC?","Poznat chybu ve dvou bitech",["Opravit chybu ve dvou bitech","Obejít se bez paritních bitů","Vystačit s kratšími slovy"],"Má navíc bit celkové parity."],
["ham","Kódové slovo má 11 bitů. Kolik slov může mít zabezpečující kód?","1024",["2048","128","11"],"Jeden bit padne na paritu, zbývá 2^{10} = 1024."],
["ham","Co vznikne porovnáním uložených a znovu spočítaných paritních bitů?","Syndrom",["Maska","Přenos","Mantisa"],"Podle něj korektor pozná, který bit má otočit."],

// ---------- logické instrukce ----------
["ins","Kam se uloží výsledek instrukce `XOR A, B`?","Do registru B",["Do registru A","Do obou registrů","Do nového registru"],"Vždy do druhého operandu, první se nezmění."],
["ins","Jak vynuluješ vybrané bity a ostatní zachováš?","AND s maskou, kde je na vybraných bitech 0",["OR s maskou, kde je na vybraných bitech 0","XOR s maskou, kde je na vybraných bitech 0","AND s maskou, kde je na vybraných bitech 1"],"x ∧ 0 = 0 a x ∧ 1 = x."],
["ins","Co udělá XOR s maskou ze samých jedniček?","Otočí všechny bity",["Vynuluje všechny bity","Nastaví všechny bity na 1","Nezmění žádný bit"],"x ⊕ 1 = ¬x."],
["ins","Co vyjde z x OR 1?","1",["x","0","¬x"],"Proto se jedničkou v masce OR bity nastavují."],
["ins","Co bude v registru B po instrukci `XOR B, B`?","Samé nuly",["Samé jedničky","Původní hodnota","Otočené bity"],"x ⊕ x = 0."],
["ins","Jak vyměníš obsah registrů A a B bez dalšího registru?","Třemi instrukcemi XOR",["Dvěma instrukcemi AND","Jednou instrukcí OR","Rotací o 8 bitů"],"XOR A, B; XOR B, A; XOR A, B."],
["ins","Čím se rotace liší od posunu?","Vystupující bity se vrátí na druhé straně",["Uvolněné bity se vždy zaplní nulami","Pracuje jen s kladnými čísly","Posouvá vždy o celý bajt"],"Při posunu se vystupující bity ztratí a doplní se nuly."],
["ins","Bity registru se číslují zleva od nuly. Který bit má číslo 0?","Ten úplně vlevo",["Ten úplně vpravo","První jednička zleva","První nula zprava"],null],
["ins","K čemu slouží instrukce PUSH a POP?","K práci se zásobníkem",["K volání podprogramu","K podmíněným skokům","K násobení mocninou dvou"],"Naposledy uložená data se vyberou jako první (LIFO)."],
["ins","Které instrukce slouží k volání podprogramu a návratu z něj?","JSR a RET",["PUSH a POP","JMP a JZ","LOOP a HLT"],null],
["ins","Kdo používá privilegované instrukce, třeba HLT?","Operační systém",["Každý program","Jen překladač","Jen přídavná zařízení"],"Vykonat je jde jen v privilegovaném režimu procesoru."],
["ins","Kdy se provede podmíněný skok?","Když je splněná jeho podmínka",["Vždy, když na něj program narazí","Jen na konci cyklu","Jen v podprogramu"],"Jinak program pokračuje následující instrukcí."],

// ---------- celá čísla ----------
["cel","Kolik nul má přímý kód?","Dvě, kladnou a zápornou",["Jednu, jako ostatní kódy","Žádnou, nejde uložit","Tolik, kolik má bitů"],"Kladná je 00…0, záporná 10…0."],
["cel","Co znamená jednička v prvním bitu zleva v doplňkovém kódu?","Číslo je záporné",["Číslo je kladné","Došlo k přetečení","Číslo je liché"],null],
["cel","Jaká čísla se vejdou do 8bitového doplňkového kódu?","−128 až 127",["−127 až 127","−127 až 128","0 až 255"],"−2^{n−1} až 2^{n−1} − 1."],
["cel","Jak z čísla uděláš opačné v doplňkovém kódu?","Otočíš všechny bity a přičteš 1",["Otočíš jen první bit zleva","Přičteš 1 a otočíš první bit","Otočíš všechny bity a odečteš 1"],null],
["cel","Kde se používá kód s posunutou nulou?","U exponentu reálných čísel",["U mantisy reálných čísel","U znaků v kódu ASCII","U adres v paměti"],"Ve 32bitovém IEEE 754 má bázi 127."],
["cel","Která výhoda patří doplňkovému kódu?","Odčítání jde převést na sčítání",["Má dvě různé nuly","Nemůže v něm nastat přetečení","Vejde se do něj víc kladných než záporných čísel"],"X − Y = X + d(Y)."],
["cel","Jak se uloží nula v kódu s posunutou nulou s bází 2^{n−1} − 1?","0111…1",["1000…0","0000…0","1111…1"],"Uloží se samotná báze, a to je nula a pak samé jedničky.",{mono:1}],
["cel","Jakou hodnotu má v doplňkovém kódu slovo ze samých jedniček?","−1",["0","−127","Největší kladné číslo"],"Pro 8 bitů: 255 − 256 = −1."],
["cel","Kolik bajtů zabere v UTF-8 písmeno „č“?","2",["1","3","4"],"Písmena bez diakritiky mají jeden bajt, s diakritikou dva."],
["cel","Kolik bajtů má znak v UTF-8?","1 až 4 podle znaku",["Vždy 1","Vždy 2","1 až 2 podle znaku"],null],
["cel","Kterým bitem začínají záporná čísla v kódu s posunutou nulou?","Nulou",["Jedničkou","Stejným jako kladná čísla","Záleží na velikosti čísla"],"Přesně naopak než v doplňkovém kódu."],
["cel","Který kód má stejně kladných i záporných čísel?","Přímý",["Doplňkový","S posunutou nulou","Všechny tři"],"Doplňkový má o jedno záporné víc, posunutá nula o jedno kladné víc."],

// ---------- počítání v doplňkovém kódu ----------
["ope","Jak poznáš, že při sčítání v doplňkovém kódu došlo k přetečení?","Dva nejvyšší přenosy se liší",["Nejvyšší přenos je roven 1","Výsledek má v prvním bitu 1","Součet má víc jedniček než nul"],"Kritérium je v = c_{n} ⊕ c_{n−1}. Když vyjde 1, součet se do n bitů nevejde."],
["ope","Kdy je přenos do dalšího sloupce 1?","Když jsou ve sloupci aspoň dvě jedničky",["Když je ve sloupci aspoň jedna jednička","Jen když jsou ve sloupci tři jedničky","Když jsou oba sčítané bity stejné"],"Počítají se oba bity i přenos, který přišel zprava."],
["ope","Jak se v doplňkovém kódu spočítá X − Y?","K X se přičte opačné číslo k Y",["K Y se přičte opačné číslo k X","X a Y se sečtou a výsledek se otočí","Bity Y se odečtou od X zleva"],"X − Y = X + d(Y)."],
["ope","Sčítáš kladné a záporné číslo. Může nastat přetečení?","Ne, nikdy",["Ano, když je větší to kladné","Ano, když je větší to záporné","Ano, když vyjde nula"],"Součet leží mezi oběma čísly, do rozsahu se tedy vejde."],
["ope","Sečteš dvě kladná čísla a výsledek začíná jedničkou. Co to znamená?","Došlo k přetečení",["Výsledek je správně záporný","Výsledek je potřeba otočit","Jedno z čísel bylo liché"],null],
["ope","Jak vynásobíš číslo osmi pomocí posunu?","Posunem o 3 místa vlevo",["Posunem o 8 míst vlevo","Posunem o 3 místa vpravo","Posunem o 4 místa vlevo"],"8 = 2^{3}, zprava se doplní nuly."],
["ope","Co se doplňuje zleva při dělení záporného čísla posunem?","Jedničky",["Nuly","Odsunuté bity","Střídavě 0 a 1"],"Doplňuje se kopie prvního bitu, u kladného čísla tedy nuly."],
["ope","Co jsou bity, které při dělení posunem vypadnou vpravo?","Zbytek po dělení",["Podíl","Přenos","Přetečení"],null],
["ope","Kolik je v doplňkovém kódu −29 div 8?","−4",["−3","−5","3"],"Zbytek je 3: −4 · 8 + 3 = −29."],
["ope","Kdy násobení posunem přeteče?","Když se změní první bit zleva",["Když vypadne jakákoli jednička","Když je násobené číslo liché","Když se posouvá o víc než jedno místo"],null],
["ope","Jakou hodnotu má přenos úplně vpravo, ještě před prvním sčítáním?","Vždy 0",["Vždy 1","Stejnou jako znaménko výsledku","Stejnou jako nejvyšší přenos"],null],

// ---------- reálná čísla ----------
["flo","Kolik bitů má exponent ve 32bitovém formátu IEEE 754?","8",["1","11","23"],"32 = 1 znaménko + 8 exponent + 23 mantisa."],
["flo","Kolik bitů má mantisa ve 32bitovém formátu IEEE 754?","23",["8","24","31"],"32 = 1 znaménko + 8 exponent + 23 mantisa."],
["flo","V jakém kódu je uložený exponent?","S posunutou nulou",["V doplňkovém","V přímém","V Hammingově"],"Uloží se e + 127."],
["flo","Proč se v mantise neukládá jednička před čárkou?","Normalizované číslo ji má vždycky",["Zabrala by místo znaménku","Dopočítá se z exponentu","Mají ji jen čísla větší než 1"],"Číslo má tvar ±1,m · 2^{e}, uloží se jen m."],
["flo","V poli pro exponent je uloženo 130. Jaký je skutečný exponent?","3",["130","257","−3"],"130 − 127 = 3."],
["flo","První bit zleva je 1. Co to znamená?","Číslo je záporné",["Číslo je kladné","Exponent je záporný","Číslo je menší než 1"],null],
["flo","Kolik bitů má číslo ve dvojnásobné přesnosti (double)?","64",["32","80","128"],"Jednoduchá má 32, rozšířená obvykle 80."],
["flo","Jak je ve formátu IEEE 754 uložená nula?","Exponent i mantisa jsou samé nuly",["Exponent i mantisa jsou samé jedničky","Exponent je 127, mantisa samé nuly","Uložit ji nejde, jen přibližně"],null],
["flo","Kdy nastane podtečení (underflow)?","Číslo je příliš blízko nuly",["Číslo je příliš velké","Mantisa vyjde záporná","Výsledek je záporný"],"Do normalizovaného tvaru se nevejde nic mezi −2^{−126} a 2^{−126} kromě nuly."],
["flo","Který zápis čísla 13 je normalizovaný?","1,625 · 2^{3}",["0,8125 · 2^{4}","3,25 · 2^{2}","6,5 · 2^{1}"],"Mantisa musí být aspoň 1 a menší než 2."],
["flo","Jak se číslo 12 zapíše v normalizovaném tvaru?","1,5 · 2^{3}",["0,75 · 2^{4}","3 · 2^{2}","1,2 · 2^{3}"],"12 : 8 = 1,5."],
["flo","Co znamená exponent ze samých jedniček?","Nekonečno",["Nulu","Nejmenší kladné číslo","Číslo 1"],"255 − 127 = 128, a exponent 128 je vyhrazený pro nekonečno."],

// ---------- algoritmy ----------
["alg","Vývojový diagram je graf, který se skládá:","z uzlů a hran",["z koleček a čar orientujících hrany vždy od shora dolů","z šipek a terčíků","z obdélníků vložených do sebe"],"Uzly jsou bloky algoritmu, orientované hrany určují pořadí."],
["alg","Algoritmus je možné zapsat například:","volným textem (kuchařka, manuál)",["jedině formou pomocí čtverců, kosočtverců a koleček","jedině programovacím jazykem","jedině stromečkovým strukturogramem"],"Tři způsoby: volným textem, graficky a formálně v programovacím jazyce."],
["alg","Co je algoritmus?","Konečná posloupnost jednoznačných kroků",["Program přeložený do strojového kódu","Popis cíle bez uvedení postupu","Nekonečná posloupnost příkazů"],"Po každém kroku je jasné, co následuje, nebo že výpočet končí."],
["alg","Které konstrukce stačí ke každému strukturovanému algoritmu?","Sekvence, selekce, iterace",["Sekvence, skok, iterace","Selekce, rekurze, skok","Začátek, podmínka, konec"],"Jiné způsoby rozkladu strukturovaný návrh nepřipouští."],
["alg","Která konstrukce je na vývojovém diagramu?","Iterace",["Selekce","Sekvence","Rekurze"],"Šipka se vrací ke slučovacímu bloku před podmínkou.",{alg:"iterace:vd"}],
["alg","Která konstrukce je na plošném strukturogramu?","Selekce",["Iterace","Sekvence","Rekurze"],"Podle podmínky se provede levá, nebo pravá větev.",{alg:"selekce:ps"}],
["alg","Co znázorňuje tenhle stromečkový strukturogram?","Opakování akce",["Výběr ze dvou akcí","Tři akce po sobě","Volání podprogramu"],"Hvězdička značí opakování, kroužek výběr.",{alg:"iterace:ss"}],
["alg","Který zápis neukazuje časový sled kroků?","Stromečkový strukturogram",["Vývojový diagram","Plošný strukturogram","Zápis v programovacím jazyce"],"Zato z něj dobře vidíš hierarchický rozklad úlohy."],
["alg","Ze kterého zápisu je vidět hierarchie i časový postup?","Z plošného strukturogramu",["Z vývojového diagramu","Ze stromečkového strukturogramu","Z testovací tabulky"],null],
["alg","Co platí o slučovacím bloku?","Netestuje žádnou podmínku",["Má dva výstupy","Mění hodnotu proměnné","Bývá jen na konci algoritmu"],"Jen spojí dvě větve do jedné."],
["alg","Po kterém bloku následuje vždy stejný krok?","Po výkonném",["Po rozhodovacím","Po podmínce cyklu","Po žádném"],null],
["alg","Který blok je v iteraci jako první?","Slučovací",["Rozhodovací","Výkonný","Koncový"],"K němu se vrací šipka z těla cyklu, pak teprve přijde podmínka."],
["alg","Kolik začátků a konců má vývojový diagram?","Jeden začátek a jeden konec",["Jeden začátek a libovolně konců","Libovolně začátků a jeden konec","Tolik, kolik má větví"],null],
["alg","Co v zápisu algoritmu znamená X := Y?","Do X se vloží hodnota Y",["Testuje se, jestli se X rovná Y","Do Y se vloží hodnota X","Hodnoty X a Y se vymění"],"Rovnost se testuje zápisem X = Y."],
["alg","Co je program?","Algoritmus zapsaný programovacím jazykem",["Počítač, který algoritmus provádí","Nákres algoritmu pomocí bloků","Soubor pravidel pro zápis příkazů"],"Soubor pravidel pro zápis je programovací jazyk."],
["alg","Co udělá algoritmus, když je A menší než B?","Vypíše A",["Vypíše B","Vypíše 0","Nikdy neskončí"],"Podmínka cyklu hned neplatí, takže v MOD zůstane A. Je to zbytek po dělení.",{alg:"mod:ps"}],

// ---------- proměnné a typy ----------
["typ","Co je proměnná?","Pojmenované místo v paměti",["Hodnota, která se nikdy nemění","Název funkce v programu","Příkaz pro vstup z klávesnice"],null],
["typ","Kdy dostane místo v paměti statická proměnná?","Před spuštěním programu",["Až za běhu programu","Při prvním přiřazení hodnoty","Při prvním výpisu"],"Dynamická ho dostane až za běhu."],
["typ","Co bude v proměnné A po `bool A = -58;`?","true",["false","-58","0"],"Pravda je jakákoli nenulová hodnota.",{mono:1}],
["typ","Co udělá příkaz `A = (B == 25);`?","Uloží do A, jestli se B rovná 25",["Uloží 25 do A i do B","Uloží do A součet B a 25","Porovná A s hodnotou B"],"Dvě rovnítka porovnávají, jedno přiřazuje."],
["typ","Co se stane, když reálné číslo uložíš do proměnné int?","Desetinná část se zahodí",["Číslo se zaokrouhlí","Uloží se i desetinná část","Uloží se nula"],"Z 7,9 zůstane 7."],
["typ","Jak je v paměti uložený znak typu char?","Jako číslo z tabulky ASCII",["Jako obrázek znaku","Jako řetězec délky 2","Jako reálné číslo"],"Proto jde do char přiřadit 'z' i číslo 122."],
["typ","Odkud je přístupná lokální proměnná?","Jen z funkce, kde vznikla",["Z celého programu","Jen z funkce main()","Ze všech funkcí, které ji volají"],"Z celého programu je přístupná globální proměnná."],
["typ","Co udělá `cout << endl;`?","Přejde na nový řádek",["Ukončí program","Vymaže obrazovku","Načte znak z klávesnice"],null],
["typ","Který příkaz načte hodnotu z klávesnice do B?","cin >> B;",["cout << B;","cin << B;","B << endl;"],"cin je vstup, cout výstup. Šipky ukazují, kam hodnota teče.",{mono:1}],
["typ","Jaký rozsah má v Pascalu typ byte?","0 až 255",["−128 až 127","0 až 256","−255 až 255"],"Integer má −2^{15} až 2^{15} − 1, long −2^{31} až 2^{31} − 1."],
["typ","Čím se konstanta liší od proměnné?","Její hodnota se za běhu nemění",["Nemá žádný datový typ","Může být jen celé číslo","Nejde ji použít ve výrazu"],null],
["typ","Jaké číslo znamená zápis `-14.56e3`?","−14 560",["−14,563","−0,01456","−1 456 000"],"e3 znamená krát 10^{3}."],
["typ","Co program vypíše?","ano5",["ne3","ano3","ne5"],"V podmínce je jedno rovnítko, tedy přiřazení. B dostane 5 a nenulová hodnota je pravda.",{code:"int B = 3;\nif (B = 5) cout << \"ano\";\nelse cout << \"ne\";\ncout << B;",mono:1}],

// ---------- podmínky, cykly, funkce ----------
["rid","Kolikrát nejméně proběhne tělo cyklu do while?","Jednou",["Ani jednou","Dvakrát","Záleží na podmínce"],"Podmínka se testuje až na konci."],
["rid","Kolikrát nejméně proběhne tělo cyklu while?","Ani jednou",["Jednou","Dvakrát","Tolikrát, kolik je v podmínce"],"Podmínka se testuje na začátku a nemusí platit."],
["rid","Který cyklus se hodí, když předem znáš počet opakování?","for",["while","do while","if else"],null,{mono:1}],
["rid","Co znamená void před názvem funkce?","Funkce nevrací hodnotu",["Funkce nemá parametry","Funkce vrací nulu","Funkci jde zavolat jen jednou"],null],
["rid","Co udělá příkaz return?","Ukončí funkci a vrátí hodnotu",["Spustí funkci znovu od začátku","Vypíše hodnotu na obrazovku","Vrátí se na začátek cyklu"],null],
["rid","Co znamená & v hlavičce `int f(int &A)`?","Funkce dostane odkaz na proměnnou",["Funkce dostane kopii hodnoty","Do A se uloží logický součin","A je název jiné funkce"],"Funkce pak může původní proměnnou změnit."],
["rid","Funkce změní parametr předaný hodnotou. Co se stane s původní proměnnou?","Nezmění se",["Změní se stejně","Vynuluje se","Změní se až po return"],"Funkce pracuje jen s kopií."],
["rid","Která funkce musí být v každém programu v C++?","main()",["start()","void()","return()"],"Program jí začíná.",{mono:1}],
["rid","Co cyklus vypíše?","10 7 4 1",["10 7 4 1 -2","7 4 1","10 9 8 7"],"Po jedničce přijde −2 a podmínka I > 0 už neplatí.",{code:"for (int I = 10; I > 0; I = I - 3)\n  cout << I << \" \";",mono:1}],
["rid","Kolikrát proběhne tělo cyklu `for (int I = 0; I < 5; I++)`?","5krát",["4krát","6krát","Ani jednou"],"Pro I = 0, 1, 2, 3, 4."],
["rid","Co bude na konci v proměnné S?","6",["4","10","2"],"Sčítají se jen sudá čísla: 2 + 4.",{code:"int S = 0, I = 1;\nwhile (I <= 4) {\n  if (I % 2 == 0) S = S + I;\n  I++;\n}"}],
["rid","V těle cyklu while zapomeneš měnit proměnnou z podmínky. Co hrozí?","Cyklus nikdy neskončí",["Cyklus proběhne právě jednou","Program se nepřeloží","Proměnná se zvýší sama"],null],
["rid","K čemu v C++ slouží složené závorky { }?","Spojí příkazy do jednoho bloku",["Oddělí parametry funkce","Uzavřou podmínku","Označí poznámku"],null],

// ---------- datové struktury a soubory ----------
["dat","Který složený typ je homogenní?","Pole",["Záznam","Objekt","Třída"],"Všechny položky pole mají stejný typ."],
["dat","Čím se liší pole a záznam?","Pole má položky jednoho typu",["Záznam má položky jednoho typu","Pole má pojmenované položky","K záznamu se přistupuje indexem"],null],
["dat","Jak se čte soubor (datový typ proud)?","Postupně od začátku",["Přímo podle indexu","Od konce k začátku","Tečkovou notací"],"Čte se, dokud nepřijde koncová značka EOF."],
["dat","Co značí EOF?","Konec souboru",["Chybu při čtení","Začátek souboru","Prázdný ukazatel"],null],
["dat","Co v rozkladu datové struktury znamená symbol *?","Opakování stejného typu",["Výběr z možností","Klíč záznamu","Konec rozkladu"],"Výběr z možností značí kroužek ○."],
["dat","Co je výhoda dynamických datových struktur?","Mění velikost podle potřeby",["K prvkům vedou přímé indexy","Nepotřebují žádné ukazatele","Operace má hotové každý jazyk"],null],
["dat","Co je nevýhoda dynamických datových struktur?","Zabírají paměť navíc na ukazatele",["Velikost musí být známá předem","Pořadí prvků nejde změnit","Hodí se jen pro čísla"],"A k prvkům se musí dojít od jediného hlavního ukazatele."],
["dat","Co je klíč záznamu?","Položka, která je v každém záznamu jiná",["První položka každého záznamu","Heslo, kterým se soubor otevře","Celkový počet záznamů v souboru"],null],
["dat","Co je redundance dat?","Stejný údaj je uložený víckrát",["Údaj má všude stejnou hodnotu","Údaj v souboru chybí","Údaje jsou seřazené podle klíče"],null],
["dat","Co znamená konzistence dat?","Opakovaný údaj má všude stejnou hodnotu",["Žádný údaj se v datech neopakuje","Data jsou seřazená podle klíče","Data v souboru nejde změnit"],null],
["dat","Na čem stojí relační databáze?","Na provázaných tabulkách",["Na dokumentech XML","Na objektech a metodách","Na jednom textovém souboru"],"Příklad je MySQL."],
["dat","Která databáze je relační?","MySQL",["NeoCore XMS","db4object","Jasmina"],"NeoCore XMS je databáze XML, zbylé dvě jsou objektové."],
["dat","Čím se obvykle zpracovává pole?","Cyklem s pevným počtem opakování",["Cyklem do nalezení EOF","Jedinou podmínkou","Tečkovou notací"],"Cyklus do EOF patří k souboru, tečková notace k záznamu."],
["dat","Co popisuje jeden záznam v souboru?","Vlastnosti jednoho objektu",["Jednu vlastnost všech objektů","Celou množinu objektů","Vztah dvou souborů"],"Jednu vlastnost popisuje položka, celou množinu soubor."],

// ---------- pole, řetězce, matice ----------
["pol","Jaký index má první prvek pole v C++?","0",["1","−1","Libovolný"],"V Pascalu se začíná od 1."],
["pol","Které prvky má pole `int P[10];`?","P[0] až P[9]",["P[1] až P[10]","P[0] až P[10]","P[1] až P[9]"],"Deset prvků číslovaných od nuly.",{mono:1}],
["pol","Čím končí textový řetězec v C++?","Znakem `\\0`",["Mezerou","Tečkou","Znakem `*`"],"Pole proto potřebuje o jeden prvek víc, než má text znaků."],
["pol","Který příkaz s poli A a B v C++ nejde použít?","A = B;",["A[0] = B[0];","A[3] = A[3] + 1;","cout << A[5];"],"Celé pole přiřadit nejde, musí se kopírovat po prvcích.",{mono:1}],
["pol","K čemu slouží funkce strcpy?","Zkopíruje řetězec do pole znaků",["Porovná dva řetězce","Zjistí délku řetězce","Vypíše řetězec na obrazovku"],null],
["pol","Která podmínka vybere prvky na hlavní diagonále?","I == J",["I < J","I + J == N","I == N"],null,{mono:1}],
["pol","Která podmínka vybere prvky pod hlavní diagonálou? (I = řádek, J = sloupec)","I > J",["I < J","I == J","I + J > N"],"Pod diagonálou je číslo řádku větší než číslo sloupce.",{mono:1}],
["pol","Která podmínka vybere vedlejší diagonálu matice N × N číslované od 1?","I == N - J + 1",["I == N - J","I == J + 1","I + J == N"],"V prvním řádku je to poslední sloupec: 1 = N − N + 1.",{mono:1}],
["pol","Proč se matice 20 × 20 deklaruje jako `int M[21][21];`?","Aby šlo číslovat od 1 do 20",["Kvůli znaku na konci řetězce","Aby se vešly diagonály","Protože poslední řádek je součet"],"Řádek a sloupec 0 zůstanou nevyužité."],
["pol","Co je v zápisu `M[3][7]` číslo 7?","Sloupec",["Řádek","Počet prvků","Hodnota prvku"],"První index je řádek, druhý sloupec."],
["pol","K čemu slouží `srand(time(NULL));`?","Nastaví generátor náhodných čísel",["Vrátí náhodné číslo 0 až 9","Změří dobu běhu programu","Na chvíli zastaví program"],"Samotné číslo pak vrací rand()."],
["pol","Jak projdeš všechny prvky matice?","Dvěma vnořenými cykly",["Jedním cyklem do EOF","Dvěma cykly po sobě","Tečkovou notací"],null],

// ---------- záznam, objekt, třída ----------
["zaz","Jak se dostaneš k položce cena v záznamu Zbozi?","Zbozi.cena",["Zbozi[cena]","cena.Zbozi","cena(Zbozi)"],"Tečková notace: záznam, tečka, položka.",{mono:1}],
["zaz","Čím se objekt liší od záznamu?","Má navíc metody",["Má položky jen jednoho typu","Nemá pojmenované položky","Nejde uložit do pole"],null],
["zaz","Co je metoda?","Funkce, která patří objektu",["Datová položka objektu","Název třídy","Způsob překladu programu"],null],
["zaz","Kdo smí pracovat se složkou v části private?","Jen metody stejné třídy",["Jen funkce main()","Každý, kdo má objekt","Jen konstruktor"],null],
["zaz","Kdy se zavolá konstruktor?","Při vytvoření objektu",["Při zrušení objektu","Při každém volání metody","Na konci programu"],"Volá se sám a nastaví počáteční hodnoty."],
["zaz","Co je instance třídy?","Konkrétní objekt",["Popis vlastností bez dat","Soukromá část třídy","Volání metody"],"Třída je předpis, podle kterého objekty vznikají."],
["zaz","Kterým slovem se v C++ definuje záznam?","struct",["record","array","object"],"Slovo record používá Pascal.",{mono:1}],
["zaz","Jak nastavíš zápočet studentovi číslo 13?","Student[13].Hodnoceni.Zapocet = true;",["Student.Hodnoceni[13].Zapocet = true;","Hodnoceni.Student[13].Zapocet = true;","Student.Hodnoceni.Zapocet[13] = true;"],"Nejdřív vyber studenta z pole, pak jdi po tečkách dovnitř.",{mono:1}],
["zaz","Jaké můžou být položky záznamu?","Různých typů, i další záznamy",["Jen stejného typu","Jen čísla a znaky","Jen ukazatele"],null],
["zaz","Složka roknar je private. Co se stane u příkazu `Franta.roknar = 1990;`?","Překladač ohlásí chybu",["Hodnota se uloží","Zavolá se konstruktor","Uloží se nula"],"Zvenku ji nastaví jen veřejná metoda, třeba Franta.Narozen(1990)."],
["zaz","Co udělá `moje_trida Franta(125);`?","Vytvoří objekt a předá 125 konstruktoru",["Zavolá metodu Franta s číslem 125","Vytvoří pole 125 objektů","Uloží 125 do proměnné moje_trida"],null],

// ---------- ukazatele a seznam ----------
["uka","Co je uložené v ukazateli?","Adresa v paměti",["Kopie hodnoty","Název proměnné","Velikost proměnné"],"Hodnotu na té adrese dostaneš hvězdičkou: *U."],
["uka","Co znamená NULL v ukazateli?","Nikam neukazuje",["Na adrese leží nula","Ukazuje na začátek paměti","Paměť je plná"],null],
["uka","Co udělá `U = new int;`?","Vyhradí místo v paměti",["Vynuluje hodnotu na adrese U","Uvolní místo v paměti","Zkopíruje ukazatel U"],"Adresa nového místa se uloží do U."],
["uka","Co udělá příkaz `delete U;`?","Uvolní místo, na které U ukazuje",["Uloží na adresu U nulu","Smaže proměnnou U z programu","Posune ukazatel o jedno místo"],null],
["uka","Co platí po příkazu `V = U;`?","Oba míří na stejné místo",["V paměti jsou dvě stejné hodnoty","U má hodnotu NULL","Hodnota se přesunula z U do V"],"Zkopírovala se adresa, ne obsah."],
["uka","Co platí po příkazu `*V = *U;`?","Na dvou místech je stejná hodnota",["Oba ukazatele míří na stejné místo","Ukazatele si vyměnily adresy","V míří na proměnnou U"],"Zkopíroval se obsah, adresy zůstaly."],
["uka","Proč nejde napsat `*V = U;`, když jsou U a V ukazatele na int?","Celé číslo a adresa jsou různé typy",["U musí mít napřed hodnotu NULL","Chybí před tím příkaz delete","Hvězdička smí být jen vpravo"],null],
["uka","Co obsahuje prvek jednosměrného seznamu?","Data a ukazatel na následníka",["Data a ukazatel na předchůdce","Jen ukazatel na začátek seznamu","Data a svoje pořadí v seznamu"],null],
["uka","Jak poznáš poslední prvek seznamu?","Dalsi má hodnotu NULL",["Info má hodnotu 0","Dalsi míří na první prvek","Dalsi míří sám na sebe"],null],
["uka","Jak se vloží Nov na začátek seznamu?","Nov->Dalsi = Seznam; Seznam = Nov;",["Seznam = Nov; Nov->Dalsi = Seznam;","Seznam->Dalsi = Nov; Nov = Seznam;","Nov = Seznam; Seznam->Dalsi = Nov;"],"Nejdřív připoj nový prvek na dosavadní začátek. V opačném pořadí by se zbytek seznamu ztratil.",{mono:1}],
["uka","Co musíš najít, než vložíš prvek před aktuální?","Předchůdce aktuálního prvku",["Poslední prvek seznamu","Následníka aktuálního prvku","Počet prvků v seznamu"],"Prochází se od začátku, dokud Dalsi neukazuje na aktuální."],
["uka","Proč je cesta k prvku seznamu pomalejší než v poli?","Musí se k němu dojít od začátku",["Ukazatele jsou delší než čísla","Prvky nemají datový typ","Seznam se pokaždé řadí"],"V poli se na prvek sáhne rovnou přes index."],

// ---------- zásobník a fronta ----------
["zas","Co znamená LIFO?","Poslední dovnitř, první ven",["První dovnitř, první ven","Nejmenší dovnitř, první ven","Poslední dovnitř, poslední ven"],null],
["zas","Která struktura pracuje podle FIFO?","Fronta",["Zásobník","Strom","Pole"],"First In First Out: první dovnitř, první ven."],
["zas","Do prázdného zásobníku vložíš 1, 2, 3 a jednou vyjmeš. Co dostaneš?","3",["1","2","Nic"],null],
["zas","Do prázdné fronty vložíš 1, 2, 3 a jednou vyjmeš. Co dostaneš?","1",["2","3","Nic"],null],
["zas","Co udělá operace PUSH?","Vloží položku na vrchol zásobníku",["Vyjme položku z vrcholu zásobníku","Vloží položku na konec fronty","Zjistí počet položek v zásobníku"],"Vyjmutí z vrcholu je POP."],
["zas","Proč je ve vzorcích cyklické fronty % MAX?","Index se za koncem pole vrátí na 0",["Fronta pak může růst bez omezení","Prvky se tím seřadí podle velikosti","Vypočítá se tak průměr prvků"],"Místa uvolněná na začátku pole se tak použijí znovu."],
["zas","Co se musí udělat u klasické (necyklické) fronty při vyjmutí prvku?","Posunout všechny ostatní prvky",["Zvětšit pole o jeden prvek","Obrátit pořadí prvků","Vynulovat celé pole"],"Cyklická fronta jen posune začátek ZF."],
["zas","Do čeho jde uložit zásobník i frontu?","Do pole nebo spojového seznamu",["Jen do pole pevné délky","Jen do spojového seznamu","Jen do souboru"],null],
["zas","Kam se do fronty vkládá a odkud se vybírá?","Vkládá na konec, vybírá ze začátku",["Vkládá na začátek, vybírá z konce","Vkládá i vybírá na začátku","Vkládá i vybírá na konci"],"KF = konec, ZF = začátek fronty."],
["zas","Které metody v C# pracují s frontou (Queue)?","Enqueue a Dequeue",["Push a Pop","Insert a Delete","Add a Remove"],"Push a Pop patří k zásobníku (Stack)."],
["zas","Co ze života funguje jako zásobník?","Stoh talířů",["Řada u pokladny","Telefonní seznam","Jízdní řád"],"Naposledy položený talíř bereš jako první."],

// ---------- rekurze ----------
["rek","Co bude výsledkem volání Test(10)?","Výpis posloupnosti 0 1 2 3 4 5 6 7 8 9 10",["Výpis posloupnosti 10 9 8 7 6 5 4 3 2 1 0","Výpis posloupnosti 1 2 3 4 5 6 7 8 9 10","Výpis desetkrát hodnoty 0"],"Výpis stojí až za rekurzivním voláním, první ho tedy provede nejvnitřnější volání Test(0).",{code:"void Test(int Param) {\n  if (Param > 0) Test(Param - 1);\n  cout << Param << endl;\n}"}],
["rek","Co vypíše program, když postupně zadáš znaky a, b, c, *?","c b a",["a b c","* c b a","a b c *"],"Výpis je za rekurzivním voláním, takže jde pozpátku. Pro hvězdičku podmínka neplatí.",{code:"void Znak() {\n  char Z;\n  cin >> Z;\n  if (Z != '*') {\n    Znak();\n    cout << Z << \" \";\n  }\n}",mono:1}],
["rek","Co je rekurzivní funkce?","Funkce, která volá sama sebe",["Funkce volaná v cyklu","Funkce bez parametrů","Funkce, která nic nevrací"],null],
["rek","Co musí mít každá rekurze, aby skončila?","Podmínku, kdy se už nezavolá",["Cyklus s pevným počtem kroků","Globální proměnnou s výsledkem","Parametr předaný odkazem"],"U faktoriálu je to P == 0."],
["rek","Kolik je 0! (faktoriál nuly)?","1",["0","10","Není definovaný"],"Právě tady se rekurzivní výpočet zastaví."],
["rek","Kdy se provede příkaz za rekurzivním voláním?","Až po návratu z vnořených volání",["Ještě před vnořeným voláním","Jen v prvním volání","Nikdy se neprovede"],null],
["rek","Čím se liší iterativní výpočet faktoriálu od rekurzivního?","Používá cyklus místo volání",["Dává jiný výsledek","Nejde použít pro velká čísla","Nepotřebuje žádnou proměnnou"],null],
["rek","Rekurzi chybí ukončovací podmínka. Co se stane?","Volání nikdy neskončí samo",["Funkce se zavolá jen jednou","Vrátí se nula","Rekurze se změní v cyklus"],null],
["rek","V jakém pořadí se vypíše spojový seznam?","Od začátku do konce",["Od konce do začátku","Jen poslední prvek","Od nejmenšího po největší"],"Výpis je před rekurzivním voláním. Za ním by šel seznam pozpátku.",{code:"void R_Vypis(Polozka * P) {\n  if (P != NULL) {\n    cout << P->Info << \" \";\n    R_Vypis(P->Dalsi);\n  }\n}"}],
["rek","Co vypíše volání Vypis(3)?","321123",["321321","123321","332211"],"Výpis před voláním běží cestou dovnitř, výpis za voláním cestou zpátky.",{code:"void Vypis(int N) {\n  cout << N;\n  if (N > 1) Vypis(N - 1);\n  cout << N;\n}",mono:1}],
["rek","Které metody řazení používají rekurzi?","Merge Sort a Quick Sort",["Bubble Sort a Count Sort","Count Sort a Radix Sort","Bubble Sort a Merge Sort"],"Obě pole rozdělí a na každou část zavolají samy sebe."],

// ---------- vyhledávání ----------
["vyh","Jakou složitost má přímá metoda hledání?","Lineární",["Logaritmickou","Kvadratickou","Konstantní"],"V nejhorším případě projde všech N prvků."],
["vyh","Jakou složitost má hledání binárním půlením?","Logaritmickou",["Lineární","Kvadratickou","Konstantní"],"Prostor se v každém kroku zmenší na polovinu."],
["vyh","Co musí platit, aby šlo hledat binárním půlením?","Pole je seřazené",["Pole má lichý počet prvků","Hodnoty v poli jsou kladné","Pole obsahuje jen celá čísla"],null],
["vyh","Proč se minimum neseřazeného pole hledá lineárně?","Musí se podívat na každý prvek",["Pole se musí napřed seřadit","Minimum bývá až na konci","Půlení funguje jen pro maximum"],null],
["vyh","Jak funguje tabulka s přímým zobrazením?","Klíč je rovnou číslo řádku",["Řádek se najde půlením","Řádek spočítá rozptylovací funkce","Klíč se hledá od prvního řádku"],null],
["vyh","Jakou nevýhodu má tabulka s přímým zobrazením?","Má řádek i pro nepoužité klíče",["Klíč se v ní hledá lineárně","Vznikají v ní kolize","Musí se po každém vložení seřadit"],"Potřebuje řádek pro každou možnou hodnotu klíče."],
["vyh","Co dělá rozptylovací (hash) funkce?","Z klíče spočítá číslo řádku",["Seřadí klíče podle velikosti","Zašifruje hodnoty v tabulce","Zjistí počet řádků tabulky"],null],
["vyh","Co je kolize v rozptýlené tabulce?","Dvěma klíčům vyjde stejný řádek",["Jeden klíč je v tabulce dvakrát","Hledaný klíč v tabulce chybí","Tabulka je celá zaplněná"],null],
["vyh","Seřazené pole se zdvojnásobí. O kolik kroků víc udělá binární půlení?","O jeden",["O dvojnásobek","O polovinu","O deset"],"Jedno půlení navíc a jsi zpátky u původní velikosti."],
["vyh","Která složitost roste s počtem prvků nejpomaleji?","log N",["N","N · log N","N²"],"Pro 1024 prvků je log N jen 10."],
["vyh","Co udělá binární půlení po porovnání, když se hodnoty nerovnají?","Hledá dál v jedné polovině",["Prohledá obě poloviny","Seřadí zbytek pole","Začne znovu od začátku"],null],

// ---------- řazení ----------
["raz","Jakou složitost má Bubble Sort?","Kvadratickou",["Lineární","Logaritmickou","N · log N"],"Zhruba N² porovnání."],
["raz","Kdy je Bubble Sort rychlý?","Když je pole už seřazené",["Když je seřazené obráceně","Když jsou v poli velká čísla","Když má sudý počet prvků"],"Po průchodu bez jediné záměny skončí."],
["raz","Co potřebuje Merge Sort navíc?","Pomocné pole",["Znalost rozsahu hodnot","Předem seřazené pole","Rozptylovací funkci"],"Do něj slévá seřazené poloviny."],
["raz","Co je pivot v metodě Quick Sort?","Prvek, podle kterého se pole rozdělí",["Nejmenší prvek celého pole","Počet prohození v jednom průchodu","Pomocné pole pro slévání"],"Vlevo od něj budou menší prvky, vpravo větší."],
["raz","Kdy je Quick Sort pomalý?","Když je pole už seřazené",["Když je pole náhodné","Když je v poli málo prvků","Když chybí pomocné pole"],"Pivot pak pole pokaždé rozdělí na prázdnou část a zbytek."],
["raz","Co musíš znát předem, abys použil Count Sort?","Rozsah hodnot",["Největší prvek a jeho index","Počet záměn","Pořadí prvků"],"Pro každou možnou hodnotu si metoda počítá výskyty."],
["raz","Která metoda prvky mezi sebou neporovnává?","Count Sort",["Bubble Sort","Merge Sort","Quick Sort"],"Jen spočítá, kolikrát se která hodnota vyskytuje."],
["raz","Jak postupuje Radix Sort?","Řadí podle jednotlivých řádů čísla",["Prohazuje sousední prvky","Dělí pole podle pivotu","Slévá seřazené poloviny"],"Nejdřív podle jednotek, pak desítek, stovek."],
["raz","Jak postupuje Bubble Sort?","Porovnává a prohazuje sousedy",["Vybere pivot a pole rozdělí","Počítá výskyty hodnot","Slévá seřazené poloviny"],null],
["raz","Které dvě metody mají průměrnou složitost N · log N?","Merge Sort a Quick Sort",["Bubble Sort a Merge Sort","Count Sort a Radix Sort","Quick Sort a Bubble Sort"],null],
["raz","Kde bude po prvním průchodu metody Bubble Sort největší prvek?","Na konci pole",["Na začátku pole","Uprostřed pole","Na původním místě"],"Při každém porovnání se větší posune doprava."],
["raz","Funkce Zamen(&X, &Y) dostává adresy proměnných. Proč?","Aby změnila původní proměnné",["Aby byla rychlejší","Aby uměla řadit i text","Aby nemusela nic vracet"],"S pouhými hodnotami by prohodila jen kopie."],
["raz","Merge Sort slévá dvě seřazené poloviny. Který prvek vezme jako první?","Menší z obou prvních",["Větší z obou prvních","Vždy první zleva","Prostřední prvek pole"],null],

// ---------- vyhledávací strom ----------
["str","Kam se ve vyhledávacím stromu zařadí klíč větší než uzel?","Do pravého podstromu",["Do levého podstromu","Nad uzel","Na libovolné volné místo"],"Menší klíče patří doleva."],
["str","Kde ve vyhledávacím stromu leží největší klíč?","Úplně vpravo",["V kořeni","Úplně vlevo","V nejnižším patře"],null],
["str","Na čem závisí rychlost hledání ve vyhledávacím stromu?","Na pořadí vkládání klíčů",["Na velikosti hledaného klíče","Na hodnotě kořene","Na počtu listů"],"Podle něj je strom rozložitý, nebo dlouhý a úzký."],
["str","Do prázdného stromu vložíš postupně 10, 20, 30, 40. Jak vypadá?","Jako jedna řada doprava",["Jako vyvážený strom","Jako jedna řada doleva","Kořenem je 20"],"Každý další klíč je větší, hledání je pak lineární."],
["str","Mažeš uzel, který má oba potomky. Co ho nahradí?","Největší klíč zleva, nebo nejmenší zprava",["Nejmenší klíč zleva, nebo největší zprava","Vždycky jeho levý potomek","Vždycky kořen celého stromu"],"Jen tak zůstanou vlevo menší klíče a vpravo větší."],
["str","Mažeš uzel s jedním potomkem. Co se stane?","Nahradí ho jeho potomek",["Potomek se smaže s ním","Nahradí ho kořen","Strom se sestaví znovu"],null],
["str","Co je list stromu?","Uzel bez potomků",["Uzel bez rodiče","Uzel s jedním potomkem","Uzel s nejmenším klíčem"],"Uzel bez rodiče je kořen."],
["str","Kolik potomků může mít uzel binárního stromu?","Nejvýš dva",["Právě dva","Nejvýš jednoho","Libovolně"],null],
["str","Jakou složitost má zhruba hledání ve vyhledávacím stromu?","Logaritmickou",["Lineární","Kvadratickou","Konstantní"],"Skutečná závisí na tom, jak jsou podstromy velké."],
["str","Jak ve vyhledávacím stromu najdeš minimum?","Jdeš pořád doleva",["Jdeš pořád doprava","Vezmeš kořen","Projdeš všechny uzly"],null],
["str","Strom má kořen 50 a pod ním 25 a 75. Kam přijde klíč 60?","Vlevo pod 75",["Vpravo pod 75","Vpravo pod 25","Vlevo pod 25"],"60 > 50 doprava, 60 < 75 doleva."],
  ],
  learn: `
<div class="lc" id="L-sou"><h2>Číselné soustavy</h2>
<h3>Zápis čísla</h3>
<p>Číslo je <b>součet číslic krát mocnin základu</b>. Základ Z má číslice <b>0 až Z − 1</b>.</p>
<pre class="code">(375)₈ = 3·64 + 7·8 + 5·1 = 253</pre>
<table class="lt"><tr><th>Soustava</th><th>Základ</th><th>Číslice</th></tr>
<tr><td>dvojková</td><td>2</td><td>0, 1</td></tr>
<tr><td>osmičková</td><td>8</td><td>0 až 7</td></tr>
<tr><td>šestnáctková</td><td>16</td><td>0 až 9, A až F (10 až 15)</td></tr></table>
<p class="hl">Počítač používá <b>dvojkovou</b>, protože dva stavy se rozliší snáz než deset.</p>
<div data-w="bity" data-t="Vyzkoušej: přepínej bity"></div>
<h3>Z desítkové</h3>
<p>Odečítej <b>největší mocniny základu</b>, které se do čísla vejdou.</p>
<pre class="code">250   3·64  zbývá 58
      7·8   zbývá 2
      2·1   zbývá 0   → (372)₈</pre>
<h3>Mezi dvojkovou, osmičkovou a šestnáctkovou</h3>
<p>Osmičková číslice jsou <b>tři bity</b>, šestnáctková <b>čtyři</b>. Dělí se <b>zprava</b>. Mezi osmičkovou a šestnáctkovou se jde přes bity.</p>
<pre class="code">1010 1101  = (AD)₁₆
10 101 101 = (255)₈</pre>
<h3>Desetinná část</h3>
<p><b>Násob dvěma.</b> Když vyjde aspoň 1, piš 1 a odečti ji, jinak piš 0.</p>
<pre class="code">0,625 · 2 = 1,25  → 1
0,25  · 2 = 0,5   → 0
0,5   · 2 = 1     → 1
0,625 = (0,101)₂</pre>
<p class="hl">Konečné desetinné číslo může mít dvojkově <b>nekonečný rozvoj</b>, třeba 0,1.</p>
<div data-w="zlomky" data-t="Vyzkoušej: násobení dvěma"></div>
</div>

<div class="lc" id="L-spo"><h2>Výroky a logické spojky</h2>
<p>Výrok je tvrzení, které je buď <b>pravdivé, nebo nepravdivé</b>. „Kolik je hodin?“ výrok není.</p>
<div data-w="spojky"></div>
<table class="lt jen-pdf"><tr><th>Spojka</th><th>Čte se</th><th>Platí, když</th></tr>
<tr><td>¬p</td><td>není pravda, že</td><td>neplatí p</td></tr>
<tr><td>p ∧ q</td><td>a zároveň</td><td>platí obě</td></tr>
<tr><td>p ∨ q</td><td>nebo</td><td>platí aspoň jedno</td></tr>
<tr><td>p → q</td><td>jestliže, pak</td><td>vždy kromě p = 1, q = 0</td></tr>
<tr><td>p ⇔ q</td><td>právě tehdy, když</td><td>jsou stejné</td></tr>
<tr><td>p ⊕ q</td><td>buď, nebo</td><td>jsou různé</td></tr>
<tr><td>p ↑ q</td><td>Shefferův operátor, NAND</td><td>neplatí obě zároveň</td></tr>
<tr><td>p ↓ q</td><td>Piercova šipka, NOR</td><td>neplatí ani jedno</td></tr></table>
<h3>Co z výroků vyplývá</h3>
<p>Závěr vyplývá, když platí ve <b>všech řádcích</b>, kde platí všechny předpoklady.</p>
<div data-w="vyplyva"></div>
<pre class="code jen-pdf">Prší nebo svítí slunce. Neprší.

p q  p ∨ q  ¬p
0 0    0    1
0 1    1    1   ← platí obojí
1 0    1    0
1 1    1    0</pre>
<p class="jen-pdf">Zbyl jediný řádek a v něm je <b>q = 1</b>. Vyplývá, že svítí slunce.</p>
<p class="hl">Jinak řečeno: (předpoklady spojené ∧) → závěr musí být tautologie.</p>
</div>

<div class="lc" id="L-for"><h2>Formule a ekvivalence</h2>
<div data-w="formule"></div>
<table class="lt"><tr><th>Formule</th><th>Výsledný sloupec</th></tr>
<tr><td>Tautologie</td><td>samé 1</td></tr>
<tr><td>Kontradikce</td><td>samé 0</td></tr>
<tr><td>Splnitelná</td><td>aspoň jedna 1</td></tr></table>
<p class="hl">Formule jsou ekvivalentní, když mají stejný sloupec. A ⇔ B je pak tautologie.</p>
<h3>Zákony</h3>
<table class="lt"><tr><th>Zákon</th><th>Zápis</th></tr>
<tr><td>Dvojí negace</td><td>¬¬p = p</td></tr>
<tr><td>Vyloučený třetí</td><td>p ∨ ¬p = 1<br>p ∧ ¬p = 0</td></tr>
<tr><td>Neutrálnost</td><td>p ∨ 0 = p<br>p ∧ 1 = p</td></tr>
<tr><td>Agresivita</td><td>p ∧ 0 = 0<br>p ∨ 1 = 1</td></tr>
<tr><td>Idempotence</td><td>p ∨ p = p<br>p ∧ p = p</td></tr>
<tr><td>Absorpce</td><td>p ∨ (p ∧ q) = p<br>p ∧ (p ∨ q) = p</td></tr>
<tr><td>De Morgan</td><td>¬(p ∨ q) = ¬p ∧ ¬q<br>¬(p ∧ q) = ¬p ∨ ¬q</td></tr>
<tr><td>Implikace</td><td>p → q = ¬p ∨ q</td></tr></table>
<p>U implikace <b>záleží na pořadí</b>. Implikaci, NAND ani NOR <b>nejde přezávorkovat</b>.</p>
</div>

<div class="lc" id="L-boo"><h2>Booleova algebra a normální formy</h2>
<p>Totéž co logika, jen se jinak píše: <b>¬ je ′, ∧ je · a ∨ je +</b>. Přednost má ′, pak ·, nakonec +.</p>
<h3>Normální formy</h3>
<pre class="code">p q  f   DNF         KNF
0 0  1   (¬p ∧ ¬q)
0 1  0               (p ∨ ¬q)
1 0  1   (p ∧ ¬q)
1 1  1   (p ∧ q)</pre>
<div class="cmp"><div><strong>DNF</strong><p>Řádky s <b>1</b>. Uvnitř ∧, nula znamená negaci. Závorky spojí ∨.</p></div><div><strong>KNF</strong><p>Řádky s <b>0</b>. Uvnitř ∨, jednička znamená negaci. Závorky spojí ∧.</p></div></div>
<h3>Karnaughova mapa</h3>
<div data-w="kmapa"></div>
<p>Sousední jedničky spoj do skupin <b>po 2, 4 nebo 8</b>. Proměnná, která se ve skupině mění, <b>z výrazu vypadne</b>.</p>
<p class="hl">Popisky jdou 00, 10, 11, 01, aby se sousedé lišili jen v jedné proměnné. Okraje mapy na sebe navazují.</p>
<h3>Fuzzy logika</h3>
<p>Pravdivost je číslo <b>od 0 do 1</b>.</p>
<pre class="code">x · y = menší z obou
x + y = větší z obou
x′    = 1 − x</pre>
</div>

<div class="lc" id="L-ham"><h2>Hammingova vzdálenost a parita</h2>
<p>Vzdálenost dvou slov je <b>počet bitů, ve kterých se liší</b>. Na krychli je to počet hran mezi nimi.</p>
<table class="lt"><tr><th>d<sub>min</sub></th><th>Kód</th><th>Co umí</th></tr>
<tr><td>≥ 1</td><td>kód</td><td>rozlišit slova</td></tr>
<tr><td>≥ 2</td><td>zabezpečující</td><td>poznat d<sub>min</sub> − 1 chyb</td></tr>
<tr><td>≥ 3</td><td>samoopravný</td><td>opravit (d<sub>min</sub> − 1) div 2 chyb</td></tr></table>
<p>Paritní bit doplní <b>počet jedniček</b> na sudý (sudá parita), nebo na lichý (lichá parita). Jednu chybu tak <b>poznáš, opravit ji nejde</b>.</p>
<div data-w="krychle" data-t="Vyzkoušej: vyber kódová slova"></div>
<h3>Hammingův kód SEC</h3>
<p>Paritní bity stojí na pozicích <b>1, 2, 4, 8…</b></p>
<p class="hl">Sečti čísla kontrol, které nesedí, a máš <b>pozici chyby</b>.</p>
<p>Pro m datových a k paritních bitů musí platit <b>m + k + 1 ≤ 2<sup>k</sup></b>. Na 4 datové bity stačí 3 paritní, na 8 už 4.</p>
<p>SEC-DED má navíc <b>bit celkové parity</b>. Jednu chybu opraví a dvě pozná.</p>
<div data-w="sec" data-t="Vyzkoušej: najdi chybný bit"></div>
</div>

<div class="lc" id="L-ins"><h2>Logické instrukce a masky</h2>
<h3>Co dělají</h3>
<p class="hl"><code>OP A, B</code> uloží výsledek do <b>druhého</b> operandu, tedy do B. Registr A se nezmění.</p>
<table class="lt"><tr><th>Co chci s bitem</th><th>Instrukce</th><th>V masce</th></tr>
<tr><td>vynulovat</td><td>AND</td><td>0, jinde 1</td></tr>
<tr><td>nastavit na 1</td><td>OR</td><td>1, jinde 0</td></tr>
<tr><td>otočit</td><td>XOR</td><td>1, jinde 0</td></tr></table>
<div data-w="registry" data-t="Vyzkoušej: změň obsah registru"></div>
<h3>Výměna dvou registrů</h3>
<pre class="code">XOR A, B
XOR B, A
XOR A, B</pre>
<h3>Další instrukce</h3>
<table class="lt"><tr><th>Instrukce</th><th>Co dělá</th></tr>
<tr><td>SHL, SHR</td><td>posun, bity na konci se ztratí a doplní se nuly</td></tr>
<tr><td>RSHL, RSHR</td><td>rotace, bity se vrátí na druhé straně</td></tr>
<tr><td>JMP, JZ</td><td>skok a skok při splněné podmínce</td></tr>
<tr><td>LOOP</td><td>opakování, dokud není registr nulový</td></tr>
<tr><td>JSR, RET</td><td>volání podprogramu a návrat</td></tr>
<tr><td>PUSH, POP</td><td>uložení na zásobník a zpět</td></tr>
<tr><td>HLT</td><td>systémová, smí ji jen operační systém</td></tr></table>
</div>

<div class="lc" id="L-cel"><h2>Celá čísla v počítači</h2>
<div data-w="kolo"></div>
<table class="lt"><tr><th>Kód</th><th>Jak se uloží x</th><th>Rozsah pro 8 bitů</th></tr>
<tr><td>Přímý</td><td>první bit je znaménko, pak hodnota</td><td>−127 až 127</td></tr>
<tr><td>Posunutá nula</td><td>x + 2<sup>n−1</sup> − 1</td><td>−127 až 128</td></tr>
<tr><td>Doplňkový</td><td>záporné jako x + 2<sup>n</sup></td><td>−128 až 127</td></tr></table>
<h3>Záporné číslo v doplňkovém kódu</h3>
<pre class="code"> 57 = 00111001
      11000110   otočit bity
−57 = 11000111   přičíst 1</pre>
<p class="hl">Začíná jedničkou? Je záporné. Hodnota: 11000111 = 199, 199 − 256 = −57.</p>
<p>Přímý kód má <b>dvě nuly</b>, 00…0 a 10…0. Kód s posunutou nulou se používá u <b>exponentu</b> reálných čísel.</p>
<h3>Znaky</h3>
<p>V UTF-8 má písmeno bez diakritiky <b>1 bajt</b>, s diakritikou <b>2</b> a ostatní znaky 3 až 4.</p>
</div>

<div class="lc" id="L-ope"><h2>Počítání v doplňkovém kódu</h2>
<div data-w="scitacka"></div>
<p class="hl">Porovnej dva přenosy nejvíc vlevo. Stejné: výsledek platí. Různé: přetečení.</p>
<p>Přetéct může jen součet dvou čísel <b>se stejným znaménkem</b>.</p>
<p>Odčítání je <b>sčítání s opačným číslem</b>: X − Y = X + d(Y).</p>
<h3>Násobení a dělení mocninou dvou</h3>
<div data-w="posun"></div>
<table class="lt"><tr><th>Operace</th><th>Posun o k míst</th><th>Doplní se</th></tr>
<tr><td>× 2<sup>k</sup></td><td>vlevo</td><td>zprava nuly</td></tr>
<tr><td>div 2<sup>k</sup></td><td>vpravo</td><td>zleva kopie prvního bitu</td></tr>
<tr><td>mod 2<sup>k</sup></td><td>vpravo</td><td>zbytek jsou odsunuté bity</td></tr></table>
<pre class="code">−29 div 8   11100011
posun o 3   11111100 | 011
            −4, zbytek 3</pre>
</div>

<div class="lc" id="L-flo"><h2>Reálná čísla, IEEE 754</h2>
<div data-w="ieee"></div>
<table class="lt"><tr><th>Část</th><th>Bitů</th><th>Co v ní je</th></tr>
<tr><td>Znaménko</td><td>1</td><td>0 nezáporné, 1 záporné</td></tr>
<tr><td>Exponent</td><td>8</td><td>e + 127</td></tr>
<tr><td>Mantisa</td><td>23</td><td>m z tvaru 1,m · 2<sup>e</sup></td></tr></table>
<h3>Uložení čísla</h3>
<p>Děl dvěma, dokud před čárkou nezůstane 1. <b>Kolikrát to bylo, takový je exponent.</b></p>
<pre class="code">−13,625 = −1,703125 · 2³
znaménko  1
exponent  3 + 127 = 130
          10000010
mantisa   0,703125 = ,101101
1 10000010 101101000…
= C1 5A 00 00</pre>
<p class="hl">Jednička před čárkou se neukládá, normalizované číslo ji má vždycky.</p>
<h3>Zvláštní hodnoty</h3>
<table class="lt"><tr><th>Hodnota</th><th>Zápis</th></tr>
<tr><td>Nula</td><td>exponent i mantisa samé nuly</td></tr>
<tr><td>Nekonečno</td><td>exponent samé jedničky</td></tr>
<tr><td>Přetečení</td><td>číslo je moc velké</td></tr>
<tr><td>Podtečení</td><td>číslo je moc blízko nuly</td></tr></table>
<p>Jednoduchá přesnost má <b>32 bitů</b>, dvojnásobná <b>64</b> a rozšířená obvykle 80.</p>
</div>

<div class="lc" id="L-alg"><h2>Algoritmus a strukturogramy</h2>
<p>Algoritmus je <b>konečná posloupnost kroků</b>, u které je vždy jasné, co následuje. Zapíšeš ho volným textem, graficky, nebo programovacím jazykem.</p>
<h3>Tři stavební kameny</h3>
<div data-w="kameny"></div>
<p class="hl">Sekvence, selekce a iterace stačí na každý problém, který jde vyřešit algoritmem.</p>
<h3>Krok za krokem</h3>
<div data-w="krokovac" data-p="mod"></div>
<h3>Co je ze zápisu vidět</h3>
<table class="lt"><tr><th>Zápis</th><th>Pořadí kroků</th><th>Rozklad úlohy</th></tr>
<tr><td>Vývojový diagram</td><td>ano</td><td>ne</td></tr>
<tr><td>Stromečkový strukturogram</td><td>ne</td><td>ano</td></tr>
<tr><td>Plošný strukturogram</td><td>ano</td><td>ano</td></tr></table>
<p><code>X := Y</code> přiřadí hodnotu, <code>X = Y</code> porovnává.</p>
</div>

<div class="lc" id="L-zap"><h2>Zápis algoritmu</h2>
<h3>Příkazy</h3>
<table class="lt"><tr><th>Co</th><th>Zápis ze cvičení</th></tr>
<tr><td>přiřazení</td><td><code>x := 5</code></td></tr>
<tr><td>vstup a výstup</td><td><code>čti(x)</code>, <code>napiš("Je to ", x)</code></td></tr>
<tr><td>podmínka</td><td><code>jestliže … pak … jinak …</code></td></tr>
<tr><td>daný počet opakování</td><td><code>pro i od 1 do n opakuj</code></td></tr>
<tr><td>opakování s podmínkou</td><td><code>dokud … opakuj</code></td></tr></table>
<ul><li><b>začátek a konec</b> spojí víc příkazů. Bez nich patří k podmínce nebo cyklu jen jeden.</li>
<li><b>Středník</b> odděluje příkazy, před <code>jinak</code> se nepíše.</li></ul>
<div data-w="alg" data-p="prom-18a" data-t="Vyzkoušej: podmínka krok za krokem"></div>
<h3>div a mod</h3>
<ul><li><b>div</b> je dělení beze zbytku, <b>mod</b> je ten zbytek.</li>
<li><b>Sudé číslo</b> má <code>a mod 2 = 0</code>, liché <code>a mod 2 = 1</code>.</li>
<li><b>Poslední číslice</b> je <code>n mod 10</code>, <code>n div 10</code> ji odřízne.</li></ul>
<pre class="code">17 div 5 = 3
17 mod 5 = 2</pre>
<div data-w="alg" data-p="prom-18c" data-t="Vyzkoušej: hodnoty v cyklu"></div>
<h3>Pole</h3>
<ul><li><b>a[i]</b> je i-té číslo pole. Čísluje se od 1 do n.</li>
<li><b>Už změněné hodnoty</b> se v dalších průchodech čtou změněné. Piš si tabulku.</li></ul>
<div data-w="alg" data-p="tab-18i" data-t="Vyzkoušej: co zůstane v poli"></div>
</div>

<div class="lc" id="L-vzo"><h2>Vzory algoritmů</h2>
<h3>Součet a počet</h3>
<pre class="code alg">počet := 0;
pro i od 1 do n opakuj
  jestliže a[i] > 0 pak
    počet := počet + 1;
napiš(počet);</pre>
<ul><li><b>Před cyklem</b> začíná součet i počet nulou, součin jedničkou.</li>
<li><b>Průměr</b> je součet děleno počet. Počítá se až po cyklu.</li></ul>
<div data-w="alg" data-p="dopl-18g" data-t="Vyzkoušej: průměr vybraných čísel"></div>
<h3>Největší a nejmenší</h3>
<pre class="code alg">maximum := a[1];
pro i od 2 do n opakuj
  jestliže a[i] > maximum pak
    maximum := a[i];</pre>
<ul><li><b>Začni prvním číslem</b>, ne nulou. U samých záporných by nula vyhrála.</li>
<li><b>Ostrá nerovnost</b> najde první maximum, <code>>=</code> poslední.</li></ul>
<div data-w="alg" data-p="dopl-max" data-t="Vyzkoušej: hledání maxima"></div>
<h3>Výměna dvou čísel</h3>
<pre class="code alg">p := a[i];
a[i] := a[i + 1];
a[i + 1] := p;</pre>
<ul><li><b>Pomocná proměnná</b> podrží první hodnotu, jinak by se přepsala.</li>
<li><b>Sousední dvojice</b> má indexy i a i + 1, cyklus proto končí u n − 1.</li></ul>
<div data-w="alg" data-p="sest-12k" data-t="Vyzkoušej: výměna sousedů"></div>
<h3>Matice</h3>
<table class="lt"><tr><th>Kde leží a[i, j]</th><th>Podmínka</th></tr>
<tr><td>hlavní diagonála</td><td><code>i = j</code></td></tr>
<tr><td>nad ní, pod ní</td><td><code>i &lt; j</code>, <code>i > j</code></td></tr>
<tr><td>vedlejší diagonála</td><td><code>i + j = n + 1</code></td></tr>
<tr><td>nad ní, pod ní</td><td><code>i + j &lt; n + 1</code>, <code>i + j > n + 1</code></td></tr></table>
<ul><li><b>První index</b> je řádek, druhý sloupec. Celou matici projdou dva cykly v sobě.</li></ul>
<div data-w="alg" data-p="dopl-diag" data-t="Vyzkoušej: součet na diagonále"></div>
<h3>Nejdelší úsek</h3>
<ul><li><b>Dvě počítadla:</b> délka teď a nejdelší dosud.</li>
<li><b>Když úsek skončí</b>, délka začne znovu od jedničky.</li></ul>
<div data-w="alg" data-p="sest-12i" data-t="Vyzkoušej: nejdelší rostoucí úsek"></div>
</div>

<div class="lc" id="L-typ"><h2>Proměnné a datové typy</h2>
<p>Proměnná je <b>pojmenované místo v paměti</b>. Má typ a hodnotu.</p>
<table class="lt"><tr><th>Typ</th><th>Co drží</th><th>Příklad</th></tr>
<tr><td>bool</td><td>pravda, nepravda</td><td>true</td></tr>
<tr><td>int</td><td>celé číslo</td><td>−17</td></tr>
<tr><td>float</td><td>reálné číslo</td><td>−14.56e3</td></tr>
<tr><td>char</td><td>znak</td><td>'z'</td></tr></table>
<h3>Převody mezi typy</h3>
<div data-w="prevody"></div>
<h3>Přiřazení a porovnání</h3>
<pre class="code cpp">B = 25;       // přiřadí
B == 25       // porovná
cin >> B;     // vstup z klávesnice
cout << B << endl;  // výpis</pre>
<p class="hl">Jedno rovnítko přiřazuje, dvě porovnávají.</p>
<div class="cmp"><div><strong>Globální</strong><p>Vidí ji všechny funkce.</p></div><div><strong>Lokální</strong><p>Platí jen ve své funkci.</p></div></div>
<div class="cmp"><div><strong>Statická</strong><p>Místo v paměti dostane před spuštěním.</p></div><div><strong>Dynamická</strong><p>Místo dostane až za běhu.</p></div></div>
<p>V Pascalu má <b>integer</b> −2<sup>15</sup> až 2<sup>15</sup> − 1, <b>long</b> −2<sup>31</sup> až 2<sup>31</sup> − 1 a <b>byte</b> 0 až 255.</p>
</div>

<div class="lc" id="L-rid"><h2>Podmínky, cykly a funkce</h2>
<pre class="code cpp">if (A > B) cout << A;
else cout << B;</pre>
<h3>Cykly</h3>
<div data-w="cykly"></div>
<table class="lt"><tr><th>Cyklus</th><th>Kdy se hodí</th></tr>
<tr><td>for</td><td>znáš počet opakování</td></tr>
<tr><td>while</td><td>podmínka na začátku, tělo nemusí proběhnout</td></tr>
<tr><td>do while</td><td>podmínka na konci, tělo proběhne aspoň jednou</td></tr></table>
<h3>Funkce</h3>
<div data-w="predani"></div>
<p class="hl">Bez &amp; dostane funkce kopii. S &amp; pracuje přímo s proměnnou a může ji změnit.</p>
<p>Hodnotu vrací <code>return</code>. Funkce typu <code>void</code> <b>nevrací nic</b>. Program začíná funkcí <code>main()</code>.</p>
</div>

<div class="lc" id="L-dat"><h2>Datové struktury a soubory</h2>
<div data-w="rozklad" data-p="druhy"></div>
<p>V rozkladu značí <b>*</b> opakování stejného typu a <b>○</b> výběr z možností.</p>
<div class="cmp"><div class="yes"><strong>Dynamické, výhody</strong><p>Rostou podle potřeby a snadno se přeskládají.</p></div><div class="no"><strong>Dynamické, nevýhody</strong><p>K prvku se jde od jediného ukazatele. Ukazatele zabírají paměť a operace si píšeš sám.</p></div></div>
<h3>Soubory</h3>
<table class="lt"><tr><th>Pojem</th><th>Co popisuje</th></tr>
<tr><td>Soubor</td><td>množinu objektů</td></tr>
<tr><td>Záznam</td><td>jeden objekt</td></tr>
<tr><td>Položka</td><td>jednu vlastnost</td></tr>
<tr><td>Klíč</td><td>položku, která je v každém záznamu jiná</td></tr></table>
<div class="cmp"><div><strong>Redundance</strong><p>Stejný údaj je uložený víckrát.</p></div><div><strong>Konzistence</strong><p>Opakovaný údaj má všude stejnou hodnotu.</p></div></div>
<h3>Databáze</h3>
<table class="lt"><tr><th>Druh</th><th>Základ</th><th>Příklad</th></tr>
<tr><td>relační</td><td>provázané tabulky</td><td>MySQL</td></tr>
<tr><td>objektově relační</td><td>tabulky, typem může být objekt</td><td>Oracle, Informix, DB2</td></tr>
<tr><td>objektová</td><td>objekty</td><td>Jasmina, Caché</td></tr>
<tr><td>XML</td><td>dokument XML</td><td>NeoCore XMS</td></tr></table>
</div>

<div class="lc" id="L-pol"><h2>Pole, řetězce a matice</h2>
<pre class="code cpp">int P[5];          // P[0] až P[4]
char S[] = "Ahoj!";  // 6 prvků</pre>
<p class="hl">C++ čísluje od 0, Pascal od 1. Řetězec má na konci navíc znak <code>\\0</code>.</p>
<div class="cmp"><div class="yes"><strong>Jde</strong><p>Pracovat s jednotlivými prvky. Řetězec zkopíruje strcpy.</p></div><div class="no"><strong>Nejde</strong><p>Přiřadit nebo vypsat celé pole čísel najednou.</p></div></div>
<h3>Matice</h3>
<div data-w="matice"></div>
<pre class="code cpp">int M[21][21];   // řádky a sloupce
M[3][7] = 5;     // řádek 3, sloupec 7</pre>
<p>Rozměr 21 se volí, aby šlo číslovat od 1 do 20.</p>
</div>

<div class="lc" id="L-zaz"><h2>Záznam, objekt a třída</h2>
<pre class="code cpp">struct TypZbozi {
  int Kod;
  char Nazev[30];
  float Cena;
  bool DPH;
};
TypZbozi Zbozi;
Zbozi.Cena = 199.90;</pre>
<p>Položky záznamu mají <b>jména</b> a můžou mít <b>různé typy</b>. Dostaneš se k nim tečkou, i o několik úrovní níž:</p>
<div data-w="rozklad" data-p="kruh"></div>
<h3>Objekt a třída</h3>
<p>Objekt má proti záznamu navíc <b>metody</b>. Třída je předpis, objekt je její <b>instance</b>.</p>
<div data-w="trida"></div>
<p class="hl">Na private smí jen třída sama, na public kdokoli. Konstruktor se zavolá sám při vzniku objektu.</p>
</div>

<div class="lc" id="L-uka"><h2>Ukazatele a spojový seznam</h2>
<p>V ukazateli není hodnota, ale <b>adresa, na které leží</b>.</p>
<div data-w="ukazatele"></div>
<pre class="code cpp">int * U = new int;  // vyhradí místo
*U = -33;           // zapíše hodnotu
delete U;           // uvolní místo</pre>
<p>Hodnota <code>NULL</code> znamená, že ukazatel <b>nikam neukazuje</b>.</p>
<h3>Spojový seznam</h3>
<div data-w="seznam"></div>
<p class="hl">Prvek má Info (data) a Dalsi (ukazatel na následníka). Poslední má v Dalsi NULL.</p>
<p><b>Nejdřív připoj nový prvek na zbytek</b> seznamu, až pak na něj přepoj předchozí. Obráceně zbytek ztratíš.</p>
</div>

<div class="lc" id="L-zas"><h2>Zásobník a fronta</h2>
<h3>Kdo jde ven první</h3>
<div class="cmp"><div><strong>Zásobník, LIFO</strong><p><b>PUSH</b> vloží na vrchol, <b>POP</b> z něj vyjme.</p></div><div><strong>Fronta, FIFO</strong><p>Vkládá se na <b>konec</b> (KF), vybírá ze <b>začátku</b> (ZF).</p></div></div>
<div data-w="zasobnik" data-t="Vyzkoušej: vlož a vyjmi"></div>
<h3>Cyklická fronta v poli</h3>
<pre class="code">vložení  KF = (KF + 1) % MAX
vyjmutí  ZF = (ZF + 1) % MAX
délka    DF = (KF − ZF + MAX) % MAX</pre>
<p class="hl">Zbytek po dělení vrátí index na začátek pole, prvky se proto nemusí posouvat.</p>
<p>Zásobník i frontu uložíš do pole, nebo do spojového seznamu.</p>
</div>

<div class="lc" id="L-rek"><h2>Rekurze</h2>
<p>Rekurzivní funkce <b>volá sama sebe</b>. Musí mít <b>podmínku, kdy přestane</b>.</p>
<div data-w="rekurze"></div>
<p class="hl">Příkaz před voláním běží cestou dovnitř, příkaz za voláním cestou zpátky, tedy v opačném pořadí.</p>
<h3>Faktoriál cyklem</h3>
<pre class="code cpp">long F = 1;
for (int I = 1; I <= P; I++)
  F = F * I;</pre>
<h3>Faktoriál rekurzí</h3>
<pre class="code cpp">long R_Fakt(int P) {
  if (P == 0) return 1;
  return P * R_Fakt(P - 1);
}</pre>
</div>

<div class="lc" id="L-vyh"><h2>Vyhledávání</h2>
<div data-w="hledani"></div>
<table class="lt"><tr><th>Metoda</th><th>Kroků</th><th>Podmínka</th></tr>
<tr><td>Přímá</td><td>až N</td><td>žádná</td></tr>
<tr><td>Binární půlení</td><td>až log N</td><td>seřazené pole, počet prvků je mocnina 2</td></tr>
<tr><td>Minimum, maximum</td><td>N</td><td>žádná</td></tr></table>
<h3>Jak rychle roste počet kroků</h3>
<div data-w="slozitost"></div>
<h3>Vyhledávací tabulky</h3>
<table class="lt"><tr><th>Tabulka</th><th>Jak najde řádek</th></tr>
<tr><td>S přímým zobrazením</td><td>klíč je rovnou číslo řádku, řádek má každá možná hodnota</td></tr>
<tr><td>Obyčejná</td><td>klíč se musí vyhledat</td></tr>
<tr><td>Rozptýlená (hash)</td><td>řádek spočítá rozptylovací funkce</td></tr></table>
<div data-w="hash"></div>
</div>

<div class="lc" id="L-raz"><h2>Řazení</h2>
<div data-w="razeni"></div>
<table class="lt"><tr><th>Metoda</th><th>Složitost</th><th>Na co pozor</th></tr>
<tr><td>Bubble</td><td>N²</td><td>na seřazeném poli je rychlá</td></tr>
<tr><td>Merge</td><td>N · log N</td><td>potřebuje pomocné pole</td></tr>
<tr><td>Quick</td><td>průměrně N · log N</td><td>na seřazeném poli je pomalá</td></tr>
<tr><td>Count, Radix</td><td>k · N</td><td>musíš znát rozsah hodnot</td></tr></table>
<p class="hl">Merge a Quick jsou „rozděl a panuj“: pole rozdělí a části seřadí rekurzí.</p>
</div>

<div class="lc" id="L-str"><h2>Vyhledávací strom</h2>
<div data-w="strom"></div>
<p class="hl">Větší klíč doprava, menší doleva. Maximum je úplně vpravo, minimum úplně vlevo.</p>
<p>Hledání trvá zhruba <b>log N</b> kroků. Záleží na pořadí vkládání: ze seřazených klíčů vznikne jen dlouhá řada.</p>
<h3>Smazání uzlu</h3>
<table class="lt"><tr><th>Uzel má</th><th>Co se stane</th></tr>
<tr><td>žádného potomka</td><td>jen se odebere</td></tr>
<tr><td>jednoho potomka</td><td>nahradí ho ten potomek</td></tr>
<tr><td>oba potomky</td><td>nahradí ho největší klíč zleva, nebo nejmenší zprava</td></tr></table>
</div>
`,
});

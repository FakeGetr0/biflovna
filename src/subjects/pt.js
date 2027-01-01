/* Předmět: Programovací techniky. Podklady: cvičení, cvičebnice a ukázkové programy (PDF), PEF ČZU.
 * Otázka: [téma, otázka, správně, [3 špatně], vysvětlení | null, { code, mono, alg }?]; `kód`, ^{horní}, _{dolní}.
 * gen u tématu = příklady s náhodnými čísly ze src/app/priklady.js, i = znak kapitoly ze src/app/znaky.js.
 * Stavba kapitoly: p.uvod (o co jde), pak části s nadpisem h3: vysvětlení normální řečí, .pr (vyřešený příklad: strong = zadání, ol > li = span co dělám + code výpočet, .v = výsledek), p.poz (na co pozor), data-w="zkus" (stejná úloha s jinými čísly), na konci .tahak.
 *   table.mr = mřížka číslic pod sebou, p.uk = popisek ukázky (v PDF není), o u tématu = jednou větou, co v kapitole je.
 * V zápiscích: <div data-w="…"> = interaktivní ukázka (src/app/hra-*.js), <figure data-alg="…"> = diagram (src/app/diagram.js).
 */
Biflovna.subject({
  id: "pt",
  name: "Programovací techniky",
  short: "PT",
  teacher: "Ing. David Buchtela, Ph.D., Ing. David Novák",
  groups: { 1: "Čísla a bity", 2: "Logika", 3: "Algoritmy", 4: "Jazyk C++", 5: "Data, hledání a řazení" },
  topics: {
    sou: { n: "Číselné soustavy", o: "Převody mezi desítkovou, dvojkovou a šestnáctkovou", g: 1, i: "soustavy", gen: ["z-do10", "z-10do", "z-bin-hex", "z-bin-oct", "z-desetinne"] },
    cel: { n: "Celá čísla v počítači", o: "Jak počítač uloží záporné číslo", g: 1, i: "kolo", gen: ["c-rozsah", "c-posun", "c-primy", "c-zapis", "c-cti"] },
    ope: { n: "Počítání v doplňkovém kódu", o: "Sčítání bitů a kdy výsledek přeteče", g: 1, i: "soucet", gen: ["c-soucet", "c-krat", "c-deleno"] },
    flo: { n: "Reálná čísla, IEEE 754", o: "Číslo s čárkou ve 32 bitech", g: 1, i: "carka", gen: ["f-cti", "f-uloz"] },
    ins: { n: "Logické instrukce a masky", o: "AND, OR, XOR a změna vybraných bitů", g: 1, i: "hradlo", gen: ["i-maska", "reg-*"] },
    ham: { n: "Hammingova vzdálenost a parita", o: "Jak poznat a opravit chybu v bitech", g: 1, i: "krychle", gen: ["h-vzdalenost", "h-dmin", "h-kolik", "h-parita", "kody-*"] },
    spo: { n: "Výroky a logické spojky", o: "A, nebo, jestliže a co z nich vyplývá", g: 2, i: "spojky", gen: ["l-hodnota", "l-dusledek"] },
    for: { n: "Formule a ekvivalence", o: "Tabulka pravdivosti a zákony", g: 2, i: "tabulka", gen: ["l-druh", "l-ekviv"] },
    boo: { n: "Booleova algebra a normální formy", o: "DNF, KNF a Karnaughova mapa", g: 2, i: "mapa", gen: ["l-dnf", "l-fuzzy"] },
    alg: { n: "Algoritmus a strukturogramy", o: "Vývojové diagramy a strukturogramy", g: 3, i: "diagram", gen: ["a-diagram", "a-cteni", "a-modcyklus"] },
    zap: { n: "Zápis algoritmu", o: "Co bude v proměnných na konci", g: 3, i: "terminal", gen: ["prom-*", "tab-*"] },
    vzo: { n: "Vzory algoritmů", o: "Součet, maximum, výměna, matice", g: 3, i: "rozcestnik", gen: ["dopl-*", "sest-*"] },
    rek: { n: "Rekurze", o: "Funkce, která volá sama sebe", g: 3, i: "rekurze", gen: ["r-faktorial", "r-test", "r-vypis"] },
    typ: { n: "Proměnné a datové typy", o: "int, float, char a převody mezi nimi", g: 4, i: "promenna", gen: ["p-int"] },
    rid: { n: "Podmínky, cykly a funkce", o: "if, for, while a vlastní funkce", g: 4, i: "cyklus", gen: ["p-for", "p-dowhile", "p-odkaz"] },
    pol: { n: "Pole, řetězce a matice", o: "Víc hodnot pod jedním jménem", g: 4, i: "matice", gen: ["p-retezec", "p-matice"] },
    zaz: { n: "Záznam, objekt a třída", o: "struct, class, private a public", g: 4, i: "zaznam" },
    uka: { n: "Ukazatele a spojový seznam", o: "Adresa v paměti a řetěz prvků", g: 4, i: "ukazatel", gen: ["p-ukazatel"] },
    dat: { n: "Datové struktury a soubory", o: "Soubory, klíče a databáze", g: 5, i: "rozklad" },
    zas: { n: "Zásobník a fronta", o: "Kdo jde ven první", g: 5, i: "zasobnik", gen: ["d-zasobnik", "d-fronta"] },
    vyh: { n: "Vyhledávání", o: "Půlení a hashovací tabulka", g: 5, i: "lupa", gen: ["v-puleni", "v-hash"] },
    raz: { n: "Řazení", o: "Bubble, Merge, Quick", g: 5, i: "razeni", gen: ["v-bubble", "v-quick"] },
    str: { n: "Vyhledávací strom", o: "Vkládání, hledání a mazání uzlů", g: 5, i: "strom", gen: ["s-vloz", "s-nahrada"] },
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
<p class="uvod">Stejné číslo jde zapsat různými číslicemi. Lidé jich používají deset, počítač jen dvě: <b>0 a 1</b>. V testu budeš převádět čísla z jednoho zápisu do druhého.</p>
<h3>Jak přečíst číslo z jiné soustavy</h3>
<p>V čísle 253 stojí dvojka na místě stovek, pětka na místě desítek a trojka na místě jednotek. Každé místo má svou <b>váhu</b> a váha je vždycky <b>desetkrát větší</b> než ta vpravo.</p>
<p>Jinde je to stejné, jen se váhy násobí jiným číslem. V osmičkové osmi, ve dvojkové dvěma, v šestnáctkové šestnácti.</p>
<div class="pr"><strong>Kolik je (375)₈ v desítkové?</strong>
<table class="mr"><tr><td>číslice</td><td>3</td><td>7</td><td>5</td></tr><tr><td>váha</td><td>64</td><td>8</td><td>1</td></tr><tr><td>násobek</td><td>192</td><td>56</td><td>5</td></tr></table>
<ol><li class="v"><span>Sečti poslední řádek</span><code>192 + 56 + 5 = 253</code></li></ol></div>
<p>Malé číslo za závorkou říká, ve které soustavě je číslo zapsané.</p>
<div data-w="zkus" data-p="z-do10"></div>
<h3>Proč má šestnáctková písmena</h3>
<p>Potřebuje šestnáct číslic a my známe jen deset. Za devítkou proto pokračují písmena.</p>
<table class="mr"><tr><td>číslice</td><td>A</td><td>B</td><td>C</td><td>D</td><td>E</td><td>F</td></tr><tr><td>hodnota</td><td>10</td><td>11</td><td>12</td><td>13</td><td>14</td><td>15</td></tr></table>
<p class="poz">Největší číslice je vždycky o jednu menší než základ. Osmičková končí sedmičkou, číslo (1382)₈ proto neexistuje.</p>
<h3>Z desítkové do jiné soustavy</h3>
<p>Ptej se, <b>kolikrát se do čísla vejde největší váha</b>. To je první číslice. Odečti ji a pokračuj s tím, co zbylo.</p>
<div class="pr"><strong>Převeď 250 do osmičkové</strong>
<ol><li><span>64 se do 250 vejde <b>3</b>krát</span><code>250 − 192 = 58</code></li>
<li><span>8 se do 58 vejde <b>7</b>krát</span><code>58 − 56 = 2</code></li>
<li><span>1 se do 2 vejde <b>2</b>krát</span><code>2 − 2 = 0</code></li>
<li class="v"><span>Napiš číslice za sebe</span><code>(372)₈</code></li></ol></div>
<p class="poz">Když se váha nevejde, napiš na její místo nulu. Číslo 5 je 4 + 1, dvojka se nevešla, dvojkově tedy 101.</p>
<div data-w="zkus" data-p="z-10do"></div>
<h3>Bity po čtyřech a po třech</h3>
<p>Mezi dvojkovou, osmičkovou a šestnáctkovou se skoro nic nepočítá. Bit je jedna dvojková číslice. <b>Čtyři bity</b> jsou jedna šestnáctková číslice, <b>tři bity</b> jedna osmičková.</p>
<div class="pr"><strong>Převeď (10101101)₂ do šestnáctkové</strong>
<ol><li><span>Rozděl bity po čtyřech, <b>zprava</b></span><code>1010  1101</code></li>
<li><span>Přečti každou skupinu</span><code>10  13</code></li>
<li class="v"><span>Zapiš je číslicí</span><code>(AD)₁₆</code></li></ol></div>
<div class="pr"><strong>A stejné číslo do osmičkové</strong>
<ol><li><span>Rozděl bity po třech, <b>zprava</b></span><code>10  101  101</code></li>
<li class="v"><span>Přečti každou skupinu</span><code>(255)₈</code></li></ol></div>
<p>Z osmičkové do šestnáctkové jdi přes bity: rozepiš číslice na trojice a přeskup je po čtyřech.</p>
<p class="uk">Klepni na bit a sleduj, co udělá s číslem:</p>
<div data-w="bity"></div>
<div data-w="zkus" data-p="z-bin-hex"></div>
<h3>Číslo s desetinnou čárkou</h3>
<p>Část za čárkou <b>násob dvěma</b>. Co vyjde před čárkou, je další bit. Dál počítej jen s tím, co zůstalo za čárkou.</p>
<div class="pr"><strong>Převeď 0,625 do dvojkové</strong>
<ol><li><span>Před čárkou je <b>1</b></span><code>0,625 · 2 = 1,25</code></li>
<li><span>Před čárkou je <b>0</b></span><code>0,25 · 2 = 0,5</code></li>
<li><span>Před čárkou je <b>1</b>, za ní nic, konec</span><code>0,5 · 2 = 1</code></li>
<li class="v"><span>Bity shora dolů</span><code>(0,101)₂</code></li></ol></div>
<p class="poz">Některá čísla neskončí nikdy, třeba 0,1. Počítač je proto uloží jen přibližně.</p>
<p class="uk">Místa za čárkou jsou půlka, čtvrtka, osmina… Klepni na díl:</p>
<div data-w="zlomky"></div>
<div data-w="zkus" data-p="z-desetinne"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Do desítkové:</b> číslice krát váha, všechno sečti.</li>
<li><b>Z desítkové:</b> odečítej největší váhy, které se vejdou.</li>
<li><b>Bity:</b> čtyři jsou jedna šestnáctková číslice, tři jedna osmičková. Dělí se zprava.</li>
<li><b>Za čárkou:</b> násob dvěma a ber číslici před čárkou.</li>
<li><b>Proč dvojková:</b> dva stavy se rozliší snáz než deset.</li></ul></div>
</div>

<div class="lc" id="L-spo"><h2>Výroky a logické spojky</h2>
<p class="uvod">Výrok je věta, o které jde říct, jestli je <b>pravda, nebo ne</b>. „Číslo 8 je liché“ je výrok, i když nepravdivý. „Kolik je hodin?“ výrok není. Výroky se dají spojovat a z nich jde něco odvodit.</p>
<h3>Jak se výroky spojují</h3>
<p>Místo celých vět se píše p a q. Pravda je 1, nepravda 0 a mezi ně patří spojka.</p>
<p class="uk">Vyber spojku a klepni na mrak nebo na slunce. Okno svítí, když věta platí:</p>
<div data-w="spojky"></div>
<table class="lt" data-hra="0"><tr><th>Spojka</th><th>Čte se</th><th>Platí, když</th></tr>
<tr><td>¬p</td><td>není pravda, že</td><td>neplatí p</td></tr>
<tr><td>p ∧ q</td><td>a zároveň</td><td>platí obě</td></tr>
<tr><td>p ∨ q</td><td>nebo</td><td>platí aspoň jedno</td></tr>
<tr><td>p → q</td><td>jestliže, pak</td><td>vždy kromě p = 1, q = 0</td></tr>
<tr><td>p ⇔ q</td><td>právě tehdy, když</td><td>jsou stejné</td></tr>
<tr><td>p ⊕ q</td><td>buď, nebo</td><td>jsou různé</td></tr>
<tr><td>p ↑ q</td><td>NAND, Shefferův operátor</td><td>neplatí obě zároveň</td></tr>
<tr><td>p ↓ q</td><td>NOR, Piercova šipka</td><td>neplatí ani jedno</td></tr></table>
<h3>Zrádné „jestliže“</h3>
<p>„Jestliže prší, vezmu si deštník.“ Ten slib porušíš jen tehdy, když <b>prší a deštník nemáš</b>. Když neprší, slib se tě netýká, a věta proto platí.</p>
<table class="mr"><tr><td>prší</td><td>0</td><td>0</td><td>1</td><td>1</td></tr><tr><td>mám deštník</td><td>0</td><td>1</td><td>0</td><td>1</td></tr><tr><td>věta platí</td><td>1</td><td>1</td><td>0</td><td>1</td></tr></table>
<p class="poz">Z toho, že mám deštník, neplyne, že prší. Šipka vede jen jedním směrem.</p>
<h3>Co z výroků vyplývá</h3>
<p>Závěr vyplývá, když platí <b>pokaždé, kdy platí všechny předpoklady</b>. Napiš si všechny možnosti, vyškrtni ty, které předpokladům odporují, a podívej se, co zbylo.</p>
<div class="pr"><strong>Prší nebo svítí slunce. Neprší. Co z toho plyne?</strong>
<ol><li><span>Možnosti: prší, svítí</span><code>00   01   10   11</code></li>
<li><span>„Prší nebo svítí“ vyškrtne 00</span><code>01   10   11</code></li>
<li><span>„Neprší“ vyškrtne 10 a 11</span><code>01</code></li>
<li class="v"><span>Zbyla jediná možnost</span><code>svítí slunce</code></li></ol></div>
<div data-w="vyplyva"></div>
<div data-w="zkus" data-p="l-dusledek"></div>
<p>Když závěr d vyplývá z v1 a v2, je formule <span class="nw">(v1 ∧ v2) → d</span> vždycky pravdivá, tedy <b>tautologie</b>. A <span class="nw">v1 ∧ v2 ∧ ¬d</span> není pravdivá nikdy, je to <b>kontradikce</b>.</p>
<h3>Opak složené věty</h3>
<p>Opak věty „prší a svítí slunce“ je „neprší <b>nebo</b> nesvítí slunce“. Stačí, aby jedna část neplatila. Při negaci se tedy „a“ změní na „nebo“ a naopak. Je to De Morganův zákon.</p>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>A zároveň ∧:</b> platí obě. <b>Nebo ∨:</b> platí aspoň jedno.</li>
<li><b>Jestliže →:</b> neplatí jen pro 1 a 0.</li>
<li><b>Právě když ⇔:</b> stejné. <b>Buď, nebo ⊕:</b> různé.</li>
<li><b>NAND ↑</b> je opak „a“, <b>NOR ↓</b> opak „nebo“.</li>
<li><b>Vyplývá:</b> vyškrtej možnosti a podívej se, co zbylo.</li></ul></div>
</div>

<div class="lc" id="L-for"><h2>Formule a ekvivalence</h2>
<p class="uvod">Formule je složený výrok, třeba (p ∧ q) → p. Jestli platí, zjistíš tabulkou: <b>vyzkoušíš všechny kombinace</b> nul a jedniček a díváš se, co vyšlo.</p>
<h3>Jak vyplnit tabulku</h3>
<p>Dvě proměnné mají čtyři kombinace. Počítej <b>od vnitřních závorek ven</b>, negace má přednost.</p>
<div class="pr"><strong>Vyhodnoť (p ∧ q) → p</strong>
<table class="mr"><tr><td>p</td><td>0</td><td>0</td><td>1</td><td>1</td></tr><tr><td>q</td><td>0</td><td>1</td><td>0</td><td>1</td></tr><tr><td>p ∧ q</td><td>0</td><td>0</td><td>0</td><td>1</td></tr><tr><td>celé</td><td>1</td><td>1</td><td>1</td><td>1</td></tr></table>
<ol><li class="v"><span>Dole jsou samé jedničky</span><code>platí vždycky</code></li></ol></div>
<p class="uk">Vyhodnoť formuli krok za krokem:</p>
<div data-w="formule"></div>
<div data-w="zkus" data-p="l-hodnota"></div>
<h3>Tautologie, kontradikce, splnitelná</h3>
<p>Jméno formule poznáš podle výsledného sloupce.</p>
<table class="lt"><tr><th>Jméno</th><th>Výsledný sloupec</th></tr>
<tr><td>Tautologie</td><td>samé 1, platí vždycky</td></tr>
<tr><td>Kontradikce</td><td>samé 0, neplatí nikdy</td></tr>
<tr><td>Splnitelná</td><td>aspoň jedna 1</td></tr></table>
<p>Každá tautologie je tedy zároveň splnitelná. Negace tautologie je kontradikce.</p>
<div data-w="zkus" data-p="l-druh"></div>
<h3>Kdy jsou dvě formule stejné</h3>
<p>Když jim vyjde <b>stejný sloupec</b>. Říká se, že jsou tautologicky ekvivalentní, a formule A ⇔ B je pak tautologie. Stejné formule se dají zaměňovat:</p>
<table class="lt" data-hra="0"><tr><th>Zákon</th><th>Zápis</th></tr>
<tr><td>De Morgan</td><td>¬(p ∨ q) = ¬p ∧ ¬q<br>¬(p ∧ q) = ¬p ∨ ¬q</td></tr>
<tr><td>Implikace</td><td>p → q = ¬p ∨ q</td></tr>
<tr><td>Dvojí negace</td><td>¬¬p = p</td></tr>
<tr><td>Absorpce</td><td>p ∨ (p ∧ q) = p<br>p ∧ (p ∨ q) = p</td></tr>
<tr><td>Vyloučený třetí</td><td>p ∨ ¬p = 1<br>p ∧ ¬p = 0</td></tr>
<tr><td>Neutrálnost</td><td>p ∨ 0 = p<br>p ∧ 1 = p</td></tr>
<tr><td>Agresivita</td><td>p ∧ 0 = 0<br>p ∨ 1 = 1</td></tr>
<tr><td>Idempotence</td><td>p ∨ p = p<br>p ∧ p = p</td></tr></table>
<div class="pr"><strong>Uprav ¬(p → q)</strong>
<ol><li><span>Implikaci přepiš</span><code>¬(¬p ∨ q)</code></li>
<li><span>De Morgan: znegovat obě části, ∨ změnit na ∧</span><code>¬¬p ∧ ¬q</code></li>
<li class="v"><span>Dvojí negace zmizí</span><code>p ∧ ¬q</code></li></ol></div>
<p class="poz">U implikace záleží na pořadí, p → q není totéž co q → p. Implikaci, NAND ani NOR nejde přezávorkovat.</p>
<div data-w="zkus" data-p="l-ekviv"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Pořadí:</b> negace, vnitřní závorky, pak zbytek.</li>
<li><b>Tautologie</b> samé 1, <b>kontradikce</b> samé 0.</li>
<li><b>Ekvivalentní:</b> stejný výsledný sloupec.</li>
<li><b>De Morgan:</b> neguj obě části a prohoď „a“ s „nebo“.</li>
<li><b>p → q</b> je totéž co ¬p ∨ q.</li></ul></div>
</div>

<div class="lc" id="L-boo"><h2>Booleova algebra a normální formy</h2>
<p class="uvod">Booleova algebra je ta samá logika, jen zapsaná jako počítání. Hodí se, když chceš <b>z tabulky sestavit výraz</b> a ten pak zjednodušit.</p>
<h3>Jiný zápis, stejný význam</h3>
<table class="lt" data-hra="0"><tr><th>V logice</th><th>V algebře</th><th>Jméno</th></tr>
<tr><td>¬p</td><td>p′</td><td>doplněk</td></tr>
<tr><td>p ∧ q</td><td>p · q</td><td>součin</td></tr>
<tr><td>p ∨ q</td><td>p + q</td><td>součet</td></tr></table>
<p>Přednost má ′, potom · a nakonec +. Výraz x · y + z′ proto nepotřebuje závorky.</p>
<h3>Z tabulky výraz: DNF</h3>
<p>Vezmi řádky, kde funkce vyšla <b>1</b>. Z každého udělej závorku a tam, kde je v řádku nula, napiš negaci. Uvnitř závorky je „a“, mezi závorkami „nebo“.</p>
<div class="pr"><strong>Funkce vyšla 1 v řádcích 00 a 10</strong>
<ol><li><span>Řádek p = 0, q = 0</span><code>(¬p ∧ ¬q)</code></li>
<li><span>Řádek p = 1, q = 0</span><code>(p ∧ ¬q)</code></li>
<li class="v"><span>Spoj je pomocí ∨</span><code>(¬p ∧ ¬q) ∨ (p ∧ ¬q)</code></li></ol></div>
<h3>KNF je přesně naopak</h3>
<p>Vezmi řádky, kde vyšla <b>0</b>. Negaci napiš tam, kde je jednička. Uvnitř závorky je „nebo“, mezi závorkami „a“.</p>
<div class="pr"><strong>Stejná funkce vyšla 0 v řádcích 01 a 11</strong>
<ol><li><span>Řádek p = 0, q = 1</span><code>(p ∨ ¬q)</code></li>
<li><span>Řádek p = 1, q = 1</span><code>(¬p ∨ ¬q)</code></li>
<li class="v"><span>Spoj je pomocí ∧</span><code>(p ∨ ¬q) ∧ (¬p ∨ ¬q)</code></li></ol></div>
<div data-w="zkus" data-p="l-dnf"></div>
<h3>Karnaughova mapa</h3>
<p>Slouží ke zjednodušení výrazu. Je to tabulka přeskládaná do čtverce tak, že se <b>sousedé liší jen v jedné proměnné</b>. Proto jdou popisky 00, 10, 11, 01.</p>
<p>Sousední jedničky spoj do skupin po 2, 4 nebo 8. Proměnná, která se ve skupině mění, z výrazu vypadne. Okraje mapy na sebe navazují.</p>
<p>Pro 4 proměnné má mapa 2<sup>4</sup> = 16 polí.</p>
<p class="uk">Klepni na políčko a změň v něm hodnotu:</p>
<div data-w="kmapa"></div>
<h3>Fuzzy logika</h3>
<p>Něco může být pravda jen trochu, třeba na 0,4. Pravdivost je tu číslo <b>od 0 do 1</b>.</p>
<table class="lt" data-hra="0"><tr><th>Výraz</th><th>Jak se počítá</th><th>x = 0,4 a y = 0,9</th></tr>
<tr><td>x · y</td><td>menší z obou</td><td>0,4</td></tr>
<tr><td>x + y</td><td>větší z obou</td><td>0,9</td></tr>
<tr><td>x′</td><td>1 − x</td><td>0,6</td></tr></table>
<div data-w="zkus" data-p="l-fuzzy"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Přednost:</b> ′, pak ·, pak +.</li>
<li><b>DNF:</b> řádky s 1, nula znamená negaci, závorky spojí ∨.</li>
<li><b>KNF:</b> řádky s 0, jednička znamená negaci, závorky spojí ∧.</li>
<li><b>Mapa:</b> skupiny po 2, 4 nebo 8, co se mění, vypadne.</li>
<li><b>Fuzzy:</b> součin je menší, součet větší z obou.</li></ul></div>
</div>

<div class="lc" id="L-ham"><h2>Hammingova vzdálenost a parita</h2>
<p class="uvod">Při přenosu se občas nějaký bit převrátí. Z nuly je jednička a nikdo to neví. Když k datům přidáš pár bitů navíc, jde chybu <b>poznat</b> a někdy i <b>opravit</b>.</p>
<h3>Vzdálenost dvou slov</h3>
<p>Hammingova vzdálenost je <b>počet míst, na kterých se dvě slova liší</b>.</p>
<div class="pr"><strong>Jak daleko jsou 10110 a 11100?</strong>
<table class="mr"><tr><td>první</td><td>1</td><td>0</td><td>1</td><td>1</td><td>0</td></tr><tr><td>druhé</td><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td></tr><tr><td>liší se</td><td>0</td><td>1</td><td>0</td><td>1</td><td>0</td></tr></table>
<ol><li class="v"><span>Spočítej jedničky dole</span><code>vzdálenost 2</code></li></ol></div>
<div data-w="zkus" data-p="h-vzdalenost"></div>
<h3>Kolik chyb kód pozná</h3>
<p>Kód je seznam povolených slov. Rozhoduje <b>nejmenší vzdálenost</b> mezi dvěma z nich, značí se d<sub>min</sub>. Čím jsou slova dál od sebe, tím víc chyb kód snese.</p>
<p>Při vzdálenosti 1 udělá jediná chyba z povoleného slova jiné povolené a nikdo nic nepozná. Při vzdálenosti 2 vznikne slovo, které v seznamu není, takže se chyba pozná. Při vzdálenosti 3 je navíc jasné, které slovo je nejblíž, a jde to opravit.</p>
<table class="lt" data-hra="0"><tr><th>d<sub>min</sub></th><th>Kód</th><th>Pozná chyb</th><th>Opraví</th></tr>
<tr><td>1</td><td>obyčejný</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td>zabezpečující</td><td>1</td><td>0</td></tr>
<tr><td>3</td><td>samoopravný</td><td>2</td><td>1</td></tr>
<tr><td>4</td><td>samoopravný</td><td>3</td><td>1</td></tr></table>
<p>Kód tedy pozná <b>d<sub>min</sub> − 1</b> chyb. Opraví polovinu z toho, zaokrouhleno dolů.</p>
<div data-w="zkus" data-p="h-kolik"></div>
<p class="uk">Slova ze tří bitů jsou rohy krychle a vzdálenost je počet hran mezi nimi. Vyber slova kódu:</p>
<div data-w="krychle"></div>
<div data-w="zkus" data-p="h-dmin"></div>
<h3>Parita je jeden bit navíc</h3>
<p>Paritní bit doplní počet jedniček na <b>sudý</b> (sudá parita), nebo na <b>lichý</b> (lichá parita).</p>
<div class="pr"><strong>Doplň paritní bit ke slovu 1100100</strong>
<ol><li><span>Spočítej jedničky</span><code>3</code></li>
<li><span>Sudá parita: aby byly čtyři, přidej 1</span><code>1100100 1</code></li>
<li class="v"><span>Lichá parita: tři už lichý počet jsou, přidej 0</span><code>1100100 0</code></li></ol></div>
<p>Když počet po přenosu nesedí, víš, že se bit převrátil. Nevíš ale který, takže ho neopravíš.</p>
<p>Kódové slovo z 11 bitů má jeden bit na paritu a 10 na data. Takový kód má 2<sup>10</sup> = 1024 slov.</p>
<div data-w="zkus" data-p="h-parita"></div>
<h3>Hammingův kód najde i místo chyby</h3>
<p>Má víc paritních bitů. Stojí na pozicích <b>1, 2, 4, 8…</b> a každý hlídá jinou skupinu míst. Podle toho, které kontroly nesedí, zjistíš, kde je chyba.</p>
<div class="pr"><strong>Nesedí kontroly 1 a 4. Kde je chyba?</strong>
<ol><li><span>Sečti čísla kontrol, které nesedí</span><code>1 + 4 = 5</code></li>
<li class="v"><span>Otoč bit na téhle pozici</span><code>pozice 5</code></li></ol></div>
<p>Výsledku kontrol se říká <b>syndrom</b>.</p>
<p>Pro m datových a k paritních bitů musí platit <span class="nw">m + k + 1 ≤ 2<sup>k</sup></span>. Na 4 datové bity stačí 3 paritní, na 8 už jsou potřeba 4.</p>
<p>Kód <b>SEC</b> opraví jednu chybu. <b>SEC-DED</b> má navíc bit celkové parity a dvě chyby aspoň pozná.</p>
<p class="uk">Převrať libovolný bit a podívej se, jak ho kód najde:</p>
<div data-w="sec"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Vzdálenost:</b> počet míst, kde se slova liší.</li>
<li><b>Pozná</b> d<sub>min</sub> − 1 chyb, <b>opraví</b> polovinu, zaokrouhleno dolů.</li>
<li><b>Od 2</b> je kód zabezpečující, <b>od 3</b> samoopravný.</li>
<li><b>Parita</b> chybu pozná, ale neopraví.</li>
<li><b>Hamming:</b> sečti čísla kontrol, které nesedí, a máš pozici.</li></ul></div>
</div>

<div class="lc" id="L-ins"><h2>Logické instrukce a masky</h2>
<p class="uvod">Registr je malá krabička v procesoru, řada bitů. Někdy v něm chceš změnit jen pár bitů a zbytku se nedotknout. K tomu slouží <b>maska</b>: druhé číslo, které říká, kterých bitů se to týká.</p>
<h3>Tři instrukce, tři úkoly</h3>
<p>AND, OR a XOR berou bity po dvojicích, bit z registru a bit masky pod ním.</p>
<table class="lt" data-hra="0"><tr><th>Co chceš s bitem</th><th>Instrukce</th><th>V masce</th></tr>
<tr><td>vynulovat</td><td>AND</td><td>0, jinde 1</td></tr>
<tr><td>nastavit na 1</td><td>OR</td><td>1, jinde 0</td></tr>
<tr><td>otočit</td><td>XOR</td><td>1, jinde 0</td></tr></table>
<p>Proč to funguje? Cokoli AND 0 je 0. Cokoli OR 1 je 1. Cokoli XOR 1 je opak. Druhá hodnota v masce nechá bit, jak byl.</p>
<div class="pr"><strong>V čísle 01101001 vynuluj první čtyři bity</strong>
<ol><li><span>Nulovat umí</span><code>AND</code></li>
<li><span>Maska má 0 tam, kde nuluješ, jinde 1</span><code>00001111</code></li>
<li class="v"><span>Bit po bitu</span><code>00001001</code></li></ol></div>
<p class="poz">Bity se číslují <b>zleva od nuly</b>. Bit číslo 0 je úplně vlevo.</p>
<div data-w="zkus" data-p="i-maska"></div>
<h3>Kam se uloží výsledek</h3>
<p>Vždycky do <b>druhého</b> registru. <code>XOR A, B</code> změní B a registr A zůstane, jak byl.</p>
<p><code>XOR B, B</code> udělá v B samé nuly, protože každý bit se potká sám se sebou.</p>
<div data-w="registry"></div>
<h3>Prohodit dva registry</h3>
<p>Jde to bez třetího registru. Stačí třikrát XOR, pokaždé opačným směrem.</p>
<div class="pr"><strong>A = 0011, B = 0101. Prohoď je.</strong>
<ol><li><span>XOR A, B změní B</span><code>B = 0110</code></li>
<li><span>XOR B, A změní A</span><code>A = 0101</code></li>
<li class="v"><span>XOR A, B změní B</span><code>B = 0011</code></li></ol></div>
<h3>Posuny a další instrukce</h3>
<p><b>Posun</b> SHL doleva, SHR doprava: bity na konci se ztratí a doplní se nuly. <b>Rotace</b> RSHL a RSHR: bity, které vypadnou, se vrátí druhou stranou.</p>
<table class="lt"><tr><th>Instrukce</th><th>Co dělá</th></tr>
<tr><td>JMP</td><td>skočí na jiné místo programu</td></tr>
<tr><td>JZ</td><td>skočí, jen když je splněná podmínka</td></tr>
<tr><td>LOOP</td><td>opakuje, dokud není registr nulový</td></tr>
<tr><td>JSR, RET</td><td>zavolá podprogram a vrátí se z něj</td></tr>
<tr><td>PUSH, POP</td><td>uloží na zásobník a vezme zpátky</td></tr>
<tr><td>HLT</td><td>zastaví procesor, smí ji jen operační systém</td></tr></table>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>AND</b> nuluje, v masce je tam 0.</li>
<li><b>OR</b> nastavuje na jedničku, v masce je tam 1.</li>
<li><b>XOR</b> otáčí, v masce je tam 1.</li>
<li><b>Výsledek</b> jde do druhého registru.</li>
<li><b>Výměna:</b> XOR A, B, potom XOR B, A a zase XOR A, B.</li></ul></div>
</div>

<div class="lc" id="L-cel"><h2>Celá čísla v počítači</h2>
<p class="uvod">Kladné číslo uloží počítač prostě dvojkově. Minus ale napsat neumí, má jen nuly a jedničky. Proto existují tři dohody, jak uložit záporné číslo. Nejdůležitější je <b>doplňkový kód</b>.</p>
<h3>Jak uložit −57</h3>
<p>V doplňkovém kódu stačí dva kroky: <b>otoč bity</b> a <b>přičti 1</b>.</p>
<div class="pr"><strong>Zapiš −57 do 8 bitů</strong>
<ol><li><span>57 dvojkově, zleva doplň nuly</span><code>00111001</code></li>
<li><span>Otoč každý bit</span><code>11000110</code></li>
<li class="v"><span>Přičti 1</span><code>11000111</code></li></ol></div>
<p class="poz">Kladné číslo se neotáčí. 57 zůstane 00111001.</p>
<div data-w="zkus" data-p="c-zapis"></div>
<h3>Jak ho přečíst zpátky</h3>
<p>Podívej se na první bit. <b>0</b> znamená kladné číslo, přečti ho normálně. <b>1</b> znamená záporné, přečti ho normálně a <b>odečti 256</b>.</p>
<div class="pr"><strong>Jaké číslo je 11000111?</strong>
<ol><li><span>Začíná jedničkou</span><code>bude záporné</code></li>
<li><span>Přečti ho dvojkově</span><code>128 + 64 + 4 + 2 + 1 = 199</code></li>
<li class="v"><span>Odečti 256</span><code>199 − 256 = −57</code></li></ol></div>
<p>Proč 256? Je to počet všech možností z 8 bitů, tedy 2<sup>8</sup>. Pro 5 bitů odečti 2<sup>5</sup> = 32.</p>
<div data-w="zkus" data-p="c-cti"></div>
<h3>Jak velké číslo se vejde</h3>
<p>Osm bitů má 256 možností. Půlku dostanou záporná čísla, půlku nula a kladná. Vejde se tedy <b>−128 až 127</b>. Kladných je o jedno míň, protože jedno místo zabrala nula.</p>
<p>Pro jiný počet bitů n platí: od −2<sup>n−1</sup> do 2<sup>n−1</sup> − 1.</p>
<p class="uk">Všech 16 možností ze čtyř bitů dokola. Za číslem 7 přijde −8, tam je hranice:</p>
<div data-w="kolo"></div>
<div data-w="zkus" data-p="c-rozsah"></div>
<h3>Zbylé dva kódy</h3>
<p><b>Přímý kód:</b> první bit je znaménko, za ním obyčejné číslo. Má ale dvě nuly, 00000000 a 10000000.</p>
<p><b>Posunutá nula:</b> k číslu se přičte 127 a uloží se součet. Používá se pro exponent u čísel s čárkou.</p>
<table class="lt" data-hra="0"><tr><th>Kód</th><th>−57 v 8 bitech</th><th>Vejde se</th></tr>
<tr><td>Přímý</td><td><code>1 0111001</code></td><td>−127 až 127</td></tr>
<tr><td>Posunutá nula</td><td><code>01000110</code></td><td>−127 až 128</td></tr>
<tr><td>Doplňkový</td><td><code>11000111</code></td><td>−128 až 127</td></tr></table>
<p>U posunuté nuly: −57 + 127 = 70 a to je 01000110. Pro n bitů se přičítá 2<sup>n−1</sup> − 1.</p>
<div data-w="zkus" data-p="c-posun"></div>
<h3>A co písmena</h3>
<p>I písmeno je uložené jako číslo. V kódování UTF-8 zabere písmeno bez háčku a čárky <b>1 bajt</b>, s háčkem nebo čárkou <b>2 bajty</b> a ostatní znaky 3 až 4. Slovo „Čaj“ má tedy 4 bajty.</p>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Uložit záporné:</b> otoč bity a přičti 1.</li>
<li><b>Přečíst:</b> začíná jedničkou, tak odečti 2<sup>n</sup>, u 8 bitů 256.</li>
<li><b>Rozsah doplňkového:</b> −128 až 127.</li>
<li><b>Přímý:</b> první bit je znaménko, má dvě nuly.</li>
<li><b>Posunutá nula:</b> přičti 127, používá se u exponentu.</li></ul></div>
</div>

<div class="lc" id="L-ope"><h2>Počítání v doplňkovém kódu</h2>
<p class="uvod">Čísla v doplňkovém kódu se sčítají stejně jako na papíře, jen dvojkově. Občas se ale výsledek do bitů nevejde a vyjde nesmysl. Tady zjistíš, <b>jak to poznat</b>.</p>
<h3>Sčítání pod sebou</h3>
<p>Jdi zprava. V každém sloupci sečti oba bity a k nim přenos z předchozího sloupce. Když jsou ve sloupci <b>aspoň dvě jedničky</b>, přenáší se 1 doleva. Úplně vpravo ještě žádný přenos není, začíná se nulou.</p>
<div class="pr"><strong>Sečti 5 + (−3) ve 4 bitech</strong>
<ol><li><span>Napiš je pod sebe</span><code>0101  = 5
1101  = −3</code></li>
<li><span>Sečti zprava</span><code>1 0010</code></li>
<li class="v"><span>Máš jen čtyři bity, pátý vlevo zahoď</span><code>0010 = 2</code></li></ol></div>
<h3>Kdy výsledek neplatí</h3>
<p>Ve 4 bitech je největší číslo 7. Součet 5 + 3 = 8 se tedy nevejde. Tomu se říká <b>přetečení</b>.</p>
<div class="pr"><strong>Sečti 5 + 3 ve 4 bitech</strong>
<ol><li><span>Napiš je pod sebe</span><code>0101  = 5
0011  = 3</code></li>
<li><span>Sečti zprava</span><code>1000</code></li>
<li class="v"><span>Začíná jedničkou, ze dvou kladných vyšlo záporné</span><code>neplatí, přetečení</code></li></ol></div>
<p>Rychlá kontrola: podívej se na <b>dva přenosy nejvíc vlevo</b>. Stejné znamenají, že výsledek platí. Různé znamenají přetečení.</p>
<p class="poz">Přetéct může jen součet dvou čísel se stejným znaménkem. Kladné a záporné dohromady nepřetečou nikdy.</p>
<p class="uk">Měň čísla a sleduj přenosy nahoře:</p>
<div data-w="scitacka"></div>
<p>V testu se součet S i řádek přenosů C zapisují šestnáctkově.</p>
<div data-w="zkus" data-p="c-soucet"></div>
<h3>Odčítání je zase sčítání</h3>
<p>Místo X − Y spočítej X + (−Y). Otoč bity čísla Y, přičti 1 a sečti. Opačné číslo k Y se značí d(Y), proto X − Y = X + d(Y).</p>
<h3>Násobit a dělit posunem</h3>
<p>Když v desítkové připíšeš nulu, číslo je desetkrát větší. Ve dvojkové je <b>dvakrát větší</b>. Posun o 3 místa vlevo tedy násobí osmi a posun o 3 místa vpravo osmi dělí.</p>
<div class="pr"><strong>Vyděl −29 osmi</strong>
<ol><li><span>−29 v 8 bitech</span><code>11100011</code></li>
<li><span>Posuň o 3 místa vpravo, zleva doplň jedničky</span><code>11111100 = −4</code></li>
<li><span>Tři bity, které vypadly, jsou zbytek</span><code>011 = 3</code></li>
<li class="v"><span>Zkouška</span><code>−4 · 8 + 3 = −29</code></li></ol></div>
<p class="poz">Při dělení se zleva doplňuje <b>první bit čísla</b>: u záporného jedničky, u kladného nuly. Při násobení se zprava doplňují vždycky nuly.</p>
<p>Násobení přeteče, když se při něm změní první bit.</p>
<div data-w="posun"></div>
<div data-w="zkus" data-p="c-deleno"></div>
<div data-w="zkus" data-p="c-krat"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Přenos</b> je 1, když jsou ve sloupci aspoň dvě jedničky.</li>
<li><b>Přetečení:</b> dva přenosy nejvíc vlevo jsou různé.</li>
<li><b>Odčítání:</b> otoč bity, přičti 1 a sečti.</li>
<li><b>Krát 8:</b> posun o 3 vlevo, zprava nuly.</li>
<li><b>Děleno 8:</b> posun o 3 vpravo, zleva první bit, vypadlé bity jsou zbytek.</li></ul></div>
</div>

<div class="lc" id="L-flo"><h2>Reálná čísla, IEEE 754</h2>
<p class="uvod">Jak uložit do 32 bitů číslo s čárkou, obrovské i úplně malé? Zvlášť se uloží číslice a zvlášť to, <b>kam patří čárka</b>. Tenhle způsob se jmenuje IEEE 754.</p>
<h3>Tři části čísla</h3>
<p>Číslo se nejdřív upraví tak, aby před čárkou zůstala jediná jednička. Třeba 12 = 1,5 · 2<sup>3</sup>. Tomu se říká <b>normalizovaný tvar</b>.</p>
<table class="lt" data-hra="0"><tr><th>Část</th><th>Bitů</th><th>Co v ní je</th></tr>
<tr><td>Znaménko</td><td>1</td><td>0 kladné, 1 záporné</td></tr>
<tr><td>Exponent</td><td>8</td><td>kolikátá mocnina dvojky, k ní přičteno 127</td></tr>
<tr><td>Mantisa</td><td>23</td><td>jen to, co je za čárkou</td></tr></table>
<p class="poz">Jednička před čárkou se neukládá, protože tam je vždycky.</p>
<h3>Jak číslo uložit</h3>
<div class="pr"><strong>Ulož −13,625</strong>
<ol><li><span>Je záporné, první bit je 1</span><code>1</code></li>
<li><span>Děl dvěma, dokud před čárkou nezbude 1. Stačilo třikrát</span><code>13,625 = 1,703125 · 2³</code></li>
<li><span>K exponentu přičti 127</span><code>3 + 127 = 130 = 10000010</code></li>
<li><span>Část za čárkou převeď násobením dvěma</span><code>0,703125 = 0,101101</code></li>
<li class="v"><span>Poskládej a zprava doplň nuly</span><code>1 10000010 101101000…</code></li></ol></div>
<p>Šestnáctkově, po čtyřech bitech, je to C1 5A 00 00.</p>
<div data-w="zkus" data-p="f-uloz"></div>
<h3>Jak ho přečíst zpátky</h3>
<div class="pr"><strong>Jaké číslo je 41 C0 00 00?</strong>
<ol><li><span>Rozepiš na bity a rozděl na tři části</span><code>0 10000011 1000…</code></li>
<li><span>První bit je 0</span><code>kladné</code></li>
<li><span>Od exponentu odečti 127</span><code>131 − 127 = 4</code></li>
<li><span>Před mantisu vrať jedničku</span><code>1,1 dvojkově = 1,5</code></li>
<li class="v"><span>Vynásob mocninou dvojky</span><code>1,5 · 2⁴ = 24</code></li></ol></div>
<div data-w="zkus" data-p="f-cti"></div>
<p class="uk">Klepej na bity a sleduj, co udělají s číslem:</p>
<div data-w="ieee"></div>
<h3>Zvláštní hodnoty</h3>
<p><b>Nula</b> má v exponentu i mantise samé nuly. <b>Nekonečno</b> má v exponentu samé jedničky.</p>
<p><b>Přetečení</b> nastane, když je číslo moc velké. <b>Podtečení</b>, když je moc blízko nuly.</p>
<p>32 bitů je jednoduchá přesnost, 64 bitů dvojnásobná (double) a rozšířená má obvykle 80.</p>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Pořadí:</b> znaménko 1, exponent 8, mantisa 23 bitů.</li>
<li><b>Exponent</b> se ukládá s přičtenými 127, tedy v kódu s posunutou nulou.</li>
<li><b>Mantisa</b> je jen to za čárkou, jednička před ní se nepíše.</li>
<li><b>Nula:</b> samé nuly. <b>Nekonečno:</b> exponent ze samých jedniček.</li></ul></div>
</div>

<div class="lc" id="L-alg"><h2>Algoritmus a strukturogramy</h2>
<p class="uvod">Algoritmus je <b>konečný návod</b>, u kterého je po každém kroku jasné, co dál. Jde napsat volným textem jako recept v kuchařce, nakreslit, nebo zapsat programovacím jazykem. Tomu poslednímu se říká program.</p>
<h3>Tři stavební kameny</h3>
<p><b>Sekvence</b> jsou kroky za sebou. <b>Selekce</b> vybere podle podmínky jednu ze dvou cest. <b>Iterace</b> opakuje, dokud podmínka platí. Tyhle tři stačí na každý problém, který jde algoritmem vyřešit.</p>
<div data-w="kameny"></div>
<h3>Jak číst vývojový diagram</h3>
<p>Má jeden začátek a jeden konec, uzly a mezi nimi šipky.</p>
<table class="lt" data-hra="0"><tr><th>Blok</th><th>Co znamená</th></tr>
<tr><td>Výkonný</td><td>něco se udělá, další krok je vždycky stejný</td></tr>
<tr><td>Rozhodovací</td><td>otázka, podle odpovědi se jde jednou ze dvou cest</td></tr>
<tr><td>Slučovací</td><td>dvě cesty se spojí, na nic se neptá</td></tr></table>
<p class="poz">V iteraci je první slučovací blok. K němu se vrací šipka z těla cyklu a teprve potom přijde podmínka.</p>
<p>Zápis X := Y vloží do X hodnotu Y. Zápis X = Y se jen ptá, jestli jsou stejné.</p>
<h3>Projdi si ho krok za krokem</h3>
<p>Tenhle algoritmus odčítá B od A tak dlouho, dokud to jde. Co zůstane, je <b>zbytek po dělení</b>. Když je A hned na začátku menší než B, cyklus neproběhne a vypíše se rovnou A.</p>
<div data-w="krokovac" data-p="mod"></div>
<h3>Strukturogramy</h3>
<p><b>Stromečkový</b> ukazuje, z čeho se úloha skládá. Hvězdička znamená opakování, kroužek výběr. V jakém pořadí se kroky dějí, z něj nevyčteš.</p>
<p><b>Plošný</b> je obdélník rozdělený na patra, čte se shora dolů a ukáže obojí.</p>
<table class="lt"><tr><th>Zápis</th><th>Pořadí kroků</th><th>Rozklad úlohy</th></tr>
<tr><td>Vývojový diagram</td><td>ano</td><td>ne</td></tr>
<tr><td>Stromečkový strukturogram</td><td>ne</td><td>ano</td></tr>
<tr><td>Plošný strukturogram</td><td>ano</td><td>ano</td></tr></table>
<div data-w="zkus" data-p="a-modcyklus"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Algoritmus:</b> konečný a po každém kroku je jasné, co dál.</li>
<li><b>Stačí</b> sekvence, selekce a iterace.</li>
<li><b>Slučovací blok</b> nic netestuje, v iteraci je první.</li>
<li><b>Hvězdička</b> je opakování, <b>kroužek</b> výběr.</li>
<li><b>Plošný strukturogram</b> ukáže pořadí i rozklad.</li></ul></div>
</div>

<div class="lc" id="L-zap"><h2>Zápis algoritmu</h2>
<p class="uvod">Algoritmus je návod krok za krokem, ve cvičení zapsaný skoro jako české věty. V testu dostaneš hotový zápis a řekneš, <b>co bude v proměnných na konci</b>. Nic neodhaduj, jdi řádek po řádku a piš si hodnoty.</p>
<h3>Proměnná je krabička s hodnotou</h3>
<p>Zápis <code>x := 5</code> znamená „do x dej 5“. Stará hodnota se přepíše a je pryč.</p>
<div class="pr"><strong>Co bude v x?</strong>
<ol><li><span>Do x dej 5</span><code>x := 5</code></li>
<li><span>Spočítej pravou stranu, 5 + 2, a ulož ji</span><code>x := x + 2</code></li>
<li class="v"><span>Na konci</span><code>x je 7</code></li></ol></div>
<p>Samotné <code>=</code> nic neukládá, jen se ptá, jestli se hodnoty rovnají. <code>čti(x)</code> vezme hodnotu od člověka, <code>napiš(x)</code> ji ukáže.</p>
<h3>Jestliže, pak, jinak</h3>
<p>Proběhne vždycky <b>jen jedna větev</b>. Když podmínka platí, ta za <code>pak</code>. Když neplatí, ta za <code>jinak</code>.</p>
<p class="uk">Projdi si to krok za krokem:</p>
<div data-w="alg" data-p="prom-18a"></div>
<p class="poz">K větvi patří jediný příkaz. Když jich má být víc, obalí je <code>začátek</code> a <code>konec</code>.</p>
<h3>Opakování</h3>
<p><code>pro i od 1 do 3 opakuj</code> zopakuje příkaz třikrát a v <code>i</code> je postupně 1, 2, 3.</p>
<div class="pr"><strong>Kolik bude součet?</strong>
<pre class="code alg">součet := 0;
pro i od 1 do 3 opakuj
  součet := součet + i;</pre>
<table class="mr"><tr><td>i</td><td>začátek</td><td>1</td><td>2</td><td>3</td></tr><tr><td>součet</td><td>0</td><td>1</td><td>3</td><td>6</td></tr></table>
<ol><li class="v"><span>Na konci</span><code>součet je 6</code></li></ol></div>
<p><code>dokud x > 0 opakuj</code> opakuje tak dlouho, dokud podmínka platí. Ptá se <b>před každým kolem</b>, takže nemusí proběhnout ani jednou.</p>
<div data-w="alg" data-p="prom-18c"></div>
<h3>div a mod</h3>
<p>Máš 17 rohlíků a sáčky po pěti. Naplníš <b>3 sáčky</b>, to je <code>div</code>. Zbydou <b>2 rohlíky</b>, to je <code>mod</code>.</p>
<table class="lt" data-hra="0"><tr><th>K čemu to je</th><th>Zápis</th></tr>
<tr><td>Je číslo sudé?</td><td><code>a mod 2 = 0</code></td></tr>
<tr><td>Je číslo liché?</td><td><code>a mod 2 = 1</code></td></tr>
<tr><td>Poslední číslice</td><td><code>253 mod 10 = 3</code></td></tr>
<tr><td>Odříznout poslední číslici</td><td><code>253 div 10 = 25</code></td></tr></table>
<h3>Pole je řada krabiček</h3>
<p>Krabičky mají společné jméno a pořadové číslo od 1. Třetí číslo v poli a je <code>a[3]</code>.</p>
<table class="mr"><tr><td>i</td><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><td>a[i]</td><td>4</td><td>10</td><td>8</td><td>12</td></tr></table>
<p>Cyklus <code>pro i od 1 do n</code> je projde jednu po druhé.</p>
<p class="poz">Když cyklus pole mění, další kola už vidí <b>změněná čísla</b>. Starou hodnotu škrtni a novou napiš nad ni.</p>
<div data-w="alg" data-p="tab-18i"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>x := 5</b> ukládá, <b>x = 5</b> se ptá.</li>
<li><b>jestliže:</b> proběhne jen jedna větev.</li>
<li><b>pro:</b> znáš počet kol. <b>dokud:</b> ptá se před každým kolem.</li>
<li><b>div</b> je celý podíl, <b>mod</b> zbytek.</li>
<li><b>V testu:</b> piš si tabulku a po každém řádku ji oprav.</li></ul></div>
</div>

<div class="lc" id="L-vzo"><h2>Vzory algoritmů</h2>
<p class="uvod">Úlohy „sestroj algoritmus“ se pořád opakují, jen s jinou podmínkou. Nauč se pár vzorů a u zkoušky je stačí poskládat.</p>
<h3>Projít pole a něco změnit</h3>
<p>Než začneš psát, odpověz si na tři otázky. Každá odpověď je jeden řádek.</p>
<div class="pr"><strong>Všechna záporná čísla v poli nahraď nulou</strong>
<ol><li><span>Co projdu? Celé pole.</span><code>pro i od 1 do n opakuj</code></li>
<li><span>Kterých čísel se to týká? Záporných.</span><code>jestliže a[i] &lt; 0 pak</code></li>
<li class="v"><span>Co s nimi udělám? Dám tam nulu.</span><code>a[i] := 0;</code></li></ol></div>
<p>Když se má s ostatními čísly stát něco jiného, přidej <code>jinak</code>. Nejčastější podmínky:</p>
<table class="lt" data-hra="0"><tr><th>V zadání</th><th>V algoritmu</th></tr>
<tr><td>sudá</td><td><code>a[i] mod 2 = 0</code></td></tr>
<tr><td>lichá</td><td><code>a[i] mod 2 = 1</code></td></tr>
<tr><td>dělitelná třemi</td><td><code>a[i] mod 3 = 0</code></td></tr>
<tr><td>kladná</td><td><code>a[i] > 0</code></td></tr>
<tr><td>větší než 5 a menší než 9</td><td><code>a[i] > 5 a zároveň a[i] &lt; 9</code></td></tr></table>
<h3>Spočítat a sečíst</h3>
<p>Potřebuješ proměnnou, do které se výsledek sbírá. <b>Před cyklem</b> ji nastav na nulu.</p>
<pre class="code alg">počet := 0;
pro i od 1 do n opakuj
  jestliže a[i] > 0 pak
    počet := počet + 1;
napiš(počet);</pre>
<table class="lt" data-hra="0"><tr><th>Chceš</th><th>Začni</th><th>V cyklu</th></tr>
<tr><td>počet</td><td><code>0</code></td><td><code>počet := počet + 1</code></td></tr>
<tr><td>součet</td><td><code>0</code></td><td><code>součet := součet + a[i]</code></td></tr>
<tr><td>součin</td><td><code>1</code></td><td><code>součin := součin * a[i]</code></td></tr></table>
<p>Průměr je součet děleno počet. Spočítej ho až <b>za cyklem</b>.</p>
<p class="uk">Průměr vybraných čísel krok za krokem:</p>
<div data-w="alg" data-p="dopl-18g"></div>
<h3>Najít největší číslo</h3>
<p>Jdeš podél řady a pamatuješ si zatím největší. Začneš prvním číslem. Kdykoli potkáš větší, zapamatuješ si to nové.</p>
<pre class="code alg">maximum := a[1];
pro i od 2 do n opakuj
  jestliže a[i] > maximum pak
    maximum := a[i];</pre>
<p>Pro nejmenší číslo stačí otočit znaménko na <code>&lt;</code>.</p>
<p class="poz">Nezačínej nulou. Kdyby byla všechna čísla záporná, vyhrála by nula, která v poli vůbec není.</p>
<div data-w="alg" data-p="dopl-max"></div>
<h3>Prohodit dvě čísla</h3>
<p>Je to jako přelít dvě sklenice: bez třetí prázdné to nejde. Ta třetí je pomocná proměnná <code>p</code>.</p>
<div class="pr"><strong>Prohoď a[i] a jeho souseda</strong>
<ol><li><span>První schovej stranou</span><code>p := a[i];</code></li>
<li><span>Na jeho místo dej druhý</span><code>a[i] := a[i + 1];</code></li>
<li class="v"><span>Schovaný dej na místo druhého</span><code>a[i + 1] := p;</code></li></ol></div>
<p class="poz">Poslední číslo už souseda nemá, cyklus proto končí u <code>n - 1</code>.</p>
<div data-w="alg" data-p="sest-12k"></div>
<h3>Matice</h3>
<p>Matice je tabulka. V <code>a[i, j]</code> je <b>i řádek a j sloupec</b>. Celou ji projdou dva cykly v sobě: vnější bere řádky, vnitřní sloupce.</p>
<p class="uk">Vyber část matice a podívej se, jaká podmínka ji najde:</p>
<div data-w="matice" data-p="z"></div>
<p class="uk">Součet na diagonále krok za krokem:</p>
<div data-w="alg" data-p="dopl-diag"></div>
<h3>Najít nejdelší úsek</h3>
<p>Potřebuješ dvě počítadla: jak dlouhý je úsek <b>teď</b> a jaký byl zatím <b>nejdelší</b>. Když se úsek přeruší, první začne znovu od jedničky.</p>
<div data-w="alg" data-p="sest-12i"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Tři otázky:</b> co projdu, koho se to týká, co s ním udělám.</li>
<li><b>Součet a počet</b> začínají nulou, součin jedničkou, vždy před cyklem.</li>
<li><b>Maximum</b> začíná prvním číslem, cyklus druhým.</li>
<li><b>Výměna</b> potřebuje třetí proměnnou.</li>
<li><b>Hlavní diagonála</b> je i = j, vedlejší i + j = n + 1.</li></ul></div>
</div>

<div class="lc" id="L-typ"><h2>Proměnné a datové typy</h2>
<p class="uvod">Proměnná je <b>pojmenované místo v paměti</b>. V C++ musíš předem říct, co v ní bude: celé číslo, znak, nebo pravda. Tomu se říká typ.</p>
<h3>Čtyři základní typy</h3>
<table class="lt"><tr><th>Typ</th><th>Co drží</th><th>Příklad</th></tr>
<tr><td>int</td><td>celé číslo</td><td><code>-17</code></td></tr>
<tr><td>float</td><td>číslo s desetinnou tečkou</td><td><code>14.5</code></td></tr>
<tr><td>char</td><td>jeden znak</td><td><code>'z'</code></td></tr>
<tr><td>bool</td><td>pravda, nebo nepravda</td><td><code>true</code></td></tr></table>
<p>Zápis <code>-14.56e3</code> znamená −14,56 krát 10<sup>3</sup>, tedy −14 560. Konstanta je jako proměnná, jen se její hodnota za běhu nemění.</p>
<h3>Jedno rovnítko, nebo dvě</h3>
<p><b>Jedno</b> ukládá, <b>dvě</b> se ptají, jestli se hodnoty rovnají.</p>
<div class="pr"><strong>Co bude v A?</strong>
<ol><li><span>Do B ulož 25</span><code>B = 25;</code></li>
<li><span>Zeptej se, jestli se B rovná 25, a odpověď ulož do A</span><code>A = (B == 25);</code></li>
<li class="v"><span>Rovná se</span><code>A je true</code></li></ol></div>
<p class="poz">Podmínka <code>if (B = 5)</code> se neptá. Uloží do B pětku, a protože pětka není nula, bere ji jako pravdu.</p>
<h3>Když typ nesedí</h3>
<p>C++ si hodnotu převede samo a někdy přitom něco ztratí.</p>
<table class="lt" data-hra="0"><tr><th>Ukládáš do</th><th>Co se stane</th></tr>
<tr><td>int</td><td>desetinná část se zahodí, ze 7.9 bude 7</td></tr>
<tr><td>bool</td><td>nula je false, cokoli jiného true, i −58</td></tr>
<tr><td>char</td><td>uloží se číslo z tabulky ASCII, 'z' je 122</td></tr></table>
<div data-w="prevody"></div>
<div data-w="zkus" data-p="p-int"></div>
<h3>Vstup a výstup</h3>
<pre class="code cpp">cin >> B;       // načte do B
cout &lt;&lt; B;      // vypíše B
cout &lt;&lt; endl;   // nový řádek</pre>
<p>Šipky ukazují, kam hodnota teče: z klávesnice do proměnné, nebo z proměnné na obrazovku.</p>
<h3>Kdo proměnnou vidí a jak dlouho žije</h3>
<p><b>Lokální</b> vznikne uvnitř funkce a jinde ji nikdo nevidí. <b>Globální</b> vidí celý program.</p>
<p><b>Statická</b> dostane místo v paměti ještě před spuštěním programu, <b>dynamická</b> až za běhu.</p>
<h3>Rozsahy v Pascalu</h3>
<table class="lt"><tr><th>Typ</th><th>Od</th><th>Do</th></tr>
<tr><td>byte</td><td>0</td><td>255</td></tr>
<tr><td>integer</td><td>−2<sup>15</sup></td><td>2<sup>15</sup> − 1</td></tr>
<tr><td>long</td><td>−2<sup>31</sup></td><td>2<sup>31</sup> − 1</td></tr></table>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>=</b> ukládá, <b>==</b> porovnává.</li>
<li><b>Do int</b> se desetinná část zahodí.</li>
<li><b>Do bool</b> je každé nenulové číslo true.</li>
<li><b>cin</b> čte, <b>cout</b> vypisuje.</li>
<li><b>Lokální</b> platí jen ve své funkci.</li></ul></div>
</div>

<div class="lc" id="L-rid"><h2>Podmínky, cykly a funkce</h2>
<p class="uvod">Program běží shora dolů. <b>Podmínka</b> ho pošle jednou ze dvou cest, <b>cyklus</b> nechá něco opakovat a <b>funkce</b> dá kusu programu jméno, aby šel použít znovu.</p>
<h3>Podmínka</h3>
<pre class="code cpp">if (A > B) cout &lt;&lt; A;
else cout &lt;&lt; B;</pre>
<p>Čti to: když je A větší, vypiš A, jinak vypiš B. Víc příkazů spojí do jednoho bloku složené závorky { }.</p>
<h3>Tři druhy cyklů</h3>
<table class="lt" data-hra="0"><tr><th>Cyklus</th><th>Kdy se ptá</th><th>Nejméně proběhne</th></tr>
<tr><td>for</td><td>na začátku, znáš počet kol</td><td>ani jednou</td></tr>
<tr><td>while</td><td>na začátku</td><td>ani jednou</td></tr>
<tr><td>do while</td><td>až na konci</td><td>jednou</td></tr></table>
<p><code>for (int I = 0; I &lt; 5; I++)</code> má v závorce tři věci: kde začít, dokud co platí a co udělat po každém kole. Proběhne pětkrát, pro 0, 1, 2, 3 a 4.</p>
<pre class="code cpp">for (int I = 10; I > 0; I = I - 3)
  cout &lt;&lt; I &lt;&lt; " ";</pre>
<div class="pr"><strong>Co tenhle cyklus vypíše?</strong>
<ol><li><span>Začni desítkou, je větší než 0</span><code>vypíše 10</code></li>
<li><span>Po každém kole odečti 3</span><code>vypíše 7, 4 a 1</code></li>
<li class="v"><span>Přijde −2, to už větší než 0 není</span><code>10 7 4 1</code></li></ol></div>
<p class="poz">V cyklu while musíš měnit proměnnou, na kterou se podmínka ptá. Jinak cyklus nikdy neskončí.</p>
<div data-w="cykly"></div>
<div data-w="zkus" data-p="p-for"></div>
<div data-w="zkus" data-p="p-dowhile"></div>
<h3>Funkce</h3>
<p>Dostane parametry, něco spočítá a výsledek vrátí příkazem <code>return</code>, tím také skončí. Slovo <code>void</code> před názvem znamená, že nevrací nic. Každý program začíná funkcí <code>main()</code>.</p>
<h3>Kopie, nebo originál</h3>
<p>Normálně dostane funkce <b>kopii</b> hodnoty. Ať s ní udělá cokoli, původní proměnná zůstane stejná.</p>
<p>Se znakem <b>&amp;</b>, třeba <code>int f(int &amp;A)</code>, dostane odkaz na <b>původní proměnnou</b> a může ji změnit.</p>
<div data-w="predani"></div>
<div data-w="zkus" data-p="p-odkaz"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>for:</b> znáš počet opakování.</li>
<li><b>while</b> nemusí proběhnout, <b>do while</b> proběhne aspoň jednou.</li>
<li><b>return</b> vrátí hodnotu a funkci ukončí, <b>void</b> nevrací nic.</li>
<li><b>Bez &amp;</b> kopie, <b>s &amp;</b> originál.</li></ul></div>
</div>

<div class="lc" id="L-dat"><h2>Datové struktury a soubory</h2>
<p class="uvod">Data se dají ukládat různě podle toho, co s nimi chceš dělat. Tady je přehled, <b>co je pole, záznam, soubor a databáze</b>, a slova, která se k nim pojí.</p>
<h3>Pole a záznam</h3>
<p>Pole má všechny položky <b>stejného typu</b>, říká se mu proto homogenní. Zpracovává se cyklem s pevným počtem kol. Záznam může mít položky <b>různých typů</b>.</p>
<p class="uk">Klepni na druh dat a uvidíš, z čeho se skládá. Hvězdička je opakování stejného typu, kroužek výběr z možností:</p>
<div data-w="rozklad" data-p="druhy"></div>
<h3>Dynamické struktury</h3>
<p>Seznam nebo strom <b>roste podle potřeby</b> a snadno se přeskládá. Má to svou cenu: ukazatele zabírají paměť navíc, k prvku se musí dojít od jediného hlavního ukazatele a operace si musíš naprogramovat.</p>
<h3>Soubor je kartotéka</h3>
<table class="lt"><tr><th>Pojem</th><th>V kartotéce</th><th>Co popisuje</th></tr>
<tr><td>Soubor</td><td>celá kartotéka</td><td>množinu objektů</td></tr>
<tr><td>Záznam</td><td>jedna karta</td><td>jeden objekt</td></tr>
<tr><td>Položka</td><td>jedna kolonka</td><td>jednu vlastnost</td></tr>
<tr><td>Klíč</td><td>číslo karty</td><td>údaj, který je na každé jiný</td></tr></table>
<p>Soubor se čte postupně od začátku, dokud nepřijde značka konce <b>EOF</b>.</p>
<h3>Jeden údaj na dvou místech</h3>
<p><b>Redundance</b> znamená, že je stejný údaj uložený víckrát. <b>Konzistence</b> znamená, že má všude stejnou hodnotu. Když se student přestěhuje a adresu opravíš jen na jednom místě, konzistence je pryč.</p>
<h3>Druhy databází</h3>
<table class="lt"><tr><th>Druh</th><th>Na čem stojí</th><th>Příklad</th></tr>
<tr><td>relační</td><td>provázané tabulky</td><td>MySQL</td></tr>
<tr><td>objektově relační</td><td>tabulky, typem může být objekt</td><td>Oracle, Informix, DB2</td></tr>
<tr><td>objektová</td><td>objekty</td><td>Jasmina, Caché</td></tr>
<tr><td>XML</td><td>dokument XML</td><td>NeoCore XMS</td></tr></table>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Pole:</b> stejný typ. <b>Záznam:</b> různé typy.</li>
<li><b>Klíč</b> je v každém záznamu jiný.</li>
<li><b>Redundance:</b> údaj víckrát. <b>Konzistence:</b> všude stejný.</li>
<li><b>EOF</b> je konec souboru.</li>
<li><b>Relační databáze:</b> provázané tabulky, MySQL.</li></ul></div>
</div>

<div class="lc" id="L-pol"><h2>Pole, řetězce a matice</h2>
<p class="uvod">Pole je <b>řada hodnot stejného typu</b> pod jedním jménem. Ke každé se dostaneš číslem v hranatých závorkách, indexem.</p>
<h3>Pole čísel</h3>
<p>Zápis <code>int P[5];</code> vytvoří pět míst. C++ počítá <b>od nuly</b>, jsou to tedy P[0] až P[4]. Pascal začíná jedničkou.</p>
<table class="mr"><tr><td>index</td><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><td>P</td><td>7</td><td>2</td><td>9</td><td>4</td><td>1</td></tr></table>
<p class="poz">P[5] už v poli není. Poslední index je vždycky o jednu menší než velikost.</p>
<p>Celé pole čísel nejde přiřadit (<code>A = B;</code>) ani vypsat najednou. Jde se prvek po prvku, nejčastěji cyklem for.</p>
<h3>Text je pole znaků</h3>
<p>Za posledním písmenem je navíc neviditelný znak <code>\\0</code>. Podle něj program pozná, kde text končí.</p>
<table class="mr"><tr><td>index</td><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><td>znak</td><td>A</td><td>h</td><td>o</td><td>j</td><td>\\0</td></tr></table>
<p>Slovo „Ahoj“ má čtyři písmena, pole proto potřebuje <b>pět míst</b>. Text do jiného pole zkopíruje funkce <code>strcpy</code>.</p>
<div data-w="zkus" data-p="p-retezec"></div>
<h3>Matice</h3>
<p>Matice je tabulka. V <code>M[3][7]</code> je první číslo <b>řádek</b> a druhé <b>sloupec</b>. Celou ji projdou dva cykly v sobě.</p>
<p>Zápis <code>int M[21][21];</code> dělá matici o jedna větší, aby šlo číslovat od 1 do 20. Nultý řádek a sloupec zůstanou nevyužité.</p>
<p class="uk">Vyber část matice a podívej se, jaká podmínka ji najde. I je řádek, J sloupec:</p>
<div data-w="matice"></div>
<div data-w="zkus" data-p="p-matice"></div>
<h3>Náhodná čísla</h3>
<p><code>rand()</code> vrátí náhodné číslo. Předtím generátor nastav příkazem <code>srand(time(NULL));</code>, jinak by čísla byla při každém spuštění stejná.</p>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>int P[10]</b> má prvky P[0] až P[9].</li>
<li><b>Text</b> potřebuje o jedno místo víc, končí znakem \\0.</li>
<li><b>M[řádek][sloupec]</b>.</li>
<li><b>Hlavní diagonála</b> I == J, pod ní I > J.</li>
<li><b>Vedlejší diagonála</b> I == N - J + 1.</li></ul></div>
</div>

<div class="lc" id="L-zaz"><h2>Záznam, objekt a třída</h2>
<p class="uvod">Pole drží samé stejné hodnoty. Když chceš mít pohromadě <b>různé údaje o jedné věci</b>, třeba název, cenu a kód zboží, použiješ záznam. Objekt je záznam, který navíc něco umí.</p>
<h3>Záznam</h3>
<pre class="code cpp">struct TypZbozi {
  int Kod;
  char Nazev[30];
  float Cena;
};
TypZbozi Zbozi;
Zbozi.Cena = 199.90;</pre>
<p>K položce se dostaneš <b>tečkou</b>: záznam, tečka, položka. V C++ se záznam definuje slovem <code>struct</code>, v Pascalu <code>record</code>.</p>
<h3>Záznam v záznamu</h3>
<p>Položky můžou být různých typů, i další záznam nebo pole. Pak jen pokračuješ další tečkou.</p>
<div class="pr"><strong>Nastav zápočet studentovi číslo 13</strong>
<ol><li><span>Vyber studenta z pole</span><code>Student[13]</code></li>
<li><span>Jdi do jeho záznamu Hodnoceni</span><code>Student[13].Hodnoceni</code></li>
<li class="v"><span>A v něm k položce Zapocet</span><code>Student[13].Hodnoceni.Zapocet
  = true;</code></li></ol></div>
<p class="uk">Studijní kruh jako záznam. Klepni na položku a uvidíš, jak se k ní dostat:</p>
<div data-w="rozklad" data-p="kruh"></div>
<h3>Objekt a třída</h3>
<p>Objekt má kromě údajů i <b>metody</b>, tedy funkce, které k němu patří. <b>Třída</b> je plán, podle kterého objekty vznikají, jako výkres domu. Hotovému domu, tedy konkrétnímu objektu, se říká <b>instance</b>.</p>
<h3>Kdo na co smí</h3>
<p>Na část <b>private</b> smí jen metody stejné třídy. Část <b>public</b> smí používat kdokoli.</p>
<p><b>Konstruktor</b> je metoda, která se při vytvoření objektu zavolá sama a nastaví počáteční hodnoty.</p>
<pre class="code cpp">moje_trida Franta(125);
Franta.Narozen(1990);
Franta.roknar = 1990;   // chyba</pre>
<p>První řádek vytvoří objekt a konstruktoru předá 125. Druhý je v pořádku, metoda Narozen je veřejná. Třetí překladač odmítne, protože roknar je private.</p>
<div data-w="trida"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Záznam:</b> různé typy pohromadě, k položce tečkou.</li>
<li><b>Objekt</b> má navíc metody.</li>
<li><b>Třída</b> je plán, <b>instance</b> hotový objekt.</li>
<li><b>private</b> jen pro metody třídy, <b>public</b> pro všechny.</li>
<li><b>Konstruktor</b> se zavolá sám při vzniku.</li></ul></div>
</div>

<div class="lc" id="L-uka"><h2>Ukazatele a spojový seznam</h2>
<p class="uvod">Ukazatel je papírek s <b>adresou</b>. Není na něm hodnota, jen místo v paměti, kde ji najdeš.</p>
<h3>Adresa a to, co na ní leží</h3>
<p><code>U</code> je adresa. <code>*U</code> s hvězdičkou je hodnota, která na ní leží.</p>
<div class="pr"><strong>Vytvoř číslo, zapiš do něj a zase ho zruš</strong>
<ol><li><span>Vyhraď místo a jeho adresu dej do U</span><code>int * U = new int;</code></li>
<li><span>Na tu adresu zapiš −33</span><code>*U = -33;</code></li>
<li class="v"><span>Místo uvolni</span><code>delete U;</code></li></ol></div>
<p>Hodnota <code>NULL</code> znamená, že ukazatel nikam neukazuje.</p>
<h3>Kopíruješ adresu, nebo obsah?</h3>
<table class="lt" data-hra="0"><tr><th>Příkaz</th><th>Co platí potom</th></tr>
<tr><td><code>V = U;</code></td><td>oba ukazují na stejné místo</td></tr>
<tr><td><code>*V = *U;</code></td><td>na dvou místech je stejná hodnota</td></tr>
<tr><td><code>*V = U;</code></td><td>nejde, číslo a adresa jsou různé typy</td></tr></table>
<p class="uk">Vyzkoušej příkazy a sleduj, kam šipky ukazují:</p>
<div data-w="ukazatele"></div>
<div data-w="zkus" data-p="p-ukazatel"></div>
<h3>Spojový seznam</h3>
<p>Je to jako hledání pokladu: každé místo ti dá jednu věc a <b>řekne, kam jít dál</b>. Prvek má data (Info) a ukazatel na dalšího (Dalsi). Poslední má v Dalsi NULL.</p>
<p>K prvku se musí dojít od začátku, proto je cesta pomalejší než v poli. Zato se do seznamu snadno vkládá.</p>
<div class="pr"><strong>Vlož nový prvek na začátek</strong>
<ol><li><span>Nový připoj na dosavadní začátek</span><code>Nov->Dalsi = Seznam;</code></li>
<li class="v"><span>Začátek přesuň na nový prvek</span><code>Seznam = Nov;</code></li></ol></div>
<p class="poz">Pořadí nejde otočit. Když napřed přesuneš začátek, zbytek seznamu ztratíš.</p>
<p>Než vložíš prvek doprostřed, musíš najít <b>předchůdce</b>, tedy ten, který na to místo ukazuje.</p>
<div data-w="seznam"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>U</b> je adresa, <b>*U</b> hodnota na ní.</li>
<li><b>new</b> vyhradí místo, <b>delete</b> ho uvolní.</li>
<li><b>NULL</b> nikam neukazuje, v seznamu značí konec.</li>
<li><b>Vložení:</b> napřed připoj nový na zbytek, pak přepoj začátek.</li></ul></div>
</div>

<div class="lc" id="L-zas"><h2>Zásobník a fronta</h2>
<p class="uvod">Obojí je řada prvků, liší se jen tím, <b>kdo jde ven první</b>. Zásobník je stoh talířů, bereš ten nahoře. Fronta je jako v obchodě, první přijde na řadu ten, kdo tam byl první.</p>
<h3>Zásobník</h3>
<p><b>Poslední dovnitř, první ven</b>, anglicky LIFO. PUSH vloží na vrchol, POP z vrcholu vyjme.</p>
<div class="pr"><strong>Vlož 1, 2, 3 a jednou vyjmi</strong>
<ol><li><span>Po třech PUSH je nahoře trojka</span><code>1  2  3</code></li>
<li class="v"><span>POP vezme vrchní</span><code>vyjde 3</code></li></ol></div>
<h3>Fronta</h3>
<p><b>První dovnitř, první ven</b>, anglicky FIFO. Vkládá se na konec (KF), vybírá ze začátku (ZF).</p>
<div class="pr"><strong>Vlož 1, 2, 3 a jednou vyjmi</strong>
<ol><li><span>Jednička stojí na začátku</span><code>1  2  3</code></li>
<li class="v"><span>Vezme se první</span><code>vyjde 1</code></li></ol></div>
<p>V C# má zásobník (Stack) metody Push a Pop, fronta (Queue) metody Enqueue a Dequeue.</p>
<div data-w="zasobnik"></div>
<div data-w="zkus" data-p="d-zasobnik"></div>
<h3>Fronta v poli, která běhá dokola</h3>
<p>Obyčejná fronta v poli musí po každém vyjmutí všechny prvky posunout a to je pomalé. <b>Cyklická fronta</b> prvky nechá být a posune jen svůj začátek. Na konci pole pokračuje zase od nuly, to zařídí zbytek po dělení <code>% MAX</code>.</p>
<pre class="code">vložení  KF = (KF + 1) % MAX
vyjmutí  ZF = (ZF + 1) % MAX
délka    DF = (KF − ZF + MAX) % MAX</pre>
<div class="pr"><strong>MAX = 100, ZF = 98, KF = 3. Jak je dlouhá?</strong>
<ol><li><span>Od konce odečti začátek</span><code>3 − 98 = −95</code></li>
<li><span>Přičti MAX, ať to není záporné</span><code>−95 + 100 = 5</code></li>
<li class="v"><span>Zbytek po dělení stem</span><code>5 % 100 = 5</code></li></ol></div>
<div data-w="zkus" data-p="d-fronta"></div>
<p>Zásobník i frontu uložíš do pole, nebo do spojového seznamu.</p>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Zásobník</b> LIFO: PUSH a POP na vrcholu.</li>
<li><b>Fronta</b> FIFO: vkládá se na konec, bere ze začátku.</li>
<li><b>% MAX</b> vrátí index za koncem pole na nulu.</li>
<li><b>Délka</b> cyklické fronty: (KF − ZF + MAX) % MAX.</li></ul></div>
</div>

<div class="lc" id="L-rek"><h2>Rekurze</h2>
<p class="uvod">Rekurze je, když funkce <b>zavolá sama sebe</b> s menším úkolem. Jako když počítáš 4! a řekneš si: to je přece 4 · 3!. A 3! je 3 · 2!. Pokaždé menší úkol, až na úplný konec.</p>
<h3>Faktoriál</h3>
<div class="pr"><strong>Spočítej 4! rekurzí</strong>
<ol><li><span>Větší úkol převeď na menší</span><code>4! = 4 · 3!</code></li>
<li><span>A znovu a znovu</span><code>3! = 3 · 2!
2! = 2 · 1!
1! = 1 · 0!</code></li>
<li><span>Tady se to zastaví, 0! je 1</span><code>0! = 1</code></li>
<li class="v"><span>Cestou zpátky vynásob</span><code>1 · 1 · 2 · 3 · 4 = 24</code></li></ol></div>
<pre class="code cpp">long R_Fakt(int P) {
  if (P == 0) return 1;
  return P * R_Fakt(P - 1);
}</pre>
<p>Pro 4 se funkce zavolá pětkrát: pro 4, 3, 2, 1 a 0.</p>
<p class="poz">Rekurze musí mít <b>podmínku, kdy se už nezavolá</b>. Tady je to P == 0. Bez ní by volání nikdy neskončilo.</p>
<div data-w="zkus" data-p="r-faktorial"></div>
<h3>Stejný výpočet cyklem</h3>
<p>Všechno, co jde rekurzí, jde i cyklem. Říká se tomu iterativní výpočet.</p>
<pre class="code cpp">long F = 1;
for (int I = 1; I &lt;= P; I++)
  F = F * I;</pre>
<h3>Před voláním, nebo za ním?</h3>
<p>Na tohle se v testu ptají. Příkaz <b>před</b> voláním proběhne hned, cestou dovnitř. Příkaz <b>za</b> voláním čeká, až se vnitřní volání vrátí, a proběhne cestou zpátky, tedy <b>v opačném pořadí</b>.</p>
<pre class="code cpp">void Vypis(int N) {
  if (N > 0) {
    cout &lt;&lt; N;
    Vypis(N - 1);
    cout &lt;&lt; N;
  }
}</pre>
<div class="pr"><strong>Co vypíše Vypis(3)?</strong>
<ol><li><span>Cestou dovnitř píše první cout</span><code>321</code></li>
<li><span>Cestou zpátky píše druhý</span><code>123</code></li>
<li class="v"><span>Dohromady</span><code>321123</code></li></ol></div>
<p class="uk">Sleduj, jak se volání zanořují a vracejí:</p>
<div data-w="rekurze"></div>
<div data-w="zkus" data-p="r-test"></div>
<div data-w="zkus" data-p="r-vypis"></div>
<p>Rekurzi používají i metody řazení Merge Sort a Quick Sort.</p>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Rekurze:</b> funkce volá sama sebe s menším úkolem.</li>
<li><b>Musí mít konec,</b> u faktoriálu P == 0 a 0! = 1.</li>
<li><b>Příkaz před voláním:</b> normální pořadí.</li>
<li><b>Příkaz za voláním:</b> opačné pořadí.</li></ul></div>
</div>

<div class="lc" id="L-vyh"><h2>Vyhledávání</h2>
<p class="uvod">Hledáš jméno v seznamu. Když není seřazený, musíš ho projít celý. Když je podle abecedy, otevřeš ho <b>uprostřed a polovinu rovnou vyřadíš</b>.</p>
<h3>Jeden po druhém</h3>
<p>Přímá metoda projde v nejhorším případě všech N prvků. Říká se, že má <b>lineární</b> složitost. Minimum nebo maximum neseřazeného pole jinak najít nejde, musíš vidět každý prvek.</p>
<h3>Binární půlení</h3>
<p>Podívej se doprostřed. Když tam hledané číslo není, <b>zahoď polovinu</b>, ve které být nemůže, a pokračuj ve zbytku.</p>
<div class="pr"><strong>Kolik kroků stačí na 64 prvků?</strong>
<ol><li><span>Po každém kroku zbude polovina</span><code>64 → 32 → 16 → 8 → 4 → 2 → 1</code></li>
<li class="v"><span>Spočítej půlení, 64 je 2⁶</span><code>6 kroků</code></li></ol></div>
<p>Dvakrát větší pole znamená jen <b>o jeden krok víc</b>. Takové složitosti se říká logaritmická, píše se log N.</p>
<p class="poz">Půlit jde jen <b>seřazené</b> pole.</p>
<div data-w="hledani"></div>
<div data-w="zkus" data-p="v-puleni"></div>
<h3>Jak rychle roste počet kroků</h3>
<p>Pro 1024 prvků udělá přímá metoda až 1024 kroků, půlení jen 10.</p>
<div data-w="slozitost"></div>
<h3>Tabulky, kde se nehledá</h3>
<p>V tabulce s <b>přímým zobrazením</b> je klíč rovnou číslo řádku. Najdeš ho hned, ale tabulka má řádek i pro klíče, které nikdo nepoužívá.</p>
<p><b>Rozptýlená (hashovací)</b> tabulka číslo řádku z klíče spočítá. Dělá to rozptylovací funkce. Když dvěma klíčům vyjde stejný řádek, je to <b>kolize</b>.</p>
<div class="pr"><strong>Kam přijde klíč 49, když má tabulka 10 řádků?</strong>
<ol><li><span>Přičti 1 a vezmi zbytek po dělení 128</span><code>50 % 128 = 50</code></li>
<li><span>Z toho zbytek po dělení počtem řádků</span><code>50 % 10 = 0</code></li>
<li class="v"><span>Řádky se číslují od jedné, přičti 1</span><code>řádek 1</code></li></ol></div>
<div data-w="hash"></div>
<div data-w="zkus" data-p="v-hash"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Přímá metoda:</b> až N kroků, pole může být jakékoli.</li>
<li><b>Půlení:</b> log N kroků, pole musí být seřazené.</li>
<li><b>Přímé zobrazení:</b> klíč je číslo řádku.</li>
<li><b>Hash:</b> řádek se spočítá z klíče, hrozí kolize.</li></ul></div>
</div>

<div class="lc" id="L-raz"><h2>Řazení</h2>
<p class="uvod">Seřadit pole jde několika způsoby. Důležité je vědět, <b>jak která metoda postupuje</b>, kdy je rychlá a co k tomu potřebuje.</p>
<h3>Bubble Sort: sousedé se prohazují</h3>
<p>Porovnej dva sousedy a větší dej doprava. Projdi tak celé pole a největší prvek „dobublá“ na konec.</p>
<div class="pr"><strong>První průchod polem 62 33 28 20</strong>
<ol><li><span>62 je větší než 33, prohoď</span><code>33 62 28 20</code></li>
<li><span>62 je větší než 28, prohoď</span><code>33 28 62 20</code></li>
<li class="v"><span>62 je větší než 20, prohoď</span><code>33 28 20 62</code></li></ol></div>
<p>Potom znovu od začátku. Porovnání je zhruba N², složitost je <b>kvadratická</b>. Když se při průchodu nic neprohodí, metoda skončí, proto je na seřazeném poli rychlá.</p>
<div data-w="zkus" data-p="v-bubble"></div>
<h3>Quick Sort: rozděl podle pivota</h3>
<p>Vyber jeden prvek, <b>pivot</b>. Menší dej vlevo, větší vpravo a s každou částí udělej totéž. Průměrně to trvá N · log N.</p>
<p class="poz">Na už seřazeném poli je Quick Sort pomalý. Jedna část je pokaždé prázdná a všechno zůstane v té druhé.</p>
<div data-w="zkus" data-p="v-quick"></div>
<h3>Merge Sort: slévání dvou půlek</h3>
<p>Rozděl pole na poloviny, každou seřaď a pak je slej. Pokaždé vezmi <b>menší z obou prvních</b>. Trvá N · log N a potřebuje pomocné pole.</p>
<div class="pr"><strong>Slej 2 7 a 4 5</strong>
<ol><li><span>2 je menší než 4</span><code>2</code></li>
<li><span>4 je menší než 7</span><code>2 4</code></li>
<li><span>5 je menší než 7</span><code>2 4 5</code></li>
<li class="v"><span>Zbyla sedmička</span><code>2 4 5 7</code></li></ol></div>
<p>Merge i Quick pole rozdělí a na části zavolají samy sebe. Je to rekurze a říká se tomu „rozděl a panuj“.</p>
<h3>Count a Radix: bez porovnávání</h3>
<p><b>Count Sort</b> jen spočítá, kolikrát se která hodnota objevila, a pak je vypíše popořadě. Musíš předem znát rozsah hodnot.</p>
<p><b>Radix Sort</b> řadí podle jednotek, potom podle desítek, pak podle stovek.</p>
<p class="uk">Vyber metodu a sleduj, jak řadí:</p>
<div data-w="razeni"></div>
<table class="lt" data-hra="0"><tr><th>Metoda</th><th>Kroků</th><th>Na co pozor</th></tr>
<tr><td>Bubble</td><td>N²</td><td>na seřazeném poli je rychlá</td></tr>
<tr><td>Merge</td><td>N · log N</td><td>potřebuje pomocné pole</td></tr>
<tr><td>Quick</td><td>průměrně N · log N</td><td>na seřazeném poli je pomalá</td></tr>
<tr><td>Count, Radix</td><td>k · N</td><td>musíš znát rozsah hodnot</td></tr></table>
<p>Funkce, která dva prvky prohodí, dostává jejich adresy: <code>Zamen(&amp;X, &amp;Y)</code>. S pouhými hodnotami by prohodila jen kopie.</p>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Bubble:</b> sousedé, N², po prvním průchodu je největší na konci.</li>
<li><b>Quick:</b> pivot, menší vlevo, větší vpravo.</li>
<li><b>Merge:</b> slévá půlky, chce pomocné pole.</li>
<li><b>Count:</b> počítá výskyty, neporovnává.</li>
<li><b>Radix:</b> jednotky, desítky, stovky.</li></ul></div>
</div>

<div class="lc" id="L-str"><h2>Vyhledávací strom</h2>
<p class="uvod">Strom drží klíče tak, aby se v nich dalo hledat půlením. Každý uzel má <b>nejvýš dva potomky: vlevo menší klíče, vpravo větší</b>.</p>
<h3>Kam patří nový klíč</h3>
<p>Začni nahoře v kořeni. Větší klíč jde doprava, menší doleva, tak dlouho, dokud nenajdeš volné místo.</p>
<div class="pr"><strong>Kořen je 50, pod ním 25 a 75. Kam přijde 60?</strong>
<ol><li><span>60 je větší než 50, jdi doprava</span><code>75</code></li>
<li><span>60 je menší než 75, jdi doleva</span><code>volné místo</code></li>
<li class="v"><span>Tam ho připoj</span><code>vlevo pod 75</code></li></ol></div>
<p>Uzel, který nad sebou nic nemá, je <b>kořen</b>. Uzel bez potomků je <b>list</b>.</p>
<div data-w="zkus" data-p="s-vloz"></div>
<h3>Hledání, nejmenší a největší</h3>
<p>Hledá se stejnou cestou jako při vkládání. <b>Nejmenší</b> klíč najdeš, když půjdeš pořád doleva, <b>největší</b> pořád doprava.</p>
<p>Trvá to zhruba log N kroků.</p>
<p class="poz">Záleží na pořadí vkládání. Z klíčů 10, 20, 30, 40 vznikne jedna dlouhá řada doprava a hledání je pomalé jako v seznamu.</p>
<p class="uk">Přidávej a hledej klíče:</p>
<div data-w="strom"></div>
<h3>Smazání uzlu</h3>
<table class="lt" data-hra="0"><tr><th>Uzel má</th><th>Co se stane</th></tr>
<tr><td>žádného potomka</td><td>jen se odebere</td></tr>
<tr><td>jednoho potomka</td><td>nahradí ho ten potomek</td></tr>
<tr><td>oba potomky</td><td>nahradí ho největší klíč zleva, nebo nejmenší zprava</td></tr></table>
<p>Jen s jedním z těchhle dvou klíčů zůstane vlevo všechno menší a vpravo všechno větší.</p>
<div data-w="zkus" data-p="s-nahrada"></div>
<div class="tahak"><strong>Tahák</strong>
<ul><li><b>Vlevo</b> menší, <b>vpravo</b> větší.</li>
<li><b>Minimum</b> úplně vlevo, <b>maximum</b> úplně vpravo.</li>
<li><b>Hledání</b> zhruba log N, ze seřazených klíčů ale vznikne řada.</li>
<li><b>Mazání</b> se dvěma potomky: největší zleva, nebo nejmenší zprava.</li></ul></div>
</div>
`,
});

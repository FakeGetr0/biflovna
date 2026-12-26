// Znaky kapitol: každý ukazuje, o čem kapitola je. Zlatá část = to podstatné (třída a).
const G = {
  // programovací techniky
  soustavy: `<rect x="3.5" y="5" width="7" height="14" rx="3.5"/><path class="a" d="m14.5 8 3.5-3v14M14.5 19h7"/>`,
  spojky: `<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/><path class="a f" d="M12 6.8a6 6 0 0 1 0 10.4 6 6 0 0 1 0-10.4Z"/>`,
  tabulka: `<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M9.2 4.5v15"/><path class="a" d="M14.8 4.5v15M17.6 12.5v3.5"/>`,
  mapa: `<path d="M4 4h16v16H4zM4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/><rect class="a" x="9.3" y="4" width="10.7" height="5.3" rx="2"/>`,
  krychle: `<path d="M4 8.5 9 4h11v11l-5 5H4zM4 8.5h11M15 8.5V20M15 8.5 20 4"/><circle class="a f" cx="4" cy="20" r="1.8"/><circle class="a f" cx="20" cy="4" r="1.8"/>`,
  hradlo: `<path d="M3 9h5M3 15h5M8 5.5h4a6.5 6.5 0 0 1 0 13H8z"/><path class="a" d="M18.5 12H22"/>`,
  kolo: `<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4"/><path class="a" d="m12 12-4 3.5"/>`,
  soucet: `<path d="M4 15.5h16M12 4v7M8.5 7.5h7"/><path class="a" d="M9 20h6"/>`,
  carka: `<path d="M3.5 6h4v8h-4zM16.5 6h4v8h-4z"/><circle class="a f" cx="12" cy="14" r="1.5"/><path class="a" d="M9 19h9M15.5 16.5 18 19l-2.5 2.5"/>`,
  diagram: `<rect x="7" y="2.5" width="10" height="5" rx="1"/><path d="M12 7.5v2.5"/><path class="a" d="M12 10l5 3.5-5 3.5-5-3.5z"/><path d="M7 13.5H4v7h8M12 17v3.5"/>`,
  promenna: `<rect x="3.5" y="8" width="17" height="11" rx="2.5"/><path d="M7 8V5h6v3"/><path class="a" d="M9.5 13.5h5M12 11v5"/>`,
  cyklus: `<path d="M19 8.5A8 8 0 1 0 20 13"/><path class="a" d="M19.5 4v5h-5"/>`,
  rozklad: `<rect x="8.5" y="3" width="7" height="5" rx="1.2"/><path d="M12 8v4M5.5 15v-3h13v3"/><rect x="2.5" y="15" width="6" height="5" rx="1.2"/><rect class="a" x="15.5" y="15" width="6" height="5" rx="1.2"/>`,
  matice: `<path d="M7 3.5H4v17h3M17 3.5h3v17h-3"/><path class="a" d="M8.5 7.5h.01M12 12h.01M15.5 16.5h.01" stroke-width="3"/><path d="M12 7.5h.01M15.5 7.5h.01M8.5 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01" stroke-width="2"/>`,
  zaznam: `<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M12.5 9.5H18M12.5 13.5h4"/><circle class="a" cx="7.8" cy="10.5" r="1.9"/><path class="a" d="M5 16c.5-1.8 5-1.8 5.6 0"/>`,
  ukazatel: `<rect x="2.5" y="8" width="7" height="8" rx="1.8"/><rect x="14.5" y="8" width="7" height="8" rx="1.8"/><path class="a" d="M6 12h8M11.5 9.5 14 12l-2.5 2.5"/>`,
  zasobnik: `<path d="M4 15.5l8 4 8-4M4 11.5l8 4 8-4"/><path class="a" d="m12 3.5 8 4-8 4-8-4z"/>`,
  rekurze: `<rect x="3" y="3" width="18" height="18" rx="2.5"/><rect x="6.5" y="6.5" width="11" height="11" rx="1.8"/><rect class="a" x="10" y="10" width="4" height="4" rx=".8"/>`,
  lupa: `<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><path class="a" d="M10.5 7.5v6M7.5 10.5h6"/>`,
  razeni: `<path d="M5 20v-4M9.7 20v-7.5M14.3 20V9"/><path class="a" d="M19 20V4.5"/>`,
  strom: `<circle class="a" cx="12" cy="5" r="2.5"/><circle cx="6" cy="12.5" r="2.5"/><circle class="a" cx="18" cy="12.5" r="2.5"/><circle cx="14" cy="20" r="2"/><path d="M10.2 6.8 7.7 10.7M17 14.8l-2 3.5"/><path class="a" d="m13.8 6.8 2.5 3.9"/>`,
  // počítačové sítě
  sit: `<circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><circle class="a" cx="12" cy="6" r="2.8"/><path d="M10.5 8.5 6.2 16M13.5 8.5l4.3 7.5M7.2 18h9.6"/>`,
  vrstvy: `<path d="M4 5h16M4 9.7h16M4 19h16"/><path class="a" d="M4 14.3h16" stroke-width="2.6"/>`,
  okno: `<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 8.5h18"/><path class="a" d="m9.5 11.5-2 2.3 2 2.3M14.5 11.5l2 2.3-2 2.3"/>`,
  adresa: `<path d="M12 21c4.5-4.5 6.8-7.8 6.8-11a6.8 6.8 0 0 0-13.6 0c0 3.2 2.3 6.5 6.8 11Z"/><circle class="a" cx="12" cy="10" r="2.5"/>`,
  brana: `<path d="M4 20V9a8 8 0 0 1 16 0v11M8.5 20V9.5a3.5 3.5 0 0 1 7 0V20"/><path class="a" d="M2.5 20h19"/>`,
  rozcestnik: `<path d="M12 3v18"/><path class="a" d="M12 5h6.5l2 2.2-2 2.3H12z"/><path d="M12 11.5H5.5l-2 2.2 2 2.3H12"/>`,
  switch: `<rect x="2.5" y="8" width="19" height="8.5" rx="2"/><path d="M6 14v-2.5h2.5V14M11 14v-2.5h2.5V14"/><path class="a" d="M16 14v-2.5h2.5V14"/>`,
  preklad: `<path d="M12 3v18" stroke-dasharray="2 2.5"/><path d="M3 8.5h6M6.5 6 9 8.5 6.5 11"/><path class="a" d="M15 15.5h6M18.5 13l2.5 2.5-2.5 2.5"/>`,
  dvoulinka: `<path d="M2 9c3 0 3 6 6.6 6s3.6-6 6.8-6 3.6 6 6.6 6"/><path class="a" d="M2 15c3 0 3-6 6.6-6s3.6 6 6.8 6 3.6-6 6.6-6"/>`,
  vlakno: `<path d="M2.5 7.5h19M2.5 16.5h19"/><path class="a" d="m3 14 5-6.5 5.5 9 5-9 2.5 4"/>`,
  wifi: `<path d="M3 9.5a13 13 0 0 1 18 0M6.2 13a8.5 8.5 0 0 1 11.6 0"/><path class="a" d="M9.3 16.3a4.2 4.2 0 0 1 5.4 0"/><circle class="a f" cx="12" cy="19.3" r="1.2"/>`,
  bluetooth: `<path d="m7 7.5 10 9-5 4.5V3l5 4.5-10 9"/>`,
  rozvadec: `<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 7h8M8 17h8"/><path class="a" d="M8 12h8" stroke-width="2.6"/>`,
  cip: `<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"/><circle class="a" cx="12" cy="12" r="2"/>`,
  hvezda: `<path d="M12 12V5.5M12 12l6 3.5M12 12l-6 3.5"/><circle class="a f" cx="12" cy="12" r="2.2"/><circle cx="12" cy="4" r="1.8"/><circle cx="19.5" cy="16.5" r="1.8"/><circle cx="4.5" cy="16.5" r="1.8"/>`,
  pripojeni: `<path d="M4 20.5V11l8-6.5 8 6.5v9.5z"/><path class="a" d="M8.5 14.5a5 5 0 0 1 7 0M12 17.5h.01"/>`,
  globus: `<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path class="a" d="M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z"/>`,
  terminal: `<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path class="a" d="m7 9.5 3 2.5-3 2.5"/><path d="M12.5 15H17"/>`,
  obalka: `<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path class="a" d="m4 7.5 8 6 8-6"/>`,
  zamek: `<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path class="a" d="M12 14.5v2"/>`,
  klic: `<path d="M14.5 6.5a4 4 0 0 0 5 5l-8.7 8.2a2.3 2.3 0 0 1-3.3-3.3L15.7 7.7"/><path class="a" d="m14.5 6.5 3-3M19.5 11.5l2-3.5"/>`,
  kniha: `<path d="M5 4.5h12.5a1.5 1.5 0 0 1 1.5 1.5v13.5H6.5A1.5 1.5 0 0 1 5 18z"/><path class="a" d="M9 4.5V12l2-1.5 2 1.5V4.5"/>`,
};
export const GLYPHS = Object.keys(G);
export const glyph = k => `<svg class="gl" viewBox="0 0 24 24" aria-hidden="true">${G[k] || G.kniha}</svg>`;
// starší předměty nemají znak přímo u tématu
const OLD = { zak: "sit", osi: "vrstvy", pro: "okno", adr: "adresa", msk: "brana", dns: "rozcestnik", prv: "switch", nat: "preklad", kab: "dvoulinka", opt: "vlakno", wif: "wifi", blu: "bluetooth", stk: "rozvadec", iot: "cip", top: "hvezda", wan: "pripojeni", int: "globus", rem: "terminal", mai: "obalka", msb: "zamek", sem: "klic" };
export const glyphOf = (s, k) => glyph((s.topics[k] || {}).i || OLD[k]);

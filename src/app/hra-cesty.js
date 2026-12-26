// Scény pro sítě: co který aplikační protokol zařídí a jak si věci v domě řeknou o teplo.
import { def, range } from "./hra.js";


// ---------- aplikační protokoly: počítač, server a mezi nimi zpráva s názvem protokolu (1 = na server, -1 = k tobě) ----------
const CO = {
  web: ["Web", [["DHCP", -1, "Počítač automaticky dostane <b>IP adresu</b>."], ["DNS", -1, "Jméno stránky se přeloží na <b>IP adresu</b>."], ["HTTP", -1, "Přijde samotná <b>webová stránka</b>."], ["WebDAV", 1, "Rozšíření HTTP, se <b>soubory</b> na webu jde pracovat."]]],
  posta: ["Pošta", [["SMTP", 1, "E-mail <b>odejde</b> na server."], ["POP3", -1, "Pošta se ze serveru <b>stáhne</b> k tobě."], ["IMAP", 1, "Se zprávami pracuješ <b>přímo na serveru</b>."]]],
  soubory: ["Soubory", [["FTP", 1, "<b>Přenos souborů</b> po síti."], ["TFTP", 1, "<b>Zjednodušený</b> přenos souborů."], ["SMB", -1, "Sdílené soubory a tiskárny ve <b>Windows</b>."], ["NFS", -1, "Vzdálené soubory se tváří jako místní, v <b>Unixu</b>."]]],
  sprava: ["Správa", [["Telnet", 1, "Vzdálený terminál, <b>nezabezpečený</b>."], ["SSH", 1, "Vzdálený terminál, <b>zabezpečený</b>."], ["SNMP", 1, "Správa <b>síťových zařízení</b>."], ["NTP", -1, "Počítač si srovná <b>přesný čas</b>."], ["NTLM", 1, "<b>Ověření</b> uživatele ve Windows."], ["X11", -1, "<b>Okna</b> grafických programů v Unixu."]]],
  chat: ["Zprávy", [["XMPP", 1, "Zprávy a <b>přítomnost</b>, tedy kdo je online (Jabber)."], ["IRC", 1, "Jednoduchý <b>chat</b>."], ["NNTP", -1, "Čtení a vkládání zpráv typu <b>news</b>."]]],
};
const OBR = { web: `<circle cx="0" cy="0" r="13"/><path d="M-13 0h26M0-13c9 8 9 18 0 26M0-13c-9 8-9 18 0 26"/>`, posta: `<rect x="-15" y="-10" width="30" height="21" rx="4"/><path d="m-14-7 14 11L14-7"/>`, soubory: `<path d="M-15 11v-20h11l4 4h15v16z"/>`, sprava: `<path d="m-13-9 9 8-9 8M0 9h13"/>`, chat: `<path d="M-14-10h28V7H-2l-7 7V7h-5z"/>` };
def("protokoly", () => ({ k: "web", i: 0, n: 0 }), s => {
  const [, L] = CO[s.k], [p, kam, text] = L[s.i], w = 34 + p.length * 10.5, zamek = p === "SSH";
  return `<div class="wseg pet" role="group" aria-label="Co děláš">${Object.entries(CO).map(([k, [n]]) => `<button data-a="k" data-v="${k}" aria-pressed="${k === s.k}">${n}</button>`).join("")}</div>
    <div class="okoli"><svg class="scena sit" viewBox="0 0 400 190" aria-hidden="true">
      <defs><linearGradient id="sn" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1a2358"/><stop offset="1" stop-color="#46327e"/></linearGradient></defs><rect width="400" height="190" fill="url(#sn)"/>
      <path class="dr" d="M118 92h176"/>
      <g class="ntb"><rect x="30" y="54" width="88" height="62" rx="8"/><rect class="ob" x="37" y="61" width="74" height="48" rx="4"/><path d="M20 122h108l-7 10H27z"/><g class="zn" transform="translate(74 85)">${OBR[s.k]}</g></g>
      <g class="srv">${[46, 78, 110].map((y, i) => `<rect x="296" y="${y}" width="74" height="26" rx="7"/><circle cx="311" cy="${y + 13}" r="3.500" style="animation-delay:${i * .3}s"/><path d="M326 ${y + 13}h30"/>`).join("")}</g>
      <g class="zprava ${kam > 0 ? "tam" : "sem"}${s.n % 2}"><rect x="${-w / 2}" y="-17" width="${w}" height="34" rx="17"/>${zamek ? `<path class="zam" d="M${-w / 2 + 11}-2h12v9h-12zM${-w / 2 + 13.500}-2v-3a3.500 3.500 0 0 1 7 0v3"/>` : ""}<text x="${zamek ? 7 : 0}" y="5.500">${p}</text></g>
      <text class="pop" x="74" y="160">tvůj počítač</text><text class="pop" x="333" y="160">server</text></svg></div>
    <div class="cipy" role="group" aria-label="Protokol">${L.map(([n], i) => `<button data-a="i" data-v="${i}" aria-pressed="${i === s.i}">${n}</button>`).join("")}</div>
    <p class="cte pevne">${text}</p>`;
}, { k: (s, v) => { s.k = v; s.i = 0; s.n++; }, i: (s, v) => { s.i = +v; s.n++; } });

// ---------- internet věcí: čidlo → brána → cloud a zpátky pokyn, nikdo na nic nesahá ----------
def("iot", () => ({ t: 17 }), s => {
  const topi = s.t < 20, fouka = s.t > 25, h = 44 * (s.t - 10) / 25;
  return `<div class="okoli"><svg class="scena dum2${topi ? " topi" : ""}${fouka ? " fouka" : ""}" viewBox="0 0 400 236" role="img" aria-label="Doma je ${s.t} °C, ${topi ? "topení topí" : fouka ? "větrák se točí" : "nic se neděje"}">
      <defs><linearGradient id="in1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#161d4c"/><stop offset="1" stop-color="#443a80"/></linearGradient></defs><rect width="400" height="236" fill="url(#in1)"/>
      <path class="zdi" d="M22 92 104 36l82 56v114H22z"/><path class="str" d="M10 98 104 30l94 68-8 10-86-62-86 62z"/>
      <g class="tep"><rect x="46" y="98" width="16" height="66" rx="8"/><circle cx="54" cy="166" r="12"/><rect class="rt" x="50.500" y="${158 - h}" width="7" height="${h + 10}" rx="3.500"/><circle class="rt" cx="54" cy="166" r="7.500"/></g>
      <g class="rad">${[0, 1, 2, 3, 4].map(i => `<rect x="${86 + i * 13}" y="160" width="9" height="36" rx="4"/>`).join("")}<path class="tepl" d="M93 152c-5-7 5-10 0-18M112 152c-5-7 5-10 0-18M131 152c-5-7 5-10 0-18"/></g>
      <g transform="translate(156 112)"><circle class="vk" r="19"/><g class="vr"><path d="M0 0c-3-8 0-15 6-15s5 9-6 15ZM0 0c8 5 12 11 7 14S-3 11 0 0ZM0 0c-9 3-16 1-15-5S-6-6 0 0Z"/></g></g>
      <path class="tok" d="M68 128C120 78 170 150 226 152"/><path class="tok" d="M246 138C250 108 270 96 296 92"/><path class="tok zp" d="M318 118C312 176 268 186 250 168"/><path class="tok zp" d="M222 168C190 190 170 188 ${topi ? 154 : 164} ${topi ? 182 : 136}"/>
      <g class="bra"><path class="an" d="M228 144v-20M246 144v-20"/><rect x="214" y="142" width="46" height="24" rx="7"/><circle cx="225" cy="154" r="3"/><circle cx="235" cy="154" r="3"/></g>
      <g class="obl"><path d="M34 58a18 18 0 0 1-2-35.900A26 26 0 0 1 82 17a20 20 0 0 1 13 41Z" transform="translate(278 44) scale(1.06)"/><path class="gr1" d="M322 96v-10M334 96v-20M346 96v-14M358 96v-26"/></g>
      <text class="pop" x="54" y="224">věci</text><text class="pop" x="238" y="190">brána</text><text class="pop" x="342" y="132">cloud</text></svg></div>
    ${range("t", 10, 35, s.t, `Doma je <b>${s.t} °C</b>`)}
    <p class="cte pevne">Čidlo hlásí teplotu bráně a ta ji pošle do cloudu. ${topi ? "Je zima, <b>topení se samo zapne</b>." : fouka ? "Je horko, <b>větrák se sám roztočí</b>." : "Je příjemně, <b>nic se nezapíná</b>."}</p>`;
}, { t: (s, v) => { s.t = v; } });


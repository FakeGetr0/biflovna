// iPhone: stránka „Nainstalovat Biflovnu“ (dist/www/ios/) a profil, který přidá ikonu na plochu (Instalace/iOS/Biflovna.mobileconfig).
// Adresa se bere z "webUrl" v package.json. Spouští se po build-web.mjs a make_ikony.py (release.mjs to dělá sám).
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./tools.mjs";

const at = (...p) => path.join(ROOT, ...p), pkg = JSON.parse(fs.readFileSync(at("package.json"), "utf8")), URL_APP = pkg.webUrl.replace(/\/?$/, "/");
const icon = fs.readFileSync(at("build/icons/apple-touch-180.png")).toString("base64"), esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Pevná UUID: nový profil nahradí starý (i s adresou), nepřidá druhou ikonu.
const profile = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>PayloadType</key><string>com.apple.webClip.managed</string>
      <key>PayloadVersion</key><integer>1</integer>
      <key>PayloadIdentifier</key><string>cz.biflovna.webclip</string>
      <key>PayloadUUID</key><string>3F2B8C1E-7A4D-4E61-9C0B-B1F10A7A2026</string>
      <key>PayloadDisplayName</key><string>Biflovna</string>
      <key>Label</key><string>Biflovna</string>
      <key>URL</key><string>${esc(URL_APP)}</string>
      <key>Icon</key><data>${icon}</data>
      <key>IsRemovable</key><true/>
      <key>FullScreen</key><true/>
      <key>Precomposed</key><true/>
      <key>IgnoreManifestScope</key><true/>
    </dict>
  </array>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadVersion</key><integer>1</integer>
  <key>PayloadIdentifier</key><string>cz.biflovna.profile</string>
  <key>PayloadUUID</key><string>9D41E7A2-5B3C-4F08-8E2A-B1F10A7A2026</string>
  <key>PayloadDisplayName</key><string>Biflovna</string>
  <key>PayloadOrganization</key><string>Biflovna</string>
  <key>PayloadDescription</key><string>Přidá na plochu ikonu Biflovny, testy a zápisky ke zkouškám. Nic jiného v telefonu nemění a jde kdykoli odebrat v Nastavení, Obecné, VPN a správa zařízení.</string>
  <key>PayloadRemovalDisallowed</key><false/>
</dict>
</plist>
`;
const OUT = at("Instalace", "iOS"), WEB = at("dist", "www", "ios");
for (const d of [OUT, WEB]) { fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "Biflovna.mobileconfig"), profile); }

const i = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, SHARE = i('<path d="M8.5 9.5H7a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 17 9.5h-1.5M12 14V3.5M8.5 7 12 3.5 15.500 7"/>'), DOTS = i('<path d="M6 12h.01M12 12h.01M18 12h.01"/>');
const page = `<!DOCTYPE html>
<html lang="cs"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#090e1d"><meta name="description" content="Jak dostat Biflovnu na plochu iPhonu.">
<title>Biflovna pro iPhone</title>
<link rel="apple-touch-icon" href="../icons/apple-touch-180.png">
<style>${fs.readFileSync(at("assets", "fonts.css"), "utf8")}
:root{--tx:#f1f4fe;--tx2:#c3cbe6;--line:rgba(190,205,255,.16);--ac:#91c1fe}
*{box-sizing:border-box;margin:0}html{color-scheme:dark;background:#090e1d;-webkit-text-size-adjust:100%}
body{font:400 16px/1.5 Inter,system-ui,sans-serif;color:var(--tx);-webkit-font-smoothing:antialiased;padding:calc(env(safe-area-inset-top) + 34px) 0 calc(36px + env(safe-area-inset-bottom))}
body::before{content:"";position:fixed;inset:0;z-index:-1;background:#090e1d url(../obrazy/pozadi-noc-tel.webp) center/cover}
main{max-width:460px;margin:0 auto;padding:0 18px}
.ikona{display:block;width:84px;height:84px;margin-bottom:18px}
h1{font-size:27px;font-weight:600;line-height:1.2;letter-spacing:-.02em}.sub{color:var(--tx2);margin:6px 0 22px}
button{font:inherit;border:0;width:100%}.btn{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:18px;padding:0 18px;color:inherit;text-decoration:none;font-weight:600;transition:transform .12s ease-out}.btn:active{transform:scale(.98)}
.main{background:linear-gradient(135deg,#6ea6ff,#4a5cf0 60%,#7d55ee);color:#fff}
.alt{background:rgba(200,215,255,.1);box-shadow:inset 0 0 0 1px var(--line);font-weight:500}
section{margin:16px 0;padding:18px 18px 8px;border-radius:26px;background:rgba(150,175,255,.1);box-shadow:inset 0 0 0 1px var(--line);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5)}
h2{font-size:17px;font-weight:600;margin:0 0 4px}
ol{list-style:none;padding:0;counter-reset:k}li{counter-increment:k;position:relative;padding:12px 0 12px 32px;border-top:1px solid var(--line);color:var(--tx2)}li:first-child{border-top:0}
li::before{content:counter(k);position:absolute;left:0;top:12px;width:22px;font-weight:600;color:var(--ac);font-variant-numeric:tabular-nums}
b{font-weight:600;color:var(--tx)}svg{width:20px;height:20px;vertical-align:-4px;fill:none;stroke:var(--tx);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.warn{margin:0 0 14px;padding:15px 17px;border-radius:20px;background:rgba(145,193,254,.14);box-shadow:inset 0 0 0 1px rgba(145,193,254,.35)}
.small{color:var(--tx2);font-size:14px;margin-top:22px}.other{display:none}
</style></head>
<body><main>
<img class="ikona" src="../icons/icon-192.png" width="84" height="84" alt="">
<h1>Biflovna pro iPhone</h1>
<p class="sub">Testy a zápisky ke zkouškám. Na ploše jako každá jiná appka, funguje i bez internetu.</p>
<div class="other" id="inapp"><p class="warn"><b>Tady to nepůjde, otevři stránku v Safari.</b> Klepni na ${DOTS} nebo ${SHARE} a vyber Otevřít v Safari. Když to v nabídce není, zkopíruj si adresu.</p><button class="btn main" id="copy">Zkopírovat adresu</button></div>
<div id="ios">
  <a class="btn main" href="Biflovna.mobileconfig">Stáhnout profil</a>
  <section><h2>Co dál</h2>
  <ol>
    <li>Klepni na <b>Povolit</b>, telefon profil stáhne.</li>
    <li>Otevři <b>Nastavení</b>. Nahoře je <b>Profil stažen</b>, klepni na něj.</li>
    <li>Vpravo nahoře <b>Instalovat</b> a kód telefonu. Biflovna je na ploše.</li>
  </ol></section>
  <section><h2>Jde to i bez profilu</h2>
  <ol>
    <li>Otevři <b>Biflovnu</b> tlačítkem dole.</li>
    <li>Klepni na ${SHARE} <b>Sdílet</b> a vyber <b>Přidat na plochu</b>.</li>
  </ol></section>
  <a class="btn alt" href="../">Otevřít Biflovnu</a>
  <p class="small">Poprvé ji z plochy otevři s internetem, chvilku se načítá. Profil přidá jen ikonu a jde kdykoli odebrat v Nastavení, Obecné, VPN a správa zařízení.</p>
</div>
<div class="other" id="other"><p class="sub">Tenhle návod je pro iPhone a iPad. V počítači nebo na Androidu si Biflovnu otevři rovnou.</p><a class="btn main" href="../">Otevřít Biflovnu</a></div>
</main>
<script>
var ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
var app=!/Safari\\//.test(ua)||/CriOS|FxiOS|EdgiOS|OPiOS|Discord|FBAN|FBAV|Instagram/.test(ua),show=ios?app?"inapp":"ios":"other",el=function(x){return document.getElementById(x)};
["ios","inapp","other"].forEach(function(x){el(x).style.display=x===show?"block":"none"});
el("copy").onclick=function(){var b=this,t=location.href;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){b.textContent="Zkopírováno, vlož ji do Safari"},function(){b.textContent=t})};
</script>
</body></html>
`;
fs.writeFileSync(path.join(WEB, "index.html"), page);
console.log(`iPhone: profil a stránka ${URL_APP}ios/`);

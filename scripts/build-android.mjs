// Sestaví Instalace/Android/Biflovna.apk přímo nástroji Android SDK (aapt2, javac, d8, zipalign, apksigner). Bez Gradlu a cizích knihoven, trvá pár vteřin.
// Spuštění: node scripts/build-android.mjs      (napřed build-web.mjs a make_ikony.py)
// Volba --zkouska <soubor.apk> <verze>: jiná verze jinam, pro kontrola-android.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ROOT, T } from "./tools.mjs";

const at = (...p) => path.join(ROOT, ...p), SDK = path.join(T, "android-sdk"), BT = path.join(SDK, "build-tools", "36.0.0"), JAR = path.join(SDK, "platforms", "android-36", "android.jar"), JDK = path.join(T, "jdk", "bin");
const TMP = at("build", process.argv[2] === "--zkouska" ? "android-zkouska" : "android"), OUT = at("Instalace", "Android"), t0 = Date.now();
const CERT = "ea6fea5faf694adca614289f0e90d3c0";                         // začátek otisku podpisu: jiný klíč = na telefonech by nešla aktualizace
const run = (f, a, env) => execFileSync(f, a, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, ...env } });
const test = process.argv[2] === "--zkouska" ? process.argv.slice(3) : null, version = test ? test[1] : JSON.parse(fs.readFileSync(at("package.json"), "utf8")).version, [maj, min, pat] = version.split(".").map(Number);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const keyFile = at("signing", "keystore.properties"); if (!fs.existsSync(keyFile)) throw new Error("Chybí signing/keystore.properties: bez původního klíče se appka přes starou verzi nenainstaluje.");
const ks = Object.fromEntries(fs.readFileSync(keyFile, "utf8").split(/\r?\n/).filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]));

fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(path.join(TMP, "dex"), { recursive: true });
// obrázky aplikace a jednobarevná ikona pro plochy s barevným motivem
fs.cpSync(at("android", "res"), path.join(TMP, "res"), { recursive: true });
for (const [dir, src, name] of [["mipmap-xxxhdpi", "ic_launcher_foreground", "popredi"], ["mipmap-xxhdpi", "ic_launcher", "ic_launcher"]]) { fs.mkdirSync(path.join(TMP, "res", dir), { recursive: true }); fs.copyFileSync(at("build", "icons", "android", dir, src + ".png"), path.join(TMP, "res", dir, name + ".png")); }
const B = fs.readFileSync(at("scripts", "make_ikony.py"), "utf8").match(/^B = "([^"]+)"/m)[1], k = 108 * .6 / 100;
fs.writeFileSync(path.join(TMP, "res", "drawable", "obrys.xml"), `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
  <group android:scaleX="${k}" android:scaleY="${k}" android:translateX="${54 - 51 * k}" android:translateY="${54 - 52 * k}"><path android:strokeColor="#fff" android:strokeWidth="12.5" android:strokeLineJoin="round" android:pathData="${B.replaceAll("38", "43")}"/><path android:fillColor="#fff" android:pathData="M25,25a5.7,5.7 0,0 1,5.7 -5.7H39.5V87l-7.25,-7L25,87z"/></group>
</vector>`);
// stránka bez souborů, které potřebuje jen web
const www = at("dist", "www"), skip = ["icons", "ios", "sw.js", "manifest.webmanifest", "version.json", "subjects.json", ".nojekyll"];
fs.cpSync(www, path.join(TMP, "assets", "www"), { recursive: true, filter: s => !skip.includes(path.relative(www, s).split(path.sep).join("/")) });

run(path.join(BT, "aapt2.exe"), ["compile", "--dir", path.join(TMP, "res"), "-o", path.join(TMP, "res.zip")]);
run(path.join(BT, "aapt2.exe"), ["link", "-I", JAR, "--manifest", at("android", "AndroidManifest.xml"), "--min-sdk-version", "24", "--target-sdk-version", "36", "--version-code", String(maj * 10000 + min * 100 + pat), "--version-name", version,
  "-o", path.join(TMP, "a.apk"), path.join(TMP, "res.zip")]);
run(path.join(JDK, "javac.exe"), ["-source", "8", "-target", "8", "-Xlint:-options", "-encoding", "UTF-8", "-bootclasspath", JAR + ";" + path.join(BT, "core-lambda-stubs.jar"), "-d", path.join(TMP, "classes"), ...walk(at("android", "java"))]);
run(path.join(JDK, "java.exe"), ["-cp", path.join(BT, "lib", "d8.jar"), "com.android.tools.r8.D8", "--release", "--min-api", "24", "--lib", JAR, "--output", path.join(TMP, "dex"), ...walk(path.join(TMP, "classes"))]);
run(path.join(JDK, "jar.exe"), ["-u", "-f", path.join(TMP, "a.apk"), "-M", "-C", path.join(TMP, "dex"), "classes.dex", "-C", TMP, "assets"]);      // ne „aapt2 -A“: na Windows zapíše cesty se zpětnými lomítky
const names = run(path.join(JDK, "jar.exe"), ["-t", "-f", path.join(TMP, "a.apk")]); for (const f of ["assets/www/index.html", "assets/www/obrazy/pozadi-noc-tel.webp", "classes.dex"]) if (!names.split(/\r?\n/).includes(f)) throw new Error("V APK chybí " + f);
run(path.join(BT, "zipalign.exe"), ["-f", "-P", "16", "4", path.join(TMP, "a.apk"), path.join(TMP, "b.apk")]);
fs.mkdirSync(OUT, { recursive: true }); const apk = test ? path.resolve(test[0]) : path.join(OUT, "Biflovna.apk"), signer = path.join(BT, "lib", "apksigner.jar");
run(path.join(JDK, "java.exe"), ["-jar", signer, "sign", "--ks", at("signing", path.basename(ks.storeFile)), "--ks-key-alias", ks.keyAlias, "--ks-pass", "env:BIF_STORE", "--key-pass", "env:BIF_KEY", "--min-sdk-version", "24", "--v4-signing-enabled", "false", "--out", apk, path.join(TMP, "b.apk")], { BIF_STORE: ks.storePassword, BIF_KEY: ks.keyPassword });
const cert = run(path.join(JDK, "java.exe"), ["-jar", signer, "verify", "--print-certs", "--min-sdk-version", "24", apk]).match(/certificate SHA-256 digest: ([0-9a-f]+)/)[1];
if (!cert.startsWith(CERT)) { fs.rmSync(apk); throw new Error("Podpis APK není ten původní: " + cert); }
console.log(`Android ${version}: ${Math.round(fs.statSync(apk).size / 1024)} KB za ${((Date.now() - t0) / 1000).toFixed(1)} s, podpis sedí`);

// Stáhne nástroje pro sestavení a vydání Biflovny do složky _nastroje/ (v gitu není).
// Spuštění (Windows):  node scripts/setup-tools.mjs
// Obsah: uv (Python), JDK 21, Android SDK (platforma 36, build-tools), Inno Setup 6, gh (GitHub CLI), Playwright s jádrem Safari pro kontroly.
//        --telefony  navíc emulátor a Android 14 a 16 pro kontrola-android.mjs (asi 9 GB na disku, potřebuje zapnutou virtualizaci)
// Co už ve složce je, přeskočí. Rust se instaluje zvlášť z rustup.rs (cargo musí být v PATH), kontroly používají Edge z Windows.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { T, ENV } from "./tools.mjs";

const URL = {
  uv: "https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip",
  jdk: "https://api.adoptium.net/v3/binary/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse",
  sdk: "https://dl.google.com/android/repository/commandlinetools-win-17093898_latest.zip",
  inno: "https://github.com/jrsoftware/issrc/releases/download/is-6_7_4/innosetup-6.7.4.exe",
  gh: "https://github.com/cli/cli/releases/download/v2.106.1/gh_2.106.1_windows_amd64.zip",
};
const DL = path.join(T, "_stazene");
fs.mkdirSync(DL, { recursive: true });

async function download(url, file) {
  if (fs.existsSync(file)) return file;
  console.log("  stahuji " + url);
  const r = await fetch(url, { redirect: "follow" });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  fs.writeFileSync(file + ".part", Buffer.from(await r.arrayBuffer()));
  fs.renameSync(file + ".part", file);
  return file;
}
const unzip = (zip, dest) => execFileSync("powershell", ["-NoProfile", "-Command", `Expand-Archive -Force -LiteralPath '${zip}' -DestinationPath '${dest}'`], { stdio: "inherit" });
// zip s jednou horní složkou → obsah té složky do dest
function unzipFlat(zip, dest) {
  const tmp = dest + "._tmp";
  fs.rmSync(tmp, { recursive: true, force: true });
  unzip(zip, tmp);
  const items = fs.readdirSync(tmp);
  const src = items.length === 1 && fs.statSync(path.join(tmp, items[0])).isDirectory() ? path.join(tmp, items[0]) : tmp;
  fs.rmSync(dest, { recursive: true, force: true });
  try { fs.renameSync(src, dest); }
  catch { fs.cpSync(src, dest, { recursive: true }); }   // čerstvě rozbalenou složku může chvíli držet antivir
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
const step = t => console.log(`\n=== ${t} ===`);

step("uv (Python)");
if (!fs.existsSync(path.join(T, "uv", "uv.exe"))) unzip(await download(URL.uv, path.join(DL, "uv.zip")), path.join(T, "uv"));
execFileSync(path.join(T, "uv", "uv.exe"), ["python", "install", "3.13"], { stdio: "inherit", env: ENV });

step("JDK 21");
if (!fs.existsSync(path.join(T, "jdk", "bin", "java.exe"))) unzipFlat(await download(URL.jdk, path.join(DL, "jdk21.zip")), path.join(T, "jdk"));

step("Android SDK");
const sdk = path.join(T, "android-sdk"), sdkm = path.join(sdk, "cmdline-tools", "latest", "bin", "sdkmanager.bat");
if (!fs.existsSync(sdkm)) {
  fs.mkdirSync(path.join(sdk, "cmdline-tools"), { recursive: true });
  unzipFlat(await download(URL.sdk, path.join(DL, "cmdline-tools.zip")), path.join(sdk, "cmdline-tools", "latest"));
}
// nové cmdline-tools mají místo sdkmanageru „Android CLI“ (android.exe); sdkmanager.bat rozdělí „platforms;android-36“ na středníku
const cli = path.join(sdk, "cmdline-tools", "latest", "bin", "android.exe");
if (fs.existsSync(cli))
  execFileSync(cli, ["--no-metrics", `--sdk=${sdk}`, "sdk", "install", "platform-tools", "platforms;android-36", "build-tools;36.0.0"], { stdio: "inherit", env: ENV });
else
  execFileSync("cmd", ["/c", `""${sdkm}" --sdk_root="${sdk}" "platform-tools" "platforms/android-36" "build-tools/36.0.0""`], { input: "y\n".repeat(40), stdio: ["pipe", "inherit", "inherit"], env: ENV, windowsVerbatimArguments: true });

step("Inno Setup 6");
if (!fs.existsSync(path.join(T, "inno", "ISCC.exe"))) {
  const exe = await download(URL.inno, path.join(DL, "innosetup.exe"));
  execFileSync(exe, ["/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/NOICONS", "/CURRENTUSER", `/DIR=${path.join(T, "inno")}`], { stdio: "inherit" });
}

step("GitHub CLI (gh)");
if (!fs.existsSync(path.join(T, "gh", "bin", "gh.exe"))) unzip(await download(URL.gh, path.join(DL, "gh.zip")), path.join(T, "gh"));

step("Playwright a WebKit (kontroly)");
const pw = path.join(T, "pw");
if (!fs.existsSync(path.join(pw, "node_modules", "playwright-core"))) { fs.mkdirSync(pw, { recursive: true }); if (!fs.existsSync(path.join(pw, "package.json"))) fs.writeFileSync(path.join(pw, "package.json"), '{"private":true}'); execFileSync("npm install playwright-core --no-audit --no-fund", { cwd: pw, stdio: "inherit", shell: true }); }
execFileSync(process.execPath, [path.join(pw, "node_modules", "playwright-core", "cli.js"), "install", "webkit"], { cwd: pw, stdio: "inherit", env: { ...ENV, PLAYWRIGHT_BROWSERS_PATH: path.join(pw, "browsers") } });

if (process.argv.includes("--telefony")) {
  step("Virtuální telefony");
  for (const p of ["emulator", "system-images/android-34/default/x86_64", "system-images/android-36/google_apis/x86_64"])
    execFileSync("cmd", ["/c", `""${sdkm}" --sdk_root="${sdk}" ${p}"`], { input: "y\n".repeat(20), stdio: ["pipe", "inherit", "inherit"], env: ENV, windowsVerbatimArguments: true });
}

fs.rmSync(DL, { recursive: true, force: true });
step("Hotovo");
for (const [n, p] of [["uv", "uv/uv.exe"], ["JDK", "jdk/bin/java.exe"], ["sdkmanager", "android-sdk/cmdline-tools/latest/bin/sdkmanager.bat"], ["platforma 36", "android-sdk/platforms/android-36"], ["Inno", "inno/ISCC.exe"], ["gh", "gh/bin/gh.exe"], ["Playwright", "pw/node_modules/playwright-core"], ["telefony (jen s --telefony)", "android-sdk/emulator/emulator.exe"]])
  console.log(`  ${fs.existsSync(path.join(T, p)) ? "OK " : "CHYBÍ"} ${n}`);

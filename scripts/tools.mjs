// Cesty k nástrojům a přihlášení ke GitHubu pro sestavení a vydání. Nástroje leží v _nastroje/ (v gitu nejsou, stáhne je setup-tools.mjs),
// i s vlastní cache, takže se nic nemíchá s jinými projekty.
//
// GitHub: vydává se do repozitáře z "webUrl" v package.json a jen pod účtem, kterému patří. Přihlášení je to, které už má git
// uložené ve správci pověření Windows, znovu se nikam přihlašovat nemusí. Token jde programům jen přes proměnnou prostředí.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const T = path.join(ROOT, "_nastroje");
export const UV = path.join(T, "uv", "uv.exe"), GH = path.join(T, "gh", "bin", "gh.exe"), ISCC = path.join(T, "inno", "ISCC.exe");
export const ENV = {
  ...process.env,
  JAVA_HOME: path.join(T, "jdk"), ANDROID_USER_HOME: path.join(T, "android-home"),
  UV_CACHE_DIR: path.join(T, "uv-cache"), UV_PYTHON_INSTALL_DIR: path.join(T, "python"), UV_TOOL_DIR: path.join(T, "uv-tools"),
  CARGO_TARGET_DIR: path.join(ROOT, "build", "cargo"),
  GH_CONFIG_DIR: path.join(T, "gh-nastaveni"), GH_NO_UPDATE_NOTIFIER: "1", GH_PROMPT_DISABLED: "1", PYTHONIOENCODING: "utf-8",
};
delete ENV.GH_TOKEN; delete ENV.GITHUB_TOKEN;
export const pkg = () => JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
/** Skript v Pythonu z uv: python("scripts/make_ikony.py", "resvg-py", "pillow") */
export const python = (file, ...packages) => [UV, ["run", "--no-project", "--python", "3.13", ...packages.flatMap(p => ["--with", p]), "python", file]];

// ---------- GitHub ----------
export function repo() {                                 // "owner" je v package.json zvlášť: v adrese webu jsou jen malá písmena a správce hesel je rozlišuje
  const { owner, webUrl } = pkg(), name = new URL(webUrl).pathname.split("/").filter(Boolean)[0];
  return { owner, name, full: `${owner}/${name}` };
}
let token = null;
function login() {
  if (token) return token;
  const { owner, full } = repo();
  const out = execFileSync("git", ["credential", "fill"], { input: `protocol=https\nhost=github.com\npath=${full}.git\n\n`, encoding: "utf8", timeout: 15000, windowsHide: true, stdio: ["pipe", "pipe", "ignore"], env: { ...process.env, GCM_INTERACTIVE: "never", GIT_TERMINAL_PROMPT: "0" } });
  token = (out.match(/^password=(.+)$/m) || [])[1]; if (!token) throw new Error(`Git nemá uložené přihlášení účtu ${owner}.`);
  return token;
}
export const gh = (...a) => execFileSync(GH, a, { encoding: "utf8", env: { ...ENV, GH_TOKEN: login() }, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).trim();
/** Pojistka: vydávat jde jen pod účtem, kterému repozitář patří. */
export function assertLogin() {
  const { owner, full } = repo(), who = gh("api", "user", "-q", ".login");
  if (who.toLowerCase() !== owner.toLowerCase()) throw new Error(`Přihlášený účet ${who} nepatří k repozitáři ${full}. Vydání zastaveno.`);
  return { login: who, full };
}
export function gitGh(cwd, ...args) {
  const helper = "!f() { echo username=x-access-token; echo password=$BIFLOVNA_GH_TOKEN; }; f";
  return execFileSync("git", ["-c", "credential.helper=", "-c", "credential.helper=" + helper, ...args],
    { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...ENV, BIFLOVNA_GH_TOKEN: login(), GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" } });
}

/** APK s vyšší verzí (stejný obsah i podpis), aby šlo vyzkoušet aktualizaci v telefonu. */
export function androidTestApk() {
  const f = path.join(ROOT, "_pomocne", "android", "novejsi.apk"); fs.mkdirSync(path.dirname(f), { recursive: true });
  execFileSync(process.execPath, [path.join(ROOT, "scripts", "build-android.mjs"), "--zkouska", f, pkg().version.replace(/\d+$/, "99")], { stdio: "ignore" });
  return f;
}

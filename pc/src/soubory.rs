//! Složka s daty (%LOCALAPPDATA%\Biflovna), ukládání souborů ze stránky, stažení a instalace nové verze.
use std::ffi::c_void;
use std::fs;
use std::os::windows::process::CommandExt;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};
use webview2_com::take_pwstr;
use windows::core::{w, Result, HSTRING, PCWSTR};
use windows::Win32::Foundation::{ERROR_CANCELLED, HWND};
use windows::Win32::Networking::WinHttp::*;
use windows::Win32::Security::Cryptography::*;
use windows::Win32::System::Com::{CoCreateInstance, CLSCTX_INPROC_SERVER};
use windows::Win32::UI::Shell::Common::COMDLG_FILTERSPEC;
use windows::Win32::UI::Shell::{FileSaveDialog, IFileSaveDialog, SIGDN_FILESYSPATH};

const VERSION: &str = env!("BIFLOVNA_VERSION");
const MAX: usize = 100 << 20;

/// BIFLOVNA_DATA = jiná složka (zkoušky, nebo appka na flashce s vlastní historií).
pub fn data_dir() -> &'static PathBuf {
    static DIR: OnceLock<PathBuf> = OnceLock::new();
    DIR.get_or_init(|| {
        let d = std::env::var_os("BIFLOVNA_DATA").map(PathBuf::from).unwrap_or_else(|| std::env::var_os("LOCALAPPDATA").map(PathBuf::from).unwrap_or_else(std::env::temp_dir).join("Biflovna"));
        let _ = fs::create_dir_all(&d);
        d
    })
}
/// FNV-1a, jen na jméno zámku.
pub fn fingerprint(s: &str) -> u64 {
    s.bytes().fold(0xcbf29ce484222325, |h, b| (h ^ b as u64).wrapping_mul(0x100000001b3))
}

// ---------- uložit soubor ze stránky ----------
pub struct Save {
    pub id: u32,
    pub name: String,
    pub data: String,
}
/// Zeptá se, kam soubor uložit, a uloží ho. Vrací odpověď pro stránku.
pub fn save(hwnd: HWND, s: Save) -> String {
    let id = s.id;
    let done = match base64(&s.data) {
        None => Some(false),
        Some(bytes) => match ask(hwnd, &s.name) {
            Ok(path) => Some(fs::write(path, bytes).is_ok()),
            Err(e) if e.code() == ERROR_CANCELLED.to_hresult() => None,
            Err(_) => Some(false),
        },
    };
    match done {
        Some(ok) => crate::web::answer(id, ok),
        None => format!("{{\"id\":{id},\"ok\":false,\"cancel\":true}}"),
    }
}
fn ask(hwnd: HWND, name: &str) -> Result<PathBuf> {
    let name: String = name.chars().map(|c| if "\\/:*?\"<>|".contains(c) || c.is_control() { '-' } else { c }).collect();
    let ext = name.rsplit_once('.').map(|x| x.1).unwrap_or("").to_lowercase();
    let (label, spec) = match ext.as_str() {
        "pdf" => (w!("PDF"), w!("*.pdf")),
        "json" => (w!("Záloha Biflovny"), w!("*.json")),
        _ => (w!("Všechny soubory"), w!("*.*")),
    };
    unsafe {
        let d: IFileSaveDialog = CoCreateInstance(&FileSaveDialog, None, CLSCTX_INPROC_SERVER)?;
        d.SetFileTypes(&[COMDLG_FILTERSPEC { pszName: label, pszSpec: spec }])?;
        d.SetDefaultExtension(&HSTRING::from(&ext))?;
        d.SetFileName(&HSTRING::from(&name))?;
        d.Show(Some(hwnd))?;
        Ok(take_pwstr(d.GetResult()?.GetDisplayName(SIGDN_FILESYSPATH)?).into())
    }
}
fn base64(s: &str) -> Option<Vec<u8>> {
    if s.is_empty() {
        return None;
    }
    unsafe {
        let mut n = 0u32;
        CryptStringToBinaryA(s.as_bytes(), CRYPT_STRING_BASE64, None, &mut n, None, None).ok()?;
        let mut v = vec![0u8; n as usize];
        CryptStringToBinaryA(s.as_bytes(), CRYPT_STRING_BASE64, Some(v.as_mut_ptr()), &mut n, None, None).ok()?;
        v.truncate(n as usize);
        Some(v)
    }
}

// ---------- nová verze ----------
static READY: Mutex<Option<PathBuf>> = Mutex::new(None);
pub fn ready() -> bool {
    READY.lock().is_ok_and(|r| r.is_some())
}
fn nova() -> PathBuf {
    data_dir().join("nova")
}
fn number(v: &str) -> Option<[u32; 3]> {
    let n: Vec<u32> = v.split('.').map(|x| x.parse().ok()).collect::<Option<_>>()?;
    n.try_into().ok()
}

/// Stáhne instalátor nové verze a pustí ho dál, jen když sedí jeho otisk SHA-256 z version.json.
pub fn prepare(url: &str, sha: &str, version: &str) -> bool {
    let newer = matches!((number(version), number(VERSION)), (Some(a), Some(b)) if a > b);
    if !newer || sha.len() != 64 || !url.starts_with("https://github.com/") {
        return false;
    }
    let file = nova().join(format!("Biflovna-{version}.exe"));
    let have = fs::read(&file).is_ok_and(|b| sha256(&b).eq_ignore_ascii_case(sha));
    if !have {
        let Some(bytes) = download(url).filter(|b| sha256(b).eq_ignore_ascii_case(sha)) else { return false };
        let part = file.with_extension("part");
        if fs::create_dir_all(nova()).and_then(|_| fs::write(&part, bytes)).and_then(|_| fs::rename(&part, &file)).is_err() {
            return false;
        }
    }
    READY.lock().map(|mut r| *r = Some(file)).is_ok()
}
/// Spustí stažený instalátor potichu. Ten si počká, až tenhle program skončí.
pub fn install(relaunch: bool) {
    let Some(file) = READY.lock().ok().and_then(|mut r| r.take()) else { return };
    let mut c = std::process::Command::new(file);
    c.args(["/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART"]);
    if !relaunch {
        c.arg("/NORELAUNCH");
    }
    let _ = c.creation_flags(0x0000_0208).spawn(); // DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
}
/// Po startu uklidí instalátory, které už splnily účel.
pub fn clean_old() {
    let Ok(dir) = fs::read_dir(nova()) else { return };
    for f in dir.flatten() {
        let name = f.file_name().to_string_lossy().into_owned();
        let v = name.strip_prefix("Biflovna-").and_then(|n| n.strip_suffix(".exe")).and_then(number);
        if !matches!((v, number(VERSION)), (Some(a), Some(b)) if a > b) {
            let _ = fs::remove_file(f.path());
        }
    }
}

fn sha256(b: &[u8]) -> String {
    let mut h = [0u8; 32];
    if unsafe { BCryptHash(BCRYPT_SHA256_ALG_HANDLE, None, b, &mut h) }.is_err() {
        return String::new();
    }
    h.iter().map(|x| format!("{x:02x}")).collect()
}

struct Net(*mut c_void);
impl Drop for Net {
    fn drop(&mut self) {
        unsafe {
            let _ = WinHttpCloseHandle(self.0);
        }
    }
}
fn net(h: *mut c_void) -> Option<Net> {
    (!h.is_null()).then_some(Net(h))
}
/// GET přes HTTPS; přesměrování na nešifrovanou adresu WinHTTP samo odmítne.
fn download(url: &str) -> Option<Vec<u8>> {
    let rest = url.strip_prefix("https://")?;
    let (host, path) = rest.split_at(rest.find('/')?);
    unsafe {
        let s = net(WinHttpOpen(w!("Biflovna"), WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY, PCWSTR::null(), PCWSTR::null(), 0))?;
        WinHttpSetTimeouts(s.0, 15_000, 15_000, 30_000, 60_000).ok()?;
        let c = net(WinHttpConnect(s.0, &HSTRING::from(host), INTERNET_DEFAULT_HTTPS_PORT, 0))?;
        let r = net(WinHttpOpenRequest(c.0, w!("GET"), &HSTRING::from(path), PCWSTR::null(), PCWSTR::null(), std::ptr::null(), WINHTTP_FLAG_SECURE))?;
        WinHttpSendRequest(r.0, None, None, 0, 0, 0).ok()?;
        WinHttpReceiveResponse(r.0, std::ptr::null_mut()).ok()?;
        let (mut status, mut n) = (0u32, 4u32);
        WinHttpQueryHeaders(r.0, WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER, PCWSTR::null(), Some(&mut status as *mut u32 as _), &mut n, std::ptr::null_mut()).ok()?;
        if status != 200 {
            return None;
        }
        let (mut out, mut buf) = (Vec::new(), vec![0u8; 1 << 16]);
        loop {
            let mut got = 0u32;
            WinHttpReadData(r.0, buf.as_mut_ptr() as _, buf.len() as u32, &mut got).ok()?;
            if got == 0 {
                return Some(out);
            }
            out.extend_from_slice(&buf[..got as usize]);
            if out.len() > MAX {
                return None;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn otisk_a_base64() {
        assert_eq!(sha256(b"abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        assert_eq!(base64("QmlmbG92bmE=").unwrap(), b"Biflovna");
        assert!(base64("").is_none());
        assert!(base64("$$$").is_none());
    }
    #[test]
    fn verze() {
        assert_eq!(number("2.0.1"), Some([2, 0, 1]));
        assert!(number("2.10.0") > number("2.9.9"));
        for bad in ["", "2.0", "2.0.1.1", "2.0.x", "../../x", "2.0.1\\a"] {
            assert_eq!(number(bad), None, "{bad}");
        }
    }
    /// cargo test -- --ignored   (skutečné stažení z GitHubu; adresa a otisk v BIFLOVNA_STAZENI)
    #[test]
    #[ignore]
    fn stazeni() {
        let v = std::env::var("BIFLOVNA_STAZENI").expect("BIFLOVNA_STAZENI=„adresa otisk“");
        let (url, sha) = v.split_once(' ').unwrap();
        let b = download(url).expect("stažení");
        assert_eq!(sha256(&b), sha.to_lowercase());
        assert!(download("https://github.com/404/neni/nic").is_none());
    }
    #[test]
    fn cizi_nabidka_neprojde() {
        let sha = "0".repeat(64);
        assert!(!prepare("https://github.com/x/y", &sha, VERSION)); // stejná verze
        assert!(!prepare("https://github.com/x/y", &sha, "0.0.1")); // starší
        assert!(!prepare("http://github.com/x/y", &sha, "99.0.0")); // nešifrovaně
        assert!(!prepare("https://github.com.evil.cz/x", &sha, "99.0.0")); // cizí server
        assert!(!prepare("https://github.com/x/y", "", "99.0.0")); // bez otisku
    }
}

//! Stránka v okně. Soubory se podávají přímo z exe na https://biflovna.localhost/, nic neběží na síti ani na disku.
//!
//! Zprávy ze stránky jsou text „id\npříkaz\nA\nB“, odpověď je {"id":…,"ok":…}:
//!   save     A = jméno souboru, B = obsah v base64      → zeptá se kam a uloží
//!   prepare  A = adresa instalátoru, B = „otisk verze“  → stáhne na pozadí a ověří
//!   apply                                               → zavře okno, nainstaluje a znovu spustí
//!   look     A = light | dark                           → barva okna podle stránky
//!   velke                                               → načteno, z malého okna velké
//!   ukaz                                                → velká stránka je nakreslená
use crate::{post, soubory};
use std::cell::{Cell, RefCell};
use webview2_com::Microsoft::Web::WebView2::Win32::*;
use webview2_com::*;
use windows::core::{w, Interface, Result, HSTRING, PCWSTR, PWSTR};
use windows::Win32::Foundation::{E_POINTER, HWND, LPARAM, RECT, WPARAM};
use windows::Win32::UI::Shell::{SHCreateMemStream, ShellExecuteW};
use windows::Win32::UI::WindowsAndMessaging::*;

include!(concat!(env!("OUT_DIR"), "/files.rs"));

const ORIGIN: &str = "https://biflovna.localhost/";
// prohlížeč uvnitř nic nestahuje, nehlásí a nedrží procesy navíc
const ARGS: &str = "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection,msImplicitSignin,SpareRendererForSitePerProcess,OptimizationHints,Translate,AutofillServerCommunication \
--disable-background-networking --disable-component-update --disable-domain-reliability --disable-sync --no-pings --no-first-run";

#[derive(Clone)]
struct Web {
    ctl: ICoreWebView2Controller,
    view: ICoreWebView2,
}
thread_local! {
    static WEB: RefCell<Option<Web>> = const { RefCell::new(None) };
    static SHOWN: Cell<bool> = const { Cell::new(true) };
}
fn web() -> Option<Web> {
    WEB.with_borrow(|w| w.clone()) // kopie, aby volání dovnitř WebView2 nedrželo půjčené pole
}

fn text(get: impl FnOnce(*mut PWSTR) -> Result<()>) -> String {
    let mut p = PWSTR::null();
    if get(&mut p).is_ok() { take_pwstr(p) } else { String::new() }
}

pub fn start(hwnd: HWND) {
    WEB.set(None);
    if let Err(e) = unsafe { create(hwnd) } {
        failed(hwnd, &e);
    }
}

fn failed(hwnd: HWND, e: &windows::core::Error) {
    let t = HSTRING::from(format!("Biflovna potřebuje součást Windows jménem Microsoft Edge WebView2 a ta se nespustila.\n\nOtevřít stránku, kde se dá zdarma stáhnout?\n\n{e}"));
    unsafe {
        if MessageBoxW(Some(hwnd), &t, crate::TITLE, MB_YESNO | MB_ICONWARNING) == IDYES {
            open("https://go.microsoft.com/fwlink/p/?LinkId=2124703");
        }
        let _ = PostMessageW(Some(hwnd), WM_CLOSE, WPARAM(0), LPARAM(0));
    }
}

unsafe fn create(hwnd: HWND) -> Result<()> {
    // barva už od prvního okamžiku, jinak WebView2 blikne bíle
    std::env::set_var("WEBVIEW2_DEFAULT_BACKGROUND_COLOR", if crate::light() { "FFF5F6F8" } else { "FF16181C" });
    let o = CoreWebView2EnvironmentOptions::default();
    o.set_additional_browser_arguments(ARGS.into());
    o.set_language("cs".into());
    o.set_is_custom_crash_reporting_enabled(true); // hlášení o pádech se neposílají
    o.set_enable_tracking_prevention(false); // stránka je jen naše
    let o: ICoreWebView2EnvironmentOptions = o.into();
    let done = CreateCoreWebView2EnvironmentCompletedHandler::create(Box::new(move |r, env| {
        let next = r.and_then(|_| env.ok_or_else(|| E_POINTER.into())).and_then(|env: ICoreWebView2Environment| {
            let e = env.clone();
            let ready = CreateCoreWebView2ControllerCompletedHandler::create(Box::new(move |r, ctl| {
                if !IsWindow(Some(hwnd)).as_bool() {
                    return Ok(()); // okno se mezitím zavřelo
                }
                if let Err(x) = r.and_then(|_| ctl.ok_or_else(|| E_POINTER.into())).and_then(|ctl| setup(hwnd, &e, ctl)) {
                    failed(hwnd, &x);
                }
                Ok(())
            }));
            env.CreateCoreWebView2Controller(hwnd, &ready)
        });
        if let Err(x) = next {
            failed(hwnd, &x);
        }
        Ok(())
    }));
    CreateCoreWebView2EnvironmentWithOptions(PCWSTR::null(), &HSTRING::from(soubory::data_dir().as_os_str()), &o, &done)
}

unsafe fn setup(hwnd: HWND, env: &ICoreWebView2Environment, ctl: ICoreWebView2Controller) -> Result<()> {
    let view = ctl.CoreWebView2()?;
    let s = view.Settings()?;
    s.SetAreDevToolsEnabled(false)?;
    s.SetIsStatusBarEnabled(false)?;
    s.SetIsZoomControlEnabled(false)?;
    s.SetIsBuiltInErrorPageEnabled(false)?;
    s.SetAreHostObjectsAllowed(false)?;
    s.SetAreDefaultScriptDialogsEnabled(false)?;
    if let Ok(s) = s.cast::<ICoreWebView2Settings3>() {
        s.SetAreBrowserAcceleratorKeysEnabled(false)?; // F5 nebo Ctrl+P uprostřed testu nic nerozbije
    }
    if let Ok(s) = s.cast::<ICoreWebView2Settings4>() {
        s.SetIsGeneralAutofillEnabled(false)?; // odpovědi do políček nenapovídá
        s.SetIsPasswordAutosaveEnabled(false)?;
    }
    if let Ok(s) = s.cast::<ICoreWebView2Settings5>() {
        s.SetIsPinchZoomEnabled(false)?;
    }
    if let Ok(s) = s.cast::<ICoreWebView2Settings6>() {
        s.SetIsSwipeNavigationEnabled(false)?;
    }
    if let Ok(s) = s.cast::<ICoreWebView2Settings8>() {
        s.SetIsReputationCheckingRequired(false)?;
    }
    if let Ok(c) = ctl.cast::<ICoreWebView2Controller4>() {
        c.SetAllowExternalDrop(false)?;
    }

    let mut t = 0i64;
    view.AddWebResourceRequestedFilter(&HSTRING::from(format!("{ORIGIN}*")), COREWEBVIEW2_WEB_RESOURCE_CONTEXT_ALL)?;
    let e = env.clone();
    view.add_WebResourceRequested(&WebResourceRequestedEventHandler::create(Box::new(move |_, a| {
        let Some(a) = a else { return Ok(()) };
        let req = a.Request()?;
        let url = text(|p| req.Uri(p));
        let path = url.strip_prefix(ORIGIN).unwrap_or("?").split(['?', '#']).next().unwrap_or("");
        let path = if path.is_empty() { "index.html" } else { path };
        let r = match FILES.iter().find(|f| f.0 == path) {
            // malému načítacímu oknu se to řekne rovnou v HTML: velikost okna by stránka mohla změřit moc brzy
            Some((_, mime, bytes)) if path == "index.html" && crate::loading() => {
                let page = String::from_utf8_lossy(bytes).replacen("<html ", "<html class=\"okenko\" ", 1);
                e.CreateWebResourceResponse(SHCreateMemStream(Some(page.as_bytes())).as_ref(), 200, w!("OK"), &HSTRING::from(format!("Content-Type: {mime}\nX-Content-Type-Options: nosniff")))?
            }
            Some((_, mime, bytes)) => e.CreateWebResourceResponse(SHCreateMemStream(Some(bytes)).as_ref(), 200, w!("OK"), &HSTRING::from(format!("Content-Type: {mime}\nX-Content-Type-Options: nosniff")))?,
            None => e.CreateWebResourceResponse(None, 404, w!("Not Found"), w!(""))?,
        };
        a.SetResponse(&r)
    })), &mut t)?;

    // jinam než na vlastní stránku se okno nedostane, odkaz ven otevře prohlížeč
    view.add_NavigationStarting(&NavigationStartingEventHandler::create(Box::new(move |_, a| {
        let Some(a) = a else { return Ok(()) };
        let url = text(|p| a.Uri(p));
        if !url.starts_with(ORIGIN) {
            a.SetCancel(true)?;
            open(&url);
        }
        Ok(())
    })), &mut t)?;
    view.add_NewWindowRequested(&NewWindowRequestedEventHandler::create(Box::new(move |_, a| {
        let Some(a) = a else { return Ok(()) };
        a.SetHandled(true)?;
        open(&text(|p| a.Uri(p)));
        Ok(())
    })), &mut t)?;

    view.add_WebMessageReceived(&WebMessageReceivedEventHandler::create(Box::new(move |_, a| {
        let Some(a) = a else { return Ok(()) };
        if text(|p| a.Source(p)).starts_with(ORIGIN) {
            message(hwnd, &text(|p| a.TryGetWebMessageAsString(p)));
        }
        Ok(())
    })), &mut t)?;

    // pravé tlačítko: jen kopírování a vkládání
    if let Ok(v) = view.cast::<ICoreWebView2_11>() {
        v.add_ContextMenuRequested(&ContextMenuRequestedEventHandler::create(Box::new(move |_, a| {
            let Some(a) = a else { return Ok(()) };
            let items = a.MenuItems()?;
            let mut n = 0;
            items.Count(&mut n)?;
            for i in (0..n).rev() {
                let item = items.GetValueAtIndex(i)?;
                if !["cut", "copy", "paste", "selectAll"].contains(&text(|p| item.Name(p)).as_str()) {
                    items.RemoveValueAtIndex(i)?;
                }
            }
            items.Count(&mut n)?;
            a.SetHandled(n == 0)
        })), &mut t)?;
    }

    // když spadne stránka, načte se znovu; když celé WebView2, založí se nové
    view.add_ProcessFailed(&ProcessFailedEventHandler::create(Box::new(move |v, a| {
        let (Some(v), Some(a)) = (v, a) else { return Ok(()) };
        let mut k = COREWEBVIEW2_PROCESS_FAILED_KIND::default();
        a.ProcessFailedKind(&mut k)?;
        if k == COREWEBVIEW2_PROCESS_FAILED_KIND_BROWSER_PROCESS_EXITED {
            let _ = PostMessageW(Some(hwnd), crate::WM_AGAIN, WPARAM(0), LPARAM(0));
        } else if k == COREWEBVIEW2_PROCESS_FAILED_KIND_RENDER_PROCESS_EXITED {
            return v.Reload();
        }
        Ok(())
    })), &mut t)?;

    WEB.set(Some(Web { ctl: ctl.clone(), view: view.clone() }));
    SHOWN.set(true);
    visible(!IsIconic(hwnd).as_bool()); // okno mohl někdo schovat dřív, než stránka naběhla
    set_background(crate::light());
    resize(hwnd);
    view.Navigate(&HSTRING::from(ORIGIN))?;
    if GetForegroundWindow() == hwnd {
        focus();
    }
    Ok(())
}

fn message(hwnd: HWND, m: &str) {
    let mut p = m.splitn(4, '\n');
    let (Some(id), Some(cmd)) = (p.next().and_then(|i| i.parse::<u32>().ok()), p.next()) else { return };
    let (a, b) = (p.next().unwrap_or(""), p.next().unwrap_or(""));
    let win = hwnd.0 as isize;
    match cmd {
        "save" => post(win, crate::WM_SAVE, soubory::Save { id, name: a.into(), data: b.into() }),
        "prepare" => {
            let (url, (sha, version)) = (a.to_string(), b.split_once(' ').map(|(s, v)| (s.to_string(), v.to_string())).unwrap_or_default());
            std::thread::spawn(move || post(win, crate::WM_REPLY, answer(id, soubory::prepare(&url, &sha, &version))));
        }
        "apply" => {
            let ok = soubory::ready();
            reply(&answer(id, ok));
            if ok {
                unsafe {
                    let _ = PostMessageW(Some(hwnd), crate::WM_APPLY, WPARAM(0), LPARAM(0));
                }
            }
        }
        "look" => crate::set_look(hwnd, a == "light"),
        // až mimo obsluhu zprávy, mění se při tom velikost WebView2
        "velke" | "ukaz" => unsafe {
            let _ = PostMessageW(Some(hwnd), if cmd == "velke" { crate::WM_GROW } else { crate::WM_REVEAL }, WPARAM(0), LPARAM(0));
        },
        _ => {}
    }
}
pub fn answer(id: u32, ok: bool) -> String {
    format!("{{\"id\":{id},\"ok\":{ok}}}")
}
pub fn reply(json: &str) {
    if let Some(w) = web() {
        unsafe {
            let _ = w.view.PostWebMessageAsJson(&HSTRING::from(json));
        }
    }
}

fn open(url: &str) {
    if url.starts_with("https://") {
        unsafe { ShellExecuteW(None, w!("open"), &HSTRING::from(url), None, None, SW_SHOWNORMAL) };
    }
}

pub fn set_background(light: bool) {
    let Some(w) = web() else { return };
    if let Ok(c) = w.ctl.cast::<ICoreWebView2Controller2>() {
        let (r, g, b) = if light { (0xe6, 0xeb, 0xfc) } else { (0x09, 0x0e, 0x1d) };
        unsafe {
            let _ = c.SetDefaultBackgroundColor(COREWEBVIEW2_COLOR { A: 255, R: r, G: g, B: b });
        }
    }
}
pub fn resize(hwnd: HWND) {
    let Some(w) = web() else { return };
    let mut r = RECT::default();
    unsafe {
        let _ = GetClientRect(hwnd, &mut r);
        let _ = w.ctl.SetBounds(r);
    }
}
/// Schované okno nic nekreslí a uvolní paměť, kterou nepotřebuje.
pub fn visible(on: bool) {
    let Some(w) = web() else { return };
    if SHOWN.replace(on) == on {
        return; // zpráva chodí při každé změně velikosti
    }
    unsafe {
        let _ = w.ctl.SetIsVisible(on);
        if let Ok(v) = w.view.cast::<ICoreWebView2_19>() {
            let _ = v.SetMemoryUsageTargetLevel(if on { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL } else { COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW });
        }
    }
}
pub fn moved() {
    if let Some(w) = web() {
        unsafe {
            let _ = w.ctl.NotifyParentWindowPositionChanged();
        }
    }
}
pub fn focus() {
    if let Some(w) = web() {
        unsafe {
            let _ = w.ctl.MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
        }
    }
}
pub fn close() {
    if let Some(w) = WEB.take() {
        unsafe {
            let _ = w.ctl.Close();
        }
    }
}

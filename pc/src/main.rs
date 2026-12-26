//! Okno Biflovny pro Windows: jedno exe, stránka je uvnitř a kreslí ji WebView2, které je součástí Windows.
//! main.rs = okno a jeho zprávy, web.rs = stránka v něm, soubory.rs = složka s daty, ukládání a nová verze.
#![windows_subsystem = "windows"]

mod soubory;
mod web;

use std::cell::{Cell, RefCell};
use std::time::Duration;
use windows::core::{w, Result, HSTRING, PCWSTR};
use windows::Win32::Foundation::*;
use windows::Win32::Graphics::Dwm::*;
use windows::Win32::Graphics::Gdi::*;
use windows::Win32::System::Com::{CoInitializeEx, COINIT_APARTMENTTHREADED, COINIT_DISABLE_OLE1DDE};
use windows::Win32::System::LibraryLoader::GetModuleHandleW;
use windows::Win32::System::Threading::CreateMutexW;
use windows::Win32::UI::HiDpi::{GetDpiForWindow, GetSystemMetricsForDpi};
use windows::Win32::UI::WindowsAndMessaging::*;

pub const TITLE: PCWSTR = w!("Biflovna");
const CLASS: PCWSTR = w!("Biflovna.Okno");
const SIZE: (i32, i32) = (1240, 860);
const MIN: (i32, i32) = (380, 560);

const WM_SHOW: u32 = WM_APP + 1; // appku někdo spustil podruhé
pub const WM_SAVE: u32 = WM_APP + 2; // lParam = Box<soubory::Save>, dialog se otevírá až mimo obsluhu WebView2
pub const WM_REPLY: u32 = WM_APP + 3; // lParam = Box<String>, odpověď stránce z jiného vlákna
pub const WM_APPLY: u32 = WM_APP + 4; // zavřít a nainstalovat staženou verzi
pub const WM_AGAIN: u32 = WM_APP + 5; // WebView2 spadlo, založit znovu

thread_local! {
    static LIGHT: Cell<bool> = const { Cell::new(false) };
    static RELAUNCH: Cell<bool> = const { Cell::new(false) };
    static INSTALL: Cell<bool> = const { Cell::new(true) };   // při vypínání Windows se nic nespouští
    static SAVED: RefCell<String> = const { RefCell::new(String::new()) };
}

pub fn post<T>(hwnd: isize, msg: u32, data: T) {
    let p = Box::into_raw(Box::new(data));
    if unsafe { PostMessageW(Some(HWND(hwnd as _)), msg, WPARAM(0), LPARAM(p as isize)) }.is_err() {
        drop(unsafe { Box::from_raw(p) });
    }
}
unsafe fn take<T>(l: LPARAM) -> Box<T> {
    Box::from_raw(l.0 as *mut T)
}

/// Pozadí okna a stránky (černé, nebo bílé podle nastavení v appce).
pub fn light() -> bool {
    LIGHT.get()
}
fn colors() -> (COLORREF, COLORREF) {
    if light() { (COLORREF(0x00F6F9FA), COLORREF(0x000E1417)) } else { (COLORREF(0), COLORREF(0x00B9C6CE)) } // 0x00BBGGRR
}
/// Lišta okna ve stejné barvě jako stránka. Na Windows 10 aspoň tmavá.
pub fn set_look(hwnd: HWND, l: bool) {
    LIGHT.set(l);
    let (bg, tx) = colors();
    let set = |a: DWMWINDOWATTRIBUTE, v: u32| unsafe {
        let _ = DwmSetWindowAttribute(hwnd, a, &v as *const u32 as _, 4);
    };
    set(DWMWA_USE_IMMERSIVE_DARK_MODE, !l as u32);
    set(DWMWA_CAPTION_COLOR, bg.0);
    set(DWMWA_TEXT_COLOR, tx.0);
    set(DWMWA_BORDER_COLOR, if l { 0x00D4DEE2 } else { 0x00262C2F });
    web::set_background(l);
    unsafe {
        let _ = InvalidateRect(Some(hwnd), None, true);
    }
}

// ---------- poloha okna: „x y w h zvětšené světlé" ----------
fn save_place(hwnd: HWND) {
    let mut p = WINDOWPLACEMENT { length: size_of::<WINDOWPLACEMENT>() as u32, ..Default::default() };
    if unsafe { GetWindowPlacement(hwnd, &mut p) }.is_err() {
        return;
    }
    let r = p.rcNormalPosition;
    let max = p.showCmd == SW_SHOWMAXIMIZED.0 as u32 || p.flags.contains(WPF_RESTORETOMAXIMIZED);
    let s = format!("{} {} {} {} {} {}", r.left, r.top, r.right - r.left, r.bottom - r.top, max as i32, light() as i32);
    if SAVED.with_borrow(|o| *o != s) {
        let _ = std::fs::write(soubory::data_dir().join("okno.txt"), &s);
        SAVED.set(s);
    }
}
fn read_place() -> Option<[i32; 6]> {
    let s = std::fs::read_to_string(soubory::data_dir().join("okno.txt")).ok()?;
    let n: Vec<i32> = s.split_whitespace().map_while(|x| x.parse().ok()).collect();
    n.try_into().ok()
}
fn place(hwnd: HWND, saved: Option<[i32; 6]>) {
    unsafe {
        let dpi = GetDpiForWindow(hwnd).max(96) as i32;
        if let Some([x, y, w, h, max, _]) = saved {
            let r = RECT { left: x, top: y, right: x.saturating_add(w), bottom: y.saturating_add(h) };
            if w >= MIN.0 / 2 && h >= MIN.1 / 2 && !MonitorFromRect(&r, MONITOR_DEFAULTTONULL).is_invalid() {
                let show = if max == 1 { SW_SHOWMAXIMIZED } else { SW_SHOWNORMAL };
                let p = WINDOWPLACEMENT { length: size_of::<WINDOWPLACEMENT>() as u32, showCmd: show.0 as u32, rcNormalPosition: r, ..Default::default() };
                if SetWindowPlacement(hwnd, &p).is_ok() {
                    return;
                }
            }
        }
        let mut m = MONITORINFO { cbSize: size_of::<MONITORINFO>() as u32, ..Default::default() };
        let mut pt = POINT::default();
        let _ = GetCursorPos(&mut pt);
        let _ = GetMonitorInfoW(MonitorFromPoint(pt, MONITOR_DEFAULTTOPRIMARY), &mut m);
        let (l, t) = (m.rcWork.left, m.rcWork.top);
        let (sw, sh) = (m.rcWork.right - l, m.rcWork.bottom - t);
        let (w, h) = ((SIZE.0 * dpi / 96).min(sw * 94 / 100), (SIZE.1 * dpi / 96).min(sh * 94 / 100));
        let _ = SetWindowPos(hwnd, None, l + (sw - w) / 2, t + (sh - h) / 2, w, h, SWP_NOZORDER | SWP_NOACTIVATE);
        let _ = ShowWindow(hwnd, SW_SHOWNORMAL);
    }
}

/// Jen jedno okno: druhé spuštění ukáže to první. Když se první zrovna zavírá, chvíli se počká.
fn only_one() -> bool {
    let name = HSTRING::from(format!("Local\\Biflovna-{:016x}", soubory::fingerprint(&soubory::data_dir().to_string_lossy().to_lowercase())));
    for _ in 0..40 {
        unsafe {
            let m = CreateMutexW(None, false, &name);
            if GetLastError() != ERROR_ALREADY_EXISTS {
                return true; // zámek drží až do konce programu
            }
            if let Ok(m) = m {
                let _ = CloseHandle(m);
            }
            if let Ok(h) = FindWindowW(CLASS, None) {
                if IsWindowVisible(h).as_bool() {
                    let mut pid = 0;
                    GetWindowThreadProcessId(h, Some(&mut pid));
                    let _ = AllowSetForegroundWindow(pid);
                    let _ = PostMessageW(Some(h), WM_SHOW, WPARAM(0), LPARAM(0));
                    return false;
                }
            }
        }
        std::thread::sleep(Duration::from_millis(100));
    }
    true
}

unsafe extern "system" fn wndproc(hwnd: HWND, msg: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
    match msg {
        WM_SIZE => match wp.0 as u32 {
            SIZE_MINIMIZED => web::visible(false),
            _ => {
                web::resize(hwnd);
                web::visible(true);
            }
        },
        WM_MOVE => web::moved(),
        WM_SETFOCUS => web::focus(),
        WM_GETMINMAXINFO => {
            let dpi = GetDpiForWindow(hwnd).max(96) as i32;
            let i = &mut *(lp.0 as *mut MINMAXINFO);
            i.ptMinTrackSize = POINT { x: MIN.0 * dpi / 96, y: MIN.1 * dpi / 96 };
        }
        WM_DPICHANGED => {
            let r = &*(lp.0 as *const RECT);
            let _ = SetWindowPos(hwnd, None, r.left, r.top, r.right - r.left, r.bottom - r.top, SWP_NOZORDER | SWP_NOACTIVATE);
        }
        WM_ERASEBKGND => {
            let (dc, mut r) = (HDC(wp.0 as _), RECT::default());
            let _ = GetClientRect(hwnd, &mut r);
            SetDCBrushColor(dc, colors().0);
            FillRect(dc, &r, HBRUSH(GetStockObject(DC_BRUSH).0));
            return LRESULT(1);
        }
        WM_SHOW => {
            if IsIconic(hwnd).as_bool() {
                let _ = ShowWindow(hwnd, SW_RESTORE);
            }
            let _ = SetForegroundWindow(hwnd);
        }
        WM_SAVE => web::reply(&soubory::save(hwnd, *take::<soubory::Save>(lp))),
        WM_REPLY => web::reply(&take::<String>(lp)),
        WM_AGAIN => web::start(hwnd),
        WM_APPLY => {
            RELAUNCH.set(true);
            return wndproc(hwnd, WM_CLOSE, WPARAM(0), LPARAM(0));
        }
        WM_CLOSE => {
            save_place(hwnd);
            let _ = ShowWindow(hwnd, SW_HIDE);
            web::close();
            let _ = DestroyWindow(hwnd);
        }
        WM_ENDSESSION if wp.0 != 0 => {
            INSTALL.set(false);
            save_place(hwnd);
            web::close();
        }
        WM_DESTROY => PostQuitMessage(0),
        _ => return DefWindowProcW(hwnd, msg, wp, lp),
    }
    LRESULT(0)
}

fn run() -> Result<()> {
    unsafe {
        CoInitializeEx(None, COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE).ok()?;
        let inst: HINSTANCE = GetModuleHandleW(None)?.into();
        let saved = read_place();
        LIGHT.set(saved.is_some_and(|s| s[5] == 1));

        let icon = |n| LoadImageW(Some(inst), PCWSTR(1 as _), IMAGE_ICON, GetSystemMetricsForDpi(n, 96), GetSystemMetricsForDpi(n, 96), LR_DEFAULTCOLOR).map(|h| HICON(h.0)).unwrap_or_default();
        let class = WNDCLASSEXW {
            cbSize: size_of::<WNDCLASSEXW>() as u32,
            lpfnWndProc: Some(wndproc),
            hInstance: inst,
            hIcon: icon(SM_CXICON),
            hIconSm: icon(SM_CXSMICON),
            hCursor: LoadCursorW(None, IDC_ARROW)?,
            lpszClassName: CLASS,
            ..Default::default()
        };
        RegisterClassExW(&class);
        let hwnd = CreateWindowExW(WINDOW_EX_STYLE(0), CLASS, TITLE, WS_OVERLAPPEDWINDOW | WS_CLIPCHILDREN, CW_USEDEFAULT, CW_USEDEFAULT, SIZE.0, SIZE.1, None, None, Some(inst), None)?;
        // ostrá ikona i na displeji s větším měřítkem
        let dpi = GetDpiForWindow(hwnd);
        for (kind, n) in [(ICON_SMALL, SM_CXSMICON), (ICON_BIG, SM_CXICON)] {
            let s = GetSystemMetricsForDpi(n, dpi);
            if let Ok(h) = LoadImageW(Some(inst), PCWSTR(1 as _), IMAGE_ICON, s, s, LR_DEFAULTCOLOR) {
                SendMessageW(hwnd, WM_SETICON, Some(WPARAM(kind as usize)), Some(LPARAM(h.0 as isize)));
            }
        }
        web::start(hwnd); // rozjede se vedle, okno je mezitím hned vidět
        set_look(hwnd, light());
        place(hwnd, saved);

        let mut m = MSG::default();
        while GetMessageW(&mut m, None, 0, 0).0 > 0 {
            let _ = TranslateMessage(&m);
            DispatchMessageW(&m);
        }
    }
    Ok(())
}

fn main() {
    if !only_one() {
        return;
    }
    std::thread::spawn(soubory::clean_old);
    if let Err(e) = run() {
        unsafe { MessageBoxW(None, &HSTRING::from(format!("Biflovnu se nepodařilo spustit.\n\n{e}")), TITLE, MB_ICONERROR) };
    }
    // stažená nová verze se nainstaluje, až když je okno zavřené
    if INSTALL.get() {
        soubory::install(RELAUNCH.get());
    }
}

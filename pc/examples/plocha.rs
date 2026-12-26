//! Pomocník pro zkoušky: spouští programy na skryté ploše Windows, takže se na obrazovce nic neukáže.
//! Příkazy čte ze vstupu (jeden na řádek, části oddělené tabulátorem), na každý odpoví jedním řádkem JSON:
//!   start <exe> [argumenty…]      → {"pid":…,"t":čas startu v ms}
//!   okna                          → seznam oken na té ploše
//!   deti <hwnd>                   → prvky uvnitř okna
//!   snimek <hwnd> <soubor.bmp>    → vyfotí okno
//!   zprava <hwnd> <msg> <wp> <lp> → pošle zprávu a počká na ni
//!   text <hwnd> <text>            → napíše text do prvku
//!   pamet <pid>                   → paměť procesu a všech jeho potomků
//!   konec
use std::io::{BufRead, Write};
use windows::core::{BOOL, HSTRING, PWSTR};
use windows::Win32::Foundation::*;
use windows::Win32::Graphics::Gdi::*;
use windows::Win32::Storage::Xps::{PrintWindow, PRINT_WINDOW_FLAGS};
use windows::Win32::System::Diagnostics::ToolHelp::*;
use windows::Win32::System::ProcessStatus::*;
use windows::Win32::System::StationsAndDesktops::*;
use windows::Win32::System::Threading::*;
use windows::Win32::UI::HiDpi::*;
use windows::Win32::UI::WindowsAndMessaging::*;

fn js(s: &str) -> String {
    let mut o = String::from("\"");
    for c in s.chars() {
        match c {
            '"' | '\\' => { o.push('\\'); o.push(c) }
            c if (c as u32) < 32 => o += &format!("\\u{:04x}", c as u32),
            c => o.push(c),
        }
    }
    o + "\""
}
unsafe extern "system" fn collect(h: HWND, l: LPARAM) -> BOOL {
    (*(l.0 as *mut Vec<HWND>)).push(h);
    true.into()
}
unsafe fn describe(h: HWND) -> String {
    let (mut c, mut t, mut r, mut pid) = ([0u16; 256], [0u16; 512], RECT::default(), 0u32);
    let n = GetClassNameW(h, &mut c) as usize;
    let mut len = 0usize;
    let ok = SendMessageTimeoutW(h, WM_GETTEXT, WPARAM(t.len()), LPARAM(t.as_mut_ptr() as isize), SMTO_ABORTIFHUNG, 500, Some(&mut len));
    if ok.0 == 0 { len = 0 }
    let _ = GetWindowRect(h, &mut r);
    GetWindowThreadProcessId(h, Some(&mut pid));
    format!("{{\"hwnd\":{},\"pid\":{pid},\"id\":{},\"class\":{},\"title\":{},\"x\":{},\"y\":{},\"w\":{},\"h\":{},\"visible\":{},\"enabled\":{},\"zoomed\":{},\"min\":{},\"dpi\":{}}}",
        h.0 as isize, GetDlgCtrlID(h), js(&String::from_utf16_lossy(&c[..n])), js(&String::from_utf16_lossy(&t[..len.min(511)])), r.left, r.top, r.right - r.left, r.bottom - r.top,
        IsWindowVisible(h).as_bool(), windows::Win32::UI::Input::KeyboardAndMouse::IsWindowEnabled(h).as_bool(), IsZoomed(h).as_bool(), IsIconic(h).as_bool(), GetDpiForWindow(h))
}
unsafe fn shot(h: HWND, file: &str) -> windows::core::Result<String> {
    let mut r = RECT::default();
    GetWindowRect(h, &mut r)?;
    let (w, hh) = (r.right - r.left, r.bottom - r.top);
    let dc = GetDC(None);
    let (mem, bmp) = (CreateCompatibleDC(Some(dc)), CreateCompatibleBitmap(dc, w, hh));
    let old = SelectObject(mem, bmp.into());
    let ok = PrintWindow(h, mem, PRINT_WINDOW_FLAGS(2)).as_bool();
    let mut bi = BITMAPINFO { bmiHeader: BITMAPINFOHEADER { biSize: 40, biWidth: w, biHeight: -hh, biPlanes: 1, biBitCount: 32, ..Default::default() }, ..Default::default() };
    let mut px = vec![0u8; (w * hh * 4) as usize];
    SelectObject(mem, old);
    GetDIBits(mem, bmp, 0, hh as u32, Some(px.as_mut_ptr() as _), &mut bi, DIB_RGB_COLORS);
    let _ = (DeleteObject(bmp.into()), DeleteDC(mem), ReleaseDC(None, dc));
    let mut out = Vec::with_capacity(54 + px.len());
    out.extend_from_slice(b"BM");
    for v in [54 + px.len() as u32, 0, 54, 40, w as u32, (-hh) as u32, 1 | 32 << 16, 0, px.len() as u32, 0, 0, 0, 0] { out.extend_from_slice(&v.to_le_bytes()) }
    out.extend_from_slice(&px);
    Ok(format!("{{\"ok\":{},\"w\":{w},\"h\":{hh}}}", ok && std::fs::write(file, out).is_ok()))
}
unsafe fn memory(root: u32) -> String {
    let snap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0).unwrap();
    let mut e = PROCESSENTRY32W { dwSize: size_of::<PROCESSENTRY32W>() as u32, ..Default::default() };
    let mut all = vec![];
    let mut ok = Process32FirstW(snap, &mut e).is_ok();
    while ok { all.push((e.th32ProcessID, e.th32ParentProcessID)); ok = Process32NextW(snap, &mut e).is_ok(); }
    let _ = CloseHandle(snap);
    let mut tree = vec![root];
    let mut i = 0;
    while i < tree.len() { for (p, pp) in &all { if *pp == tree[i] && !tree.contains(p) { tree.push(*p) } } i += 1; }
    let (mut private, mut ws) = (0usize, 0usize);
    for p in &tree {
        if let Ok(h) = OpenProcess(PROCESS_QUERY_INFORMATION | PROCESS_VM_READ, false, *p) {
            let mut m = PROCESS_MEMORY_COUNTERS_EX2 { cb: size_of::<PROCESS_MEMORY_COUNTERS_EX2>() as u32, ..Default::default() };
            if GetProcessMemoryInfo(h, &mut m as *mut _ as _, m.cb).is_ok() { private += m.PrivateWorkingSetSize; ws += m.WorkingSetSize }
            let _ = CloseHandle(h);
        }
    }
    format!("{{\"processes\":{},\"private\":{private},\"ws\":{ws}}}", tree.len())
}

fn main() {
    unsafe {
        let _ = SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
        let name = std::env::args().nth(1).unwrap_or("BiflovnaZkouska".into());
        let desk = CreateDesktopW(&HSTRING::from(&name), None, None, DESKTOP_CONTROL_FLAGS(0), 0x10000000, None).expect("skrytá plocha");
        SetThreadDesktop(desk).expect("přepnutí na skrytou plochu");
        let out = std::io::stdout();
        let say = |s: String| { let mut o = out.lock(); let _ = writeln!(o, "{s}"); let _ = o.flush(); };
        say("{\"ready\":true}".into());
        let mut pids = vec![];
        for line in std::io::stdin().lock().lines().map_while(|l| l.ok()) {
            let a: Vec<&str> = line.split('\t').collect();
            let h = || HWND(a[1].parse::<isize>().unwrap_or(0) as _);
            let n = |i: usize| a[i].parse::<isize>().unwrap_or(0);
            say(match a[0] {
                "start" => {
                    let mut cmd: Vec<u16> = a[1..].iter().map(|x| format!("\"{x}\"")).collect::<Vec<_>>().join(" ").encode_utf16().chain([0]).collect();
                    let mut d: Vec<u16> = name.encode_utf16().chain([0]).collect();
                    let si = STARTUPINFOW { cb: size_of::<STARTUPINFOW>() as u32, lpDesktop: PWSTR(d.as_mut_ptr()), ..Default::default() };
                    let mut pi = PROCESS_INFORMATION::default();
                    match CreateProcessW(None, Some(PWSTR(cmd.as_mut_ptr())), None, None, false, PROCESS_CREATION_FLAGS(0), None, None, &si, &mut pi) {
                        Ok(_) => {
                            let t = std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs_f64() * 1000.0;
                            let _ = CloseHandle(pi.hThread);
                            pids.push(pi.hProcess);
                            format!("{{\"pid\":{},\"t\":{t:.1}}}", pi.dwProcessId)
                        }
                        Err(e) => format!("{{\"error\":{}}}", js(&e.to_string())),
                    }
                }
                "okna" | "deti" => {
                    let mut v: Vec<HWND> = vec![];
                    let p = LPARAM(&mut v as *mut _ as isize);
                    if a[0] == "okna" { let _ = EnumDesktopWindows(Some(desk), Some(collect), p); } else { let _ = EnumChildWindows(Some(h()), Some(collect), p); }
                    format!("[{}]", v.into_iter().map(|h| describe(h)).collect::<Vec<_>>().join(","))
                }
                "snimek" => shot(h(), a[2]).unwrap_or_else(|e| format!("{{\"ok\":false,\"error\":{}}}", js(&e.to_string()))),
                "zprava" => { let mut r = 0; SendMessageTimeoutW(h(), n(2) as u32, WPARAM(n(3) as usize), LPARAM(n(4)), SMTO_ABORTIFHUNG, 5000, Some(&mut r)); format!("{{\"r\":{r}}}") }
                "posli" => format!("{{\"ok\":{}}}", PostMessageW(Some(h()), n(2) as u32, WPARAM(n(3) as usize), LPARAM(n(4))).is_ok()),
                "velikost" => format!("{{\"ok\":{}}}", SetWindowPos(h(), None, n(2) as i32, n(3) as i32, n(4) as i32, n(5) as i32, SWP_NOZORDER | SWP_NOACTIVATE).is_ok()),
                "stav" => format!("{{\"ok\":{}}}", ShowWindow(h(), SHOW_WINDOW_CMD(n(2) as i32)).as_bool()),
                "text" => { let t = HSTRING::from(a[2]); let mut r = 0; SendMessageTimeoutW(h(), WM_SETTEXT, WPARAM(0), LPARAM(t.as_ptr() as isize), SMTO_ABORTIFHUNG, 3000, Some(&mut r)); format!("{{\"r\":{r}}}") }
                "pamet" => memory(n(1) as u32),
                "zije" => { let alive = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SYNCHRONIZE, false, n(1) as u32).map(|p| { let w = WaitForSingleObject(p, 0) == WAIT_TIMEOUT; let _ = CloseHandle(p); w }).unwrap_or(false); format!("{{\"alive\":{alive}}}") }
                "konec" => break,
                x => format!("{{\"error\":{}}}", js(&format!("neznámý příkaz {x}"))),
            });
        }
        for p in pids { let _ = TerminateProcess(p, 0); let _ = CloseHandle(p); }
        let _ = CloseDesktop(desk);
    }
}

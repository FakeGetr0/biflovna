//! Náhrady pro zkoušky. Pod jménem Biflovna.exe hraje starou verzi 1.x: drží knihovnu ze složky _internal, spustí instalátor
//! se stejnými přepínači jako ona a až za chvíli skončí. Pod jiným jménem hraje instalátor: jen zapíše, s čím ho okno spustilo.
use std::process::Command;
use std::time::Duration;
use windows::core::HSTRING;
use windows::Win32::System::LibraryLoader::LoadLibraryW;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let me = std::env::current_exe().unwrap();
    if me.file_name().is_some_and(|n| n.eq_ignore_ascii_case("Biflovna.exe")) {
        let dll = me.with_file_name("_internal").join("drzena.dll");
        let held = unsafe { LoadLibraryW(&HSTRING::from(dll.as_os_str())) };
        let _ = std::fs::write(me.with_file_name("_internal").join("stav.txt"), format!("{}", held.is_ok()));
        let _ = Command::new(&args[0]).args(["/VERYSILENT", "/SUPPRESSMSGBOXES", "/NORESTART", "/CLOSEAPPLICATIONS"]).spawn();
        std::thread::sleep(Duration::from_millis(1800));
        return;
    }
    let _ = std::fs::write(me.with_file_name("spusteno.txt"), args.join(" "));
}

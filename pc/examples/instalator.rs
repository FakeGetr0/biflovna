//! Náhrada instalátoru pro zkoušky: jen zapíše, s čím ho okno spustilo.
fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let _ = std::fs::write(std::env::current_exe().unwrap().with_file_name("spusteno.txt"), args.join(" "));
}

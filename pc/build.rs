// Přibalí do exe stránku z ../dist/www (bez souborů, které potřebuje jen web), ikonu, manifest a číslo verze.
use std::{env, fs, path::{Path, PathBuf}};

fn walk(dir: &Path, base: &Path, out: &mut Vec<(String, PathBuf)>) {
    let mut entries: Vec<_> = fs::read_dir(dir).unwrap_or_else(|_| panic!("chybí {} – nejdřív node scripts/build-web.mjs", dir.display())).map(|e| e.unwrap().path()).collect();
    entries.sort();
    for p in entries {
        let rel = p.strip_prefix(base).unwrap().to_string_lossy().replace('\\', "/");
        if ["icons", "ios", "sw.js", "manifest.webmanifest", "version.json", "subjects.json", ".nojekyll"].contains(&rel.as_str()) { continue; }
        if p.is_dir() { walk(&p, base, out) } else { out.push((rel, p)) }
    }
}

fn main() {
    let out = PathBuf::from(env::var("OUT_DIR").unwrap());
    let www = fs::canonicalize("../dist/www").expect("chybí ../dist/www – nejdřív node scripts/build-web.mjs");
    let mut files = Vec::new();
    walk(&www, &www, &mut files);
    let mut code = String::from("pub static FILES: &[(&str, &str, &[u8])] = &[\n");
    for (rel, path) in &files {
        let mime = match rel.rsplit('.').next().unwrap_or("") {
            "html" => "text/html; charset=utf-8", "js" => "text/javascript; charset=utf-8", "webp" => "image/webp", "png" => "image/png", "svg" => "image/svg+xml",
            e => panic!("neznámý druh souboru .{e}: {rel}"),
        };
        code += &format!("  ({rel:?}, {mime:?}, include_bytes!({:?})),\n", path.to_string_lossy());
    }
    code += "];\n";
    fs::write(out.join("files.rs"), code).unwrap();

    let pkg = fs::read_to_string("../package.json").unwrap();
    let version = pkg.split("\"version\"").nth(1).and_then(|s| s.split('"').nth(1)).expect("verze v package.json").to_string();
    println!("cargo:rustc-env=BIFLOVNA_VERSION={version}");
    let four = version.replace('.', ",") + ",0";
    let p = |f: &str| fs::canonicalize(f).unwrap().to_string_lossy().trim_start_matches(r"\\?\").replace('\\', "\\\\");
    let rc = format!(r#"#pragma code_page(65001)
1 ICON "{icon}"
1 24 "{manifest}"
1 VERSIONINFO
FILEVERSION {four}
PRODUCTVERSION {four}
FILEOS 0x40004
FILETYPE 0x1
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "040504b0"
    BEGIN
      VALUE "FileDescription", "Biflovna"
      VALUE "ProductName", "Biflovna"
      VALUE "CompanyName", "Biflovna"
      VALUE "OriginalFilename", "Biflovna.exe"
      VALUE "FileVersion", "{version}"
      VALUE "ProductVersion", "{version}"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x0405, 1200
  END
END
"#, icon = p("../build/icons/icon.ico"), manifest = p("biflovna.manifest"));
    let rc_file = out.join("biflovna.rc");
    fs::write(&rc_file, rc).unwrap();
    embed_resource::compile(&rc_file, embed_resource::NONE).manifest_required().unwrap();
    for f in ["../dist/www", "../package.json", "../build/icons/icon.ico", "biflovna.manifest", "build.rs"] { println!("cargo:rerun-if-changed={f}"); }
}

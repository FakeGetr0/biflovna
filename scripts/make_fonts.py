"""Vyrobí písma aplikace: assets/fonts.css (obrazovka) a assets/pdf-fonts.js (export do PDF).

Inter (text) + IBM Plex Mono (kód a dvojková čísla) + pár značek logiky z Noto Sans Math. Vše licence OFL (assets/OFL.txt).
Bere jen znaky, které aplikace a předměty opravdu používají. Spusť po přidání neobvyklých znaků:
  uv run --no-project --python 3.13 --with fonttools --with brotli python scripts/make_fonts.py
Originály stáhne jednou do _pomocne/pisma/ (v gitu nejsou).
"""
import base64
import copy
import io
import pathlib
import string
import tempfile
import urllib.request
import sys

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.varLib import instancer

sys.stdout.reconfigure(encoding="utf-8")
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_pomocne" / "pisma"
BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
FILES = {
    "inter.ttf": "inter/Inter%5Bopsz,wght%5D.ttf",
    "OFL-inter.txt": "inter/OFL.txt",
    "mono.ttf": "ibmplexmono/IBMPlexMono-Regular.ttf",
    "mono-b.ttf": "ibmplexmono/IBMPlexMono-SemiBold.ttf",
    "OFL-plex.txt": "ibmplexsans/OFL.txt",
    "OFL-noto.txt": "notosansmath/OFL.txt",
    "math.ttf": "notosansmath/NotoSansMath-Regular.ttf",
}
SRC.mkdir(parents=True, exist_ok=True)
for name, url in FILES.items():
    if not (SRC / name).exists():
        urllib.request.urlretrieve(BASE + url, SRC / name)

CZ = "áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽäöüľĺŕôÄÖÜß„“”‚‘’–—…·×÷−±°§€•/\u00a0"
LOGIC = "∧∨¬⊕→⇒↔⇔↑↓←≈≠≤≥≡∈√∞Σαβμ½"
src_files = [*(ROOT / "src" / "subjects").glob("*.js"), *(ROOT / "src").rglob("*.js"), ROOT / "src" / "index.html"]
text = string.printable + CZ + LOGIC + "".join(p.read_text(encoding="utf-8") for p in src_files)
wanted = {ord(c) for c in text if ord(c) >= 32 and ord(c) != 0xFEFF}


def cut(font: TTFont, codes: set[int], features=("kern", "liga", "mark", "ccmp", "locl", "tnum", "zero")) -> TTFont:
    opts = subset.Options(layout_features=list(features), hinting=False, notdef_outline=True, name_IDs=[1, 2, 4, 6])
    s = subset.Subsetter(opts)
    s.populate(unicodes=codes & set(font.getBestCmap()))
    s.subset(font)
    return font


def data(font: TTFont, flavor) -> bytes:
    font.flavor = flavor
    buf = io.BytesIO()
    font.save(buf)
    return buf.getvalue()


# ---- obrazovka: proměnné řezy (woff2) ----
faces, have = [], {}
for name, fam, w in (("inter.ttf", "Inter", "400 700"), ("mono.ttf", "Plex Mono", "400"), ("mono-b.ttf", "Plex Mono", "600")):
    f = TTFont(SRC / name)                                    # nejdřív znaky, pak rozsah tloušťky (naopak chybí data proměnnosti)
    have.setdefault(fam, set(f.getBestCmap()))
    f = cut(f, wanted)
    if "fvar" in f:
        f = instancer.instantiateVariableFont(f, {"opsz": 14, "wght": (400, 400, 700)})
    b = data(f, "woff2")
    faces.append((fam, w, b, ""))
    print(f"{fam} {w}: {len(b) / 1024:.1f} KB")
missing = {c for c in wanted if c not in have["Inter"] or c not in have["Plex Mono"]}
math = TTFont(SRC / "math.ttf")
sym = missing & set(math.getBestCmap())
b = data(cut(math, sym, ()), "woff2")
rng = ",".join(f"U+{c:04X}" for c in sorted(sym))
faces.append(("Znacky", "400 700", b, f"unicode-range:{rng};"))
print(f"Znacky: {len(b) / 1024:.1f} KB, znaky {''.join(map(chr, sorted(sym)))}")
nic = sorted(missing - sym)
print("bez písma (vezme se systémové):", " ".join(f"{chr(c)}(U+{c:04X})" for c in nic) or "-")
(ROOT / "assets" / "fonts.css").write_text(
    "/* Vygenerováno skriptem scripts/make_fonts.py: Inter, IBM Plex Mono, Noto Sans Math (OFL, viz assets/OFL.txt) */\n"
    + "\n".join(
        f"@font-face{{font-family:'{fam}';font-style:normal;font-weight:{w};font-display:block;{ur}src:url(data:font/woff2;base64,{base64.b64encode(b).decode()}) format('woff2')}}"
        for fam, w, b, ur in faces
    ) + "\n",
    encoding="utf-8",
)

# ---- PDF: pevné řezy TTF se značkami uvnitř (jsPDF neumí náhradní písmo) ----
out = {}
for key, name, w in (("r", "inter.ttf", 400), ("b", "inter.ttf", 650), ("m", "mono.ttf", 400)):
    f = cut(TTFont(SRC / name), wanted, ())
    if "fvar" in f:
        f = instancer.instantiateVariableFont(f, {"opsz": 14, "wght": w})
    miss = {c for c in wanted if c not in f.getBestCmap()}
    m = cut(TTFont(SRC / "math.ttf"), miss, ())
    scale_upem(m, f["head"].unitsPerEm)
    for t in ("MATH", "GSUB", "GPOS", "GDEF", "STAT"):
        for x in (f, m):
            if t in x:
                del x[t]
    with tempfile.TemporaryDirectory(dir=SRC) as d:
        a, c = pathlib.Path(d) / "a.ttf", pathlib.Path(d) / "c.ttf"
        copy.copy(f).save(a)
        m.save(c)
        g = Merger().merge([str(a), str(c)])
        b = data(g, None)
    out[key] = base64.b64encode(b).decode()
    print(f"PDF {key}: {len(b) / 1024:.0f} KB")
(ROOT / "assets" / "pdf-fonts.js").write_text(
    "// Vygenerováno skriptem scripts/make_fonts.py\nexport const PDF_FONTS = " + repr(out).replace("'", '"') + ";\n", encoding="utf-8"
)
(ROOT / "assets" / "OFL.txt").write_text(
    (SRC / "OFL-inter.txt").read_text(encoding="utf-8") + "\n\n----- IBM Plex Mono -----\n" + (SRC / "OFL-plex.txt").read_text(encoding="utf-8") + "\n\n----- Noto Sans Math -----\n" + (SRC / "OFL-noto.txt").read_text(encoding="utf-8"),
    encoding="utf-8",
)

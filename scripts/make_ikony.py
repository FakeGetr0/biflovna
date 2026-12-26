"""Nakreslí ikony Biflovny do build/icons/: PNG pro web a Android, .ico pro Windows, obrázky instalátoru.
Tmavě modrá dlaždice a „B“, jehož noha je záložka: stejná značka, jaká se kreslí při načítání (#boot v src/index.html).
Spuštění: uv run --no-project --python 3.13 --with resvg-py --with pillow python scripts/make_ikony.py
"""
import io
import pathlib
import struct

import resvg_py
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "build" / "icons"
# síť 100 × 100: B = bříška jedním tahem, NOHA = záložka (z B kreslí i jednobarevnou ikonu build-android.mjs)
B = "M38 25.5H55.5a11.7 11.7 0 0 1 0 23.4H38H58.5a12.3 12.3 0 0 1 0 24.6H38"
NOHA = "M25 25a5.7 5.7 0 0 1 5.7-5.7H39.5V87l-7.25-7L25 87z"
NOC = (9, 14, 29)
DEFS = """<defs>
<linearGradient id="k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22305c"/><stop offset="1" stop-color="#0b1022"/></linearGradient>
<linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe0ff" stop-opacity=".62"/><stop offset=".45" stop-color="#cfe0ff" stop-opacity=".1"/><stop offset="1" stop-color="#cfe0ff" stop-opacity=".32"/></linearGradient>
<linearGradient id="b" gradientUnits="userSpaceOnUse" x1="42" y1="18" x2="70" y2="80"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c5d5fb"/></linearGradient>
<linearGradient id="t" gradientUnits="userSpaceOnUse" x1="39" y1="0" x2="51" y2="0"><stop offset="0" stop-color="#0a1648" stop-opacity=".62"/><stop offset="1" stop-color="#0a1648" stop-opacity="0"/></linearGradient>
<linearGradient id="z" gradientUnits="userSpaceOnUse" x1="0" y1="18" x2="0" y2="87"><stop offset="0" stop-color="#a5dcff"/><stop offset=".5" stop-color="#4f8bff"/><stop offset="1" stop-color="#3a56f2"/></linearGradient>
</defs>"""
S = 512
PLOCHA = f'<rect width="{S}" height="{S}" fill="url(#k)"/>'


def mark(u, tah=12.5):
    """Značka se středem uprostřed; u = strana dlaždice v síti 512."""
    k = u / 100
    return (f'<g transform="translate({S / 2 - 51 * k:.3f} {S / 2 - 52 * k:.3f}) scale({k:.5f})"><path d="{B}" fill="none" stroke="url(#b)" stroke-width="{tah}" stroke-linejoin="round"/>'
            f'<path d="{B}" fill="none" stroke="url(#t)" stroke-width="{tah}" stroke-linejoin="round"/><path d="{NOHA}" fill="url(#z)"/></g>')


def svg(kind, n):
    e = max(3, S / n * .5)
    body = {"full": lambda: f'<clipPath id="c"><rect width="{S}" height="{S}" rx="140"/></clipPath><g clip-path="url(#c)">{PLOCHA}{mark(S * (1.24 if n <= 24 else 1.12 if n <= 40 else 1), 12.5)}</g>'
                             f'<rect x="{e:.2f}" y="{e:.2f}" width="{S - 2 * e:.2f}" height="{S - 2 * e:.2f}" rx="{140 - e:.2f}" fill="none" stroke="url(#r)" stroke-width="{2 * e:.2f}" clip-path="url(#c)"/>',
            "round": lambda: f'<clipPath id="c"><circle cx="256" cy="256" r="256"/></clipPath><g clip-path="url(#c)">{PLOCHA}{mark(S * .86)}</g>',
            "bleed": lambda: f'{PLOCHA}{mark(S * .8)}',
            "apple": lambda: f'{PLOCHA}{mark(S * .98)}',
            "bg": lambda: PLOCHA,
            "fg": lambda: mark(S * .6)}[kind]()
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}" width="{n}" height="{n}">{DEFS}{body}</svg>'


def draw(kind, n):
    k = 4 if n < 64 else 2 if n < 256 else 1                  # malé velikosti se zmenšují z větší předlohy, ať jsou ostré
    im = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg(kind, n).replace(f'width="{n}" height="{n}">', f'width="{n * k}" height="{n * k}">', 1))))).convert("RGBA")
    return im.resize((n, n), Image.LANCZOS) if k > 1 else im


def fewer(im):
    """Méně barev = menší soubor; přechody drží rozptyl, průhlednost zůstává celá."""
    rgb, alpha = im.convert("RGB").quantize(256, Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG), im.getchannel("A")
    if alpha.getextrema()[0] == 255:
        return rgb
    rgb = rgb.convert("RGB")
    rgb.putalpha(alpha)
    return rgb


def save(im, name):
    p = OUT / name
    p.parent.mkdir(parents=True, exist_ok=True)
    (fewer(im) if im.width >= 144 else im).save(p, optimize=True)


for n in (16, 24, 32, 48, 64, 128, 256, 512):
    save(draw("full", n), f"icon-{n}.png")
for n in (192, 512):
    save(draw("bleed", n), f"maskable-{n}.png")
save(draw("apple", 180), "apple-touch-180.png")
for d, s, a in (("mdpi", 48, 108), ("hdpi", 72, 162), ("xhdpi", 96, 216), ("xxhdpi", 144, 324), ("xxxhdpi", 192, 432)):
    save(draw("full", s), f"android/mipmap-{d}/ic_launcher.png")
    save(draw("round", s), f"android/mipmap-{d}/ic_launcher_round.png")
    save(draw("fg", a), f"android/mipmap-{d}/ic_launcher_foreground.png")
    save(draw("bg", a), f"android/mipmap-{d}/ic_launcher_background.png")

# .ico: malé velikosti jako obyčejná bitmapa (umí je každé okno Windows), 256 jako PNG
parts = []
for n in (16, 20, 24, 32, 40, 48, 64, 256):
    im = draw("full", n)
    if n == 256:
        b = io.BytesIO(); fewer(im).save(b, "PNG", optimize=True); raw = b.getvalue()
    else:
        px = im.transpose(Image.Transpose.FLIP_TOP_BOTTOM).tobytes("raw", "BGRA")
        raw = struct.pack("<IiiHHIIiiII", 40, n, n * 2, 1, 32, 0, len(px), 0, 0, 0, 0) + px + bytes(((n + 31) // 32 * 4) * n)
    parts.append((n, raw))
off, head, body = 6 + 16 * len(parts), struct.pack("<HHH", 0, 1, len(parts)), b""
for n, raw in parts:
    head += struct.pack("<BBBBHHII", n % 256, n % 256, 0, 0, 1, 32, len(raw), off + len(body)); body += raw
(OUT / "icon.ico").write_bytes(head + body)

# instalátor: výřez z pozadí appky a na něm značka, vpravo nahoře malá ikona
src = Image.open(ROOT / "src" / "obrazy" / "pozadi-noc-tel.webp").convert("RGB")
for n, h in ((164, 314), (328, 628)):
    w = min(src.width, src.height * n // h); im = src.crop(((src.width - w) // 2, 0, (src.width + w) // 2, w * h // n)).resize((n, h), Image.LANCZOS)
    m = round(n * .46); ic = draw("full", m); im.paste(ic, ((n - m) // 2, round(h * .3)), ic); im.save(OUT / f"wizard-{n}.bmp")
for n in (55, 110):
    im = Image.new("RGB", (n, n), NOC); m = round(n * .62); ic = draw("full", m); im.paste(ic, (n - m - n // 6, n // 6), ic); im.save(OUT / f"wizsmall-{n}.bmp")
print("ikony:", ", ".join(f"{p.name} {p.stat().st_size // 1024} KB" for p in sorted(OUT.glob("*")) if p.suffix in (".png", ".ico", ".bmp")))

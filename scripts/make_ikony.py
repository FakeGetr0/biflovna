"""Nakreslí ikony Biflovny do build/icons/: PNG pro web a Android, .ico pro Windows, obrázky instalátoru.
Černá kniha shora: slonovinové „B“ a zlatá záložka, stejné barvy jako obraz na úvodu.
Spuštění: uv run --no-project --python 3.13 --with resvg-py --with pillow python scripts/make_ikony.py
"""
import io
import pathlib
import struct

import resvg_py
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "build" / "icons"
# obrys „B“ (Playfair Display 600, licence OFL) v síti 1000, výška 708
B = "M36.4 0Q60.7 1 100.1 2T178.4 3Q226.6 3 270.8 2T333.4 1Q451.2 1 509.8 45T568.4 158Q568.4 193 549.7 228.1T490.5 291.1T384.8 333.2V335.2Q473.4 343.2 524.9 370.5T598.4 435.4T620.4 514Q620.4 575 588.9 618.3T498.1 684.8T356.4 708Q333.6 708 288.7 706.5T180.4 705Q139.4 705 100.1 705.5T36.4 706V688Q69.2 686 85.7 680T107.8 656T113.4 602V106Q113.4 69 107.7 51.5T85.4 27.5T36.4 20ZM316.4 20Q275.4 20 262.9 37T250.4 106V602Q250.4 637 256.1 655T276.9 679T321.4 685Q402.6 685 439.5 639.5T476.4 510Q476.4 433 436.9 391T306.4 349H215.4V332H301.4Q352.4 332 380 309.5T418 249.5T428.4 169Q428.4 95 402.4 57.5T316.4 20Z"
DEFS = """<defs>
<linearGradient id="k" x1="0" y1="0" x2=".72" y2="1"><stop offset="0" stop-color="#312c24"/><stop offset=".42" stop-color="#15130f"/><stop offset="1" stop-color="#050403"/></linearGradient>
<radialGradient id="s" cx=".24" cy=".04" r=".8"><stop offset="0" stop-color="#ffeccb" stop-opacity=".2"/><stop offset="1" stop-color="#ffeccb" stop-opacity="0"/></radialGradient>
<linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0d2" stop-opacity=".62"/><stop offset=".3" stop-color="#ffe6b4" stop-opacity=".2"/><stop offset="1" stop-color="#e0ad55" stop-opacity=".34"/></linearGradient>
<linearGradient id="b" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset=".55" stop-color="#efe6d2"/><stop offset="1" stop-color="#cdbb95"/></linearGradient>
<linearGradient id="z" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a87527"/><stop offset=".2" stop-color="#f0cd7e"/><stop offset=".36" stop-color="#fff3c9"/><stop offset=".56" stop-color="#deac4c"/><stop offset="1" stop-color="#8b5c1b"/></linearGradient>
<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient>
</defs>"""


def mark(cx, cy, u, ribbon=True, big=False, top=None):
    """Písmeno a záložka ve čtverci o straně u se středem (cx, cy). top = odkud záložka visí (telefon si ikonu ořízne sám)."""
    h = u * (.66 if big else .43)
    k = h / 708
    x, y = cx - 328 * k - (0 if big or not ribbon else u * .035), cy - h / 2 + (0 if big or not ribbon else u * .05)
    s = f'<path transform="translate({x:.2f} {y + u * .012:.2f}) scale({k:.5f})" d="{B}" fill="#000" opacity=".45"/><path transform="translate({x:.2f} {y:.2f}) scale({k:.5f})" d="{B}" fill="url(#b)"/>'
    if ribbon:
        w, rx, y0, y1 = u * .132, cx + u * .168, cy - u / 2 if top is None else top, cy - u * .015
        p = lambda o: f"M{rx + o:.2f} {y0:.2f}h{w:.2f}V{y1 + o:.2f}l{-w / 2:.2f} {-u * .056:.2f}l{-w / 2:.2f} {u * .056:.2f}z"
        s += f'<path d="{p(u * .012)}" fill="#000" opacity=".42"/><path d="{p(0)}" fill="url(#z)"/><path d="{p(0)}" fill="url(#t)"/>'
    return s


def svg(kind, n):
    S = 512
    body = {"full": lambda: f'<clipPath id="c"><rect width="{S}" height="{S}" rx="115"/></clipPath><g clip-path="url(#c)"><rect width="{S}" height="{S}" fill="url(#k)"/><rect width="{S}" height="{S}" fill="url(#s)"/>{mark(256, 256, S, n >= 32, n < 32)}</g>'
                             f'<rect x="{(e := max(4, S / n * .5)):.2f}" y="{e:.2f}" width="{S - 2 * e:.2f}" height="{S - 2 * e:.2f}" rx="{115 - e:.2f}" fill="none" stroke="url(#r)" stroke-width="{2 * e:.2f}" clip-path="url(#c)"/>',
            "round": lambda: f'<clipPath id="c"><circle cx="256" cy="256" r="256"/></clipPath><g clip-path="url(#c)"><rect width="{S}" height="{S}" fill="url(#k)"/><rect width="{S}" height="{S}" fill="url(#s)"/>{mark(256, 262, S * .94, top=0)}</g>',
            "bleed": lambda: f'<rect width="{S}" height="{S}" fill="url(#k)"/><rect width="{S}" height="{S}" fill="url(#s)"/>{mark(256, 256, S * .8, top=0)}',
            "apple": lambda: f'<rect width="{S}" height="{S}" fill="url(#k)"/><rect width="{S}" height="{S}" fill="url(#s)"/>{mark(256, 256, S)}',
            "bg": lambda: f'<rect width="{S}" height="{S}" fill="url(#k)"/><rect width="{S}" height="{S}" fill="url(#s)"/>',
            "fg": lambda: mark(256, 256, S * .6, top=0)}[kind]()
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

# instalátor: výřez z obrazu knihy (záložka a zlatá hrana), vpravo nahoře malá ikona
src = ROOT / "src" / "obrazy" / "instalator.webp"
for n, h in ((164, 314), (328, 628)):
    Image.open(src).convert("RGB").resize((n, h), Image.LANCZOS).save(OUT / f"wizard-{n}.bmp")
for n in (55, 110):
    im = Image.new("RGB", (n, n), (0, 0, 0)); m = round(n * .62); ic = draw("full", m); im.paste(ic, (n - m - n // 6, n // 6), ic); im.save(OUT / f"wizsmall-{n}.bmp")
print("ikony:", ", ".join(f"{p.name} {p.stat().st_size // 1024} KB" for p in sorted(OUT.glob("*")) if p.suffix in (".png", ".ico", ".bmp")))

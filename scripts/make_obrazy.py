"""Z renderů knihy (_pomocne/obraz/kniha.png a kniha-bez.png, vyrábí je _nastroje/obraz/obraz.mjs) udělá obrázky do src/obrazy/.
Spuštění: uv run --no-project --python 3.13 --with pillow python scripts/make_obrazy.py
"""
import pathlib

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "_pomocne" / "obraz", ROOT / "src" / "obrazy"
BOX = (0, 236, 1840, 1090)                                # výřez: kniha i se stuhou a odrazem
JOBS = [("kniha.png", "kniha.webp", 1500, 80), ("kniha.png", "kniha-m.webp", 1080, 74), ("kniha-bez.png", "kniha-bez.webp", 1080, 74)]
for src, name, w, q in JOBS:
    im = Image.open(SRC / src).convert("RGB").crop(BOX)
    im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    im = im.point([0 if v < 5 else v for v in range(256)] * 3)      # úplná černá, ať obraz splyne s pozadím
    im.save(OUT / name, quality=q, method=6)
    print(name, im.size, round((OUT / name).stat().st_size / 1024), "KB")

# instalátor pro Windows: na výšku, záložka a zlatá hrana
im = Image.open(SRC / "kniha.png").convert("RGB")
im = im.crop((346, 208, 346 + 507, 208 + 970)).resize((328, 628), Image.LANCZOS).point([0 if v < 5 else v for v in range(256)] * 3)
im.save(OUT / "instalator.webp", quality=88, method=6)

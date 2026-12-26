# Biflovna

Testy a zápisky ke zkouškám. Funguje i bez internetu a aktualizuje se sama.

| Kde | Stáhnout |
|---|---|
| Windows 10 a 11 | [Biflovna-Setup.exe](https://github.com/FakeGetr0/biflovna/releases/latest/download/Biflovna-Setup.exe) |
| Android 7 a novější | [Biflovna.apk](https://github.com/FakeGetr0/biflovna/releases/latest/download/Biflovna.apk) |
| iPhone | [stránka s návodem](https://fakegetr0.github.io/biflovna/ios/), otevři ji v Safari |
| Linux Mint, Ubuntu, Debian | [Biflovna.deb](https://github.com/FakeGetr0/biflovna/releases/latest/download/Biflovna.deb) |
| V prohlížeči | [fakegetr0.github.io/biflovna](https://fakegetr0.github.io/biflovna/) |

**Windows** u programu od neznámého vydavatele ukáže modré okno „Systém Windows ochránil váš počítač“. Klepni na *Další informace* a *Přesto spustit*. Na počítači se zapnutým Smart App Control se instalátor nespustí, tam použij verzi v prohlížeči.

**Android** se při první instalaci zeptá, jestli smí instalovat z tohoto zdroje. Povol to.

## Co umí

- Předměty Programovací techniky a Úvod do počítačových sítí: otázky, úlohy s algoritmy, které se opravdu spustí, příklady s postupem a zápisky s ukázkami, na které jde klepnout.
- Test s vysvětlením po každé odpovědi, nebo zkouška nanečisto s časem.
- Statistiky zůstávají jen v zařízení. Přenést jdou přes zálohu v Nastavení.

## Jak je postavená

Stránka v čistém JavaScriptu (`src/`), kolem ní malé okno pro každý systém: Windows v Rustu (`pc/`), Android v Javě (`android/`), Linux v Pythonu (`linux/`).

```
npm install
uv run --no-project --with resvg-py --with pillow python scripts/make_ikony.py
node scripts/build-web.mjs      # dist/www, jde rovnou otevřít přes místní server
node scripts/validate.mjs       # kontrola obsahu
```

Písma Inter a IBM Plex Mono jsou pod licencí SIL OFL 1.1 (`assets/OFL.txt`).

#!/usr/bin/python3
"""Zkouška nainstalovaného balíčku na Linuxu (pouští ji .github/workflows/zkouska.yml pod xvfb-run).

Otevře okno z /opt/biflovna tak, jak ho dostanou lidé, projde všechny obrazovky, uloží PDF, zavře a znovu otevře.
Na snímky potřebuje navíc python3-gi-cairo. Použití: xvfb-run -s "-screen 0 1280x900x24" python3 scripts/zkouska-linux.py <složka na snímky> [podruhe]
"""
import importlib.util
import json
import os
import sys

OUT, SECOND = sys.argv[1], "podruhe" in sys.argv[2:]
os.makedirs(OUT, exist_ok=True)
spec = importlib.util.spec_from_file_location("biflovna", "/opt/biflovna/biflovna.py")
bif = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bif)
GLib, Gtk, WebKit2 = bif.GLib, bif.Gtk, bif.WebKit2
errors = []

CHECK = """(() => {
  const w = window.__biflovna; if (!w) return JSON.stringify({ wait: "appka" }); if (document.querySelector("#boot")) return JSON.stringify({ wait: "načítání" });
  if (!window.__z) { window.__z = { err: [], done: false };
    addEventListener("error", e => __z.err.push(e.message || "obrázek " + (e.target.src || ""))); 
    (async () => { const sleep = t => new Promise(r => setTimeout(r, t)), z = window.__z;
      if (w.PLATFORM !== "linux") z.err.push("stránka nepoznala Linux: " + w.PLATFORM);
      z.keep = localStorage.getItem("biflovna.zkouska"); localStorage.setItem("biflovna.zkouska", "1");
      const list = w.SUBJECTS.flatMap(s => ["#/s/" + s.id, ...s.chapters.map(c => `#/s/${s.id}/learn/${c.k}`), ...(s.seminars || []).map(m => `#/s/${s.id}/sem/${m.n}`)]).concat("#/nastaveni", "#/");
      for (const h of list) { location.hash = h; await sleep(60); if (document.documentElement.scrollWidth > innerWidth) z.err.push(h + " přetéká"); if (document.querySelector("#view").textContent.length < 40) z.err.push(h + " je prázdná"); }
      z.screens = list.length;
      let bad = 0, n = 0; for (const s of w.SUBJECTS) for (const m of s.seminars || []) for (const x of m.html.matchAll(/src="(sem\\/[^"]+)"/g)) { n++; const i = new Image(); i.src = x[1]; await i.decode().catch(() => bad++); } z.images = n; if (bad) z.err.push(bad + " obrázků se nenačetlo");
      location.hash = "#/s/pt"; await sleep(200); document.querySelector('[data-do="pdf"]').click(); await sleep(400); document.querySelector('[data-do="pdf-go"]').click();
      for (let i = 0; i < 80 && !document.querySelector(".toast"); i++) await sleep(100); z.toast = document.querySelector(".toast")?.textContent || ""; if (!/uložené/.test(z.toast)) z.err.push("PDF: „" + z.toast + "“");
      location.hash = "#/s/pt/learn/ham"; await sleep(300); z.done = true; })().catch(e => { z.err.push(String(e)); z.done = true; }); }
  return JSON.stringify(window.__z); })()"""


class Test(bif.App):
    def do_activate(self):
        bif.App.do_activate(self)
        self.view.get_settings().set_property("enable-write-console-messages-to-stdout", True)
        self.shots = 0
        GLib.timeout_add(700, self.tick)
        GLib.timeout_add_seconds(75, self.fail)

    def fail(self):
        errors.append("nestihlo se to za 75 s")
        self.finish()
        return False

    def ask(self, code, done):
        def ready(view, res):
            try:
                v = view.evaluate_javascript_finish(res) if hasattr(view, "evaluate_javascript_finish") else view.run_javascript_finish(res).get_js_value()
                done(v.to_string())
            except GLib.Error as e:
                errors.append("JavaScript: " + e.message)
                self.finish()
        if hasattr(self.view, "evaluate_javascript"):
            self.view.evaluate_javascript(code, -1, None, None, None, ready)
        else:
            self.view.run_javascript(code, None, ready)

    def tick(self):
        self.ask(CHECK, self.look)
        return False

    def look(self, text):
        z = json.loads(text)
        if z.get("done"):
            errors.extend(z["err"])
            if SECOND and z.get("keep") != "1":
                errors.append("po druhém spuštění zmizela data")
            print(f"obrazovek {z.get('screens')}, obrázků {z.get('images')}, hláška „{z.get('toast')}“, data z minula: {z.get('keep')}")
            self.shot("kapitola", lambda: self.ask("location.hash='#/';1", lambda _t: GLib.timeout_add(600, lambda: self.shot("uvod", self.finish))))
        else:
            GLib.timeout_add(300, self.tick)

    def shot(self, name, then):
        def ready(view, res):
            try:
                view.get_snapshot_finish(res).write_to_png(os.path.join(OUT, name + ".png"))
            except (GLib.Error, TypeError) as e:
                errors.append(f"snímek {name}: {e}")
            then()
        self.view.get_snapshot(WebKit2.SnapshotRegion.VISIBLE, WebKit2.SnapshotOptions.NONE, None, ready)
        return False

    def finish(self):
        self.win.close()


GLib.set_prgname("biflovna")
app = Test()
app.run([])
for e in errors:
    print("CHYBA", e)
sys.exit(1 if errors else 0)

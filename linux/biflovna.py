#!/usr/bin/python3
"""Okno Biflovny pro Linux (GTK 3 + WebKitGTK). Stránka leží vedle ve složce www a podává se na biflovna://app/.

Balíček .deb sestavuje scripts/build-linux.mjs. Statistiky a stažené otázky jsou v ~/.local/share/biflovna.
Stránka posílá JSON {id, cmd, …} přes window.webkit.messageHandlers.biflovna, odpověď dostane do window.__host(id, výsledek).
"""
import base64
import json
import os
import sys

# s ovladačem NVIDIA zůstává okno WebKitGTK prázdné, starší způsob kreslení funguje všude
if os.path.exists("/proc/driver/nvidia/version"):
    os.environ.setdefault("WEBKIT_DISABLE_DMABUF_RENDERER", "1")

import gi  # noqa: E402

gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
try:
    gi.require_version("WebKit2", "4.1")
except ValueError:
    gi.require_version("WebKit2", "4.0")
from gi.repository import Gdk, Gio, GLib, Gtk, WebKit2  # noqa: E402

WWW = os.path.join(os.path.dirname(os.path.realpath(__file__)), "www")
HOME = "biflovna://app/"
TYPES = {".html": "text/html", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml"}
COPY = (WebKit2.ContextMenuAction.COPY, WebKit2.ContextMenuAction.CUT, WebKit2.ContextMenuAction.PASTE, WebKit2.ContextMenuAction.SELECT_ALL)


def run_js(view, code):
    """Spustí JavaScript ve stránce (novější WebKitGTK má evaluate_javascript, starší run_javascript)."""
    if hasattr(view, "evaluate_javascript"):
        view.evaluate_javascript(code, -1, None, None, None, None, None)
    else:
        view.run_javascript(code, None, None, None)


def serve(request):
    """Soubor ze složky www. Nic mimo ni se nepodá."""
    path = os.path.realpath(os.path.join(WWW, request.get_path().lstrip("/") or "index.html"))
    if not path.startswith(WWW + os.sep) or not os.path.isfile(path):
        request.finish_error(GLib.Error.new_literal(Gio.io_error_quark(), "soubor není v balíčku", Gio.IOErrorEnum.NOT_FOUND))
        return
    kind = TYPES.get(os.path.splitext(path)[1], "application/octet-stream")
    request.finish(Gio.File.new_for_path(path).read(None), os.path.getsize(path), kind)


def free_path(folder, name):
    """Cesta, která ještě neexistuje: soubor.pdf, soubor (2).pdf…"""
    stem, ext = os.path.splitext(os.path.basename(name) or "Biflovna")
    path, n = os.path.join(folder, stem + ext), 1
    while os.path.exists(path):
        n += 1
        path = os.path.join(folder, f"{stem} ({n}){ext}")
    return path


def save(msg):
    """Uloží soubor (PDF se zápisky, záloha) do složky Stažené a řekne kam."""
    folder = GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DOWNLOAD)
    if not folder or not os.path.isdir(folder):
        folder = os.path.expanduser("~")
    path = free_path(folder, msg["name"])
    with open(path, "wb") as f:
        f.write(base64.b64decode(msg["data"]))
    return {"ok": True, "where": os.path.basename(folder)}


def on_message(_manager, result, view):
    msg = {}
    try:
        value = result.get_js_value() if hasattr(result, "get_js_value") else result
        msg = json.loads(value.to_string())
        answer = save(msg) if msg.get("cmd") == "save" else {"ok": False}
    except Exception as e:  # noqa: BLE001
        print("biflovna:", e, file=sys.stderr)
        answer = {"ok": False}
    run_js(view, f"window.__host&&__host({int(msg.get('id', 0))},{json.dumps(answer)})")


def on_policy(_view, decision, kind):
    """V okně je jen Biflovna; odkaz na web (třeba nová verze) otevře prohlížeč."""
    if kind not in (WebKit2.PolicyDecisionType.NAVIGATION_ACTION, WebKit2.PolicyDecisionType.NEW_WINDOW_ACTION):
        return False
    uri = decision.get_navigation_action().get_request().get_uri() or ""
    if uri.startswith(HOME):
        return False
    decision.ignore()
    if uri.startswith("https://"):
        try:
            Gio.AppInfo.launch_default_for_uri(uri, None)
        except GLib.Error as e:
            print("biflovna: odkaz se nepodařilo otevřít:", e, file=sys.stderr)
    return True


def on_menu(_view, menu, _event, _hit):
    """Pravé tlačítko: jen kopírování a vkládání."""
    for item in list(menu.get_items()):
        if item.get_stock_action() not in COPY:
            menu.remove(item)
    return menu.get_n_items() == 0


class App(Gtk.Application):
    def __init__(self):
        super().__init__(application_id="cz.biflovna.app")
        self.win = self.view = None

    def do_activate(self):
        if self.win:                                   # druhé spuštění jen zvedne otevřené okno
            self.win.present()
            return
        data = os.path.join(GLib.get_user_data_dir(), "biflovna")
        self.state = os.path.join(data, "okno.json")
        manager = WebKit2.WebsiteDataManager(base_data_directory=data, base_cache_directory=os.path.join(GLib.get_user_cache_dir(), "biflovna"))
        context = WebKit2.WebContext(website_data_manager=manager)
        context.register_uri_scheme("biflovna", serve)
        context.get_security_manager().register_uri_scheme_as_secure("biflovna")
        context.get_security_manager().register_uri_scheme_as_cors_enabled("biflovna")
        content = WebKit2.UserContentManager()
        self.view = view = WebKit2.WebView(web_context=context, user_content_manager=content)
        content.connect("script-message-received::biflovna", on_message, view)
        content.register_script_message_handler("biflovna")
        view.connect("decide-policy", on_policy)
        view.connect("context-menu", on_menu)
        view.connect("web-process-terminated", lambda v, _why: v.reload())
        view.set_background_color(Gdk.RGBA(22 / 255, 24 / 255, 28 / 255, 1))
        view.load_uri(HOME)

        Gtk.Settings.get_default().set_property("gtk-application-prefer-dark-theme", True)
        self.win = Gtk.ApplicationWindow(application=self, title="Biflovna")
        width, height, big = self.last_size()
        self.win.set_default_size(width, height)
        self.win.set_size_request(380, 560)
        if big:
            self.win.maximize()
        self.win.set_icon_name("biflovna")
        self.win.connect("delete-event", self.on_close)
        self.win.add(view)
        self.win.show_all()

    def last_size(self):
        try:
            with open(self.state, encoding="utf-8") as f:
                s = json.load(f)
            return max(380, int(s["w"])), max(560, int(s["h"])), bool(s["max"])
        except (OSError, ValueError, KeyError, TypeError):
            return 1240, 860, False

    def on_close(self, win, _event):
        try:
            width, height = win.get_size()
            if win.is_maximized():
                width, height, _ = self.last_size()
            os.makedirs(os.path.dirname(self.state), exist_ok=True)
            with open(self.state, "w", encoding="utf-8") as f:
                json.dump({"w": width, "h": height, "max": win.is_maximized()}, f)
        except OSError as e:
            print("biflovna: velikost okna se nepodařilo uložit:", e, file=sys.stderr)
        return False


if __name__ == "__main__":
    GLib.set_prgname("biflovna")
    GLib.set_application_name("Biflovna")
    sys.exit(App().run(sys.argv))

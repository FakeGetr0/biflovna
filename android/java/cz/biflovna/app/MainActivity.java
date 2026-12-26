package cz.biflovna.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Collections;
import java.util.Locale;
import org.json.JSONObject;

/**
 * Okno Biflovny pro Android: jedna obrazovka se stránkou z assets/www, bez cizích knihoven.
 * Stránka volá AndroidHost.post(json) s příkazy save (uložit soubor) a update (stáhnout a nainstalovat novou verzi),
 * odpověď chodí do window.__host(id, výsledek). Okraje pod lištami telefonu dostává přes window.__insets(nahoře, dole).
 */
public class MainActivity extends Activity {
    private static final String ORIGIN = "https://localhost/";      // stejná adresa jako ve verzi 1.x, statistiky tak zůstanou
    private static final int SAVE = 1, OPEN = 2, MIN_WEBVIEW = 100;

    private FrameLayout root;
    private WebView web;
    private ValueCallback<Uri[]> picking;
    private int saving = -1, shown = -1, crashes;
    private long crashed = -60000;
    private volatile String insets = "0 0";
    private volatile boolean updating;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();
        WindowManager.LayoutParams p = w.getAttributes();
        if (Build.VERSION.SDK_INT >= 28) p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30 ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        w.setAttributes(p);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        root.setOnApplyWindowInsetsListener((v, in) -> edges(in));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 29) {                          // až po setContentView, dřív by to přepsal motiv
            w.setStatusBarContrastEnforced(false);
            w.setNavigationBarContrastEnforced(false);
        }
        look(false, false);

        String url = state != null ? state.getString("url", ORIGIN) : ORIGIN;
        try {
            open(url.startsWith(ORIGIN) ? url : ORIGIN);
        } catch (RuntimeException e) {                              // WebView v telefonu chybí nebo se zrovna aktualizuje
            tell("Biflovna potřebuje součást Android System WebView a ta teď nejde spustit. Zkontroluj ji v Obchodě Play a zkus to znovu.");
            return;
        }
        if (Build.VERSION.SDK_INT >= 26) {
            PackageInfo i = WebView.getCurrentWebViewPackage();
            if (i != null && i.versionName != null && major(i.versionName) < MIN_WEBVIEW)
                tell("Součást Android System WebView je moc stará, takže se appka nemusí zobrazit správně. Aktualizuj ji v Obchodě Play.");
        }
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::back);
    }

    private static int major(String v) {
        try {
            return Integer.parseInt(v.split("\\.")[0]);
        } catch (NumberFormatException e) {
            return MIN_WEBVIEW;
        }
    }

    private void tell(String text) {
        new AlertDialog.Builder(this).setTitle("Biflovna").setMessage(text)
            .setPositiveButton("Obchod Play", (d, x) -> outside(Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview")))
            .setNegativeButton("Zavřít", null).show();
    }

    // ---------- stránka ----------
    private void open(String url) {
        web = new WebView(this);
        web.setBackgroundColor(shown == 1 || shown == 3 ? DEN : NOC);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(zoom());
        if (Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(false);       // otevírá se jen vlastní stránka
        web.addJavascriptInterface(new Host(), "AndroidHost");
        web.setWebViewClient(new Page());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (picking != null) picking.onReceiveValue(null);
                picking = cb;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN);
                    return true;
                } catch (ActivityNotFoundException e) {
                    picking = null;
                    return false;
                }
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(url);
    }

    /** Písmo podle nastavení telefonu, ale jen po mez, kterou rozložení unese; větší písmo zápisků je v Nastavení appky. */
    private int zoom() {
        return Math.round(Math.max(.9f, Math.min(getResources().getConfiguration().fontScale, 1.15f)) * 100);
    }

    private void js(String code) {
        if (web != null) web.evaluateJavascript(code, null);
    }

    private void answer(int id, String result) {
        runOnUiThread(() -> js("window.__host&&__host(" + id + "," + result + ")"));
    }

    private void outside(Uri u) {
        try {
            if ("https".equals(u.getScheme()) || "mailto".equals(u.getScheme())) startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) { /* není čím otevřít */ }
    }

    private final class Page extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            if (!r.getUrl().toString().startsWith(ORIGIN)) return null;
            String p = r.getUrl().getPath().substring(1);
            if (p.isEmpty()) p = "index.html";
            String type = p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".webp") ? "image/webp" : p.endsWith(".png") ? "image/png" : "application/octet-stream";
            try {
                return new WebResourceResponse(type, type.startsWith("text/") ? "utf-8" : null, getAssets().open("www/" + p));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (r.getUrl().toString().startsWith(ORIGIN)) return false;
            outside(r.getUrl());
            return true;
        }

        /** Telefon v nouzi o paměť stránku zahodí: appka nespadne, otevře se znovu tam, kde byla. */
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            String url = v.getUrl();
            root.removeView(v);
            v.destroy();
            if (v == web) {
                web = null;
                long now = SystemClock.elapsedRealtime();
                boolean again = now - crashed < 10000;               // podruhé hned po sobě: radši úvod než táž stránka
                if (again && ++crashes > 3) finish();
                else if (!isFinishing()) open(!again && url != null && url.startsWith(ORIGIN) ? url : ORIGIN);
                if (!again) crashes = 0;
                crashed = now;
            }
            return true;
        }
    }

    private final class Host {
        @JavascriptInterface public String insets() {
            return insets;
        }

        @JavascriptInterface public void look(boolean light, boolean darkIcons) {
            runOnUiThread(() -> MainActivity.this.look(light, darkIcons));
        }

        @JavascriptInterface public void post(String json) {
            try {
                JSONObject m = new JSONObject(json);
                int id = m.getInt("id");
                String cmd = m.getString("cmd");
                if ("save".equals(cmd)) save(id, m);
                else if ("update".equals(cmd)) update(id, m.getString("url"), m.getString("sha256"));
                else answer(id, "{\"ok\":false}");
            } catch (Exception e) { /* zpráva, které okno nerozumí */ }
        }
    }

    // ---------- lišty telefonu, klávesnice, Zpět ----------
    private WindowInsets edges(WindowInsets in) {
        int l, t, r, b, kb;
        if (Build.VERSION.SDK_INT >= 30) {
            android.graphics.Insets s = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
            l = s.left; t = s.top; r = s.right; b = s.bottom;
            kb = in.getInsets(WindowInsets.Type.ime()).bottom;
        } else {
            l = in.getSystemWindowInsetLeft(); t = in.getSystemWindowInsetTop(); r = in.getSystemWindowInsetRight(); b = in.getStableInsetBottom();
            kb = in.getSystemWindowInsetBottom() > b ? in.getSystemWindowInsetBottom() : 0;
        }
        float d = getResources().getDisplayMetrics().density;
        if (kb < b) kb = b / d >= 40 ? b : 0;                        // klávesnice i lišta se třemi tlačítky stránku zkrátí, pod tenkou čárou gest stránka pokračuje
        root.setPadding(l, 0, r, kb);
        insets = String.format(Locale.ROOT, "%.1f %.1f", t / d, kb > 0 ? 0 : b / d);
        js("window.__insets&&__insets(" + insets.replace(' ', ',') + ")");
        return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : in.consumeSystemWindowInsets();
    }

    private static final int NOC = 0xff090e1d, DEN = 0xffe6ebfc;    // stejné jako okraj pozadí ve stránce

    /** Barva kolem stránky a barva ikon v lištách (na světlé tmavé, na tmavé bílé). */
    private void look(boolean light, boolean darkIcons) {
        int now = (light ? 1 : 0) | (darkIcons ? 2 : 0);
        if (now == shown) return;                                    // stránka se hlásí při každém přechodu, okno se mění jen občas
        shown = now;
        int bg = light ? DEN : NOC;
        root.setBackgroundColor(bg);
        if (web != null) web.setBackgroundColor(bg);
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            int top = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS, bottom = WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
            w.getInsetsController().setSystemBarsAppearance((darkIcons ? top : 0) | (light ? bottom : 0), top | bottom);
        } else {
            int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            if (darkIcons) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (light && Build.VERSION.SDK_INT >= 26) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
            w.getDecorView().setSystemUiVisibility(f);
            w.setNavigationBarColor(Build.VERSION.SDK_INT >= 26 ? Color.TRANSPARENT : Color.BLACK);
        }
    }

    private void back() {
        if (web == null) {
            finish();
            return;
        }
        web.evaluateJavascript("window.__back?__back():false", r -> {
            if (!"true".equals(r)) moveTaskToBack(true);
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        back();
    }

    @Override
    public void onConfigurationChanged(android.content.res.Configuration c) {
        super.onConfigurationChanged(c);
        if (web != null) web.getSettings().setTextZoom(zoom());
    }

    // ---------- uložit soubor: systémové „Uložit jako“ ----------
    private File waiting() {
        return new File(getCacheDir(), "ulozit");
    }

    private void save(int id, JSONObject m) throws Exception {
        try (OutputStream o = new FileOutputStream(waiting())) {
            o.write(Base64.decode(m.getString("data"), Base64.DEFAULT));
        }
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(m.getString("mime")).putExtra(Intent.EXTRA_TITLE, m.getString("name"));
        runOnUiThread(() -> {
            try {
                saving = id;
                startActivityForResult(i, SAVE);
            } catch (ActivityNotFoundException e) {
                answer(id, "{\"ok\":false}");
            }
        });
    }

    @Override
    protected void onActivityResult(int what, int result, Intent data) {
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (what == OPEN && picking != null) {
            picking.onReceiveValue(u == null ? null : new Uri[] { u });
            picking = null;
        } else if (what == SAVE) {
            int id = saving;
            if (u == null) answer(id, "{\"ok\":false,\"cancel\":true}");
            else new Thread(() -> {
                boolean ok = false;
                try (InputStream in = new FileInputStream(waiting()); OutputStream out = getContentResolver().openOutputStream(u, "wt")) {
                    copy(in, out, null);
                    ok = true;
                } catch (Exception e) { /* plný disk, odpojená karta */ }
                waiting().delete();
                answer(id, "{\"ok\":" + ok + "}");
            }).start();
        }
    }

    private interface Progress {
        void at(long done);
    }

    private static void copy(InputStream in, OutputStream out, Progress p) throws IOException {
        byte[] buf = new byte[1 << 16];
        long done = 0;
        for (int n; (n = in.read(buf)) > 0; ) {
            out.write(buf, 0, n);
            done += n;
            if (p != null) p.at(done);
        }
    }

    // ---------- nová verze: stáhnout z GitHubu, ověřit otisk a předat systémovému instalátoru ----------
    private void update(int id, String url, String sha) {
        if (updating || sha.length() != 64 || !url.startsWith("https://github.com/")) {
            answer(id, "{\"ok\":false}");
            return;
        }
        updating = true;
        new Thread(() -> {
            boolean ok = false;
            File f = NovaVerze.file(this);
            try {
                if (!sha.equalsIgnoreCase(sum(f))) {
                    HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
                    c.setConnectTimeout(15000);
                    c.setReadTimeout(30000);
                    int total = c.getContentLength();
                    int[] last = { -1 };
                    try (InputStream in = c.getInputStream(); OutputStream out = new FileOutputStream(f)) {
                        copy(in, out, done -> {
                            int pct = total > 0 ? (int) (done * 100 / total) : 0;
                            if (pct != last[0]) answer(id, "{\"progress\":" + (last[0] = pct) + "}");
                        });
                    }
                }
                if (sha.equalsIgnoreCase(sum(f))) {
                    Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(NovaVerze.URI, NovaVerze.TYPE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    runOnUiThread(() -> startActivity(i));
                    ok = true;
                } else f.delete();
            } catch (Exception e) { /* bez internetu nebo bez místa */ }
            updating = false;
            answer(id, "{\"ok\":" + ok + "}");
        }).start();
    }

    private static String sum(File f) throws Exception {
        if (!f.exists()) return "";
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] buf = new byte[1 << 16];
            for (int n; (n = in.read(buf)) > 0; ) d.update(buf, 0, n);
        }
        StringBuilder s = new StringBuilder();
        for (byte b : d.digest()) s.append(String.format("%02x", b));
        return s.toString();
    }

    // ---------- život appky ----------
    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null && web.getUrl() != null) out.putString("url", web.getUrl());
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            root.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}

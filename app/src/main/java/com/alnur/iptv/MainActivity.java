package com.alnur.iptv;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Map;
import java.util.zip.GZIPInputStream;

/**
 * The browsing UI is the same web UI as the Windows app, served from the APK at https://app.alnur/.
 * https://app.alnur/proxy?u=URL&ua=UA&h={headers} fetches anything from the IPTV server with the right
 * User-Agent (no CORS problems). Playing a channel opens PlayerActivity (VLC engine).
 */
public class MainActivity extends Activity {
    static final String HOST = "app.alnur";
    static final int REQ_PLAY = 7;
    WebView web;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        inst = this;
        WebView.setWebContentsDebuggingEnabled(true);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#EFF1F9"));
        applyBars(false);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        web.addJavascriptInterface(new Bridge(), "AndroidNative");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage m) { android.util.Log.i("AlnurWeb", m.message() + " @" + m.lineNumber()); return true; }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (!HOST.equals(u.getHost())) return null; // logos etc. load normally
                String path = u.getPath() == null ? "/" : u.getPath();
                if (path.equals("/proxy")) return proxy(u);
                return asset(path);
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });
        if (b != null) web.restoreState(b);
        else web.loadUrl("https://" + HOST + "/ios.html"); // iPhone-style UI (web/ios); the old Windows-style UI stays at /index.html
    }

    void applyBars(boolean dark) {
        int bg = dark ? Color.parseColor("#0A0D14") : Color.parseColor("#EFF1F9");
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        if (web != null) web.setBackgroundColor(bg);
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            android.view.WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                int f = android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                c.setSystemBarsAppearance(dark ? 0 : f, f);
            }
        }
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    WebResourceResponse asset(String path) {
        if (path.equals("/") || path.isEmpty()) path = "/ios.html";
        String file = "www" + path;
        String mime = "text/plain";
        if (path.endsWith(".html")) mime = "text/html";
        else if (path.endsWith(".js")) mime = "application/javascript";
        else if (path.endsWith(".css")) mime = "text/css";
        else if (path.endsWith(".png")) mime = "image/png";
        else if (path.endsWith(".svg")) mime = "image/svg+xml";
        else if (path.endsWith(".json")) mime = "application/json";
        try {
            InputStream in = getAssets().open(file);
            Map<String, String> h = new HashMap<>();
            h.put("Cache-Control", "no-cache");
            return new WebResourceResponse(mime, "utf-8", 200, "OK", h, in);
        } catch (IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
        }
    }

    WebResourceResponse proxy(Uri u) {
        String target = u.getQueryParameter("u");
        String ua = u.getQueryParameter("ua");
        String hj = u.getQueryParameter("h");
        Map<String, String> out = new HashMap<>();
        out.put("Access-Control-Allow-Origin", "*");
        out.put("Access-Control-Expose-Headers", "X-Error");
        out.put("Cache-Control", "no-store");
        HttpURLConnection c = null;
        try {
            String cur = target;
            for (int hop = 0; hop < 6; hop++) {
                URL url = new URL(cur);
                c = (HttpURLConnection) url.openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(20000);
                c.setReadTimeout(60000);
                c.setRequestProperty("User-Agent", ua == null || ua.isEmpty() ? "VLC/3.0.21 LibVLC/3.0.21" : ua);
                c.setRequestProperty("Accept", "*/*");
                c.setRequestProperty("Accept-Encoding", "gzip");
                if (hj != null && !hj.isEmpty()) {
                    JSONObject h = new JSONObject(hj);
                    Iterator<String> it = h.keys();
                    while (it.hasNext()) { String k = it.next(); c.setRequestProperty(k, h.getString(k)); }
                }
                int code = c.getResponseCode();
                if (code >= 300 && code < 400 && c.getHeaderField("Location") != null) {
                    cur = new URL(url, c.getHeaderField("Location")).toString();
                    c.disconnect();
                    continue;
                }
                InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                if (in == null) in = new ByteArrayInputStream(new byte[0]);
                if ("gzip".equalsIgnoreCase(c.getContentEncoding())) in = new GZIPInputStream(in);
                String ct = c.getContentType();
                String mime = ct == null ? "application/octet-stream" : ct.split(";")[0].trim();
                int st = (code >= 200 && code < 300) || (code >= 400 && code < 600) ? code : 502;
                String reason = c.getResponseMessage();
                if (reason == null || reason.isEmpty()) reason = "Status";
                return new WebResourceResponse(mime, "utf-8", st, reason, out, in);
            }
            return err(out, "Too many redirects");
        } catch (Exception e) {
            if (c != null) c.disconnect();
            String m = e.getClass().getSimpleName() + ": " + e.getMessage();
            if (e instanceof java.net.SocketTimeoutException) m = "Timeout - server not responding";
            else if (e instanceof java.net.UnknownHostException) m = "Server not found (check internet / URL)";
            return err(out, m);
        }
    }

    WebResourceResponse err(Map<String, String> h, String msg) {
        h.put("X-Error", msg.replaceAll("[\\r\\n]", " "));
        return new WebResourceResponse("text/plain", "utf-8", 599, "Network Error", h, new ByteArrayInputStream(msg.getBytes(StandardCharsets.UTF_8)));
    }

    void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }

    class Bridge {
        /** web UI theme changed: status / navigation bar follow it */
        @JavascriptInterface public void setTheme(boolean dark, String accent) { runOnUiThread(() -> applyBars(dark)); }
        @JavascriptInterface public String platform() { return "android"; }
        @JavascriptInterface public String version() { return BuildConfigHolder.VERSION; }
        @JavascriptInterface public void play(String json) {
            PlayerActivity.pending = json;
            runOnUiThread(() -> startActivityForResult(new Intent(MainActivity.this, PlayerActivity.class), REQ_PLAY));
        }
        @JavascriptInterface public void copy(String text) {
            runOnUiThread(() -> {
                ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                cm.setPrimaryClip(ClipData.newPlainText("text", text));
            });
        }
        @JavascriptInterface public void openUrl(String url) {
            runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) { } });
        }
        // "Open in VLC": the VLC app if installed, otherwise let the user pick a video app
        @JavascriptInterface public boolean openVlc(String url, String title) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(Uri.parse(url), "video/*");
                i.putExtra("title", title);
                try { startActivity(new Intent(i).setPackage("org.videolan.vlc")); }
                catch (Exception e) {
                    try { startActivity(Intent.createChooser(i, "Open with")); } catch (Exception ignored) { Toast.makeText(MainActivity.this, "No video app found", Toast.LENGTH_SHORT).show(); }
                }
            });
            return true;
        }
        // 🔊 sound settings (same values the player's Sound panel uses)
        @JavascriptInterface public String soundGet() {
            try { return new JSONObject().put("boost", Sound.boost(MainActivity.this)).put("auto", Sound.auto(MainActivity.this)).put("supported", Sound.supported()).toString(); }
            catch (Exception e) { return "{\"boost\":100,\"auto\":false,\"supported\":true}"; }
        }
        @JavascriptInterface public void soundSet(int boost, boolean auto) { Sound.save(MainActivity.this, boost, auto); }
        // downloads (DownloadManager): web ⬇ menu
        @JavascriptInterface public String dlStart(String url, String name, String ua) {
            String[] err = new String[1];
            long id = Downloads.start(MainActivity.this, url, name, ua, err);
            try { return new JSONObject().put("id", id).put("error", err[0] == null ? "" : err[0]).toString(); } catch (Exception e) { return "{\"id\":-1}"; }
        }
        @JavascriptInterface public String dlList() { return Downloads.list(MainActivity.this); }
        @JavascriptInterface public void dlCancel(String id) { try { Downloads.cancel(MainActivity.this, Long.parseLong(id)); } catch (Exception ignored) { } }
        @JavascriptInterface public void dlShow(String id) {
            long v; try { v = Long.parseLong(id); } catch (Exception e) { v = -1; }
            final long fv = v;
            runOnUiThread(() -> Downloads.show(MainActivity.this, fv));
        }
        // Settings → Appearance "Auto" follows the tablet's dark mode
        @JavascriptInterface public boolean nightMode() {
            return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
        }
        // Library → Recordings (files the player's ⏺ Rec made)
        @JavascriptInterface public String recList() { return PlayerActivity.recList(MainActivity.this); }
        @JavascriptInterface public void recDelete(String path) {
            java.io.File f = new java.io.File(path);
            if (f.getParentFile() != null && f.getParentFile().equals(PlayerActivity.recDir(MainActivity.this))) f.delete();
        }
        @JavascriptInterface public void recPlay(String path, String name) {
            java.io.File f = new java.io.File(path);
            if (!f.exists()) return;
            try {
                org.json.JSONObject it = new org.json.JSONObject().put("name", name).put("kind", "rec").put("url", Uri.fromFile(f).toString()).put("sub", "Recording").put("key", "");
                PlayerActivity.pending = new org.json.JSONObject().put("items", new org.json.JSONArray().put(it)).put("index", 0).toString();
                runOnUiThread(() -> startActivityForResult(new Intent(MainActivity.this, PlayerActivity.class), REQ_PLAY));
            } catch (Exception ignored) { }
        }
        @JavascriptInterface public void toast(String t) { runOnUiThread(() -> Toast.makeText(MainActivity.this, t, Toast.LENGTH_SHORT).show()); }
        @JavascriptInterface public void exit() { runOnUiThread(() -> moveTaskToBack(true)); }
        @JavascriptInterface public void keepAwake(boolean on) {
            runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
        }
    }

    static MainActivity inst;

    /** hand the player's result (watch progress, "go to channel 123") to the web UI – from onActivityResult, onResume, or the player's onDestroy */
    static void deliverPlayerResult() {
        MainActivity m = inst;
        if (m == null) return;
        m.runOnUiThread(() -> {
            String r = PlayerActivity.result;
            PlayerActivity.result = null;
            if (r != null && m.web != null) m.web.evaluateJavascript("window.__onPlayerResult && window.__onPlayerResult(" + JSONObject.quote(r) + ")", null);
        });
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == REQ_PLAY) deliverPlayerResult();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.__androidBack && window.__androidBack()) ? 1 : 0", v -> {
            if (!"1".equals(v)) moveTaskToBack(true);
        });
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); deliverPlayerResult(); }

    @Override public void onConfigurationChanged(android.content.res.Configuration c) {
        super.onConfigurationChanged(c);
        if (web != null) web.evaluateJavascript("window.__onNightChanged && window.__onNightChanged()", null); // dark mode switched
    }
    @Override protected void onDestroy() { if (inst == this) inst = null; super.onDestroy(); }
}

package br.falcaoazul.campori;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;

public class MainActivity extends Activity {
    private static final String BASE =
            "https://raw.githubusercontent.com/Quintanilha09/campori-falcao-azul/main/";
    private static boolean checking;

    private WebView web;
    private File root;
    private File content;       // null = conteúdo que veio dentro do APK
    private int version;
    private boolean clearHistory;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF14327A);
        root = new File(getFilesDir(), "conteudo");
        findContent();
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setSupportZoom(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("app://atualizar")) {
                    check(true);
                    return true;
                }
                return !url.startsWith("file:");
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (clearHistory) {
                    clearHistory = false;
                    view.clearHistory();
                }
            }
        });
        setContentView(web);
        load(state == null ? null : state.getString("aba"));
        check(false);
    }

    /** Usa a versão mais nova: a baixada ou a que veio no APK. Apaga as antigas. */
    private void findContent() {
        version = readVersion(null);
        content = null;
        File[] dirs = root.listFiles();
        if (dirs == null) return;
        for (File d : dirs) {
            int v = d.getName().matches("v\\d{1,8}") ? Integer.parseInt(d.getName().substring(1)) : 0;
            if (v > version && new File(d, "index.html").isFile()) {
                version = v;
                content = d;
            }
        }
        for (File d : dirs) {
            if (!d.equals(content) && !d.getName().equals("baixando")) Updater.delete(d);
        }
    }

    private InputStream open(File dir, String path) throws IOException {
        return dir == null ? getAssets().open(path) : new FileInputStream(new File(dir, path));
    }

    private int readVersion(File dir) {
        try {
            return Updater.parse(new String(Updater.read(open(dir, "version.txt")), "UTF-8")).version;
        } catch (IOException e) {
            return 0;
        }
    }

    private void load(String fragment) {
        String url = content == null
                ? "file:///android_asset/index.html"
                : Uri.fromFile(new File(content, "index.html")).toString();
        web.loadUrl(fragment == null ? url : url + "#" + fragment);
    }

    private void check(final boolean asked) {
        if (checking) return;
        checking = true;
        if (asked) toast("Procurando atualização…");
        final int now = version;
        final File dir = content;
        new Thread() {
            @Override
            public void run() {
                File found = null;
                boolean failed = false;
                try {
                    found = Updater.update(BASE, now, new Updater.Source() {
                        @Override
                        public InputStream open(String path) throws IOException {
                            return MainActivity.this.open(dir, path);
                        }
                    }, root);
                } catch (Exception e) {
                    failed = true;
                }
                final File novo = found;
                final boolean erro = failed;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        checking = false;
                        if (isDestroyed()) return;
                        if (novo != null) {
                            content = novo;
                            version = readVersion(novo);
                            String f = web.getUrl() == null ? null : Uri.parse(web.getUrl()).getFragment();
                            clearHistory = true;
                            load(f);
                            toast("Aplicativo atualizado (versão " + version + ")");
                        } else if (asked) {
                            toast(erro ? "Não deu para atualizar. Tente de novo com sinal melhor."
                                       : "Você já está com a versão mais recente.");
                        }
                    }
                });
            }
        }.start();
    }

    private void toast(String text) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web.getUrl() != null) out.putString("aba", Uri.parse(web.getUrl()).getFragment());
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}

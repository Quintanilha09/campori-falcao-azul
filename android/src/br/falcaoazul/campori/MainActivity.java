package br.falcaoazul.campori;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.os.Build;
import android.os.Environment;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;

public class MainActivity extends Activity {
    private static final String BASE =
            "https://raw.githubusercontent.com/Quintanilha09/campori-falcao-azul/main/";
    private static boolean checking;

    private WebView web;
    private File root;
    private File content;       // null = conteúdo que veio dentro do APK
    private int version;
    private boolean clearHistory;
    private ValueCallback<Uri[]> escolha;  // espera a imagem escolhida pelo usuário
    private String pendente;   // PDF esperando o usuário escolher onde salvar (Android antigo)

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
        // Avisa a página de que este APK sabe salvar PDF
        s.setUserAgentString(s.getUserAgentString() + " CamporiApp/8");
        if (state != null) pendente = state.getString("pendente");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> resposta, FileChooserParams p) {
                if (escolha != null) escolha.onReceiveValue(null);
                escolha = resposta;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                String[] aceita = p.getAcceptTypes();
                boolean pdf = aceita != null && aceita.length > 0 && "application/pdf".equals(aceita[0]);
                i.setType(pdf ? "application/pdf" : "image/*");
                if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(i, 2);
                } catch (ActivityNotFoundException e) {
                    escolha = null;
                    return false;
                }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("app://atualizar")) {
                    check(true);
                    return true;
                }
                if (url.startsWith("app://brilho")) {
                    brilho(url.endsWith("v=1"));
                    return true;
                }
                if (url.startsWith("app://baixar")) {
                    Uri u = Uri.parse(url);
                    baixar(u.getQueryParameter("f"), u.getQueryParameter("n"));
                    return true;
                }
                if (url.startsWith("app://compartilhar")) {
                    Uri u = Uri.parse(url);
                    compartilhar(u.getQueryParameter("f"), u.getQueryParameter("n"));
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
                // O APK do clube já traz o código: a lista de QR Codes aparece sem digitar nada
                if (url.startsWith("file:") && Chave.CODIGO.length() > 0) {
                    view.evaluateJavascript("window.entrarSozinho&&entrarSozinho('" + Chave.CODIGO + "')", null);
                }
            }
        });
        web.addJavascriptInterface(new Ponte(), "Ponte");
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
                    }, root, new Runnable() {
                        @Override
                        public void run() {
                            runOnUiThread(new Runnable() {
                                @Override
                                public void run() {
                                    if (!isDestroyed()) toast("Baixando a versão nova. Deixe o app aberto até aparecer “atualizado”.");
                                }
                            });
                        }
                    });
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

    /** Para compartilhar o que o clube enviou: a página entrega o arquivo e pede para abrir a escolha do app. */
    private class Ponte {
        private boolean valido(String nome) {
            return nome != null && nome.matches("[^/\\\\]+\\.(pdf|jpg)") && !nome.startsWith(".");
        }

        @JavascriptInterface
        public boolean juntar(String nome, String dados) {
            if (!valido(nome)) return false;
            try {
                File pasta = Compartilhar.pasta(MainActivity.this);
                pasta.mkdirs();
                OutputStream out = new FileOutputStream(new File(pasta, nome));
                try {
                    out.write(android.util.Base64.decode(dados, android.util.Base64.DEFAULT));
                } finally {
                    out.close();
                }
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void compartilhar(final String nomes, final String mime) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ArrayList<Uri> lista = new ArrayList<>();
                    ClipData clip = null;
                    for (String nome : nomes.split("\n")) {
                        if (!valido(nome)) continue;
                        Uri u = Compartilhar.uri(nome);
                        lista.add(u);
                        if (clip == null) clip = ClipData.newRawUri(nome, u);
                        else clip.addItem(new ClipData.Item(u));
                    }
                    if (lista.isEmpty() || isDestroyed()) return;
                    Intent i = new Intent(lista.size() > 1 ? Intent.ACTION_SEND_MULTIPLE : Intent.ACTION_SEND);
                    i.setType("application/pdf".equals(mime) ? mime : "image/jpeg");
                    if (lista.size() > 1) i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, lista);
                    else i.putExtra(Intent.EXTRA_STREAM, lista.get(0));
                    i.setClipData(clip);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    Intent escolher = Intent.createChooser(i, "Compartilhar");
                    escolher.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(escolher);
                }
            });
        }
    }

    /** Abre a folha de compartilhar do Android (WhatsApp etc.) com um mapa do app. */
    private void compartilhar(final String arquivo, final String nome) {
        if (arquivo == null || nome == null
                || !arquivo.matches("pdf/[a-z0-9-]+\\.pdf|mapas/partes/[a-z]+\\.jpg")
                || !nome.matches("[^/\\\\]+\\.(pdf|jpg)")) return;
        final File dir = content;
        new Thread() {
            @Override
            public void run() {
                boolean ok = false;
                try {
                    File pasta = Compartilhar.pasta(MainActivity.this);
                    pasta.mkdirs();
                    byte[] dados = Updater.read(MainActivity.this.open(dir, arquivo));
                    OutputStream out = new FileOutputStream(new File(pasta, nome));
                    try {
                        out.write(dados);
                        ok = true;
                    } finally {
                        out.close();
                    }
                } catch (Exception e) { /* avisado abaixo */ }
                final boolean pronto = ok;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (isDestroyed()) return;
                        if (!pronto) {
                            toast("Não deu para compartilhar. Confira o espaço do celular.");
                            return;
                        }
                        Uri u = Compartilhar.uri(nome);
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType(Compartilhar.tipo(nome));
                        i.putExtra(Intent.EXTRA_STREAM, u);
                        i.setClipData(ClipData.newRawUri(nome, u));
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        Intent escolher = Intent.createChooser(i, "Compartilhar mapa");
                        escolher.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivity(escolher);
                    }
                });
            }
        }.start();
    }

    /** Copia um PDF do app para a pasta Downloads do celular. */
    private void baixar(String arquivo, String nome) {
        if (arquivo == null || nome == null || !arquivo.matches("pdf/[a-z0-9-]+\\.pdf")) return;
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues v = new ContentValues();
            v.put("_display_name", nome);
            v.put("mime_type", "application/pdf");
            v.put("relative_path", Environment.DIRECTORY_DOWNLOADS);
            Uri destino = null;
            try {
                destino = getContentResolver().insert(Uri.parse("content://media/external/downloads"), v);
            } catch (RuntimeException e) { /* avisado abaixo */ }
            gravar(arquivo, destino, "PDF salvo na pasta Downloads");
        } else {
            pendente = arquivo;
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("application/pdf");
            i.putExtra(Intent.EXTRA_TITLE, nome);
            try {
                startActivityForResult(i, 1);
            } catch (ActivityNotFoundException e) {
                toast("Este celular não deixa salvar arquivos.");
            }
        }
    }

    @Override
    protected void onActivityResult(int codigo, int resultado, Intent dados) {
        if (codigo == 2) {
            ArrayList<Uri> escolhidos = new ArrayList<>();
            if (resultado == RESULT_OK && dados != null) {
                ClipData varios = dados.getClipData();
                if (varios != null) {
                    for (int k = 0; k < varios.getItemCount(); k++) escolhidos.add(varios.getItemAt(k).getUri());
                } else if (dados.getData() != null) {
                    escolhidos.add(dados.getData());
                }
            }
            if (escolha != null) escolha.onReceiveValue(escolhidos.isEmpty() ? null : escolhidos.toArray(new Uri[0]));
            escolha = null;
            return;
        }
        if (codigo == 1 && resultado == RESULT_OK && dados != null && pendente != null) {
            gravar(pendente, dados.getData(), "PDF salvo");
        }
        pendente = null;
    }

    private void gravar(final String arquivo, final Uri destino, final String aviso) {
        final File dir = content;
        new Thread() {
            @Override
            public void run() {
                boolean ok = false;
                try {
                    byte[] dados = Updater.read(MainActivity.this.open(dir, arquivo));
                    OutputStream out = getContentResolver().openOutputStream(destino);
                    try {
                        out.write(dados);
                        ok = true;
                    } finally {
                        out.close();
                    }
                } catch (Exception e) { /* avisado abaixo */ }
                final boolean salvo = ok;
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (isDestroyed()) return;
                        toast(salvo ? aviso : "Não deu para salvar o PDF. Confira o espaço do celular.");
                        if (!salvo) return;
                        Intent ver = new Intent(Intent.ACTION_VIEW);
                        ver.setDataAndType(destino, "application/pdf");
                        ver.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        try {
                            startActivity(ver);
                        } catch (ActivityNotFoundException e) { /* sem leitor de PDF: o arquivo já está salvo */ }
                    }
                });
            }
        }.start();
    }

    /** Tela no brilho máximo e sem apagar enquanto o QR code está aberto. */
    private void brilho(boolean ligar) {
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.screenBrightness = ligar ? 1f : -1f;
        getWindow().setAttributes(p);
        if (ligar) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private void toast(String text) {
        Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web.getUrl() != null) out.putString("aba", Uri.parse(web.getUrl()).getFragment());
        out.putString("pendente", pendente);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}

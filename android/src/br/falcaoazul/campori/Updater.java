package br.falcaoazul.campori;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.List;

/** Baixa o conteúdo novo. Só troca de versão depois que todos os arquivos chegaram e conferem. */
public class Updater {
    public interface Source { InputStream open(String path) throws IOException; }

    public static final class Manifest {
        public int version;
        public final List<String[]> files = new ArrayList<String[]>(); // sha256, caminho
    }

    public static Manifest parse(String text) throws IOException {
        Manifest m = new Manifest();
        for (String line : text.split("\n")) {
            String[] p = line.trim().split(" ");
            if (p.length == 2 && p[0].equals("version")) m.version = Integer.parseInt(p[1]);
            else if (p.length == 2) {
                if (!p[1].matches("[A-Za-z0-9_./-]+") || p[1].contains("..") || p[1].startsWith("/"))
                    throw new IOException("caminho inválido");
                m.files.add(p);
            }
        }
        if (m.version <= 0 || m.files.isEmpty()) throw new IOException("lista de versão inválida");
        return m;
    }

    /** Devolve a pasta da nova versão, ou null se já está atualizado. */
    public static File update(String baseUrl, int currentVersion, Source current, File root) throws Exception {
        return update(baseUrl, currentVersion, current, root, null);
    }

    /** O mesmo, avisando quando há versão nova e o download vai começar. */
    public static File update(String baseUrl, int currentVersion, Source current, File root, Runnable comecou) throws Exception {
        String text = new String(read(download(baseUrl + "version.txt?t=" + System.currentTimeMillis())), "UTF-8");
        Manifest m = parse(text);
        if (m.version <= currentVersion) return null;
        if (comecou != null) comecou.run();
        File staging = new File(root, "baixando");
        for (String[] f : m.files) {
            File out = new File(staging, f[1]);
            if (out.isFile() && f[0].equals(sha(read(new FileInputStream(out))))) continue;
            byte[] data = null;
            try {
                byte[] old = read(current.open(f[1]));
                if (f[0].equals(sha(old))) data = old;
            } catch (IOException notThere) { /* arquivo novo */ }
            if (data == null) {
                data = read(download(baseUrl + "app/" + f[1] + "?v=" + m.version));
                if (!f[0].equals(sha(data))) throw new IOException("arquivo incompleto: " + f[1]);
            }
            write(out, data);
        }
        write(new File(staging, "version.txt"), text.getBytes("UTF-8"));
        File done = new File(root, "v" + m.version);
        delete(done);
        if (!staging.renameTo(done)) throw new IOException("não foi possível salvar");
        return done;
    }

    private static InputStream download(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new IOException("servidor respondeu " + c.getResponseCode());
        return c.getInputStream();
    }

    public static byte[] read(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            return out.toByteArray();
        } finally {
            in.close();
        }
    }

    private static void write(File f, byte[] data) throws IOException {
        f.getParentFile().mkdirs();
        FileOutputStream out = new FileOutputStream(f);
        try { out.write(data); } finally { out.close(); }
    }

    private static String sha(byte[] data) throws Exception {
        StringBuilder s = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(data)) s.append(String.format("%02x", b & 255));
        return s.toString();
    }

    public static void delete(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) delete(k);
        f.delete();
    }
}

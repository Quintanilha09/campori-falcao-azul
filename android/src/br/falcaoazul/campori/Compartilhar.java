package br.falcaoazul.campori;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Entrega os mapas a outros aplicativos, só para leitura e só os copiados para esta pasta. */
public class Compartilhar extends ContentProvider {
    static File pasta(Context c) {
        return new File(c.getCacheDir(), "compartilhar");
    }

    static Uri uri(String nome) {
        return new Uri.Builder().scheme("content").authority("br.falcaoazul.campori.compartilhar").appendPath(nome).build();
    }

    static String tipo(String nome) {
        return nome.endsWith(".pdf") ? "application/pdf" : "image/jpeg";
    }

    private File arquivo(Uri u) throws FileNotFoundException {
        String nome = u.getLastPathSegment();
        if (nome == null || nome.contains("/") || nome.startsWith(".")) throw new FileNotFoundException();
        File f = new File(pasta(getContext()), nome);
        if (!f.isFile()) throw new FileNotFoundException(nome);
        return f;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
        if (!"r".equals(modo)) throw new FileNotFoundException("só leitura");
        return ParcelFileDescriptor.open(arquivo(u), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] colunas, String s, String[] a, String o) {
        File f;
        try {
            f = arquivo(u);
        } catch (FileNotFoundException e) {
            return null;
        }
        if (colunas == null) colunas = new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(colunas);
        Object[] linha = new Object[colunas.length];
        for (int i = 0; i < colunas.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(colunas[i])) linha[i] = f.getName();
            if (OpenableColumns.SIZE.equals(colunas[i])) linha[i] = f.length();
        }
        c.addRow(linha);
        return c;
    }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return tipo(String.valueOf(u.getLastPathSegment())); }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}

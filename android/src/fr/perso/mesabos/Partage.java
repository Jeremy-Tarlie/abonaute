package fr.perso.mesabos;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;

/** Prête un seul fichier à l'appli choisie dans « Partager ». Fermé aux autres : Android n'ouvre que l'adresse donnée. */
public class Partage extends ContentProvider {
    /** Écrit le fichier dans le cache et prépare l'envoi. */
    static Intent envoyer(Context c, String nom, String type, byte[] contenu) throws IOException {
        if (!nom.matches("[A-Za-z0-9_-]+\\.[a-z]+")) throw new IOException("Nom inattendu");
        File dossier = dossier(c);
        if (!dossier.isDirectory() && !dossier.mkdirs()) throw new IOException("Cache inaccessible");
        File[] anciens = dossier.listFiles();
        if (anciens != null) for (File f : anciens) f.delete(); // une sauvegarde ne doit pas y rester
        try (FileOutputStream sortie = new FileOutputStream(new File(dossier, nom))) {
            sortie.write(contenu);
        }
        Uri adresse = new Uri.Builder().scheme("content").authority(c.getPackageName() + ".partage").appendPath(nom).build();
        Intent envoi = new Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, adresse).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        envoi.setClipData(android.content.ClipData.newRawUri(null, adresse)); // sans lui, l'accès n'est pas toujours transmis
        return Intent.createChooser(envoi, null).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
    }

    private static File dossier(Context c) {
        return new File(c.getCacheDir(), "partage");
    }

    private File fichier(Uri adresse) throws FileNotFoundException {
        String nom = adresse.getLastPathSegment();
        if (adresse.getPathSegments().size() != 1 || nom == null || !nom.matches("[A-Za-z0-9_-]+\\.[a-z]+")) throw new FileNotFoundException();
        return new File(dossier(getContext()), nom);
    }

    @Override
    public ParcelFileDescriptor openFile(Uri adresse, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException("Lecture seule");
        return ParcelFileDescriptor.open(fichier(adresse), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri adresse, String[] colonnes, String s, String[] a, String o) {
        try {
            File f = fichier(adresse);
            String[] voulues = colonnes == null ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : colonnes;
            Object[] ligne = new Object[voulues.length];
            for (int i = 0; i < voulues.length; i++) {
                ligne[i] = OpenableColumns.DISPLAY_NAME.equals(voulues[i]) ? f.getName() : OpenableColumns.SIZE.equals(voulues[i]) ? f.length() : null;
            }
            MatrixCursor table = new MatrixCursor(voulues, 1);
            table.addRow(ligne);
            return table;
        } catch (FileNotFoundException e) {
            return null;
        }
    }

    @Override
    public String getType(Uri adresse) {
        return String.valueOf(adresse.getLastPathSegment()).endsWith(".png") ? "image/png" : "application/json";
    }

    @Override public boolean onCreate() { return true; }
    @Override public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
    @Override public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}

package fr.perso.mesabos;

import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.provider.DocumentsContract.Document;
import android.util.Log;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;
import java.util.Map;
import java.util.TreeMap;
import org.json.JSONException;
import org.json.JSONObject;

/** Sauvegarde automatique dans un dossier choisi par l'utilisateur : un fichier par jour, les 5 derniers sont gardés. */
final class Dossier {
    private static final String DEBUT = "abonaute-auto-"; // on ne supprime que des fichiers à ce nom
    private static final int GARDES = 5;
    private static final int DROITS = Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION;

    private Dossier() {}

    static void choisir(Context c, Uri dossier) {
        c.getContentResolver().takePersistableUriPermission(dossier, DROITS);
        String ancien = prefs(c).getString("dossier", null);
        if (ancien != null && !ancien.equals(dossier.toString())) rendre(c, ancien);
        String id = DocumentsContract.getTreeDocumentId(dossier); // comme « primary:Documents/Abonaute »
        prefs(c).edit().clear().putString("dossier", dossier.toString()).putString("nom", id.substring(id.lastIndexOf(':') + 1)).apply();
    }

    static void oublier(Context c) {
        String ancien = prefs(c).getString("dossier", null);
        prefs(c).edit().clear().apply();
        if (ancien != null) rendre(c, ancien);
    }

    private static void rendre(Context c, String dossier) {
        try {
            c.getContentResolver().releasePersistableUriPermission(Uri.parse(dossier), DROITS);
        } catch (SecurityException e) {
            Log.w("MesAbos", "Droit déjà retiré", e);
        }
    }

    static String etat(Context c) {
        SharedPreferences p = prefs(c);
        try {
            String nom = p.getString("dossier", null) == null ? "" : p.getString("nom", "");
            if (nom.isEmpty() && p.contains("dossier")) nom = "dossier choisi";
            return new JSONObject().put("nom", nom).put("date", p.getLong("date", 0)).put("erreur", p.getBoolean("erreur", false)).toString();
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    static void ecrire(final Context c, final String nom, final String contenu) {
        final String dossier = prefs(c).getString("dossier", null);
        if (dossier == null || !nom.startsWith(DEBUT)) return;
        new Thread() {
            @Override
            public void run() {
                boolean erreur = false;
                try {
                    ecrireFichier(c.getContentResolver(), Uri.parse(dossier), nom, contenu);
                } catch (IOException | RuntimeException e) { // dossier supprimé, droit retiré, mémoire pleine…
                    Log.e("MesAbos", "Sauvegarde automatique impossible", e);
                    erreur = true;
                }
                if (!dossier.equals(prefs(c).getString("dossier", null))) return; // changé entre-temps
                SharedPreferences.Editor p = prefs(c).edit().putBoolean("erreur", erreur);
                if (!erreur) p.putLong("date", System.currentTimeMillis());
                p.commit();
                MainActivity.dansLaPage("typeof ECRANS !== 'undefined' && dossierChange(false)");
            }
        }.start();
    }

    private static synchronized void ecrireFichier(ContentResolver r, Uri dossier, String nom, String contenu) throws IOException {
        String racine = DocumentsContract.getTreeDocumentId(dossier);
        Map<String, Uri> copies = new TreeMap<>(Collections.<String>reverseOrder()); // la plus récente d'abord
        try (Cursor liste = r.query(DocumentsContract.buildChildDocumentsUriUsingTree(dossier, racine),
                new String[] {Document.COLUMN_DOCUMENT_ID, Document.COLUMN_DISPLAY_NAME}, null, null, null)) {
            while (liste != null && liste.moveToNext()) {
                String autre = liste.getString(1);
                if (autre != null && autre.startsWith(DEBUT)) copies.put(autre, DocumentsContract.buildDocumentUriUsingTree(dossier, liste.getString(0)));
            }
        }
        Uri fichier = copies.get(nom);
        if (fichier == null) {
            fichier = DocumentsContract.createDocument(r, DocumentsContract.buildDocumentUriUsingTree(dossier, racine), "application/json", nom);
            if (fichier == null) throw new IOException("Fichier impossible à créer");
            copies.put(nom, fichier);
        }
        try (OutputStream sortie = r.openOutputStream(fichier, "wt")) { // t : vide d'abord l'ancien contenu
            if (sortie == null) throw new IOException("Fichier inaccessible");
            sortie.write(contenu.getBytes("UTF-8"));
        }
        int n = 0;
        for (Uri copie : copies.values()) if (++n > GARDES) DocumentsContract.deleteDocument(r, copie);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("dossier", Context.MODE_PRIVATE);
    }
}

package fr.perso.mesabos;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.IOException;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Télécharge la liste des prix publics (interface/js/prix.js, sur la branche main) et prévient si l'un d'eux a changé.
 * La comparaison se fait ici : rien n'est envoyé. La page décide ensuite avec l'utilisateur (voir catalogue.js).
 */
final class Prix {
    private static final int TAILLE_MAX = 512 * 1024;

    private Prix() { }

    /** Abonnements à comparer : [{ id, nom, cle, prix }]. Liste vide si le réglage est coupé. */
    static void suivre(Context c, String json) {
        prefs(c).edit().putString("suivis", json).apply();
    }

    static String telecharger() throws IOException {
        if (Depot.NOM.isEmpty()) throw new IOException("Construit hors de GitHub");
        return new String(MiseAJour.lire("https://raw.githubusercontent.com/" + Depot.NOM + "/main/interface/js/prix.js", TAILLE_MAX), "UTF-8");
    }

    /** Appli fermée : une notification par abonnement et par nouveau prix. */
    static void comparer(Context c) throws IOException {
        try {
            JSONArray suivis = new JSONArray(prefs(c).getString("suivis", "[]"));
            if (suivis.length() == 0) return;
            String texte = telecharger();
            int debut = texte.indexOf('{'), fin = texte.lastIndexOf('}');
            if (debut < 0 || fin < debut) throw new IOException("Liste de prix illisible");
            JSONObject liste = new JSONObject(texte.substring(debut, fin + 1)).getJSONObject("prix");
            Set<String> dits = new HashSet<>(prefs(c).getStringSet("dits", new HashSet<String>()));
            for (int i = 0; i < suivis.length(); i++) {
                JSONObject s = suivis.getJSONObject(i);
                JSONObject formule = liste.optJSONObject(s.getString("cle"));
                if (formule == null) continue;
                double avant = s.getDouble("prix"), apres = formule.optDouble("prix", 0);
                if (!(apres > 0 && apres < 10000) || Math.abs(apres - avant) < .005) continue;
                if (!dits.add(s.getString("id") + " " + avant + " " + apres)) continue; // déjà annoncé
                Rappels.notifierPrix(c, s.getString("nom") + (apres > avant ? Widget.dit(c, " augmente", " is going up") : Widget.dit(c, " baisse", " is going down")),
                        String.format(Widget.anglais(c) ? Locale.UK : Locale.FRANCE, Widget.dit(c, "Le prix public passe de %.2f € à %.2f €. Touche pour voir.", "The public price goes from €%.2f to €%.2f. Tap to view."), avant, apres), s.getString("id"));
            }
            prefs(c).edit().putStringSet("dits", dits).apply();
        } catch (JSONException e) {
            throw new IOException(e);
        }
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("prix", Context.MODE_PRIVATE);
    }
}

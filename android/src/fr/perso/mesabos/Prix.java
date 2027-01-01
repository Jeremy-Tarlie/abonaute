package fr.perso.mesabos;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.IOException;
import java.text.NumberFormat;
import java.util.Currency;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Lit les prix officiels (Pages.java), ou la liste d'Abonaute (interface/js/prix.js, sur la branche main), et prévient si l'un d'eux a changé.
 * La comparaison se fait ici : rien n'est envoyé. La page décide ensuite avec l'utilisateur (voir catalogue.js).
 */
final class Prix {
    private static final int TAILLE_MAX = 512 * 1024;

    private Prix() { }

    /** Abonnements à comparer : [{ id, nom, cle, prix, pays, devise }]. Liste vide si le réglage est coupé. */
    static void suivre(Context c, String json) {
        prefs(c).edit().putString("suivis", json).apply();
    }

    /** fichier : prix.js ou taux.js. */
    static String telecharger(String fichier) throws IOException {
        if (Depot.NOM.isEmpty()) throw new IOException("Construit hors de GitHub");
        return new String(MiseAJour.lire("https://raw.githubusercontent.com/" + Depot.NOM + "/main/interface/js/" + fichier, TAILLE_MAX), "UTF-8");
    }

    /** Appli fermée : une notification par abonnement et par nouveau prix. */
    static void comparer(Context c) throws IOException {
        try {
            JSONArray suivis = new JSONArray(prefs(c).getString("suivis", "[]"));
            if (suivis.length() == 0) return;
            JSONObject tout = new JSONObject();
            try {
                String texte = telecharger("prix.js");
                int debut = texte.indexOf('{'), fin = texte.lastIndexOf('}');
                if (debut >= 0 && fin > debut) tout = new JSONObject(texte.substring(debut, fin + 1));
            } catch (IOException e) { /* la page officielle peut suffire */ }
            JSONObject autres = tout.optJSONObject("pays");
            Map<String, String> pages = new HashMap<>();
            Set<String> dits = new HashSet<>(prefs(c).getStringSet("dits", new HashSet<String>()));
            for (int i = 0; i < suivis.length(); i++) {
                JSONObject s = suivis.getJSONObject(i);
                String pays = s.optString("pays", "fr");
                JSONObject liste = "fr".equals(pays) ? tout.optJSONObject("prix") : autres == null ? null : autres.optJSONObject(pays);
                JSONObject formule = liste == null ? null : liste.optJSONObject(s.getString("cle"));
                // Le site officiel d'abord, sinon la liste d'Abonaute
                double avant = s.getDouble("prix"), apres = Pages.verifier(c, s, pages);
                if (apres == 0 && formule != null) apres = formule.optDouble("prix", 0);
                if (!(apres > 0 && apres < 10000) || Math.abs(apres - avant) < .005) continue;
                if (!dits.add(s.getString("id") + " " + avant + " " + apres)) continue; // déjà annoncé
                Rappels.notifierPrix(c, s.getString("nom") + (apres > avant ? Widget.dit(c, " augmente", " is going up") : Widget.dit(c, " baisse", " is going down")),
                        Widget.dit(c, "Le prix public passe de ", "The public price goes from ") + enClair(c, avant, s) + Widget.dit(c, " à ", " to ") + enClair(c, apres, s)
                                + Widget.dit(c, ". Touche pour voir.", ". Tap to view."), s.getString("id"));
            }
            prefs(c).edit().putStringSet("dits", dits).apply();
        } catch (JSONException e) {
            throw new IOException(e);
        }
    }

    private static String enClair(Context c, double prix, JSONObject suivi) {
        NumberFormat f = NumberFormat.getCurrencyInstance(Widget.anglais(c) ? Locale.UK : Locale.FRANCE);
        try {
            f.setCurrency(Currency.getInstance(suivi.optString("devise", "EUR")));
        } catch (IllegalArgumentException e) { /* monnaie inconnue de ce téléphone : l'euro ou la livre d'origine */ }
        return f.format(prix);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("prix", Context.MODE_PRIVATE);
    }
}

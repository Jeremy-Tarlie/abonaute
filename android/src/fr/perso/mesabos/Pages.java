package fr.perso.mesabos;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Lit les prix sur les pages officielles des services, comme interface/js/lecteur.js : garder les deux pareils.
 * Rien des abonnements n'est envoyé : la page demandée est celle que verrait n'importe quel visiteur, sans cookie.
 */
final class Pages {
    private static final int TAILLE_MAX = 4 * 1024 * 1024;
    private static final String[][] NOMMES = { { "nbsp", " " }, { "amp", "&" }, { "euro", "\u20ac" }, { "pound", "\u00a3" }, { "quot", "\"" }, { "apos", "'" },
        { "lt", "<" }, { "gt", ">" }, { "sup2", "\u00b2" }, { "sup3", "\u00b3" }, { "eacute", "\u00e9" }, { "Eacute", "\u00c9" }, { "egrave", "\u00e8" }, { "agrave", "\u00e0" }, { "ecirc", "\u00ea" } };
    private static Set<String> sites;

    private Pages() { }

    /** Seuls les sites de pages.js livrés avec l'appli peuvent être ouverts. */
    private static synchronized boolean permis(Context c, URL url) throws IOException {
        if (sites == null) {
            ByteArrayOutputStream contenu = new ByteArrayOutputStream();
            try (InputStream entree = c.getAssets().open("js/pages.js")) {
                byte[] bloc = new byte[8192];
                for (int n; (n = entree.read(bloc)) != -1; ) contenu.write(bloc, 0, n);
            }
            Set<String> lus = new HashSet<>();
            Matcher m = Pattern.compile("\"https://([^/\"]+)/").matcher(contenu.toString("UTF-8"));
            while (m.find()) lus.add(m.group(1));
            sites = lus;
        }
        return "https".equals(url.getProtocol()) && sites.contains(url.getHost());
    }

    static String lire(Context c, String adresse) throws IOException {
        URL url = new URL(adresse);
        for (int i = 0; i < 4; i++) {
            if (!permis(c, url)) throw new IOException("Site inconnu");
            HttpURLConnection lien = (HttpURLConnection) url.openConnection();
            lien.setConnectTimeout(15000);
            lien.setReadTimeout(30000);
            lien.setUseCaches(false);
            lien.setInstanceFollowRedirects(false); // vérifier d'abord où elle mène
            lien.setRequestProperty("User-Agent", "Mozilla/5.0 (compatible; Abonaute)");
            try {
                int code = lien.getResponseCode();
                if (code >= 300 && code < 400 && lien.getHeaderField("Location") != null) {
                    url = new URL(url, lien.getHeaderField("Location"));
                    continue;
                }
                if (code != 200) throw new IOException("Réponse " + code);
                ByteArrayOutputStream contenu = new ByteArrayOutputStream();
                try (InputStream entree = lien.getInputStream()) {
                    byte[] bloc = new byte[16384];
                    for (int n; (n = entree.read(bloc)) != -1; ) {
                        contenu.write(bloc, 0, n);
                        if (contenu.size() > TAILLE_MAX) throw new IOException("Page trop grosse");
                    }
                }
                return contenu.toString("UTF-8");
            } finally {
                lien.disconnect();
            }
        }
        throw new IOException("Trop de renvois");
    }

    static String texte(String page, boolean brut) {
        if (!brut) {
            page = Pattern.compile("<(script|style|noscript)\\b[\\s\\S]*?</\\1>", Pattern.CASE_INSENSITIVE).matcher(page).replaceAll(" ").replaceAll("<[^>]+>", " ");
            Matcher m = Pattern.compile("&#(x?)([0-9a-f]{1,6});", Pattern.CASE_INSENSITIVE).matcher(page);
            StringBuffer s = new StringBuffer();
            while (m.find()) {
                int n = 0x10000;
                try { n = Integer.parseInt(m.group(2), m.group(1).isEmpty() ? 10 : 16); } catch (NumberFormatException e) { /* pas un caractère */ }
                m.appendReplacement(s, Matcher.quoteReplacement(n < 0x10000 ? String.valueOf((char) n) : " "));
            }
            page = m.appendTail(s).toString();
            m = Pattern.compile("&([a-zA-Z]{2,6}[0-9]?);").matcher(page);
            s = new StringBuffer();
            while (m.find()) {
                String par = m.group();
                for (String[] x : NOMMES) if (x[0].equals(m.group(1))) par = x[1];
                m.appendReplacement(s, Matcher.quoteReplacement(par));
            }
            page = m.appendTail(s).toString();
        }
        return page.replaceAll("[\\u00ad\\u200b-\\u200f\\u2060]", "").replaceAll("[\\s\\u00a0\\u202f]+", " ");
    }

    /** Le prix écrit juste après l'un des repères, ou 0. demande : { devise, rang, reperes }. */
    static double trouver(String texte, JSONObject demande) throws JSONException {
        String s = symboles(demande.getString("devise")), n = "(\\d{1,4}(?:[.,]\\d\\d)?)(?![\\d.,]\\d)";
        Pattern motif = Pattern.compile(s + " ?" + n + "|" + n + " ?" + s);
        JSONArray reperes = demande.getJSONArray("reperes");
        int rang = demande.optInt("rang", 1);
        for (int r = 0; r < reperes.length(); r++) {
            String repere = reperes.getString(r);
            for (int i = texte.indexOf(repere); i >= 0; i = texte.indexOf(repere, i + 1)) {
                int debut = i + repere.length();
                Matcher m = motif.matcher(texte.substring(debut, Math.min(texte.length(), debut + 110)));
                for (int k = 1; m.find(); k++) {
                    if (k == 1 && m.start() > 6) break;
                    if (k == rang) return Double.parseDouble((m.group(1) != null ? m.group(1) : m.group(2)).replace(',', '.'));
                }
            }
        }
        return 0;
    }

    private static String symboles(String devise) {
        switch (devise) {
            case "EUR": return "(?:\u20ac|EUR)";
            case "GBP": return "(?:\u00a3|GBP)";
            case "USD": return "(?:US\\$|\\$US|\\$|USD)";
            case "CAD": return "(?:CA\\$|\\$|CAD)";
            default: return "(?:" + Pattern.quote(devise) + ")";
        }
    }

    /** Toutes les demandes d'une page : { cle: prix }. */
    static JSONObject chercher(String page, JSONArray demandes) throws JSONException {
        JSONObject lus = new JSONObject();
        Map<Boolean, String> textes = new HashMap<>();
        for (int i = 0; i < demandes.length(); i++) {
            JSONObject d = demandes.getJSONObject(i);
            boolean brut = d.optBoolean("brut");
            if (!textes.containsKey(brut)) textes.put(brut, texte(page, brut));
            double n = trouver(textes.get(brut), d);
            if (n > 0) lus.put(d.getString("cle"), n);
        }
        return lus;
    }

    // --- Appli fermée ---------------------------------------------------------

    /** Ce qui a été lu appli fermée, que la page reprend à l'ouverture : { cle: { prix, depuis, vu } }. */
    static String lectures(Context c) { return prefs(c).getString("lectures", "{}"); }

    /**
     * Lit la page officielle d'un abonnement suivi, une fois par jour. Renvoie son prix s'il y est affiché depuis deux jours
     * différents, sinon 0. dejaLues : pages de cette tournée, pour ne pas demander deux fois la même.
     */
    static double verifier(Context c, JSONObject suivi, Map<String, String> dejaLues) throws JSONException {
        JSONObject demande = suivi.optJSONObject("page");
        if (demande == null) return 0;
        String cle = demande.getString("cle"), url = suivi.getString("url"), le = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        JSONObject tout = new JSONObject(lectures(c)), l = tout.optJSONObject(cle);
        if (!le.equals(prefs(c).getString("lu " + cle, ""))) {
            if (!dejaLues.containsKey(url)) {
                String page = "";
                try { page = lire(c, url); } catch (IOException | RuntimeException e) { /* site injoignable : la prochaine fois */ }
                dejaLues.put(url, page);
            }
            String page = dejaLues.get(url);
            double n = page.isEmpty() ? 0 : trouver(texte(page, demande.optBoolean("brut")), demande), connu = suivi.getDouble("prix");
            if (n > connu * .4 && n < connu * 2.5) {
                if (l == null || l.getDouble("prix") != n) l = new JSONObject().put("prix", n).put("depuis", le);
                tout.put(cle, l.put("vu", le));
                prefs(c).edit().putString("lectures", tout.toString()).apply();
            }
            if (!page.isEmpty()) prefs(c).edit().putString("lu " + cle, le).apply();
        }
        return l != null && l.getString("vu").equals(le) && l.getString("depuis").compareTo(le) < 0 ? l.getDouble("prix") : 0;
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("pages", Context.MODE_PRIVATE);
    }
}

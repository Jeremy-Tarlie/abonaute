package fr.perso.mesabos;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Shader;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.util.SizeF;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;
import java.io.IOException;
import java.io.InputStream;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.NoSuchElementException;
import java.util.Scanner;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Widget : total, prochains prélèvements et constellation, présentés selon la place disponible.
 * Bande (une rangée), petit (étroit), moyen (large) ou grand (large et haut).
 * Les textes viennent de app.js (pourWidget) ; les dates sont revues chaque nuit.
 */
public class Widget extends AppWidgetProvider {
    private static final String MINUIT = "fr.perso.mesabos.MINUIT";
    private static final int HAUTEUR_LIGNE = 40; // dp, comme dans widget_ligne.xml

    @Override
    public void onReceive(Context c, Intent intent) {
        if (MINUIT.equals(intent.getAction())) toutDessiner(c);
        else super.onReceive(c, intent);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager gestionnaire, int[] widgets) {
        toutDessiner(c);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager gestionnaire, int widget, Bundle options) {
        gestionnaire.updateAppWidget(widget, pourTailles(c, options));
    }

    static void enregistrer(Context c, String json) {
        prefs(c).edit().putString("contenu", json).apply();
        toutDessiner(c);
    }

    private static JSONObject textes; // langues/natif.json : par langue, le français et sa traduction

    private static synchronized JSONObject textes(Context c) {
        if (textes == null) {
            try (InputStream f = c.getAssets().open("langues/natif.json"); Scanner s = new Scanner(f, "UTF-8").useDelimiter("\\A")) {
                textes = new JSONObject(s.next());
            } catch (IOException | JSONException | NoSuchElementException e) {
                Log.e("MesAbos", "Traductions illisibles", e);
                textes = new JSONObject();
            }
        }
        return textes;
    }

    /** Langue de l'appli. Avant son premier lancement, celle du téléphone décide. */
    static String langue(Context c) {
        String langue = lire(c).optString("langue");
        if (langue.isEmpty()) langue = Locale.getDefault().getLanguage();
        return langue.equals("fr") || textes(c).has(langue) ? langue : "en";
    }

    /** Pour écrire les dates et les prix comme dans la langue de l'appli. */
    static Locale region(Context c) {
        String langue = langue(c);
        return new Locale(langue, langue.equals("en") ? "GB" : langue.toUpperCase(Locale.ROOT));
    }

    static String dit(Context c, String francais, String anglais) {
        String langue = langue(c);
        if (langue.equals("fr")) return francais;
        JSONObject t = textes(c).optJSONObject(langue);
        return t == null ? anglais : t.optString(francais, anglais);
    }

    private static void toutDessiner(Context c) {
        AppWidgetManager gestionnaire = AppWidgetManager.getInstance(c);
        int[] widgets = gestionnaire.getAppWidgetIds(new ComponentName(c, Widget.class));
        if (widgets.length == 0) return;
        for (int w : widgets) gestionnaire.updateAppWidget(w, pourTailles(c, gestionnaire.getAppWidgetOptions(w)));
        // « Demain » devient « Aujourd'hui » : redessiner juste après minuit, sans réveiller le téléphone
        Calendar minuit = Calendar.getInstance();
        minuit.add(Calendar.DATE, 1);
        minuit.set(Calendar.HOUR_OF_DAY, 0);
        minuit.set(Calendar.MINUTE, 1);
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).set(AlarmManager.RTC, minuit.getTimeInMillis(), PendingIntent.getBroadcast(c, 0,
                new Intent(c, Widget.class).setAction(MINUIT), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    /** Une présentation par taille que peut prendre le widget (téléphone droit ou couché). */
    private static RemoteViews pourTailles(Context c, Bundle o) {
        if (Build.VERSION.SDK_INT >= 31) {
            ArrayList<SizeF> tailles = o.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES);
            if (tailles != null && !tailles.isEmpty()) {
                Map<SizeF, RemoteViews> vues = new HashMap<>();
                for (SizeF t : tailles) if (vues.size() < 4) vues.put(t, dessiner(c, t.getWidth(), t.getHeight()));
                return new RemoteViews(vues);
            }
        }
        int l = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT);
        if (l == 0 || h == 0) return dessiner(c, 250, 110);
        return new RemoteViews(dessiner(c, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH, l), o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, h)),
                dessiner(c, l, h));
    }

    /** Dessine pour une taille en dp. */
    static RemoteViews dessiner(Context c, float l, float h) {
        JSONObject o = lire(c);
        // Un texte agrandi dans les réglages du téléphone prend plus de place
        float zoom = Math.max(1, c.getResources().getConfiguration().fontScale), ligne = HAUTEUR_LIGNE * zoom;
        boolean etroit = l < 230, bande = h < 96 * zoom && !etroit, grand = !etroit && h >= 300 * zoom;
        int modele = bande ? R.layout.widget_bande : etroit ? R.layout.widget_petit : grand ? R.layout.widget_grand : R.layout.widget_moyen;

        String theme = o.optString("theme", "sombre");
        boolean nuit = (c.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        boolean clair = theme.equals("clair") || theme.equals("auto") && !nuit;
        int texte = clair ? 0xff101433 : Color.WHITE, doux = clair ? 0xff4a5282 : 0xffb4bbdf, alerte = clair ? 0xffb3261e : 0xffff9d92;
        JSONObject accents = o.optJSONObject("accents");
        int accent = couleur(accents == null ? "" : accents.optString(clair ? "clair" : "sombre"), clair ? 0xfff0b11d : 0xffffd25e);

        RemoteViews vue = new RemoteViews(c.getPackageName(), modele);
        vue.setInt(android.R.id.background, "setBackgroundResource", clair ? R.drawable.widget_clair : R.drawable.widget_sombre);
        vue.setOnClickPendingIntent(android.R.id.background, ouvrir(c, null));
        vue.setTextViewText(R.id.total, o.optString("total", "Abonaute"));
        vue.setTextColor(R.id.total, texte);
        String sous = o.optString("sous", dit(c, "Touche pour ouvrir l'appli", "Tap to open the app"));
        // Sans la place, on raccourcit plutôt que de laisser Android couper les mots
        boolean court = !grand && l < 360 * zoom;
        List<JSONObject> prochains = prochains(o.optJSONArray("prochains"));
        // Ce qui reste à payer ce mois-ci, tant qu'un prélèvement y est encore prévu
        String mois = new SimpleDateFormat("yyyy-MM", Locale.ROOT).format(new Date());
        String aVenir = prochains.isEmpty() || !prochains.get(0).optString("jour").startsWith(mois) ? "" : prochains.get(0).optString("reste");
        String debut = sous.split(",")[0];
        vue.setTextViewText(R.id.sous, court ? debut : !grand || aVenir.isEmpty() || l < 300 * zoom ? sous : debut + ", " + aVenir);
        vue.setTextColor(R.id.sous, doux);
        String conseil = grand ? o.optString("conseil") : "";
        float bas = conseil.isEmpty() ? 0 : 4 + 18 * zoom; // hauteur du conseil, sous les lignes
        JSONObject budget = o.optJSONObject("budget");
        boolean sousVisible = h >= 16 + 34 + 18 * zoom;
        int place; // nombre de lignes qui tiennent
        if (bande) place = 1;
        else if (etroit) {
            place = (int) ((h - 16 - 34 - 18 * zoom - 4) / ligne);
            // Juste trop bas : le prochain prélèvement est plus utile que « par mois »
            if (place < 1 && h >= 16 + 34 + 4 + ligne && !prochains.isEmpty()) {
                place = 1;
                sousVisible = false;
            }
        }
        else if (!grand) place = (int) ((h - 20) / ligne);
        else {
            // Le ciel garde au moins 62 dp, et prend toute la place que les lignes laissent
            float reste = h - 22 - 42 - 18 * zoom - (budget == null ? 0 : 12 + 18 * zoom) - 4 - bas;
            place = Math.min(6, (int) ((reste - 62) / ligne));
        }
        place = Math.max(0, Math.min(place, prochains.size()));
        vue.setViewVisibility(R.id.sous, sousVisible ? View.VISIBLE : View.GONE);
        vue.removeAllViews(R.id.lignes);
        for (int i = 0; i < place; i++) vue.addView(R.id.lignes, ligne(c, prochains.get(i), etroit || !grand && l < 300 * zoom, grand || l >= 420 * zoom, texte, doux, alerte));
        vue.setViewVisibility(R.id.lignes, place > 0 ? View.VISIBLE : View.GONE);

        if (!etroit && !bande) {
            vue.setViewVisibility(R.id.budget, budget == null || (!grand && h < 104 * zoom) ? View.GONE : View.VISIBLE);
            boolean depasse = budget != null && budget.optDouble("part") > 1.0001;
            if (budget != null) {
                vue.setTextViewText(R.id.budget, budget.optString(court && budget.has("court") ? "court" : "texte"));
                vue.setTextColor(R.id.budget, depasse ? alerte : doux);
            }
            float hautCiel = grand ? h - 22 - 42 - 18 * zoom - (budget == null ? 0 : 12 + 18 * zoom) - 4 - bas - place * ligne
                    : h - 20 - 36 - 18 * zoom - (budget == null ? 0 : 18 * zoom);
            JSONObject ciel = o.optJSONObject("ciel");
            boolean visible = ciel != null && hautCiel >= 40;
            vue.setViewVisibility(R.id.ciel, visible ? View.VISIBLE : View.GONE);
            if (visible) {
                String premier = prochains.isEmpty() ? "" : prochains.get(0).optString("id");
                vue.setImageViewBitmap(R.id.ciel, ciel(c, ciel, premier, grand ? l - 32 : (l - 42) / 2.25f, hautCiel, clair, accent));
                vue.setContentDescription(R.id.ciel, dit(c, "Constellation : ", "Constellation: ") + ciel.optString("nom"));
            }
            if (grand) {
                vue.setTextViewText(R.id.conseil, conseil);
                vue.setTextColor(R.id.conseil, texte);
                vue.setViewVisibility(R.id.conseil, conseil.isEmpty() ? View.GONE : View.VISIBLE);
                vue.setInt(R.id.plus, "setColorFilter", accent);
                vue.setContentDescription(R.id.plus, dit(c, "Ajouter un abonnement", "Add a subscription"));
                vue.setOnClickPendingIntent(R.id.plus, ouvrir(c, "+"));
                vue.setViewVisibility(R.id.barre, budget == null ? View.GONE : View.VISIBLE);
                if (budget != null) vue.setImageViewBitmap(R.id.barre, barre(c, l - 32, budget.optDouble("part", 0), depasse ? alerte : accent, clair ? 0xffd5daf1 : 0xff2a3060));
            }
        }
        return vue;
    }

    private static RemoteViews ligne(Context c, JSONObject p, boolean serre, boolean large, int texte, int doux, int alerte) {
        RemoteViews vue = new RemoteViews(c.getPackageName(), R.layout.widget_ligne);
        boolean resilier = p.optBoolean("resilier");
        String prix = p.optString("prix"), quand = quand(c, p.optString("jour"));
        vue.setTextViewText(R.id.nom, p.optString("nom"));
        vue.setTextColor(R.id.nom, texte);
        // Étroit : le prix passe sous le nom
        vue.setTextViewText(R.id.date, serre ? prix + ", " + enLigne(c, quand) : resilier && large ? quand + dit(c, ", à résilier", ", to cancel") : quand);
        vue.setTextColor(R.id.date, resilier ? alerte : doux);
        vue.setTextViewText(R.id.prix, prix);
        vue.setTextColor(R.id.prix, texte);
        vue.setViewVisibility(R.id.prix, serre ? View.GONE : View.VISIBLE);
        vue.setInt(R.id.point, "setColorFilter", couleur(p.optString("couleur"), 0xff7f8ff0));
        vue.setOnClickPendingIntent(R.id.ligne, ouvrir(c, p.optString("id")));
        return vue;
    }

    /** Le jour au milieu d'une ligne : sans majuscule, sauf les jours anglais, et les noms allemands. */
    private static String enLigne(Context c, String quand) {
        String langue = langue(c);
        if (langue.equals("fr")) quand = quand.replace("Aujourd'hui", "auj.");
        boolean garder = (langue.equals("en") || langue.equals("de")) && !quand.equals(dit(c, "Aujourd'hui", "Today")) && !quand.equals(dit(c, "Demain", "Tomorrow"));
        return garder ? quand : quand.substring(0, 1).toLowerCase(region(c)) + quand.substring(1);
    }

    /** Ouvre l'appli, ou directement un abonnement. */
    private static PendingIntent ouvrir(Context c, String abo) {
        Intent i = new Intent(c, MainActivity.class);
        if (abo != null && !abo.isEmpty()) i.putExtra(Rappels.ABO, abo);
        return PendingIntent.getActivity(c, abo == null ? 0 : abo.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static JSONObject lire(Context c) {
        try {
            return new JSONObject(prefs(c).getString("contenu", "{}"));
        } catch (JSONException e) {
            Log.e("MesAbos", "Contenu du widget illisible", e);
            return new JSONObject();
        }
    }

    private static List<JSONObject> prochains(JSONArray liste) {
        List<JSONObject> r = new ArrayList<>();
        String aujourdhui = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date());
        for (int i = 0; liste != null && i < liste.length() && r.size() < 12; i++) {
            JSONObject p = liste.optJSONObject(i);
            if (p != null && p.optString("jour").compareTo(aujourdhui) >= 0) r.add(p);
        }
        return r;
    }

    /** « Aujourd'hui », « Demain », « Vendredi » dans la semaine, puis « 3 janvier ». */
    private static String quand(Context c, String jour) {
        try {
            SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
            Date d = format.parse(jour);
            long n = Math.round((d.getTime() - format.parse(format.format(new Date())).getTime()) / 864e5);
            if (n == 0) return dit(c, "Aujourd'hui", "Today");
            if (n == 1) return dit(c, "Demain", "Tomorrow");
            Locale region = region(c);
            String langue = region.getLanguage();
            boolean de = langue.equals("es") || langue.equals("pt"); // « 3 de enero », « 3. Januar »
            String nom = new SimpleDateFormat(n < 7 ? "EEEE" : de ? "d 'de' MMMM" : langue.equals("de") ? "d. MMMM" : "d MMMM", region).format(d);
            return n < 7 ? nom.substring(0, 1).toUpperCase(region) + nom.substring(1) : langue.equals("fr") ? nom.replaceFirst("^1 ", "1er ") : nom;
        } catch (ParseException e) {
            return jour;
        }
    }

    private static int couleur(String texte, int sinon) {
        try {
            return Color.parseColor(texte);
        } catch (IllegalArgumentException | StringIndexOutOfBoundsException e) {
            return sinon;
        }
    }

    /** Même dessin que sur l'accueil : traits, étoiles colorées, et la prochaine prélevée en étoile brillante. */
    private static Bitmap ciel(Context c, JSONObject o, String premier, float l, float h, boolean clair, int accent) {
        float dp = Math.min(3, TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 1, c.getResources().getDisplayMetrics()));
        Bitmap image = Bitmap.createBitmap(Math.max(1, Math.round(l * dp)), Math.max(1, Math.round(h * dp)), Bitmap.Config.ARGB_8888);
        JSONArray points = o.optJSONArray("points"), traits = o.optJSONArray("traits"), etoiles = o.optJSONArray("etoiles");
        if (points == null || traits == null || etoiles == null || points.length() == 0) return image;
        Canvas toile = new Canvas(image);
        toile.scale(dp, dp);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);

        float x0 = Float.MAX_VALUE, y0 = x0, x1 = -x0, y1 = -x0;
        for (int i = 0; i < points.length(); i++) {
            float x = coord(points, i, 0), y = coord(points, i, 1);
            x0 = Math.min(x0, x); x1 = Math.max(x1, x);
            y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        float zoom = Math.max(.45f, Math.min(1, h / 150)), marge = 21 * zoom;
        float e = Math.min((l - 2 * marge) / Math.max(1e-3f, x1 - x0), (h - 2 * marge) / Math.max(1e-3f, y1 - y0));
        float[][] P = new float[points.length()][];
        for (int i = 0; i < P.length; i++) P[i] = new float[] {(coord(points, i, 0) - (x0 + x1) / 2) * e + l / 2, (coord(points, i, 1) - (y0 + y1) / 2) * e + h / 2};
        if (P.length == 1) P[0] = new float[] {l / 2, h / 2};

        if (clair) { // thème clair : une fenêtre ouverte sur la nuit, comme sur l'accueil
            p.setShader(new LinearGradient(0, 0, 0, h, new int[] {0xff0b0e27, 0xff151a45, 0xff2f3c94}, new float[] {0, .55f, 1}, Shader.TileMode.CLAMP));
            toile.drawRoundRect(0, 4, l, h - 4, 14, 14, p); // un peu d'air avec les textes voisins
            toile.clipRect(0, 4, l, h - 4);
            p.setShader(null);
        }
        // Fines étoiles du fond, toujours aux mêmes places
        java.util.Random hasard = new java.util.Random(7);
        p.setColor(Color.WHITE);
        for (int i = 0; i < l * h / 700; i++) {
            p.setAlpha(70 + hasard.nextInt(130));
            toile.drawCircle(hasard.nextFloat() * l, hasard.nextFloat() * h, .5f + hasard.nextFloat() * .6f, p);
        }
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(2 * zoom);
        p.setStrokeJoin(Paint.Join.ROUND);
        p.setColor(clair ? 0xff8290e6 : 0xff6d7bd0);
        for (int i = 0; i < traits.length(); i++) {
            JSONArray t = traits.optJSONArray(i);
            Path trait = new Path();
            for (int k = 0; t != null && k < t.length(); k++) {
                float[] a = P[t.optInt(k)];
                if (k == 0) trait.moveTo(a[0], a[1]); else trait.lineTo(a[0], a[1]);
            }
            toile.drawPath(trait, p);
        }
        p.setStyle(Paint.Style.FILL);
        for (int i = 0; i < Math.min(P.length, etoiles.length()); i++) {
            JSONObject etoile = etoiles.optJSONObject(i);
            float x = P[i][0], y = P[i][1], r = (float) etoile.optDouble("rayon", 4) * zoom;
            if (etoile.optString("id").equals(premier)) {
                float g = 19 * zoom, q = g * .15f;
                Path brillante = new Path();
                brillante.moveTo(x, y - g);
                brillante.quadTo(x + q, y - q, x + g, y);
                brillante.quadTo(x + q, y + q, x, y + g);
                brillante.quadTo(x - q, y + q, x - g, y);
                brillante.quadTo(x - q, y - q, x, y - g);
                p.setColor(accent);
                toile.drawPath(brillante, p);
            } else {
                p.setColor(couleur(etoile.optString("couleur"), 0xff7f8ff0));
                p.setAlpha(90);
                toile.drawCircle(x, y, r + 4 * zoom, p);
                p.setColor(Color.WHITE);
                toile.drawCircle(x, y, r, p);
            }
        }
        return image;
    }

    private static float coord(JSONArray points, int i, int k) {
        return (float) points.optJSONArray(i).optDouble(k);
    }

    private static Bitmap barre(Context c, float l, double part, int couleur, int fond) {
        float dp = c.getResources().getDisplayMetrics().density, h = 6 * dp;
        Bitmap image = Bitmap.createBitmap(Math.max(1, Math.round(l * dp)), Math.max(1, Math.round(h)), Bitmap.Config.ARGB_8888);
        Canvas toile = new Canvas(image);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        p.setColor(fond);
        toile.drawRoundRect(0, 0, image.getWidth(), h, h / 2, h / 2, p);
        p.setColor(couleur);
        toile.drawRoundRect(0, 0, Math.max(h, image.getWidth() * (float) Math.min(1, part)), h, h / 2, h / 2, p);
        return image;
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("widget", Context.MODE_PRIVATE);
    }
}

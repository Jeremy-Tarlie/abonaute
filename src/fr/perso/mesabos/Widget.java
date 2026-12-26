package fr.perso.mesabos;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Log;
import android.widget.RemoteViews;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Widget : total et prochain prélèvement. Les textes viennent de app.js ; la date est revue quelques fois par jour. */
public class Widget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager gestionnaire, int[] widgets) {
        gestionnaire.updateAppWidget(widgets, dessiner(c));
    }

    static void enregistrer(Context c, String json) {
        prefs(c).edit().putString("contenu", json).apply();
        AppWidgetManager.getInstance(c).updateAppWidget(new ComponentName(c, Widget.class), dessiner(c));
    }

    private static RemoteViews dessiner(Context c) {
        RemoteViews vue = new RemoteViews(c.getPackageName(), R.layout.widget);
        String total = "Abonaute", sous = "Touche pour ouvrir l'appli", prochain = "";
        try {
            String contenu = prefs(c).getString("contenu", null);
            if (contenu != null) {
                JSONObject o = new JSONObject(contenu);
                total = o.getString("total");
                sous = o.getString("sous");
                prochain = prochain(o.getJSONArray("prochains"));
            }
        } catch (JSONException | ParseException e) {
            Log.e("MesAbos", "Contenu du widget illisible", e);
        }
        vue.setTextViewText(R.id.total, total);
        vue.setTextViewText(R.id.sous, sous);
        vue.setTextViewText(R.id.prochain, prochain);
        vue.setOnClickPendingIntent(R.id.widget, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return vue;
    }

    /** « Demain : Netflix, 13,49 € », ou rien s'il n'y a plus de prélèvement connu. */
    private static String prochain(JSONArray liste) throws JSONException, ParseException {
        SimpleDateFormat lire = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
        String aujourdhui = lire.format(new Date());
        Calendar d = Calendar.getInstance();
        d.add(Calendar.DATE, 1);
        String demain = lire.format(d.getTime());
        for (int i = 0; i < liste.length(); i++) {
            JSONObject p = liste.getJSONObject(i);
            String jour = p.getString("jour");
            if (jour.compareTo(aujourdhui) < 0) continue;
            String quand = jour.equals(aujourdhui) ? "Aujourd'hui" : jour.equals(demain) ? "Demain"
                    : new SimpleDateFormat("d MMMM", Locale.FRANCE).format(lire.parse(jour));
            return quand + " : " + p.getString("nom") + ", " + p.getString("prix");
        }
        return "";
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("widget", Context.MODE_PRIVATE);
    }
}

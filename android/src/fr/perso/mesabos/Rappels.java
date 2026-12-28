package fr.perso.mesabos;

import android.annotation.TargetApi;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.util.Log;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Garde la liste des rappels et programme une seule alarme : la prochaine.
 * Quand elle sonne, affiche ce qui est dû puis programme la suivante.
 * Réveillé aussi au démarrage du téléphone, qui efface les alarmes.
 */
public class Rappels extends BroadcastReceiver {
    static final String ABO = "abo"; // identifiant de l'abonnement, dans l'intent d'une notification
    private static final String CANAL = "prelevements";
    private static final String CANAL_MAJ = "misesajour";
    private static final String CANAL_PRIX = "prix";
    private static final long RETARD_MAX = 2L * 24 * 60 * 60 * 1000;

    @Override
    public void onReceive(Context c, Intent intent) {
        traiter(c);
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())) {
            MiseAJour.programmer(c);
            MiseAJour.installee(c);
        }
    }

    static synchronized void enregistrer(Context c, String json) {
        traiter(c); // affiche d'abord ce qui est dû, avant de remplacer la liste
        prefs(c).edit().putString("liste", json).apply();
        traiter(c);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("rappels", Context.MODE_PRIVATE);
    }

    private static synchronized void traiter(Context c) {
        long maintenant = System.currentTimeMillis();
        long prochain = Long.MAX_VALUE;
        JSONArray reste = new JSONArray();
        try {
            JSONArray liste = new JSONArray(prefs(c).getString("liste", "[]"));
            for (int i = 0; i < liste.length(); i++) {
                JSONObject r = liste.getJSONObject(i);
                long quand = r.getLong("quand");
                if (quand > maintenant) {
                    reste.put(r);
                    prochain = Math.min(prochain, quand);
                } else if (maintenant - quand < RETARD_MAX) {
                    notifier(c, r.getString("titre"), r.getString("texte"), r.optString("id"));
                }
            }
        } catch (JSONException e) {
            Log.e("MesAbos", "Liste de rappels illisible", e);
            return;
        }
        prefs(c).edit().putString("liste", reste.toString()).apply();

        AlarmManager alarmes = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent alarme = PendingIntent.getBroadcast(c, 0, new Intent(c, Rappels.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarmes.cancel(alarme);
        if (prochain != Long.MAX_VALUE) {
            alarmes.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, prochain, alarme);
        }
    }

    /** Prélèvement à venir ; toucher la notification ouvre l'abonnement. */
    private static void notifier(Context c, String titre, String texte, String abo) {
        notifierAbo(c, CANAL, titre, texte, abo);
    }

    static void notifierPrix(Context c, String titre, String texte, String abo) {
        notifierAbo(c, CANAL_PRIX, titre, texte, abo);
    }

    private static void notifierAbo(Context c, String canal, String titre, String texte, String abo) {
        // Un numéro par abonnement, sinon toutes les notifications ouvriraient le même
        PendingIntent ouvrir = PendingIntent.getActivity(c, abo.hashCode(), new Intent(c, MainActivity.class).putExtra(ABO, abo),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        afficher(c, canal, titre, texte, ouvrir);
    }

    static void notifierMiseAJour(Context c, String titre, String texte) {
        afficher(c, CANAL_MAJ, titre, texte, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    private static void afficher(Context c, String canal, String titre, String texte, PendingIntent ouvrir) {
        NotificationManager gestionnaire = c.getSystemService(NotificationManager.class);
        Notification.Builder n = new Notification.Builder(c)
                .setSmallIcon(R.drawable.cloche)
                .setColor(Color.rgb(0x6d, 0x7b, 0xd0))
                .setContentTitle(titre)
                .setContentText(texte)
                .setStyle(new Notification.BigTextStyle().bigText(texte))
                .setContentIntent(ouvrir)
                .setAutoCancel(true);
        if (Build.VERSION.SDK_INT >= 26) { // canal obligatoire depuis Android 8
            creerCanaux(gestionnaire);
            n.setChannelId(canal);
        }
        gestionnaire.notify((titre + texte).hashCode(), n.build());
    }

    @TargetApi(26)
    private static void creerCanaux(NotificationManager gestionnaire) {
        gestionnaire.createNotificationChannel(new NotificationChannel(CANAL, "Prélèvements à venir", NotificationManager.IMPORTANCE_DEFAULT));
        gestionnaire.createNotificationChannel(new NotificationChannel(CANAL_MAJ, "Mises à jour", NotificationManager.IMPORTANCE_LOW));
        gestionnaire.createNotificationChannel(new NotificationChannel(CANAL_PRIX, "Changements de prix", NotificationManager.IMPORTANCE_DEFAULT));
    }

    /** Faux si l'utilisateur a refusé les notifications, ou coupé celles des prélèvements. */
    static boolean permis(Context c) {
        NotificationManager gestionnaire = c.getSystemService(NotificationManager.class);
        if (!gestionnaire.areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT < 26) return true;
        NotificationChannel canal = gestionnaire.getNotificationChannel(CANAL);
        return canal == null || canal.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }
}

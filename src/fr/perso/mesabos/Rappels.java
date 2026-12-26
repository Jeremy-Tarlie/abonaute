package fr.perso.mesabos;

import android.app.AlarmManager;
import android.app.Notification;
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
    private static final String CANAL = "prelevements";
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
                    notifier(c, r.getString("titre"), r.getString("texte"));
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

    static void notifier(Context c, String titre, String texte) {
        NotificationManager gestionnaire = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        PendingIntent ouvrir = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder n = new Notification.Builder(c)
                .setSmallIcon(R.drawable.cloche)
                .setColor(Color.rgb(0x6d, 0x7b, 0xd0))
                .setContentTitle(titre)
                .setContentText(texte)
                .setContentIntent(ouvrir)
                .setAutoCancel(true);
        if (Build.VERSION.SDK_INT >= 26) ajouterCanal(gestionnaire, n);
        gestionnaire.notify(titre.hashCode(), n.build());
    }

    /**
     * Canal obligatoire depuis Android 8. Passe par la réflexion car on compile
     * avec le SDK 23 ; avec un SDK 26 ou plus, appeler NotificationChannel directement.
     */
    private static void ajouterCanal(NotificationManager gestionnaire, Notification.Builder n) {
        try {
            Class<?> type = Class.forName("android.app.NotificationChannel");
            Object canal = type.getConstructor(String.class, CharSequence.class, int.class)
                    .newInstance(CANAL, "Prélèvements à venir", 3); // 3 = importance normale
            NotificationManager.class.getMethod("createNotificationChannel", type).invoke(gestionnaire, canal);
            Notification.Builder.class.getMethod("setChannelId", String.class).invoke(n, CANAL);
        } catch (ReflectiveOperationException e) {
            Log.e("MesAbos", "Canal de notification impossible à créer", e);
        }
    }
}

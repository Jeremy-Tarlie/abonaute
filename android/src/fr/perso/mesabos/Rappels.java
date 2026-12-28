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
import android.widget.Toast;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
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
    private static final String FAIT = "fr.perso.mesabos.FAIT"; // bouton touché sous une notification
    private static final long RETARD_MAX = 2L * 24 * 60 * 60 * 1000;

    @Override
    public void onReceive(Context c, Intent intent) {
        if (FAIT.equals(intent.getAction())) {
            noter(c, intent);
            return;
        }
        traiter(c);
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())) {
            MiseAJour.programmer(c);
            MiseAJour.installee(c);
        }
    }

    /** Garde l'action pour la page, qui la lira à sa prochaine ouverture, et oublie les rappels devenus inutiles. */
    private static synchronized void noter(Context c, Intent intent) {
        String abo = intent.getStringExtra(ABO), faire = intent.getStringExtra("faire");
        try {
            JSONArray actions = new JSONArray(prefs(c).getString("actions", "[]"));
            actions.put(new JSONObject().put("id", abo).put("faire", faire)
                    .put("jour", new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date())));
            SharedPreferences.Editor e = prefs(c).edit().putString("actions", actions.toString());
            if ("fini".equals(faire)) {
                JSONArray liste = new JSONArray(prefs(c).getString("liste", "[]")), reste = new JSONArray();
                for (int i = 0; i < liste.length(); i++) if (!liste.getJSONObject(i).optString("id").equals(abo)) reste.put(liste.get(i));
                e.putString("liste", reste.toString());
            }
            e.commit(); // l'appli peut être arrêtée juste après
        } catch (JSONException e) {
            Log.e("MesAbos", "Action illisible", e);
        }
        c.getSystemService(NotificationManager.class).cancel(intent.getIntExtra("notification", 0));
        Toast.makeText(c, "fini".equals(faire) ? Widget.dit(c, "Noté : résilié", "Noted: cancelled") : Widget.dit(c, "Noté : à résilier", "Noted: to cancel"), Toast.LENGTH_SHORT).show();
        MainActivity.dansLaPage("typeof ECRANS !== 'undefined' && actionsLues(true)");
    }

    /** Rend une seule fois les actions en attente. */
    static synchronized String lireActions(Context c) {
        String actions = prefs(c).getString("actions", "[]");
        prefs(c).edit().remove("actions").commit();
        return actions;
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
                    notifier(c, r.getString("titre"), r.getString("texte"), r.optString("id"), r.optString("faire"));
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
    private static void notifier(Context c, String titre, String texte, String abo, String faire) {
        notifierAbo(c, CANAL, titre, texte, abo, faire);
    }

    static void notifierPrix(Context c, String titre, String texte, String abo) {
        notifierAbo(c, CANAL_PRIX, titre, texte, abo, "");
    }

    private static void notifierAbo(Context c, String canal, String titre, String texte, String abo, String faire) {
        // Un numéro par abonnement, sinon toutes les notifications ouvriraient le même
        PendingIntent ouvrir = PendingIntent.getActivity(c, abo.hashCode(), new Intent(c, MainActivity.class).putExtra(ABO, abo),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Action bouton = null;
        if (!faire.isEmpty()) {
            Intent fait = new Intent(c, Rappels.class).setAction(FAIT).putExtra(ABO, abo).putExtra("faire", faire).putExtra("notification", (titre + texte).hashCode());
            bouton = new Notification.Action.Builder(null, "fini".equals(faire) ? Widget.dit(c, "C'est résilié", "It's cancelled") : Widget.dit(c, "Je veux le résilier", "I want to cancel"),
                    PendingIntent.getBroadcast(c, (abo + faire).hashCode(), fait, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build();
        }
        afficher(c, canal, titre, texte, ouvrir, bouton);
    }

    static void notifierMiseAJour(Context c, String titre, String texte) {
        afficher(c, CANAL_MAJ, titre, texte, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE), null);
    }

    private static void afficher(Context c, String canal, String titre, String texte, PendingIntent ouvrir, Notification.Action bouton) {
        NotificationManager gestionnaire = c.getSystemService(NotificationManager.class);
        Notification.Builder n = new Notification.Builder(c)
                .setSmallIcon(R.drawable.cloche)
                .setColor(Color.rgb(0x6d, 0x7b, 0xd0))
                .setContentTitle(titre)
                .setContentText(texte)
                .setStyle(new Notification.BigTextStyle().bigText(texte))
                .setContentIntent(ouvrir)
                .setAutoCancel(true);
        if (bouton != null) n.addAction(bouton);
        if (Build.VERSION.SDK_INT >= 26) { // canal obligatoire depuis Android 8
            creerCanaux(c, gestionnaire);
            n.setChannelId(canal);
        }
        gestionnaire.notify((titre + texte).hashCode(), n.build());
    }

    @TargetApi(26)
    private static void creerCanaux(Context c, NotificationManager gestionnaire) {
        gestionnaire.createNotificationChannel(new NotificationChannel(CANAL, Widget.dit(c, "Prélèvements à venir", "Upcoming payments"), NotificationManager.IMPORTANCE_DEFAULT));
        gestionnaire.createNotificationChannel(new NotificationChannel(CANAL_MAJ, Widget.dit(c, "Mises à jour", "Updates"), NotificationManager.IMPORTANCE_LOW));
        gestionnaire.createNotificationChannel(new NotificationChannel(CANAL_PRIX, Widget.dit(c, "Changements de prix", "Price changes"), NotificationManager.IMPORTANCE_DEFAULT));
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

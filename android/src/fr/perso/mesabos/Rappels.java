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
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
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
    private static final long JOUR = 24L * 60 * 60 * 1000;
    private static final long RETARD_MAX = 2 * JOUR;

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
        if ("demain".equals(faire)) {
            reporter(c, intent);
            return;
        }
        try {
            JSONArray actions = new JSONArray(prefs(c).getString("actions", "[]"));
            actions.put(new JSONObject().put("id", abo).put("faire", faire)
                    .put("jour", new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date())));
            SharedPreferences.Editor e = prefs(c).edit().putString("actions", actions.toString());
            if ("fini".equals(faire)) {
                for (String cle : new String[] {"liste", "reports"}) {
                    JSONArray liste = new JSONArray(prefs(c).getString(cle, "[]")), reste = new JSONArray();
                    for (int i = 0; i < liste.length(); i++) if (!liste.getJSONObject(i).optString("id").equals(abo)) reste.put(liste.get(i));
                    e.putString(cle, reste.toString());
                }
            }
            e.commit(); // l'appli peut être arrêtée juste après
        } catch (JSONException e) {
            Log.e("MesAbos", "Action illisible", e);
        }
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(intent.getIntExtra("notification", 0));
        Toast.makeText(c, "fini".equals(faire) ? Widget.dit(c, "Noté : résilié", "Noted: cancelled") : Widget.dit(c, "Noté : à résilier", "Noted: to cancel"), Toast.LENGTH_SHORT).show();
        MainActivity.dansLaPage("typeof ECRANS !== 'undefined' && actionsLues(true)");
    }

    /** « Me le redire demain » : le même rappel, 24 heures plus tard. */
    private static void reporter(Context c, Intent intent) {
        try {
            JSONArray reports = new JSONArray(prefs(c).getString("reports", "[]"));
            reports.put(new JSONObject(intent.getStringExtra("rappel")).put("quand", System.currentTimeMillis() + JOUR));
            prefs(c).edit().putString("reports", reports.toString()).commit(); // l'appli peut être arrêtée juste après
        } catch (JSONException e) {
            Log.e("MesAbos", "Rappel illisible", e);
        }
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(intent.getIntExtra("notification", 0));
        Toast.makeText(c, Widget.dit(c, "Je te le redis demain", "I'll remind you tomorrow"), Toast.LENGTH_SHORT).show();
        traiter(c);
    }

    /** Oublie les rappels reportés d'un abonnement supprimé, résilié ou sans rappel : il n'est plus dans la nouvelle liste. */
    private static void trierReports(Context c, String json) {
        try {
            JSONArray reports = new JSONArray(prefs(c).getString("reports", "[]")), liste = new JSONArray(json), reste = new JSONArray();
            if (reports.length() == 0) return;
            Set<String> connus = new HashSet<>();
            for (int i = 0; i < liste.length(); i++) connus.addAll(abonnements(liste.getJSONObject(i)));
            for (int i = 0; i < reports.length(); i++) if (connus.containsAll(abonnements(reports.getJSONObject(i)))) reste.put(reports.get(i));
            prefs(c).edit().putString("reports", reste.toString()).apply();
        } catch (JSONException e) {
            Log.e("MesAbos", "Rappels reportés illisibles", e);
        }
    }

    /** Un rappel groupé (« ids ») parle de plusieurs abonnements. */
    private static Set<String> abonnements(JSONObject r) {
        Set<String> s = new HashSet<>();
        JSONArray ids = r.optJSONArray("ids");
        if (ids == null) s.add(r.optString("id"));
        else for (int i = 0; i < ids.length(); i++) s.add(ids.optString(i));
        return s;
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
        trierReports(c, json);
        traiter(c);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("rappels", Context.MODE_PRIVATE);
    }

    private static synchronized void traiter(Context c) {
        long maintenant = System.currentTimeMillis();
        long prochain = Long.MAX_VALUE;
        SharedPreferences.Editor garder = prefs(c).edit();
        try {
            for (String cle : new String[] {"liste", "reports"}) {
                JSONArray liste = new JSONArray(prefs(c).getString(cle, "[]")), reste = new JSONArray();
                for (int i = 0; i < liste.length(); i++) {
                    JSONObject r = liste.getJSONObject(i);
                    long quand = r.getLong("quand");
                    if (quand > maintenant) {
                        reste.put(r);
                        prochain = Math.min(prochain, quand);
                    } else if (maintenant - quand < RETARD_MAX) {
                        notifierAbo(c, CANAL, r.getString("titre"), r.getString("texte"), r.optString("id"), r.optString("faire"), r);
                    }
                }
                garder.putString(cle, reste.toString());
            }
        } catch (JSONException e) {
            Log.e("MesAbos", "Liste de rappels illisible", e);
            return;
        }
        garder.apply();

        AlarmManager alarmes = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent alarme = PendingIntent.getBroadcast(c, 0, new Intent(c, Rappels.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarmes.cancel(alarme);
        if (prochain != Long.MAX_VALUE) {
            if (Build.VERSION.SDK_INT >= 23) alarmes.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, prochain, alarme);
            else alarmes.set(AlarmManager.RTC_WAKEUP, prochain, alarme); // pas encore de veille profonde
        }
    }

    static void notifierPrix(Context c, String titre, String texte, String abo) {
        notifierAbo(c, CANAL_PRIX, titre, texte, abo, "", null);
    }

    /** Toucher la notification ouvre l'abonnement. rappel : celui à redire demain, ou null. */
    private static void notifierAbo(Context c, String canal, String titre, String texte, String abo, String faire, JSONObject rappel) {
        // Un numéro par abonnement, sinon toutes les notifications ouvriraient le même
        PendingIntent ouvrir = PendingIntent.getActivity(c, abo.hashCode(), new Intent(c, MainActivity.class).putExtra(ABO, abo),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        List<Notification.Action> boutons = new ArrayList<>();
        if (!faire.isEmpty()) {
            boutons.add(bouton(c, "fini".equals(faire) ? Widget.dit(c, "C'est résilié", "It's cancelled") : Widget.dit(c, "Je veux le résilier", "I want to cancel"),
                    abo + faire, new Intent().putExtra(ABO, abo).putExtra("faire", faire), titre, texte));
        }
        // Demain, le prélèvement sera peut-être passé : inutile de le redire
        if (rappel != null && System.currentTimeMillis() + JOUR < rappel.optLong("jusqua")) {
            boutons.add(bouton(c, Widget.dit(c, "Me le redire demain", "Remind me tomorrow"),
                    titre + texte + " demain", new Intent().putExtra("faire", "demain").putExtra("rappel", rappel.toString()), titre, texte));
        }
        afficher(c, canal, titre, texte, ouvrir, boutons);
    }

    /** numero : propre à chaque bouton, sinon tous feraient la même chose. */
    @SuppressWarnings("deprecation") // la forme à icône n'existe pas sur Android 5
    private static Notification.Action bouton(Context c, String nom, String numero, Intent quoi, String titre, String texte) {
        Intent fait = quoi.setClass(c, Rappels.class).setAction(FAIT).putExtra("notification", (titre + texte).hashCode());
        return new Notification.Action.Builder(0, nom, PendingIntent.getBroadcast(c, numero.hashCode(), fait, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build();
    }

    static void notifierMiseAJour(Context c, String titre, String texte) {
        afficher(c, CANAL_MAJ, titre, texte, PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE), new ArrayList<Notification.Action>());
    }

    private static void afficher(Context c, String canal, String titre, String texte, PendingIntent ouvrir, List<Notification.Action> boutons) {
        NotificationManager gestionnaire = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder n = new Notification.Builder(c)
                .setSmallIcon(R.drawable.cloche)
                .setColor(Color.rgb(0x6d, 0x7b, 0xd0))
                .setContentTitle(titre)
                .setContentText(texte)
                .setStyle(new Notification.BigTextStyle().bigText(texte))
                .setContentIntent(ouvrir)
                .setAutoCancel(true);
        for (Notification.Action b : boutons) n.addAction(b);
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
        NotificationManager gestionnaire = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT < 24) return true; // Android ne sait pas encore le dire
        if (!gestionnaire.areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT < 26) return true;
        NotificationChannel canal = gestionnaire.getNotificationChannel(CANAL);
        return canal == null || canal.getImportance() != NotificationManager.IMPORTANCE_NONE;
    }
}

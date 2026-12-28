package fr.perso.mesabos;

import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.os.Build;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Compare la version installée à la dernière Release GitHub, et l'installe.
 * Appli ouverte : la page affiche une popup. Appli fermée : Recherche installe sans rien demander
 * (Android 12 et plus), sinon une notification prévient.
 * Android refuse tout APK qui n'est pas signé avec la même clé.
 * Reçoit aussi les réponses d'Android pendant l'installation.
 */
public class MiseAJour extends BroadcastReceiver {
    private static final int TAILLE_MAX = 50 * 1024 * 1024;
    private static final int TACHE = 1;

    /** Renvoie le tag de la Release si elle est plus récente que l'appli, sinon null. */
    static String chercher(Context c) throws IOException {
        if (Depot.NOM.isEmpty()) return null; // construit hors de GitHub
        try {
            JSONObject version = new JSONObject(new String(
                    telecharger("latest/download/version.json", 10000), "UTF-8"));
            String tag = version.getString("tag");
            if (!tag.matches("[A-Za-z0-9._+-]+")) throw new IOException("Tag inattendu");
            int installee = c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode;
            return version.getInt("code") > installee ? tag : null;
        } catch (JSONException | PackageManager.NameNotFoundException e) {
            throw new IOException(e);
        }
    }

    /** Télécharge et installe. Avec discret, abandonne si l'appli a été ouverte entre-temps. */
    static synchronized void installer(Context c, String tag, boolean discret) throws IOException {
        byte[] apk = telecharger("download/" + tag + "/abonaute.apk", TAILLE_MAX);
        PackageInstaller installeur = c.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo ancienne : installeur.getMySessions()) {
            installeur.abandonSession(ancienne.getSessionId()); // essais restés en plan
        }
        PackageInstaller.SessionParams reglages =
                new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        reglages.setAppPackageName(c.getPackageName());
        if (Build.VERSION.SDK_INT >= 31) reglages.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int numero = installeur.createSession(reglages);
        try (PackageInstaller.Session session = installeur.openSession(numero)) {
            try (OutputStream sortie = session.openWrite("abonaute.apk", 0, apk.length)) {
                sortie.write(apk);
                session.fsync(sortie);
            }
            if (discret && MainActivity.visible) {
                session.abandon();
                return;
            }
            prefs(c).edit().putBoolean("enCours", true).commit(); // l'appli va être arrêtée
            // Android ajoute sa réponse à l'intent : il doit être modifiable
            PendingIntent reponse = PendingIntent.getBroadcast(c, 0, new Intent(c, MiseAJour.class),
                    PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0));
            session.commit(reponse.getIntentSender());
        }
    }

    /** Réponse d'Android : confirmation à demander, ou échec. Un succès arrête l'appli. */
    @Override
    public void onReceive(Context c, Intent intent) {
        int etat = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (etat == PackageInstaller.STATUS_SUCCESS) return;
        if (etat == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirmer = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (MainActivity.visible && confirmer != null) {
                c.startActivity(confirmer.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } else {
                prefs(c).edit().remove("enCours").apply();
                Rappels.notifierMiseAJour(c, Widget.dit(c, "Mise à jour disponible", "Update available"), Widget.dit(c, "Touche pour ouvrir Abonaute et l'installer", "Tap to open Abonaute and install it"));
            }
            return;
        }
        prefs(c).edit().remove("enCours").apply();
        boolean annule = etat == PackageInstaller.STATUS_FAILURE_ABORTED;
        if (!annule) Log.e("MesAbos", "Installation refusée : " + intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
        MainActivity.dansLaPage("miseAJourArretee(" + annule + ")");
    }

    /** Appelée une fois la nouvelle version en place. */
    static void installee(Context c) {
        if (!prefs(c).getBoolean("enCours", false)) return; // installée à la main
        prefs(c).edit().remove("enCours").remove("annoncee").apply();
        Rappels.notifierMiseAJour(c, Widget.dit(c, "Abonaute est à jour", "Abonaute is up to date"), Widget.dit(c, "Touche pour voir les nouveautés", "Tap to see what's new"));
    }

    /** Appli fermée : prévient une seule fois par version. */
    static void annoncer(Context c, String tag) {
        MainActivity.dansLaPage("miseAJourTrouvee('" + tag + "', true)");
        if (tag.equals(prefs(c).getString("annoncee", null))) return;
        prefs(c).edit().putString("annoncee", tag).apply();
        Rappels.notifierMiseAJour(c, Widget.dit(c, "Mise à jour disponible", "Update available"), Widget.dit(c, "Touche pour ouvrir Abonaute et l'installer", "Tap to open Abonaute and install it"));
    }

    /** Cherche deux fois par jour, même appli fermée. */
    static void programmer(Context c) {
        if (Depot.NOM.isEmpty()) return;
        JobScheduler taches = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        for (JobInfo t : taches.getAllPendingJobs()) if (t.getId() == TACHE) return; // garder son rythme
        taches.schedule(new JobInfo.Builder(TACHE, new ComponentName(c, Recherche.class))
                .setPeriodic(12L * 60 * 60 * 1000)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPersisted(true).build());
    }

    /** Réglage « Installer les nouvelles versions toutes seules ». */
    static void autoriserAuto(Context c, boolean oui) {
        prefs(c).edit().putBoolean("auto", oui).apply();
    }

    /** Vrai si l'utilisateur le veut bien et si Android peut remplacer l'appli sans confirmation. */
    static boolean discretPossible(Context c) {
        return Build.VERSION.SDK_INT >= 31 && prefs(c).getBoolean("auto", true) && c.getPackageManager().canRequestPackageInstalls();
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("miseajour", Context.MODE_PRIVATE);
    }

    private static byte[] telecharger(String chemin, int max) throws IOException {
        return lire("https://github.com/" + Depot.NOM + "/releases/" + chemin, max);
    }

    static byte[] lire(String adresse, int max) throws IOException {
        HttpURLConnection lien = (HttpURLConnection) new URL(adresse).openConnection();
        lien.setConnectTimeout(15000);
        lien.setReadTimeout(30000);
        lien.setUseCaches(false);
        try {
            if (lien.getResponseCode() != 200) throw new IOException("Réponse " + lien.getResponseCode());
            ByteArrayOutputStream contenu = new ByteArrayOutputStream();
            try (InputStream entree = lien.getInputStream()) {
                byte[] bloc = new byte[8192];
                for (int n; (n = entree.read(bloc)) != -1; ) {
                    contenu.write(bloc, 0, n);
                    if (contenu.size() > max) throw new IOException("Fichier trop gros");
                }
            }
            return contenu.toByteArray();
        } finally {
            lien.disconnect();
        }
    }
}

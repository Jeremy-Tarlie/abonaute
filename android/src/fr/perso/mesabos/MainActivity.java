package fr.perso.mesabos;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Affiche l'application web embarquée dans assets/. La page n'a pas accès à Internet ; seuls MiseAJour et Prix s'en servent. */
public class MainActivity extends Activity {
    private static final ExecutorService LECTEUR = Executors.newSingleThreadExecutor(); // une page de prix à la fois
    private static final String NOTIFICATIONS = "android.permission.POST_NOTIFICATIONS";
    private static final int ECRIRE = 2, LIRE = 3, RELEVE = 4, DOSSIER = 5;
    private static final int TAILLE_MAX = 5 * 1024 * 1024;
    // Si la page n'est pas encore chargée, app.js lira le fichier à son démarrage
    private static final String LIRE_RELEVE = "typeof ECRANS !== 'undefined' && releveLu()";
    static volatile boolean visible; // l'appli est à l'écran
    private static MainActivity ouverte; // utilisée seulement sur le fil principal
    private WebView web;
    private Verrou verrou;
    private volatile String aEcrire; // sauvegarde en attente du choix de l'emplacement
    private volatile String lu;      // sauvegarde lue, en attente de app.js
    private volatile String releve;  // relevé bancaire lu, en attente de releve.js
    private volatile String aOuvrir; // abonnement d'une notification touchée, en attente de app.js

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) aEcrire = state.getString("aEcrire");
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x10, 0x14, 0x33));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true); // pour localStorage
        web.getSettings().setBlockNetworkLoads(true);
        // La page ne lit que ses propres fichiers (assets/), et ne peut pas en ouvrir une autre
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView vue, WebResourceRequest demande) {
                return !demande.getUrl().toString().startsWith("file:///android_asset/");
            }

            @Override
            @SuppressWarnings("deprecation") // celle qu'appellent Android 5 et 6
            public boolean shouldOverrideUrlLoading(WebView vue, String adresse) {
                return !adresse.startsWith("file:///android_asset/");
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Pont(), "Android");
        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
        verrou = new Verrou(this);
        ouverte = this;
        MiseAJour.programmer(this);
        // Déjà traité si Android recrée l'appli ou la rouvre depuis les applis récentes
        if (state == null && (getIntent().getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) recevoir(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        recevoir(intent);
    }

    /** Notification touchée, ou fichier envoyé par une autre appli avec « Partager » ou « Ouvrir avec ». */
    private void recevoir(Intent intent) {
        String action = intent.getAction();
        if (Intent.ACTION_SEND.equals(action) || Intent.ACTION_VIEW.equals(action)) {
            try {
                Uri fichier = Intent.ACTION_VIEW.equals(action) ? intent.getData() : (Uri) intent.getParcelableExtra(Intent.EXTRA_STREAM);
                CharSequence texte = intent.getCharSequenceExtra(Intent.EXTRA_TEXT);
                // Seulement content:// : une autre appli ne doit pas pouvoir désigner nos fichiers privés
                if (fichier != null && "content".equals(fichier.getScheme())) releve = decoder(lireFichier(fichier));
                else if (fichier == null && texte != null && texte.length() <= TAILLE_MAX) releve = texte.toString();
                else throw new IOException("Rien à lire");
                dansLaPage(LIRE_RELEVE);
            } catch (IOException | RuntimeException e) {
                Log.e("MesAbos", "Fichier partagé illisible", e);
                avertir("Impossible de lire ce fichier", "Can't read this file");
            }
        } else if (intent.hasExtra(Rappels.ABO)) {
            aOuvrir = intent.getStringExtra(Rappels.ABO);
            dansLaPage("typeof ECRANS !== 'undefined' && ouvrirDepuisAndroid()");
        }
    }

    private byte[] lireFichier(Uri fichier) throws IOException {
        try (InputStream entree = getContentResolver().openInputStream(fichier)) {
            if (entree == null) throw new IOException("Fichier inaccessible");
            ByteArrayOutputStream contenu = new ByteArrayOutputStream();
            byte[] bloc = new byte[8192];
            for (int n; (n = entree.read(bloc)) != -1; ) {
                contenu.write(bloc, 0, n);
                if (contenu.size() > TAILLE_MAX) throw new IOException("Fichier trop gros");
            }
            return contenu.toByteArray();
        }
    }

    @Override
    public void onConfigurationChanged(Configuration nouvelle) {
        super.onConfigurationChanged(nouvelle);
        dansLaPage("typeof ECRANS !== 'undefined' && themeChange()");
    }

    @Override
    public void onRequestPermissionsResult(int demande, String[] permissions, int[] reponses) {
        super.onRequestPermissionsResult(demande, permissions, reponses);
        dansLaPage("typeof ECRANS !== 'undefined' && notificationsChangees()");
    }

    @Override
    protected void onStart() {
        super.onStart();
        visible = true;
        verrou.onStart();
    }

    @Override
    protected void onStop() {
        visible = false;
        verrou.onStop();
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        if (ouverte == this) ouverte = null;
        super.onDestroy();
    }

    /** Exécute du JavaScript dans la page, si l'appli est ouverte. */
    static void dansLaPage(final String code) {
        new Handler(Looper.getMainLooper()).post(new Runnable() {
            @Override
            public void run() {
                if (ouverte != null) ouverte.web.evaluateJavascript(code, null);
            }
        });
    }

    /** Android peut fermer l'appli pendant le choix du fichier : on garde le contenu, sauf s'il est trop gros (Android fermerait l'appli). */
    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        if (aEcrire != null && aEcrire.length() < 100000) state.putString("aEcrire", aEcrire);
    }

    @Override
    protected void onActivityResult(int demande, int resultat, Intent retour) {
        super.onActivityResult(demande, resultat, retour);
        if (demande == Verrou.OUVRIR || demande == Verrou.ACTIVER) {
            verrou.reponse(demande, resultat == RESULT_OK);
            if (demande == Verrou.ACTIVER) dansLaPage("verrouChange()");
            return;
        }
        if (resultat != RESULT_OK || retour == null || retour.getData() == null) {
            if (demande == ECRIRE) aEcrire = null; // enregistrement annulé
            return;
        }
        try {
            if (demande == ECRIRE) {
                if (aEcrire == null) throw new IOException("Contenu perdu");
                try (OutputStream sortie = getContentResolver().openOutputStream(retour.getData())) {
                    if (sortie == null) throw new IOException("Fichier inaccessible");
                    sortie.write(aEcrire.getBytes("UTF-8"));
                }
                aEcrire = null;
                avertir("Fichier enregistré", "File saved");
                dansLaPage("fichierEcrit()");
            } else if (demande == LIRE || demande == RELEVE) {
                byte[] contenu = lireFichier(retour.getData());
                if (demande == LIRE) lu = new String(contenu, "UTF-8");
                else releve = decoder(contenu);
                web.evaluateJavascript(demande == LIRE ? "typeof ECRANS !== 'undefined' && sauvegardeLue()" : LIRE_RELEVE, null);
            } else if (demande == DOSSIER) {
                Dossier.choisir(this, retour.getData());
                web.evaluateJavascript("typeof ECRANS !== 'undefined' && dossierChange(true)", null);
            }
        } catch (IOException | RuntimeException e) {
            Log.e("MesAbos", "Sauvegarde impossible à lire ou à écrire", e);
            if (demande == ECRIRE) avertir("L'enregistrement a échoué", "Saving failed");
            else avertir("Impossible de lire ce fichier", "Can't read this file");
        }
    }

    /** Les banques exportent en UTF-8 ou dans l'ancien codage de Windows, sans le dire. */
    private static String decoder(byte[] octets) throws IOException {
        try {
            return Charset.forName("UTF-8").newDecoder().decode(ByteBuffer.wrap(octets)).toString();
        } catch (CharacterCodingException e) {
            return new String(octets, "windows-1252");
        }
    }

    private void avertir(String francais, String anglais) {
        String texte = Widget.dit(this, francais, anglais);
        Toast.makeText(this, texte, Toast.LENGTH_LONG).show();
    }

    private void choisirFichier(final Intent choix, final int demande) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    startActivityForResult(choix, demande);
                } catch (ActivityNotFoundException e) {
                    avertir("Aucune application de fichiers sur ce téléphone", "No file app on this phone");
                }
            }
        });
    }

    /** Retour : d'abord dans l'appli, puis quitter depuis l'accueil. */
    @Override
    public void onBackPressed() {
        if (verrou.ferme()) {
            finish();
            return;
        }
        web.evaluateJavascript("retour()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String resultat) {
                if (!"true".equals(resultat)) finish();
            }
        });
    }

    /** Méthodes appelées depuis app.js avec Android.xxx(). */
    private class Pont {
        @JavascriptInterface
        public void planifier(String json) {
            Rappels.enregistrer(getApplicationContext(), json);
        }

        @JavascriptInterface
        public void sauvegarder(String nom, String contenu) {
            aEcrire = contenu;
            choisirFichier(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(nom.endsWith(".ics") ? "text/calendar" : "application/json").putExtra(Intent.EXTRA_TITLE, nom), ECRIRE);
        }

        @JavascriptInterface
        public void choisirSauvegarde() {
            // Tous types : certains téléphones ne reconnaissent pas les .json ; app.js vérifie le contenu
            choisirFichier(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*"), LIRE);
        }

        /** Rend la sauvegarde lue une seule fois, ou null. */
        @JavascriptInterface
        public String lireSauvegarde() {
            String texte = lu;
            lu = null;
            return texte;
        }

        @JavascriptInterface
        public void choisirReleve() {
            choisirFichier(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*"), RELEVE);
        }

        /** Rend le relevé lu une seule fois, ou null. */
        @JavascriptInterface
        public String lireReleve() {
            String texte = releve;
            releve = null;
            return texte;
        }

        /** Rend une seule fois l'abonnement de la notification touchée, ou null. */
        @JavascriptInterface
        public String lireOuverture() {
            String id = aOuvrir;
            aOuvrir = null;
            return id;
        }

        @JavascriptInterface
        public void choisirDossier() {
            choisirFichier(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE), DOSSIER);
        }

        @JavascriptInterface
        public void oublierDossier() {
            Dossier.oublier(getApplicationContext());
        }

        /** { nom, date, erreur } ; nom est vide si aucun dossier n'est choisi. */
        @JavascriptInterface
        public String dossierSauvegarde() {
            return Dossier.etat(getApplicationContext());
        }

        @JavascriptInterface
        public void sauvegardeAuto(String nom, String contenu) {
            Dossier.ecrire(getApplicationContext(), nom, contenu);
        }

        @JavascriptInterface
        public void widget(String json) {
            Widget.enregistrer(getApplicationContext(), json);
        }

        @JavascriptInterface
        public void majAuto(boolean oui) {
            MiseAJour.autoriserAuto(getApplicationContext(), oui);
        }

        @JavascriptInterface
        public boolean modeNuit() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        }

        /** motif : vibration, pause, vibration… en millisecondes, séparées par des virgules. */
        @JavascriptInterface
        @SuppressWarnings("deprecation")
        public void vibrer(String motif) {
            Vibrator vibreur = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibreur == null || !vibreur.hasVibrator() || !motif.matches("\\d{1,3}(,\\d{1,3}){0,9}")) return;
            String[] morceaux = motif.split(",");
            long[] durees = new long[morceaux.length + 1]; // Android commence par une pause
            for (int i = 0; i < morceaux.length; i++) durees[i + 1] = Long.parseLong(morceaux[i]);
            if (Build.VERSION.SDK_INT >= 26) vibreur.vibrate(VibrationEffect.createWaveform(durees, -1));
            else vibreur.vibrate(durees, -1);
        }

        @JavascriptInterface
        public void suivrePrix(String json) {
            Prix.suivre(getApplicationContext(), json);
        }

        /** Ouvre une page officielle et rend les prix demandés (voir lecteur.js). */
        @JavascriptInterface
        public void lirePage(final String url, final String demandes) {
            LECTEUR.execute(new Runnable() {
                @Override
                public void run() {
                    try {
                        dansLaPage("prixTrouves(" + Pages.chercher(Pages.lire(MainActivity.this, url), new JSONArray(demandes)) + ")");
                    } catch (IOException | JSONException | RuntimeException e) {
                        Log.w("MesAbos", "Page de prix illisible", e);
                    }
                }
            });
        }

        @JavascriptInterface
        public String lecturesFond() { return Pages.lectures(MainActivity.this); }

        /** Télécharge les prix publics et les taux de change puis les rend à la page. Sans connexion, rien ne se passe. */
        @JavascriptInterface
        public void chercherPrix() {
            new Thread() {
                @Override
                public void run() {
                    try {
                        dansLaPage("prixLus(" + JSONObject.quote(Prix.telecharger("prix.js")) + ")");
                        dansLaPage("reglesLues(" + JSONObject.quote(Prix.telecharger("pages.js")) + ")");
                        dansLaPage("tauxLus(" + JSONObject.quote(Prix.telecharger("taux.js")) + ")");
                    } catch (IOException | RuntimeException e) {
                        Log.w("MesAbos", "Prix publics inaccessibles", e);
                    }
                }
            }.start();
        }

        @JavascriptInterface
        public boolean verrouPossible() {
            return Verrou.possible(MainActivity.this);
        }

        @JavascriptInterface
        public boolean verrouActif() {
            return Verrou.actif(MainActivity.this);
        }

        @JavascriptInterface
        public void reglerVerrou(final boolean oui) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    verrou.regler(oui);
                }
            });
        }

        /** Boutons touchés sous les notifications depuis la dernière lecture : [{ id, faire, jour }]. */
        @JavascriptInterface
        public String lireActions() {
            return Rappels.lireActions(getApplicationContext());
        }

        /** Envoie un fichier avec l'appli choisie ; contenu en base64. */
        @JavascriptInterface
        public void partagerFichier(final String nom, final String type, final String contenu) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        startActivity(Partage.envoyer(MainActivity.this, nom, type, Base64.decode(contenu, Base64.DEFAULT)));
                    } catch (IOException | RuntimeException e) {
                        Log.e("MesAbos", "Partage impossible", e);
                        avertir("Le partage a échoué", "Sharing failed");
                    }
                }
            });
        }

        /** Envoie un texte avec l'appli choisie : e-mail, messages… */
        @JavascriptInterface
        public void partager(final String texte) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texte), null));
                }
            });
        }

        /** Ouvre une page dans le navigateur du téléphone. */
        @JavascriptInterface
        public void ouvrirLien(String lien) {
            final Uri page = Uri.parse(lien);
            if (!"https".equals(page.getScheme()) && !"http".equals(page.getScheme())) return;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, page).addCategory(Intent.CATEGORY_BROWSABLE));
                    } catch (ActivityNotFoundException e) {
                        avertir("Aucun navigateur sur ce téléphone", "No browser on this phone");
                    }
                }
            });
        }

        @JavascriptInterface
        public boolean notificationsPermises() {
            return Rappels.permis(getApplicationContext());
        }

        /** Réglages de notification de l'appli : Android ne redemande plus après deux refus. */
        @JavascriptInterface
        public void reglerNotifications() {
            final Intent reglages = Build.VERSION.SDK_INT >= 26
                    ? new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName())
                    : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        startActivity(reglages);
                    } catch (ActivityNotFoundException e) {
                        avertir("Ouvre les réglages d'Android, puis Applications, Abonaute, Notifications", "Open Android settings, then Apps, Abonaute, Notifications");
                    }
                }
            });
        }

        /** Accorde les barres du système au thème choisi. */
        @JavascriptInterface
        public void apparence(final boolean clair) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int fond = clair ? Color.rgb(0xec, 0xef, 0xfc) : Color.rgb(0x10, 0x14, 0x33);
                    web.setBackgroundColor(fond);
                    if (Build.VERSION.SDK_INT >= 23 || !clair) getWindow().setStatusBarColor(fond); // avant, l'heure reste écrite en blanc
                    else getWindow().setStatusBarColor(Color.rgb(0x0b, 0x0e, 0x27));
                    int options = clair ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0;
                    if (Build.VERSION.SDK_INT >= 26) { // avant, les boutons du bas restent blancs
                        getWindow().setNavigationBarColor(clair ? Color.WHITE : Color.rgb(0x0b, 0x0e, 0x27));
                        if (clair) options |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    }
                    getWindow().getDecorView().setSystemUiVisibility(options);
                }
            });
        }

        /** Répond par miseAJourTrouvee(tag) s'il y a du nouveau. Sans réseau, ne dit rien. */
        @JavascriptInterface
        public void chercherMiseAJour() {
            new Thread() {
                @Override
                public void run() {
                    try {
                        String tag = MiseAJour.chercher(getApplicationContext());
                        if (tag != null) dansLaPage("miseAJourTrouvee('" + tag + "')");
                    } catch (IOException | RuntimeException e) {
                        Log.w("MesAbos", "Recherche de mise à jour impossible", e);
                    }
                }
            }.start();
        }

        @JavascriptInterface
        public void installerMiseAJour(final String tag) {
            new Thread() {
                @Override
                public void run() {
                    try {
                        MiseAJour.installer(getApplicationContext(), tag, false);
                    } catch (IOException | RuntimeException e) {
                        Log.e("MesAbos", "Mise à jour impossible", e);
                        dansLaPage("miseAJourArretee(false)");
                    }
                }
            }.start();
        }

        @JavascriptInterface
        public void demanderNotifications() {
            if (Build.VERSION.SDK_INT < 33) return; // accordé d'office avant Android 13
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (checkSelfPermission(NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                        requestPermissions(new String[] {NOTIFICATIONS}, 1);
                    }
                }
            });
        }
    }
}

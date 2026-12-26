package fr.perso.mesabos;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;

/** Affiche l'application web embarquée dans assets/. La page n'a pas accès à Internet ; seule MiseAJour s'en sert. */
public class MainActivity extends Activity {
    private static final String NOTIFICATIONS = "android.permission.POST_NOTIFICATIONS";
    private static final int ECRIRE = 2, LIRE = 3, RELEVE = 4;
    private static final int TAILLE_MAX = 5 * 1024 * 1024;
    static volatile boolean visible; // l'appli est à l'écran
    private static MainActivity ouverte; // utilisée seulement sur le fil principal
    private WebView web;
    private volatile String aEcrire; // sauvegarde en attente du choix de l'emplacement
    private volatile String lu;      // sauvegarde lue, en attente de app.js
    private volatile String releve;  // relevé bancaire lu, en attente de releve.js

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state != null) aEcrire = state.getString("aEcrire");
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(0x10, 0x14, 0x33));
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true); // pour localStorage
        web.getSettings().setBlockNetworkLoads(true);
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Pont(), "Android");
        web.loadUrl("file:///android_asset/index.html");
        setContentView(web);
        ouverte = this;
        MiseAJour.programmer(this);
    }

    @Override
    protected void onStart() {
        super.onStart();
        visible = true;
    }

    @Override
    protected void onStop() {
        visible = false;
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

    /** Android peut fermer l'appli pendant le choix du fichier : on garde le contenu. */
    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        state.putString("aEcrire", aEcrire);
    }

    @Override
    protected void onActivityResult(int demande, int resultat, Intent retour) {
        super.onActivityResult(demande, resultat, retour);
        if (resultat != RESULT_OK || retour == null || retour.getData() == null) return;
        try {
            if (demande == ECRIRE && aEcrire != null) {
                try (OutputStream sortie = getContentResolver().openOutputStream(retour.getData())) {
                    if (sortie == null) throw new IOException("Fichier inaccessible");
                    sortie.write(aEcrire.getBytes("UTF-8"));
                }
                aEcrire = null;
                avertir("Sauvegarde enregistrée");
            } else if (demande == LIRE || demande == RELEVE) {
                try (InputStream entree = getContentResolver().openInputStream(retour.getData())) {
                    if (entree == null) throw new IOException("Fichier inaccessible");
                    ByteArrayOutputStream contenu = new ByteArrayOutputStream();
                    byte[] bloc = new byte[8192];
                    for (int n; (n = entree.read(bloc)) != -1; ) {
                        contenu.write(bloc, 0, n);
                        if (contenu.size() > TAILLE_MAX) throw new IOException("Fichier trop gros");
                    }
                    if (demande == LIRE) lu = contenu.toString("UTF-8");
                    else releve = decoder(contenu.toByteArray());
                }
                // Si la page n'est pas encore chargée, app.js lira le fichier à son démarrage
                web.evaluateJavascript(demande == LIRE ? "window.sauvegardeLue && sauvegardeLue()"
                        : "typeof ECRANS !== 'undefined' && releveLu()", null);
            }
        } catch (IOException | RuntimeException e) {
            Log.e("MesAbos", "Sauvegarde impossible à lire ou à écrire", e);
            avertir(demande == ECRIRE ? "La sauvegarde a échoué" : "Impossible de lire ce fichier");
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

    private void avertir(String texte) {
        Toast.makeText(this, texte, Toast.LENGTH_LONG).show();
    }

    private void choisirFichier(final Intent choix, final int demande) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    startActivityForResult(choix, demande);
                } catch (ActivityNotFoundException e) {
                    avertir("Aucune application de fichiers sur ce téléphone");
                }
            }
        });
    }

    /** Retour : d'abord dans l'appli, puis quitter depuis l'accueil. */
    @Override
    public void onBackPressed() {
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
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, nom), ECRIRE);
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

        /** Accorde les barres du système au thème choisi. */
        @JavascriptInterface
        public void apparence(final boolean clair) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    int fond = clair ? Color.rgb(0xec, 0xef, 0xfc) : Color.rgb(0x10, 0x14, 0x33);
                    web.setBackgroundColor(fond);
                    getWindow().setStatusBarColor(fond);
                    int options = clair ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0;
                    if (Build.VERSION.SDK_INT >= 26) { // avant, les boutons du bas restent blancs
                        getWindow().setNavigationBarColor(clair ? Color.WHITE : Color.rgb(0x0b, 0x0e, 0x27));
                        if (clair) options |= 0x10; // SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR, absent du SDK 23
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

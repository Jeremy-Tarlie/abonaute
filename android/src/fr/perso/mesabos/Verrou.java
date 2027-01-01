package fr.perso.mesabos;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Cache l'appli tant que le téléphone n'a pas reconnu son propriétaire (empreinte, visage ou code du téléphone). */
final class Verrou {
    static final int OUVRIR = 6, ACTIVER = 7;
    private static final long DELAI = 60 * 1000; // pas de question pour un aller-retour rapide

    private final Activity ecran;
    private View rideau;
    private boolean enCours;   // Android demande déjà l'empreinte
    private long quitte = -1;  // -1 : l'appli vient de démarrer

    Verrou(Activity ecran) {
        this.ecran = ecran;
        proteger();
    }

    static boolean actif(Context c) {
        return c.getSharedPreferences("verrou", Context.MODE_PRIVATE).getBoolean("actif", false);
    }

    static boolean possible(Context c) {
        KeyguardManager verrou = (KeyguardManager) c.getSystemService(Context.KEYGUARD_SERVICE);
        return Build.VERSION.SDK_INT >= 23 ? verrou.isDeviceSecure() : verrou.isKeyguardSecure();
    }

    boolean ferme() {
        return rideau != null;
    }

    /** Pour l'activer, il faut d'abord prouver que l'on peut l'ouvrir. */
    void regler(boolean oui) {
        if (oui) demander(ACTIVER);
        else ecrire(false);
    }

    void onStart() {
        if (enCours || !actif(ecran)) return;
        if (rideau == null && quitte >= 0 && SystemClock.elapsedRealtime() - quitte < DELAI) return;
        baisser();
        demander(OUVRIR);
    }

    void onStop() {
        if (!enCours && rideau == null) quitte = SystemClock.elapsedRealtime();
    }

    void reponse(int demande, boolean reconnu) {
        enCours = false;
        if (!reconnu) return; // le bouton du rideau permet de réessayer
        if (demande == ACTIVER) ecrire(true);
        quitte = SystemClock.elapsedRealtime();
        lever();
    }

    @SuppressWarnings("deprecation") // seule façon commune à Android 5 et aux suivants, sans bibliothèque
    private void demander(int demande) {
        Intent question = ((KeyguardManager) ecran.getSystemService(Context.KEYGUARD_SERVICE)).createConfirmDeviceCredentialIntent("Abonaute", Widget.dit(ecran, "Pour voir tes abonnements", "To see your subscriptions"));
        if (question == null) { // plus aucun code sur le téléphone : le verrou ne protégerait rien
            ecrire(false);
            lever();
            return;
        }
        enCours = true;
        ecran.startActivityForResult(question, demande);
    }

    private void ecrire(boolean oui) {
        ecran.getSharedPreferences("verrou", Context.MODE_PRIVATE).edit().putBoolean("actif", oui).apply();
        proteger();
    }

    /** Cache aussi l'appli dans la liste des applis récentes. */
    private void proteger() {
        if (actif(ecran)) ecran.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        else ecran.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }

    private void baisser() {
        if (rideau != null) return;
        LinearLayout r = new LinearLayout(ecran);
        r.setOrientation(LinearLayout.VERTICAL);
        r.setGravity(Gravity.CENTER);
        r.setBackgroundColor(Color.rgb(0x10, 0x14, 0x33));
        r.setClickable(true); // rien ne passe à la page
        TextView texte = new TextView(ecran);
        texte.setText(Widget.dit(ecran, "Abonaute est verrouillé", "Abonaute is locked"));
        texte.setTextColor(Color.WHITE);
        texte.setTextSize(20);
        texte.setGravity(Gravity.CENTER);
        texte.setPadding(0, 0, 0, 40);
        r.addView(texte);
        Button bouton = new Button(ecran);
        bouton.setText(Widget.dit(ecran, "Déverrouiller", "Unlock"));
        bouton.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (!enCours) demander(OUVRIR);
            }
        });
        r.addView(bouton, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        ecran.addContentView(r, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        rideau = r;
        montrerPage(false);
    }

    private void lever() {
        if (rideau == null) return;
        ((ViewGroup) rideau.getParent()).removeView(rideau);
        rideau = null;
        montrerPage(true);
    }

    /** Un lecteur d'écran ou un clavier branché pourrait sinon atteindre la page derrière le rideau. */
    private void montrerPage(boolean oui) {
        View page = ((ViewGroup) ecran.findViewById(android.R.id.content)).getChildAt(0);
        if (page != null && page != rideau) page.setVisibility(oui ? View.VISIBLE : View.INVISIBLE);
    }
}

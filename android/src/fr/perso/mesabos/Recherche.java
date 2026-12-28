package fr.perso.mesabos;

import android.app.job.JobParameters;
import android.app.job.JobService;
import android.util.Log;
import java.io.IOException;

/** Réveillée par Android pour comparer les prix et mettre l'appli à jour pendant qu'elle est fermée. */
public class Recherche extends JobService {
    @Override
    public boolean onStartJob(final JobParameters tache) {
        if (MainActivity.visible) return false; // la page s'en charge, avec sa popup
        new Thread() {
            @Override
            public void run() {
                try {
                    Prix.comparer(Recherche.this); // d'abord : une mise à jour arrêterait l'appli
                } catch (IOException | RuntimeException e) {
                    Log.w("MesAbos", "Comparaison des prix impossible", e);
                }
                try {
                    String tag = MiseAJour.chercher(Recherche.this);
                    if (tag != null) {
                        if (MiseAJour.discretPossible(Recherche.this)) MiseAJour.installer(Recherche.this, tag, true);
                        else MiseAJour.annoncer(Recherche.this, tag);
                    }
                } catch (IOException | RuntimeException e) {
                    Log.w("MesAbos", "Recherche de mise à jour impossible", e);
                }
                jobFinished(tache, false);
            }
        }.start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters tache) {
        return false; // on réessaiera à la prochaine période
    }
}

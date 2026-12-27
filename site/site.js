// Propre au site : ouverture hors ligne, et demande au navigateur de ne pas effacer les abonnements.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('horsligne.js').catch(e => console.warn('Hors ligne indisponible', e));
if (abos.length && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

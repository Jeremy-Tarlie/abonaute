// Application de bureau : affiche l'interface et envoie les rappels.
const { app, BrowserWindow, ipcMain, Menu, Notification, nativeImage, session, shell, Tray } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const PAGE = path.join(__dirname, app.isPackaged ? 'interface' : '../interface', 'index.html');
const ICONE = path.join(__dirname, 'icone.png');
const PUBLICS = ['prix.js', 'taux.js', 'pages.js'].map(f => 'https://raw.githubusercontent.com/Jeremy-Tarlie/abonaute/main/interface/js/' + f);
const RETARD_MAX = 2 * 24 * 60 * 60 * 1000;
const CACHEE = '--cachee'; // lancée au démarrage de l'ordinateur, sans fenêtre

let fenetre, icone;
let quitter = false;
let langue = '';     // celle de l'appli, dite par la page
let rappels = [];    // [{ id, quand, titre, texte }]
let aOuvrir = null;  // abonnement du rappel touché, en attente de app.js
const affiches = new Set(); // sans cela, le ramasse-miettes ferait perdre le clic sur un rappel

app.setAppUserModelId('fr.perso.mesabos'); // comme appId : Windows l'exige pour les notifications

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', montrer);
  app.on('activate', montrer);
  app.on('before-quit', () => { quitter = true; });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(demarrer);
}

function demarrer() {
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }]) : null);
  // La page ne lit sur Internet que les prix publics et les taux de change (suiviprix.js), et n'a besoin d'aucune autorisation
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, ({ url }, repondre) => repondre({ cancel: !PUBLICS.includes(url) }));
  session.defaultSession.setPermissionRequestHandler((_, __, repondre) => repondre(false));

  try { rappels = JSON.parse(fs.readFileSync(fichierRappels(), 'utf8')); } catch (e) { /* premier lancement */ }
  if (!Array.isArray(rappels)) rappels = []; // fichier abîmé
  traiter();
  setInterval(traiter, 30000); // et non une longue minuterie, que la mise en veille décalerait

  fenetre = new BrowserWindow({
    width: 520, height: 860, minWidth: 360, minHeight: 520, show: false,
    title: 'Abonaute', icon: ICONE, backgroundColor: '#101433',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  if (!process.argv.includes(CACHEE)) fenetre.once('ready-to-show', montrer);
  fenetre.on('close', e => {
    if (quitter || !demarrageAuto()) return;
    e.preventDefault();
    fenetre.hide();
  });
  fenetre.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  fenetre.webContents.on('will-navigate', e => { if (e.url !== fenetre.webContents.getURL()) e.preventDefault(); }); // recharger la page reste permis (changement de langue)
  fenetre.loadFile(PAGE);
  montrerIcone();
}

function montrer() {
  if (!fenetre) return;
  if (fenetre.isMinimized()) fenetre.restore();
  fenetre.show();
  fenetre.focus();
}

// --- Rappels ---------------------------------------------------------------

function fichierRappels() { return path.join(app.getPath('userData'), 'rappels.json'); }

// Affiche ce qui est dû, même avec un peu de retard, et garde le reste
function traiter() {
  const maintenant = Date.now();
  const dus = rappels.filter(r => r.quand <= maintenant);
  if (!dus.length) return;
  rappels = rappels.filter(r => r.quand > maintenant);
  garder();
  dus.filter(r => maintenant - r.quand < RETARD_MAX).forEach(notifier);
}
function garder() {
  try { fs.writeFileSync(fichierRappels(), JSON.stringify(rappels)); } catch (e) { console.error('Rappels non enregistrés', e); }
}
function notifier({ id, titre, texte }) {
  const n = new Notification({ title: titre, body: texte, icon: ICONE });
  affiches.add(n);
  n.on('click', () => {
    affiches.delete(n);
    aOuvrir = id;
    montrer();
    // Si la page n'est pas encore chargée, app.js lira aOuvrir à son démarrage
    fenetre.webContents.executeJavaScript("typeof ECRANS !== 'undefined' && ouvrirDepuisAndroid()").catch(() => {});
  });
  n.show();
}

ipcMain.on('planifier', (_, json, l) => {
  if (l && l !== langue) { langue = l; montrerIcone(); }
  traiter(); // d'abord ce qui est dû, avant de remplacer la liste
  rappels = JSON.parse(json);
  garder();
});
// Pages officielles de prix : seulement les sites livrés avec l'appli (pages.js), sans cookie, à la place de la page qui n'en a pas le droit
const PAGE_MAX = 4 * 1024 * 1024;
let sites;
function permise(adresse) {
  sites = sites || new Set((fs.readFileSync(path.join(path.dirname(PAGE), 'js', 'pages.js'), 'utf8').match(/https:\/\/[^/"]+(?=\/)/g) || []));
  try { return sites.has(new URL(adresse).origin); } catch (e) { return false; }
}
async function telecharger(adresse) {
  for (let i = 0; i < 4 && permise(adresse); i++) {
    const r = await fetch(adresse, { redirect: 'manual', signal: AbortSignal.timeout(30000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Abonaute)' } });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { adresse = new URL(r.headers.get('location'), adresse).href; continue; }
    if (!r.ok || Number(r.headers.get('content-length')) > PAGE_MAX) return '';
    const texte = await r.text();
    return texte.length > PAGE_MAX ? '' : texte;
  }
  return '';
}
ipcMain.on('lirePage', (_, adresse) => {
  telecharger(String(adresse)).then(texte => {
    if (texte && fenetre && !fenetre.isDestroyed()) fenetre.webContents.executeJavaScript(`pageLue(${JSON.stringify(adresse)}, ${JSON.stringify(texte)})`);
  }).catch(() => { /* sans connexion : la prochaine fois */ });
});
ipcMain.on('lireOuverture', e => {
  e.returnValue = aOuvrir;
  aOuvrir = null;
});

// --- Lancement avec l'ordinateur ---------------------------------------------

function demarrageAuto() { return app.isPackaged && app.getLoginItemSettings({ args: [CACHEE] }).openAtLogin; }

// Dans la langue de l'appli, ou avant elle celle de l'ordinateur (langues/natif.json)
function dit(francais, anglais) {
  const l = langue || app.getLocale().slice(0, 2);
  if (l === 'fr') return francais;
  try { return JSON.parse(fs.readFileSync(path.join(path.dirname(PAGE), 'langues', 'natif.json'), 'utf8'))[l][francais] || anglais; } catch (e) { return anglais; }
}
// L'icône près de l'horloge n'existe que si l'appli peut rester ouverte sans fenêtre
function montrerIcone() {
  if (icone) icone.destroy();
  icone = null;
  if (!demarrageAuto()) return;
  icone = new Tray(nativeImage.createFromPath(ICONE).resize({ width: 32, height: 32 }));
  icone.setToolTip('Abonaute');
  icone.setContextMenu(Menu.buildFromTemplate([{ label: dit('Ouvrir Abonaute', 'Open Abonaute'), click: montrer }, { label: dit('Quitter', 'Quit'), click: () => app.quit() }]));
  icone.on('click', montrer);
}
ipcMain.on('demarrageAuto', e => { e.returnValue = demarrageAuto(); });
ipcMain.on('reglerDemarrageAuto', (_, oui) => {
  if (app.isPackaged) app.setLoginItemSettings({ openAtLogin: !!oui, args: [CACHEE] });
  montrerIcone();
});

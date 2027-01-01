// Le pont de l'ordinateur (voir « peut » dans interface/js/donnees.js).
// Fichiers, liens et thème passent par les fonctions ordinaires du navigateur.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('Android', {
  systeme: () => ({ win32: 'Windows', darwin: 'macOS' })[process.platform] || 'Linux',
  planifier: json => ipcRenderer.send('planifier', json, document.documentElement.lang),
  lirePage: url => ipcRenderer.send('lirePage', url),
  lireOuverture: () => ipcRenderer.sendSync('lireOuverture'),
  demarrageAuto: () => ipcRenderer.sendSync('demarrageAuto'),
  reglerDemarrageAuto: oui => ipcRenderer.send('reglerDemarrageAuto', oui)
});

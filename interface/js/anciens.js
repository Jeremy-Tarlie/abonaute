// À charger en premier : ce qui manque aux vieux navigateurs (téléphones d'avant 2020). Ne change rien sur les autres.
const debutChargement = performance.now();

if (!Array.prototype.flat) {
  Array.prototype.flat = function (fond = 1) {
    return this.reduce((L, x) => { if (Array.isArray(x) && fond >= 1) L.push(...x.flat(fond - 1)); else L.push(x); return L; }, []);
  };
  Array.prototype.flatMap = function (f, ceci) { return this.map(f, ceci).flat(); };
}
if (!Object.fromEntries) Object.fromEntries = paires => { const o = {}; for (const [cle, v] of paires) o[cle] = v; return o; };
if (!Promise.prototype.finally) Promise.prototype.finally = function (f) {
  return this.then(v => Promise.resolve(f()).then(() => v), e => Promise.resolve(f()).then(() => { throw e; }));
};

// Fenêtres : elles n'existent sur iPhone que depuis iOS 15.4. Le voile derrière est une vraie case de la page.
function preparerFenetre(e) {
  if (e.showModal) return e;
  e.classList.add('fenetre-ancienne');
  e.setAttribute('role', 'dialog');
  e.setAttribute('aria-modal', 'true');
  const voile = document.createElement('div');
  voile.className = 'voile-ancien';
  voile.onclick = () => e.click(); // comme un appui à côté de la fenêtre
  e.showModal = () => {
    e.open = true;
    e.setAttribute('open', '');
    e.before(voile);
    const premier = e.querySelector('button, input, select, textarea');
    if (premier) premier.focus({ preventScroll: true });
  };
  e.close = () => {
    if (!e.open) return;
    e.open = false;
    e.removeAttribute('open');
    voile.remove();
    if (e.onclose) e.onclose();
  };
  return e;
}

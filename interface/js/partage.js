// Envoyer un fichier à une autre appli : image du ciel, ou sauvegarde vers un autre téléphone.

function partagerFichier(nom, type, contenu) {
  const paquet = new Blob([contenu], { type });
  const telecharger = () => {
    const url = URL.createObjectURL(paquet);
    h('a', { href: url, download: nom }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  if (peut('partagerFichier')) {
    const lecteur = new FileReader();
    lecteur.onload = () => Android.partagerFichier(nom, type, lecteur.result.split(',')[1]);
    lecteur.readAsDataURL(paquet);
    return;
  }
  const fichier = window.File && new File([paquet], nom, { type });
  if (navigator.canShare && navigator.canShare({ files: [fichier] })) navigator.share({ files: [fichier] }).catch(e => { if (e.name !== 'AbortError') telecharger(); });
  else telecharger();
}
const envoyerSauvegarde = () => message("Vers un autre téléphone", "Installe Abonaute sur l'autre téléphone, puis envoie-toi ce fichier (Quick Share, AirDrop, e-mail…). Là-bas, ouvre-le avec Abonaute, ou passe par « Restaurer une sauvegarde ». Il contient tous tes abonnements : ne l'envoie qu'à toi.", 'Envoyer le fichier',
  () => partagerFichier(`abonaute-${iso(aujourdhui())}.json`, 'application/json', contenuSauvegarde()));

// Dessine le ciel dans une image. Sans les prix, rien n'indique ce que l'on dépense.
function imageDuCiel(avecPrix, avecNoms) {
  const L = 1080, H = 1350, toile = h('canvas', { width: L, height: H }), c = toile.getContext('2d'), jaune = ACCENTS[reglages.accent].sombre[0];
  const texte = (t, x, y, taille, teinte, police = '"Space Grotesk"', gras = 700) => {
    t = T(t);
    c.font = `${gras} ${taille}px ${police}, sans-serif`;
    c.fillStyle = teinte;
    c.textAlign = 'center';
    for (let n = taille; c.measureText(t).width > L - 80 && n > 20; n -= 4) c.font = `${gras} ${n}px ${police}, sans-serif`;
    c.fillText(t, x, y);
  };
  const rond = (x, y, r, teinte, opacite = 1) => { c.globalAlpha = opacite; c.fillStyle = teinte; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; };
  const fond = c.createLinearGradient(0, 0, 0, H);
  fond.addColorStop(0, '#0b0e27'); fond.addColorStop(.6, '#161b45'); fond.addColorStop(1, '#2a2c6b');
  c.fillStyle = fond;
  c.fillRect(0, 0, L, H);
  let graine = 41;
  const hasard = () => (graine = graine * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 170; i++) rond(hasard() * L, hasard() * H, 1 + hasard() * 2.6, '#ffffff', .2 + hasard() * .6);
  const m = morceaux(), liste = actifs();
  // Un grand ciel se partage en cases
  const colonnes = m.length > 1 ? 2 : 1, rangs = Math.ceil(m.length / colonnes), haut = 230, zone = 830;
  m.forEach((ciel, k) => {
    const large = colonnes > 1 && k === m.length - 1 && k % 2 === 0, l = large || colonnes === 1 ? L : L / 2, hauteur = zone / rangs, X = large ? 0 : k % colonnes * L / colonnes, Y = haut + Math.floor(k / colonnes) * hauteur, z = colonnes > 1 ? 1.5 : 2.7;
    const f = figure(ciel.n, l, hauteur, colonnes > 1 ? 60 : 150, colonnes > 1 ? 50 : 90), P = f.points.map(([x, y]) => [x + X, y + Y]);
    c.strokeStyle = '#6d7bd0';
    c.lineWidth = 2 * z;
    c.lineJoin = c.lineCap = 'round';
    f.traits.forEach(t => { c.beginPath(); t.forEach((i, j) => c[j ? 'lineTo' : 'moveTo'](P[i][0], P[i][1])); c.stroke(); });
    ciel.abos.forEach((abo, i) => {
      const [x, y] = P[i], r = Math.min(10, 3 + Math.sqrt(Math.max(0, parMois(abo))) * .8) * z;
      if (!k && !i) {
        const R = 23 * z, q = R * .15;
        rond(x, y, R * 1.1, jaune, .18);
        c.fillStyle = jaune;
        c.beginPath();
        c.moveTo(x, y - R); c.quadraticCurveTo(x + q, y - q, x + R, y); c.quadraticCurveTo(x + q, y + q, x, y + R); c.quadraticCurveTo(x - q, y + q, x - R, y); c.quadraticCurveTo(x - q, y - q, x, y - R);
        c.fill();
      } else { rond(x, y, r + 5 * z, vive(abo), .4); rond(x, y, r, '#ffffff'); }
    });
    if (avecNoms && ciel.n <= 9 && colonnes === 1) ciel.abos.forEach((abo, i) => {
      const [x, y] = P[i], r = Math.min(10, 3 + Math.sqrt(Math.max(0, parMois(abo))) * .8) * z;
      c.font = '600 32px Inter, sans-serif';
      const demi = c.measureText(abo.nom).width / 2 + 20;
      c.textAlign = 'center';
      c.fillStyle = '#ffffff';
      // Au-dessus quand une autre étoile est juste en dessous
      const gene = P.some(([a, b], j) => j !== i && Math.abs(a - x) < demi + 20 && b > y && b - y < 130), marge = !i ? 23 * z : r;
      const place = [abo.nom, Math.max(demi, Math.min(L - demi, x)), gene ? y - marge - 24 : y + marge + 46];
      c.strokeStyle = '#141940'; // contour : le nom reste lisible sur un trait
      c.lineWidth = 14;
      c.strokeText(...place);
      c.fillText(...place);
    });
  });
  texte('Mon ciel', L / 2, 130, 76, '#ffffff');
  texte(m.map(x => x.nom).slice(0, 3).join(', ') + (m.length > 3 ? '…' : ''), L / 2, 192, 40, jaune);
  texte(compter(liste.length, 'abonnement'), L / 2, avecPrix ? 1150 : 1180, 48, '#ffffff', 'Inter', 600);
  if (avecPrix) texte(`${enDevise(somme(liste))} par mois`, L / 2, 1222, 60, jaune);
  texte('Abonaute', L / 2, 1306, 34, '#b4bbdf', 'Inter', 600);
  return toile;
}
function partagerCiel() {
  const choix = { prix: false, noms: true }, apercu = h('div', { class: 'apercu-ciel' });
  let toile;
  const montrer = () => { toile = imageDuCiel(choix.prix, choix.noms); toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', 'Aperçu de ton ciel'); apercu.replaceChildren(toile); };
  montrer();
  // Les polices de l'image ne sont prêtes que si la page s'en est déjà servie
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 40px "Space Grotesk"'), document.fonts.load('600 40px Inter')]).then(montrer, () => {});
  const popup = dialogue('petite', 'Partager mon ciel', h('h2', {}, 'Partager mon ciel'), apercu,
    h('div', { class: 'deux' }, groupe(choix, 'noms', [[true, 'Noms'], [false, 'Sans']], montrer), groupe(choix, 'prix', [[true, 'Total'], [false, 'Sans']], montrer)),
    h('div', { class: 'bas' }, h('button', { class: 'gros accent', onclick: () => toile.toBlob(b => { if (b) partagerFichier('mon-ciel.png', 'image/png', b); popup.close(); }, 'image/png') }, 'Partager'),
      h('button', { class: 'gros', onclick: () => popup.close() }, 'Fermer')));
}

// Tutoriel : télécharger son relevé sur le site ou l'appli de sa banque, avant de l'importer (releve.js).

const CHOISIR = 'Choisis le format CSV (ou OFX) et une période d\'au moins 3 mois, puis télécharge.';
const GERER = ['Ouvre le site de ta banque et connecte-toi à ton espace personnel.', 'Sur la ligne de ton compte, touche « Gérer », puis « Télécharger les opérations ».',
  'Choisis le format CSV (ou OFX), une période d\'au moins 3 mois et le séparateur « ; ».', 'Télécharge le fichier.'];
const MUTUEL = ['Ouvre le site de ta banque et connecte-toi.', 'Cherche « Téléchargement » ou « Télécharger les opérations » dans la partie consacrée à tes comptes.', 'Choisis ton compte. ' + CHOISIR];

// sur : étapes décrites dans l'aide officielle de la banque (vérifié en décembre 2026)
const BANQUES = [
  { nom: 'Crédit Agricole', etapes: ['Ouvre credit-agricole.fr et connecte-toi à ton espace.', 'Va dans « Documents », puis « Télécharger l\'historique des opérations ».', 'Coche ton compte courant.', 'Choisis CSV (ou OFX), pas Excel / XLSX, et une période d\'au moins 3 mois. Valide pour télécharger.'],
    note: 'Les menus changent un peu selon la caisse régionale. Les « e-Documents » sont des PDF : ils ne conviennent pas.' },
  { nom: "Caisse d'Épargne", sur: true, etapes: GERER, note: 'L\'option est aussi à droite de l\'écran quand tu ouvres le détail du compte.' },
  { nom: 'Banque Populaire', sur: true, etapes: GERER, note: 'Pas de bouton « Gérer » ? Active les fonctionnalités avancées dans les réglages de ton espace client.' },
  { nom: 'La Banque Postale', sur: true, etapes: ['Ouvre labanquepostale.fr et connecte-toi à ton espace client.', 'Ouvre ton compte courant, puis touche « Télécharger le détail ».', 'Vérifie que c\'est le bon compte et choisis le format CSV (ou OFX).', 'Touche « Confirmer ».'] },
  { nom: 'BoursoBank', sur: true, etapes: ['Ouvre boursobank.com et connecte-toi.', 'Dans les mouvements, choisis ton compte et une période d\'au moins 3 mois, puis touche « Rechercher ».', 'Sous les résultats, touche « Exporter en format CSV ».'] },
  { nom: 'N26', sur: true, etapes: ['Ouvre l\'appli N26 ou ton espace sur n26.com.', 'Va dans les relevés de compte (rubrique « Finances » dans l\'appli).', 'Choisis le format CSV, pas PDF, puis touche « Télécharger ».'] },
  { nom: 'BNP Paribas', etapes: ['Ouvre mabanque.bnpparibas et connecte-toi.', 'Va dans « Comptes et contrats », puis « Télécharger mes opérations ».', CHOISIR] },
  { nom: 'Société Générale', etapes: ['Ouvre particuliers.sg.fr et connecte-toi.', 'Ouvre la liste des opérations de ton compte et cherche le bouton d\'export ou de téléchargement.', 'Choisis le format CSV et la période la plus longue.'],
    note: 'Certains comptes ne semblent proposer que des PDF. Dans ce cas, demande à ton conseiller.' },
  { nom: 'Crédit Mutuel', etapes: MUTUEL, note: 'Les formats proposés dépendent de ta caisse.' },
  { nom: 'CIC', etapes: MUTUEL },
  { nom: 'LCL', etapes: ['Ouvre lcl.fr et connecte-toi.', 'Ouvre ton compte et cherche « Exporter » près de la liste des opérations.', CHOISIR], note: 'Le menu « Documents » ne donne que des PDF : ils ne conviennent pas.' },
  { nom: 'Revolut', etapes: ['Ouvre l\'appli Revolut et ton compte en euros.', 'Touche les trois points, puis « Relevé de compte ».', 'Choisis « Excel » ou « CSV », pas PDF, et une période d\'au moins 3 mois.', 'Enregistre le fichier sur ton téléphone.'],
    note: 'Si le fichier obtenu finit par .xlsx, l\'appli ne pourra pas le lire : il faut un fichier .csv.' },
  { nom: 'Autre banque', sur: true, etapes: ['Ouvre le site de ta banque et connecte-toi. Le site propose souvent plus de choix que l\'appli.', 'Ouvre ton compte courant et la liste des opérations.', 'Cherche « Télécharger », « Exporter » ou une flèche vers le bas. Regarde aussi dans « Documents ».', CHOISIR],
    note: 'Tu ne trouves pas ? Demande à ta banque : « Comment exporter mes opérations en CSV ou en OFX ? »' }
];
let banqueVue = 0;

function tutoReleve() {
  const zone = h('div', { 'aria-live': 'polite' });
  const etapes = liste => h('ol', { class: 'etapes tuto' }, liste.map((texte, i) => h('li', { class: 'etape' }, h('b', { 'aria-hidden': 'true' }, String(i + 1)), h('div', {}, texte))));
  const montrer = () => {
    const b = BANQUES[banqueVue];
    zone.replaceChildren(...[etapes(b.etapes), b.note && h('p', { class: 'doux' }, b.note),
      !b.sur && h('p', { class: 'doux' }, 'Je n\'ai pas pu vérifier ce chemin dans l\'aide officielle de la banque : les noms peuvent être un peu différents.')].filter(Boolean));
  };
  const choix = h('select', { onchange: () => { banqueVue = choix.selectedIndex; montrer(); } },
    BANQUES.map((b, i) => h('option', { selected: i === banqueVue && '' }, b.nom)));
  montrer();
  return [
    h('div', { class: 'haut' }, rond('retour', 'Retour', retour), h('h1', {}, 'Télécharger mon relevé')),
    h('div', { class: 'reglages' },
      h('p', { class: 'doux' }, 'Il faut un fichier CSV ou OFX. Un relevé en PDF ne marche pas.'),
      h('label', { class: 'champ' }, 'Ma banque', choix),
      zone,
      h('h2', {}, 'Sur téléphone'),
      h('p', { class: 'doux' }, "Si l'appli de ta banque ne propose pas le CSV, ouvre son site dans ton navigateur (Chrome par exemple). Si le bouton n'apparaît pas, active « Version pour ordinateur » dans le menu du navigateur. Le fichier arrive dans « Téléchargements ». Tu peux aussi toucher « Partager » sur le fichier et choisir Abonaute."),
      h('h2', {}, 'Sur ordinateur'),
      h('p', { class: 'doux' }, 'Télécharge le fichier sans l\'ouvrir dans Excel, puis copie-le sur ton téléphone avec un câble USB.'),
      h('h2', {}, 'Ta sécurité'),
      h('p', { class: 'doux' }, "Tape toi-même l'adresse de ta banque. Abonaute ne te demandera jamais ton mot de passe ni tes codes. Après l'import, tu peux supprimer le fichier.")),
    h('div', { class: 'bas' }, h('button', { class: 'gros accent', onclick: choisirReleve }, "J'ai mon fichier, l'importer"))
  ];
}

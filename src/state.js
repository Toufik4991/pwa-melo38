// Progression de Melo. Même principes que pour Emeline :
// - tout accès à localStorage est enveloppé en try/catch (mode privé iOS) ;
// - sauvegarde après chaque changement ;
// - `couleursVues` ne dépasse jamais le nombre de jeux gagnés : c'est ce qui
//   permet au hub de jouer l'animation « +1 couleur · +1 an » une seule fois.

const STORAGE_KEY = "melo38-state";

const JEUX_IDS = ["mots-fleches", "on-dit-pas", "oeil", "saison"];

function etatParDefaut() {
  return {
    couleur: null, // { nom, hex } choisie à l'entrée
    jeuxGagnes: Object.fromEntries(JEUX_IDS.map((id) => [id, false])),
    ordreGains: [], // ids des jeux dans l'ordre où ils ont été gagnés
    couleursVues: 0, // nb de gains déjà animés au hub
    bougieSoufflee: false,
    sonActif: true,
  };
}

function lireStorage() {
  try {
    const brut = window.localStorage.getItem(STORAGE_KEY);
    return brut ? JSON.parse(brut) : null;
  } catch (e) {
    return null;
  }
}

function ecrireStorage(donnees) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(donnees));
  } catch (e) {
    // navigation privée : on continue en mémoire seule
  }
}

function fusionner(s) {
  const base = etatParDefaut();
  if (!s || typeof s !== "object") return base;
  const jeuxGagnes = { ...base.jeuxGagnes };
  if (s.jeuxGagnes && typeof s.jeuxGagnes === "object") {
    for (const id of JEUX_IDS) jeuxGagnes[id] = s.jeuxGagnes[id] === true;
  }
  const couleur =
    s.couleur && typeof s.couleur.hex === "string" ? { nom: s.couleur.nom, hex: s.couleur.hex } : null;
  let ordreGains = Array.isArray(s.ordreGains) ? s.ordreGains.filter((id) => jeuxGagnes[id]) : [];
  ordreGains = [...new Set(ordreGains)];
  for (const id of JEUX_IDS) if (jeuxGagnes[id] && !ordreGains.includes(id)) ordreGains.push(id);
  return borner({
    ...base,
    couleur,
    jeuxGagnes,
    ordreGains,
    couleursVues: typeof s.couleursVues === "number" ? s.couleursVues : 0,
    bougieSoufflee: s.bougieSoufflee === true,
    sonActif: s.sonActif !== false,
  });
}

function nbGagnes(etat) {
  return Object.values(etat.jeuxGagnes).filter(Boolean).length;
}

function borner(etat) {
  etat.couleursVues = Math.max(0, Math.min(etat.couleursVues, nbGagnes(etat)));
  return etat;
}

let etatCourant = fusionner(lireStorage());
const abonnes = new Set();

function maj(partiel) {
  etatCourant = borner({ ...etatCourant, ...partiel });
  ecrireStorage(etatCourant);
  for (const fn of abonnes) fn(etatCourant);
}

export default {
  JEUX_IDS,
  get: () => etatCourant,
  nbGagnes: () => nbGagnes(etatCourant),
  estGagne: (id) => !!etatCourant.jeuxGagnes[id],
  gagnerJeu(id) {
    if (!JEUX_IDS.includes(id) || etatCourant.jeuxGagnes[id]) return;
    maj({
      jeuxGagnes: { ...etatCourant.jeuxGagnes, [id]: true },
      ordreGains: [...etatCourant.ordreGains, id],
    });
  },
  marquerCouleursVues() {
    maj({ couleursVues: nbGagnes(etatCourant) });
  },
  setCouleur(couleur) {
    maj({ couleur });
  },
  setSonActif(actif) {
    maj({ sonActif: !!actif });
  },
  marquerBougieSoufflee() {
    maj({ bougieSoufflee: true });
  },
  reinitialiser() {
    const { sonActif } = etatCourant;
    maj({ ...etatParDefaut(), sonActif });
  },
  subscribe(fn) {
    abonnes.add(fn);
    return () => abonnes.delete(fn);
  },
  // Réservé au panneau de debug (?debug dans l'URL)
  debugDefinirGagnes(n) {
    const jeuxGagnes = Object.fromEntries(JEUX_IDS.map((id, i) => [id, i < n]));
    maj({ jeuxGagnes, ordreGains: JEUX_IDS.slice(0, n), couleursVues: Math.min(etatCourant.couleursVues, n) });
  },
};

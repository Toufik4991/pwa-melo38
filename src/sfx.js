// Synthèse des effets sonores en Web Audio API. Voir brief "Sons synthétisés".
//
// Remplace 11 fichiers MP3 : 0 Ko, aucun problème de licence, aucun délai de
// chargement. Ne couvre PAS les musiques de fond (une boucle de 2 min ne se
// synthétise pas correctement) ni les 6 sons d'Emeline / le "youpi" du jeu 5,
// qui restent de vrais fichiers.
//
// ⚠️ Ce module NE CRÉE JAMAIS son propre AudioContext : audio.js lui passe
// celui déjà débloqué au premier tap. Un second contexte créé ici resterait
// suspendu et muet sur Safari iOS, sans la moindre erreur visible.

const MAX_SONS_SIMULTANES = 6;

let ctx = null;
let masterGain = null;
let muet = false;
let sonsActifs = 0;

function init(audioContext, gain) {
  ctx = audioContext;
  masterGain = gain;
}

function setMute(bool) {
  muet = !!bool;
}

// ── Gamme pentatonique de do majeur — aucun demi-ton, tout sonne juste
// quel que soit l'ordre de déclenchement. ──
const NOTES = {
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
  E6: 1318.51,
};

// ═══════════════════════════════════════════════════════════════════════
// Les 11 recettes
// ═══════════════════════════════════════════════════════════════════════

const RECETTES = {
  clic: { type: "note", onde: "sine", freq: 880, duree: 0.04, gain: 0.12 },
  tap: { type: "note", onde: "triangle", freq: NOTES.E5, duree: 0.06, gain: 0.15 },

  saut: {
    type: "sweep",
    onde: "square",
    de: 220,
    vers: 660,
    duree: 0.12,
    gain: 0.18,
    filtre: 2000,
  },

  collision: {
    type: "bruit-plus-descente",
    filtreBruit: 400,
    de: 200,
    vers: 60,
    duree: 0.35,
    gain: 0.25,
  },

  touche: {
    type: "sweep",
    onde: "sawtooth",
    de: 440,
    vers: 220,
    duree: 0.18,
    gain: 0.2,
  },

  "bonne-reponse": {
    type: "arpege",
    onde: "sine",
    notes: [NOTES.E5, NOTES.G5],
    dureeNote: 0.08,
    decalage: 0.07,
    gain: 0.18,
  },

  "mauvaise-reponse": {
    type: "arpege",
    onde: "triangle",
    notes: [NOTES.G5, NOTES.D5],
    dureeNote: 0.1,
    decalage: 0.09,
    gain: 0.16,
  },

  erreur: {
    type: "note-vibrato",
    onde: "square",
    freq: 180,
    filtre: 800,
    duree: 0.2,
    gain: 0.2,
    vibratoHz: 12,
    vibratoProfondeur: 8,
  },

  victoire: {
    type: "arpege",
    onde: "sine",
    notes: [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6],
    dureeNote: 0.09,
    decalage: 0.08,
    gain: 0.2,
    dernierePlusLongue: 0.4,
  },

  "bol-gagne": {
    type: "arpege",
    onde: "sine",
    notes: [NOTES.G5, NOTES.C6, NOTES.E6],
    dureeNote: 0.12,
    decalage: 0.09,
    gain: 0.22,
    dernierePlusLongue: 0.6,
  },

  souffle: {
    type: "souffle",
    centre: 1200,
    q: 0.8,
    de: 2500,
    vers: 400,
    duree: 0.7,
    montee: 0.12,
    gain: 0.28,
  },
};

// ═══════════════════════════════════════════════════════════════════════
// Primitives
// ═══════════════════════════════════════════════════════════════════════

// Jamais 0 avec exponentialRampToValueAtTime : la cible doit être >= 0.0001,
// sinon l'API lève une erreur silencieuse et le son reste bloqué à plein volume.
const PLANCHER_EXP = 0.0001;

function noeudDeSortie() {
  const gain = ctx.createGain();
  gain.connect(masterGain);
  return gain;
}

function enveloppe(gainNode, maintenant, gainCible, duree) {
  gainNode.gain.setValueAtTime(gainCible, maintenant);
  gainNode.gain.exponentialRampToValueAtTime(PLANCHER_EXP, maintenant + duree);
}

function jouerNote({ onde, freq, duree, gain }) {
  const maintenant = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gainNode = noeudDeSortie();
  osc.type = onde;
  osc.frequency.setValueAtTime(freq, maintenant);
  osc.connect(gainNode);
  enveloppe(gainNode, maintenant, gain, duree);
  osc.start(maintenant);
  osc.stop(maintenant + duree + 0.02);
  osc.onended = () => {
    osc.disconnect();
    gainNode.disconnect();
  };
}

function jouerSweep({ onde, de, vers, duree, gain, filtre }) {
  const maintenant = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gainNode = noeudDeSortie();
  osc.type = onde;
  osc.frequency.setValueAtTime(de, maintenant);
  osc.frequency.exponentialRampToValueAtTime(Math.max(vers, 1), maintenant + duree);

  let sortie = osc;
  if (filtre) {
    const passeBas = ctx.createBiquadFilter();
    passeBas.type = "lowpass";
    passeBas.frequency.value = filtre;
    osc.connect(passeBas);
    sortie = passeBas;
  }
  sortie.connect(gainNode);

  enveloppe(gainNode, maintenant, gain, duree);
  osc.start(maintenant);
  osc.stop(maintenant + duree + 0.02);
  osc.onended = () => {
    osc.disconnect();
    if (sortie !== osc) sortie.disconnect();
    gainNode.disconnect();
  };
}

function jouerArpege({ onde, notes, dureeNote, decalage, gain, dernierePlusLongue }) {
  const maintenant = ctx.currentTime;
  notes.forEach((freq, i) => {
    const depart = maintenant + i * decalage;
    const estDerniere = i === notes.length - 1;
    const duree = estDerniere && dernierePlusLongue ? dernierePlusLongue : dureeNote;

    const osc = ctx.createOscillator();
    const gainNode = noeudDeSortie();
    osc.type = onde;
    osc.frequency.setValueAtTime(freq, depart);
    osc.connect(gainNode);

    gainNode.gain.setValueAtTime(gain, depart);
    gainNode.gain.exponentialRampToValueAtTime(PLANCHER_EXP, depart + duree);

    osc.start(depart);
    osc.stop(depart + duree + 0.02);
    osc.onended = () => {
      osc.disconnect();
      gainNode.disconnect();
    };
  });
}

function jouerNoteVibrato({ onde, freq, filtre, duree, gain, vibratoHz, vibratoProfondeur }) {
  const maintenant = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gainNode = noeudDeSortie();

  osc.type = onde;
  osc.frequency.setValueAtTime(freq, maintenant);

  lfo.frequency.value = vibratoHz;
  lfoGain.gain.value = vibratoProfondeur;
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  let sortie = osc;
  if (filtre) {
    const passeBas = ctx.createBiquadFilter();
    passeBas.type = "lowpass";
    passeBas.frequency.value = filtre;
    osc.connect(passeBas);
    sortie = passeBas;
  }
  sortie.connect(gainNode);

  enveloppe(gainNode, maintenant, gain, duree);
  osc.start(maintenant);
  lfo.start(maintenant);
  osc.stop(maintenant + duree + 0.02);
  lfo.stop(maintenant + duree + 0.02);
  osc.onended = () => {
    osc.disconnect();
    lfo.disconnect();
    lfoGain.disconnect();
    if (sortie !== osc) sortie.disconnect();
    gainNode.disconnect();
  };
}

function creerBufferBruitBlanc() {
  const duree = 1;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duree, ctx.sampleRate);
  const donnees = buffer.getChannelData(0);
  for (let i = 0; i < donnees.length; i++) donnees[i] = Math.random() * 2 - 1;
  return buffer;
}

function jouerBruitPlusDescente({ filtreBruit, de, vers, duree, gain }) {
  const maintenant = ctx.currentTime;

  // Le bruit filtré donne l'impact, la sinusoïde descendante donne la basse.
  const source = ctx.createBufferSource();
  source.buffer = creerBufferBruitBlanc();
  const passeBas = ctx.createBiquadFilter();
  passeBas.type = "lowpass";
  passeBas.frequency.value = filtreBruit;
  const gainBruit = noeudDeSortie();
  source.connect(passeBas);
  passeBas.connect(gainBruit);
  enveloppe(gainBruit, maintenant, gain, duree);
  source.start(maintenant);
  source.stop(maintenant + duree);

  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(de, maintenant);
  osc.frequency.exponentialRampToValueAtTime(Math.max(vers, 1), maintenant + duree);
  const gainOsc = noeudDeSortie();
  osc.connect(gainOsc);
  enveloppe(gainOsc, maintenant, gain, duree);
  osc.start(maintenant);
  osc.stop(maintenant + duree + 0.02);

  osc.onended = () => {
    source.disconnect();
    passeBas.disconnect();
    gainBruit.disconnect();
    osc.disconnect();
    gainOsc.disconnect();
  };
}

function jouerSouffle({ centre, q, de, vers, duree, montee, gain }) {
  const maintenant = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = creerBufferBruitBlanc();
  source.loop = true;

  const passeBande = ctx.createBiquadFilter();
  passeBande.type = "bandpass";
  passeBande.Q.value = q;
  passeBande.frequency.setValueAtTime(de, maintenant);
  passeBande.frequency.exponentialRampToValueAtTime(Math.max(vers, 1), maintenant + duree);

  const gainNode = noeudDeSortie();
  source.connect(passeBande);
  passeBande.connect(gainNode);

  gainNode.gain.setValueAtTime(PLANCHER_EXP, maintenant);
  gainNode.gain.exponentialRampToValueAtTime(gain, maintenant + montee);
  gainNode.gain.exponentialRampToValueAtTime(PLANCHER_EXP, maintenant + duree);

  source.start(maintenant);
  source.stop(maintenant + duree + 0.02);
  source.onended = () => {
    source.disconnect();
    passeBande.disconnect();
    gainNode.disconnect();
  };
}

// ═══════════════════════════════════════════════════════════════════════

function play(nom) {
  if (muet) return;
  if (!ctx || !masterGain) return; // audio.js pas encore débloqué : silence, jamais d'exception
  if (sonsActifs >= MAX_SONS_SIMULTANES) return;

  const recette = RECETTES[nom];
  if (!recette) {
    console.error(`sfx.play("${nom}") : recette inconnue`);
    return;
  }

  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }

  sonsActifs++;
  // Libère le "jeton" un peu après la durée du son le plus long possible :
  // approximatif par construction, mais l'objectif est seulement d'éviter
  // la distorsion d'un martèlement, pas une comptabilité exacte.
  window.setTimeout(() => {
    sonsActifs = Math.max(0, sonsActifs - 1);
  }, 800);

  try {
    switch (recette.type) {
      case "note":
        jouerNote(recette);
        break;
      case "sweep":
        jouerSweep(recette);
        break;
      case "arpege":
        jouerArpege(recette);
        break;
      case "note-vibrato":
        jouerNoteVibrato(recette);
        break;
      case "bruit-plus-descente":
        jouerBruitPlusDescente(recette);
        break;
      case "souffle":
        jouerSouffle(recette);
        break;
      default:
        console.error(`sfx.play("${nom}") : type de recette inconnu "${recette.type}"`);
    }
  } catch (e) {
    // Un son qui ne part pas ne doit jamais casser un jeu.
    console.error(`sfx.play("${nom}") a échoué`, e);
  }
}

export default { init, play, setMute };

// AudioContext partagé, débloqué au premier tap. Voir 09 §6.
//
// Règle critique : ce module est LA seule source d'AudioContext de l'app.
// sfx.js et les jeux ne créent jamais leur propre contexte — un second
// contexte créé après le premier tap resterait suspendu et muet sur iOS,
// sans la moindre erreur visible.

import state from "./state.js";

let ctx = null;
let masterGain = null;
let debloque = false;

function creerContexte() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return; // Web Audio indisponible : l'app continue sans son.

  try {
    ctx = new AC();
    masterGain = ctx.createGain();
    masterGain.gain.value = state.get().sonActif ? 1 : 0;
    masterGain.connect(ctx.destination);

    // Buffer silencieux joué immédiatement : c'est ce geste précis qui
    // débloque la lecture audio sur Safari iOS.
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    debloque = true;

    // sfx.js reçoit le contexte déjà débloqué — il n'en crée jamais lui-même.
    import("./sfx.js")
      .then((mod) => mod.default.init(ctx, masterGain))
      .catch(() => {});
  } catch (e) {
    ctx = null;
    masterGain = null;
  }
}

/**
 * À appeler une fois, au bootstrap. Débloque l'audio au tout premier
 * geste tactile de l'utilisatrice, où qu'il ait lieu.
 */
function attacherDeblocageAuPremierTap() {
  if (debloque) return;

  const gestionnaire = () => {
    creerContexte();
    document.removeEventListener("touchend", gestionnaire);
    document.removeEventListener("pointerdown", gestionnaire);
  };

  document.addEventListener("touchend", gestionnaire, {
    once: true,
    passive: true,
  });
  document.addEventListener("pointerdown", gestionnaire, { once: true });

  // Un retour au premier plan peut re-suspendre le contexte (iOS).
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
  });
}

// Corrige la régression du 26/08/2026 (le bouton son ne coupait rien) :
// deux chemins audio distincts coexistent dans l'app — la Web Audio API
// (masterGain, sfx.js) d'un côté, les <audio>/<video> natifs de l'autre
// (musique de fond, sons réels d'Emeline, vidéos des jeux 4/5 et de la
// fin). Couper l'un ne coupait pas l'autre. `.muted` (pas `.volume = 0`)
// sur CHAQUE élément média de la page, quel qu'il soit, est la seule
// façon de tous les couvrir d'un coup — y compris ceux créés après ce
// tap (la vidéo d'un jeu qui démarre plus tard relit l'état courant, voir
// ci-dessous) et ceux routés dans l'AudioContext (masterGain à 0 les
// aurait déjà réduits au silence, `.muted` ne change donc rien pour eux
// mais ne fait pas de mal). Sur iOS, `.volume = 0` laisse l'élément
// occuper la session audio et peut couper une AUTRE source ; `.muted`
// l'évite.
function setMuet(muet) {
  if (masterGain) {
    masterGain.gain.value = muet ? 0 : 1;
  }
  if (musique) {
    annulerFonduDe(musique.el); // un fondu en cours écraserait ce cut instantané au tick suivant
    musique.el.volume = muet ? 0 : musiqueVolumeCible;
    musique.el.muted = muet;
  }
  // Les sons réels préchargés (sonsReels, voir plus bas) sont des
  // `new Audio(...)` JAMAIS insérés dans le DOM — un `new Audio()` est
  // parfaitement lisible sans y être attaché. document.querySelectorAll ne
  // les trouverait donc jamais : sans cette boucle dédiée, un youpi déjà en
  // cours de lecture au moment du tap sur le bouton son continuait malgré
  // le mute (trouvé au test du 26/08/2026, voir sonsReels.forEach).
  sonsReels.forEach((el) => {
    el.muted = muet;
  });
  // Même raisonnement pour les pistes de musique mises en cache (voir
  // elementsMusique plus bas) : celles qui ne sont pas la piste active en ce
  // moment sont, elles aussi, des `new Audio(...)` jamais insérées au DOM.
  elementsMusique.forEach((el) => {
    el.muted = muet;
  });
  // Couvre en plus tout <audio>/<video> réellement présent dans le DOM
  // (vidéos des jeux 4/5 et de l'écran de fin) — y compris ceux créés
  // après ce tap, qui relisent l'état courant à leur création (voir
  // games/04-mimiqui/game.js et games/05-touchemimi/game.js).
  document.querySelectorAll("audio, video").forEach((el) => {
    el.muted = muet;
  });
  // Le masterGain à 0 suffit déjà à couper le son, mais prévenir sfx.js
  // lui évite de créer des nœuds pour rien pendant que c'est coupé.
  import("./sfx.js")
    .then((mod) => mod.default.setMute(muet))
    .catch(() => {});
}

function getContext() {
  return ctx;
}

function getMasterGain() {
  return masterGain;
}

function estDebloque() {
  return debloque;
}

// ── Sons réels "one-shot" qui doivent survivre au destroy() d'un jeu ──
//
// Cas d'usage : le youpi final du jeu 5 (voir 06 §6). game-shell.js détruit
// le module de jeu de façon SYNCHRONE au moment même de api.win() (voir 09
// §4.2) — un <audio> possédé par le jeu et joué juste avant la victoire se
// fait donc couper la parole. Les éléments créés ici vivent au niveau de
// l'app, jamais liés à un jeu : rien ne les détruit jamais en cours de
// partie. Réservé aux sons qui doivent explicitement ignorer le volume
// réduit d'un éventuel fond sonore — sinon, préférer sfx.js (synthétisé,
// déjà routé dans le masterGain partagé).
const sonsReels = new Map(); // chemin -> HTMLAudioElement, réutilisé

function precharger(chemin) {
  if (!sonsReels.has(chemin)) {
    const el = new Audio(chemin);
    el.preload = "auto";
    sonsReels.set(chemin, el);
    debloquerElement(el);
  }
}

// Certains navigateurs mobiles (Safari iOS) n'autorisent la lecture
// PROGRAMMATIQUE ultérieure d'un <audio> (ex. déclenchée depuis un
// setTimeout, sans geste direct dessus) que si CET élément précis a déjà
// été joué au moins une fois PENDANT un geste utilisateur — avoir débloqué
// l'AudioContext (voir creerContexte()) ou un AUTRE élément ne suffit pas.
// precharger() est appelé de façon synchrone dans la chaîne d'un tap (ex.
// touchemimi/game.js à l'appui sur "Jouer"), donc ce play()+pause() muet
// et immédiat profite du geste en cours pour "débloquer" l'élément avant
// qu'on en ait besoin plus tard, hors geste. Inaudible ; sans effet (donc
// sans risque) si l'appel n'a en réalité pas lieu pendant un geste.
function debloquerElement(el) {
  const etaitMuet = el.muted;
  el.muted = true;
  const remettreEnEtat = () => {
    el.pause();
    el.currentTime = 0;
    el.muted = etaitMuet;
  };
  const promesse = el.play();
  if (promesse && typeof promesse.then === "function") {
    promesse.then(remettreEnEtat).catch(() => {
      el.muted = etaitMuet;
    });
  } else {
    remettreEnEtat();
  }
}

function jouerSonReel(chemin, { volume = 1 } = {}) {
  if (!state.get().sonActif) return null;
  precharger(chemin);
  const el = sonsReels.get(chemin);
  el.volume = volume;
  el.pause();
  el.currentTime = 0;
  el.play().catch(() => {});
  return el;
}

// ── Musique de fond ──────────────────────────────────────────────────
//
// Une seule musique à la fois (hub, un jeu, ou la fin — jamais deux en
// même temps). Chaque écran/coquille pilote son propre cycle de vie via
// jouerMusiqueEcran()/arreterMusique() dans mount()/destroy() (hub.js,
// ending.js, game-shell.js, splash.js, birthdate.js, special-message.js).
//
// Table centrale (voir brief "Audio, décor et animation de croissance") :
// aucun écran ne choisit sa musique lui-même, tout passe par cette table.
// splash/saisie/hub/special-message partagent musique-hub.mp3 — voir la
// mise en garde juste en dessous sur la continuité entre ces écrans.
// Les jeux 1-4 jouent musique-game.mp3 ; le jeu 5 (ToucheMimi) est un jeu
// d'écoute et reste en silence total (null) : toute musique de fond, même
// discrète, gênerait la distinction des sons d'Emeline entre deux tuiles.
const VOLUME_MUSIQUE = 0.35;
// Musiques de fond : aucune pour l'instant (silence assumé). Pour en
// ajouter, dépose un mp3 dans shared/audio/ et associe-le ici à un écran,
// par ex. hub: "shared/audio/musique-hub.mp3".
const JEUX_MUSIQUE = "shared/audio/musique-jeux.mp3";
const MUSIQUE_PAR_ECRAN = {
  "mots-fleches": JEUX_MUSIQUE,
  "on-dit-pas": JEUX_MUSIQUE,
  oeil: JEUX_MUSIQUE,
  saison: JEUX_MUSIQUE,
};

// ⚠️ arreterMusique() ne FAIT QUE mettre en pause, sans jeter l'élément :
// le hub et les jeux 1-4 réutilisent la même boucle (aucune piste dédiée
// par jeu). Sans ça, sortir du hub vers un jeu (ou l'inverse) détruirait
// l'élément et le recréerait aussitôt pour LE MÊME fichier, redémarrant la
// boucle à zéro à chaque changement d'écran — un petit à-coup audible à
// répétition. jouerMusique() détecte que c'est la même piste déjà chargée
// et la reprend telle quelle, position comprise, SANS fondu (continuité
// pure, pas une transition).
let musique = null; // { el, chemin } de la piste actuellement chargée, ou null
let musiqueVolumeCible = 1;
let generationMusique = 0; // annule un fondu périmé si un changement plus récent le supersède

// Un <audio> par chemin, jamais détruit — voir demarrerNouvelle() ci-dessous.
// Sans ce cache, revenir sur une piste déjà jouée (ex. hub → jeu → hub) la
// relançait à 0 : `new Audio(chemin)` recréait un élément neuf à chaque
// tour, perdant `currentTime`. Le garder en mémoire permet de reprendre
// exactement où la piste s'était arrêtée, comme sonsReels plus haut.
const elementsMusique = new Map(); // chemin -> HTMLAudioElement

const DUREE_FONDU_MUSIQUE = 400;

function annulerFonduDe(el) {
  if (el._fonduRaf) {
    cancelAnimationFrame(el._fonduRaf);
    el._fonduRaf = null;
  }
}

function fonduVolume(el, de, vers, duree, onTermine) {
  annulerFonduDe(el);
  const debut = performance.now();
  const etape = (maintenant) => {
    // Bug réel trouvé au test (26/08/2026) : le timestamp fourni par
    // requestAnimationFrame() peut être très légèrement ANTÉRIEUR au
    // performance.now() capturé en synchrone juste avant (subtilité connue
    // des deux horloges) — sans le Math.max(0, ...), la toute première frame
    // d'un fondu montant produisait un p négatif, donc un volume négatif
    // (ex. -0.0138548), et `el.volume = ...` lève alors une IndexSizeError
    // qui coupait le son pour le reste de la session.
    const p = Math.min(1, Math.max(0, (maintenant - debut) / duree));
    el.volume = de + (vers - de) * p;
    if (p < 1) {
      el._fonduRaf = requestAnimationFrame(etape);
    } else {
      el._fonduRaf = null;
      if (onTermine) onTermine();
    }
  };
  el._fonduRaf = requestAnimationFrame(etape);
}

function jouerMusique(chemin, { volume = 1 } = {}) {
  musiqueVolumeCible = volume;
  const volumeReel = state.get().sonActif ? volume : 0;
  const gen = ++generationMusique;

  if (musique && musique.chemin === chemin) {
    // Continuité : même piste déjà chargée, on ne la relance jamais — voir
    // la mise en garde ci-dessus.
    annulerFonduDe(musique.el);
    musique.el.volume = volumeReel;
    if (musique.el.paused) musique.el.play().catch(() => {});
    return;
  }

  const ancien = musique;

  const demarrerNouvelle = () => {
    if (gen !== generationMusique) return; // supersédé par un appel plus récent
    let el = elementsMusique.get(chemin);
    if (!el) {
      el = new Audio(chemin);
      el.loop = true;
      el.preload = "auto";
      // Ne jamais avaler une erreur de chargement (404, format refusé...)
      // dans un catch silencieux : sans ça, une piste manquante se traduit
      // juste par un silence inexpliqué, indiscernable d'un mute normal.
      el.addEventListener("error", () => {
        const erreur = el.error;
        console.error(
          `[audio] échec de chargement de la musique "${chemin}" (code ${erreur ? erreur.code : "?"})`
        );
      });
      elementsMusique.set(chemin, el);
    }
    // `el.currentTime` n'est PAS remis à 0 : c'est exactement ce qui permet
    // de reprendre où la piste s'était arrêtée plutôt que de relancer du
    // début (voir le commentaire sur elementsMusique plus haut).
    el.volume = 0;
    musique = { el, chemin };
    el.play().catch(() => {});
    fonduVolume(el, 0, volumeReel, DUREE_FONDU_MUSIQUE, null);
  };

  if (ancien) {
    fonduVolume(ancien.el, ancien.el.volume, 0, DUREE_FONDU_MUSIQUE, () => {
      ancien.el.pause();
      if (gen === generationMusique) demarrerNouvelle();
    });
  } else {
    demarrerNouvelle();
  }
}

function arreterMusique() {
  generationMusique++;
  if (!musique) return;
  const courant = musique;
  musique = null;
  fonduVolume(courant.el, courant.el.volume, 0, DUREE_FONDU_MUSIQUE, () => {
    courant.el.pause();
  });
}

/**
 * Point d'entrée unique pour la musique d'un écran/jeu : consulte la table
 * centrale plutôt que de laisser chaque écran décider lui-même de sa piste.
 *
 * Journalise systématiquement le fichier réellement choisi (ou le silence
 * assumé) à chaque changement d'écran — c'est ce qui permet de trancher à
 * l'oreille ET dans la console si le routage par écran échoue encore (voir
 * brief "Corrections", régression du 26/08/2026 : une seule piste jouait
 * partout).
 */
function jouerMusiqueEcran(id) {
  const chemin = MUSIQUE_PAR_ECRAN[id];
  const dejaEnCours = musique && musique.chemin === chemin;
  console.log(
    `[audio] écran "${id}" → ${chemin || "silence"}` +
      (chemin && dejaEnCours ? " (déjà en cours, continuité)" : "")
  );
  if (chemin) {
    jouerMusique(chemin, { volume: VOLUME_MUSIQUE });
  } else {
    arreterMusique();
  }
}

export default {
  attacherDeblocageAuPremierTap,
  setMuet,
  getContext,
  getMasterGain,
  estDebloque,
  precharger,
  jouerSonReel,
  jouerMusique,
  arreterMusique,
  jouerMusiqueEcran,
};

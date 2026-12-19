// Apparitions : son visage surgit d'un coin de l'écran avec une bulle,
// reste ~2,6 s puis repart. Contenu (images + phrases) dans textes.apparitions.
//
// Une seule apparition à la fois : une nouvelle remplace la précédente.
// Tout est posé sur <body> et nettoyé par cacher(), appelé aussi quand on
// quitte un jeu (game-shell), pour ne jamais laisser de bulle orpheline.

import textes from "./textes.js";
import config from "./config.js";

const DUREE_MS = 2600;
let el = null;
let minuteur = null;
let cote = 0; // alterne gauche / droite pour varier
const dernieres = {}; // dernière phrase montrée par moment

function cheminImage(nom) {
  return `${config.photos.dossierApparitions}/${nom}.${config.photos.ext}`;
}

function cacher() {
  if (minuteur) clearTimeout(minuteur);
  minuteur = null;
  if (el) {
    const vieux = el;
    el = null;
    vieux.classList.remove("visible");
    setTimeout(() => vieux.remove(), 400);
  }
}

/**
 * Affiche l'apparition `moment` du jeu `jeuId`. `imageParDefaut` sert quand
 * le moment n'a pas d'image propre (ex. « victoire », commun à tous les jeux).
 */
function montrer(jeuId, moment, { imageParDefaut = null } = {}) {
  const def =
    (textes.apparitions[jeuId] && textes.apparitions[jeuId][moment]) ||
    (textes.apparitions.tous && textes.apparitions.tous[moment]);
  if (!def || !def.phrases || def.phrases.length === 0) return;
  // au hasard, mais jamais deux fois de suite la même phrase
  const cle = `${jeuId}/${moment}`;
  let choix = def.phrases.filter((p) => p !== dernieres[cle]);
  if (choix.length === 0) choix = def.phrases;
  const phrase = choix[Math.floor(Math.random() * choix.length)];
  dernieres[cle] = phrase;
  const image = def.image || imageParDefaut;

  cacher();
  cote = 1 - cote;
  const div = document.createElement("div");
  div.className = `apparition apparition--${cote ? "droite" : "gauche"}`;
  div.setAttribute("aria-live", "polite");
  div.dataset.jeu = jeuId;
  div.innerHTML = `
    ${image ? `<img class="apparition__visage" src="${cheminImage(image)}" alt="" />` : ""}
    <p class="apparition__bulle"></p>`;
  div.querySelector(".apparition__bulle").textContent = phrase;
  const img = div.querySelector("img");
  if (img) img.addEventListener("error", () => img.remove(), { once: true });
  document.body.appendChild(div);
  el = div;
  requestAnimationFrame(() => requestAnimationFrame(() => div.classList.add("visible")));
  minuteur = setTimeout(cacher, DUREE_MS);
}

export default { montrer, cacher };

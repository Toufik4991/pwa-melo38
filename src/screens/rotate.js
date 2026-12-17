// Écran de rotation. Voir 09 §10 (orientation) et 00 §8 (texte).
//
// Ce n'est PAS un écran du routeur : c'est un overlay permanent, posé une
// fois pour toutes par-dessus #app, qui apparaît/disparaît selon
// l'orientation détectée. L'écran en dessous continue d'exister (un jeu en
// pause reste en pause, pas détruit) : verrouiller/déverrouiller l'écran ne
// doit jamais faire perdre la progression en cours.

import textes from "../textes.js";

function initialiser() {
  const element = document.getElementById("ecran-rotate");
  if (!element) return;

  const texte = element.querySelector(".sous-titre");
  if (texte) texte.textContent = textes.rotate.texte;

  const requete = window.matchMedia("(orientation: landscape)");

  function majVisibilite() {
    element.classList.toggle("visible", requete.matches);
  }

  majVisibilite();

  if (typeof requete.addEventListener === "function") {
    requete.addEventListener("change", majVisibilite);
  } else if (typeof requete.addListener === "function") {
    // Anciennes versions de Safari iOS.
    requete.addListener(majVisibilite);
  }

  window.addEventListener("resize", majVisibilite);
}

export default { initialiser };

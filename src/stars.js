// Mode « Stars » : les réponses s'affichent surlignées en rouge dans les jeux.
// Activé par un code (voir textes.hub.starsCode). Gardé à part de la
// sauvegarde de Melo pour que « Réinitialiser » ne le touche pas.

const CLE = "melo38-stars";

function lire() {
  try { return window.localStorage.getItem(CLE) === "1"; } catch (e) { return false; }
}

let actif = lire();

function appliquer() {
  document.documentElement.classList.toggle("stars", actif);
}

export default {
  appliquer,
  estActif: () => actif,
  regler(valeur) {
    actif = valeur;
    try { window.localStorage.setItem(CLE, valeur ? "1" : "0"); } catch (e) {}
    appliquer();
  },
};

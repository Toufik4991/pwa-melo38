// Tout ce qui est propre à Melo côté fichiers (photos, vidéo).
// Les textes (blagues, définitions, fautes…) sont dans textes.js.

export default {
  prenom: "Melo",
  chiffreBougie: "38",

  photos: {
    // Les 5 états du menu : 0 jeu gagné → 4 jeux gagnés (PNG détourés).
    menu: [0, 1, 2, 3, 4].map((i) => `shared/photos/webp/menu-${i}.webp`),
    dossierApparitions: "shared/photos/webp/apparitions",
    dossierTenues: "shared/photos/webp/tenues",
    // Les PNG d'origine (pour Canva) sont dans shared/photos/png/ ;
    // l'appli utilise les copies WebP, 3 à 4 fois plus légères.
    ext: "webp",
  },

  // Vidéo de fin (MP4 vertical). Laisse "" tant que tu ne l'as pas :
  // l'écran affichera sa photo couronnée à la place.
  video: "",
  posterVideo: "",
};

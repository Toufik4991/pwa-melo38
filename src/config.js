// Tout ce qui est propre à Melo et que tu devras remplacer, au même endroit.
// Les textes (blagues, définitions, phrases…) sont dans textes.js.

export default {
  prenom: "Melo",
  ageDepart: 34, // +1 an par jeu gagné → 38 ans au 4e jeu
  ageFinal: 38,
  anniversaire: "7 janvier",

  photos: {
    // Portrait affiché au hub, en noir et blanc puis de plus en plus coloré.
    // Format conseillé : carré, visage centré, 800×800, JPG ou WebP.
    hub: "shared/photos/melo-hub.svg",
    // Jeu « Quelle saison es-tu ? » : son visage DÉTOURÉ (PNG transparent),
    // cadré du haut des cheveux jusqu'au bas du cou, ~600×900. Le bas du
    // cou passe sous la tenue dessinée, donc pas besoin d'être précis.
    visage: "shared/photos/melo-visage.svg",
  },

  // Vidéo de fin. Laisse "" tant que tu ne l'as pas : l'écran affichera
  // simplement sa photo à la place.
  video: "",
  // Image affichée pendant le chargement de la vidéo (facultatif).
  posterVideo: "",

  // Le QR code est généré automatiquement à partir de ce lien (page de
  // réservation, bon cadeau en ligne…). Si tu as déjà une image de QR code,
  // mets son chemin dans qrImage, elle sera prioritaire.
  lienMassage: "https://exemple.fr/bon-massage-melo",
  qrImage: "",
};

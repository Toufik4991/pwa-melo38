// Tous les textes visibles de l'application, centralisés ici : une blague se
// retouche jusqu'au dernier moment, dans ce seul fichier. Contenu repris du
// document « Appli de Melo, contenu à remplir ».

export default {
  // ── Entrée : le nuancier ──────────────────────────────────────────────
  entree: {
    surtitre: "Avant de commencer…",
    titre: "Choisis ta couleur",
    consigne: "Elle va habiller toute l'appli. Pas de pression, hein.",
    valider: "C'est ma couleur",
    eclaboussureTitre: "Melo",
    eclaboussureSous: "Ouiiii",
    nuances: [
      { nom: "Terracotta", hex: "#C4673F", com: "Chaude, terrienne, un peu caliente. Validé." },
      { nom: "Bleu canard", hex: "#1F6F78", com: "Le choix des gens qui savent. Très bon pour le teint." },
      { nom: "Vert sauge", hex: "#7E9A72", com: "Apaisant. Pratique, vu ce qui t'attend." },
      { nom: "Rose poudré", hex: "#D69A9A", com: "Douce en apparence. On connaît la vérité." },
      { nom: "Moutarde", hex: "#C89B2C", com: "Audacieux. Ça pique un peu, comme toi quand on dit « malgré que »." },
      { nom: "Prune", hex: "#6E3B5C", com: "Mystérieuse et élégante. On va dire que ça te ressemble." },
      { nom: "Corail", hex: "#E3735E", com: "Pétillant ! Toute son énergie." },
      { nom: "Bleu nuit", hex: "#27355C", com: "Classe absolue. Rien à redire (pour une fois)." },
      { nom: "Vert olive", hex: "#6B6B2E", com: "Une coloriste qui choisit l'olive ? Respect." },
      { nom: "Lavande", hex: "#9C8AC4", com: "Ça sent bon le linge propre et la sérénité." },
      { nom: "Rouille", hex: "#9C4A26", com: "Rouille… pas comme toi, t'inquiète. Enfin, pas encore." },
      { nom: "Émeraude", hex: "#1E7F5C", com: "Précieuse. Comme toi. Bon, on avance." },
    ],
  },

  // ── Menu ──────────────────────────────────────────────────────────────
  hub: {
    surtitre: "🌝",
    jauge: "Niveau de bonne humeur",
    // Une phrase par état : 0 jeu gagné → 4 jeux gagnés
    phrases: [
      "Grise...",
      "Tiens, un sourire ? On y croit.",
      "Ça revient doucement…",
      "Rayonnante. Plus qu'un !",
      "Radieuse, en pleine couleur. Place à la bougie.",
    ],
    gainAnimation: "+1 couleur, +1 sourire",
    boutonBougie: "Souffler ma bougie",
    gagne: "Ouiiiiiiii",
    menu: "Options",
    sonActive: "Son activé",
    sonCoupe: "Son coupé",
    changerCouleur: "Changer de couleur",
    installer: "Ajouter à l'écran d'accueil",
    instructionsIOS: "Touche « Partager » puis « Sur l'écran d'accueil ».",
    reinitialiser: "Tout recommencer",
    confirmationReset: "Sûre ? Tu vas perdre toutes tes couleurs...",
    annuler: "Annuler",
    confirmerReset: "Oui, tout effacer",
    fermer: "Fermer",
  },

  // ── Fin : la bougie, puis la vidéo ────────────────────────────────────
  bougie: {
    titre: "Fais un vœu…",
    consigne: "…et souffle sur ton téléphone !",
    boutonMicro: "Je suis prête à souffler",
    ecoute: "Souffle fort !",
    plusFort: "Plus fort que ça !",
    secours: "Pas de micro ? Tape sur la flamme.",
    eteinte: "Vœu enregistré",
    invitationVideo: "Ton vœu est exaucé… touche l'écran",
  },

  ending: {
    message: "Bon anniversaire Melo",
    bye: "Bye",
    revoir: "Touche la vidéo pour la revoir",
  },

  // ── Commun ────────────────────────────────────────────────────────────
  error: {
    titre: "Oups, quelque chose a coincé",
    reessayer: "Réessayer",
    retourHub: "Retour au menu",
  },

  rotate: {
    texte: "Tourne ton téléphone",
  },

  router: {
    appuieEncorePourQuitter: "Appuie encore pour quitter",
  },

  gameShell: {
    chargement: "Chargement…",
    erreurChargement: "Oups, quelque chose a coincé",
    reessayer: "Réessayer",
    retourHub: "Retour au menu",
    jouer: "Jouer",
    petitePause: "Petite pause",
    reprendre: "Reprendre",
    recommencer: "Recommencer",
    quitter: "Quitter",
    bolGagne: "+1 couleur, +1 sourire",
    rejouer: "Rejouer",
    dejaGagneMaisRejouable: "Déjà gagné, mais tu peux rejouer",
    victoireParDefaut: "Bravo !",
    defaiteParDefaut: "Raté… mais tu peux réessayer autant que tu veux.",
  },

  // ── Apparitions : son visage surgit avec une bulle ────────────────────
  // Plusieurs phrases possibles par moment : l'appli en tire une au hasard.
  // Les images sont dans shared/photos/png/apparitions/.
  apparitions: {
    "mots-fleches": {
      lancement: { image: "mf-lancement", phrases: ["Un stylo, un café, c'est parti."] },
      rate: { image: "mf-erreur", phrases: ["Mmmh.... Relis la définition"] },
      indice: { image: "mf-erreur", phrases: ["👀"] },
      moitie: { image: "mf-bravo", phrases: ["À mi-chemin, championne."] },
    },
    "on-dit-pas": {
      lancement: { image: "odp-lancement", phrases: ["Sortez une feuille."] },
      erreur: { image: "odp-erreur", phrases: ["Ah bah bravo"] },
      serie: { image: "odp-bravo", phrases: ["La prof est fière."] },
      moitie: { image: "odp-bravo", phrases: ["Encore 5 copies à corriger."] },
    },
    oeil: {
      lancement: { image: "oeil-lancement", phrases: ["Ouvre grand les yeux."] },
      erreur: { image: "oeil-erreur", phrases: ["Lunettes, peut-être ?"] },
      serie: { image: "oeil-bravo", phrases: ["Œil de lynx confirmé."] },
      dernier: { image: "oeil-lancement", phrases: ["Le plus dur. Concentre-toi."] },
    },
    saison: {
      lancement: { image: "saison-lancement", phrases: ["Cabine d'essayage ouverte !"] },
      erreur: { image: "saison-erreur", phrases: ["Tu t'es vue avec ça ?"] },
      bon: { image: "saison-bravo", phrases: ["Validé par la coloriste."] },
    },
    tous: {
      victoire: { phrases: ["Trop forte."] },
      defaite: { image: "../bonus-defaite", phrases: ["On réessaie, ça arrive aux meilleures."] },
    },
  },

  // ── Jeu 1 : Mots fléchés ──────────────────────────────────────────────
  // La lettre n°i du mot mystère doit se trouver dans le mot n°i. La grille
  // se cale toute seule (en choisissant la position la plus compacte).
  motsFleches: {
    titre: "Mots fléchés",
    titreAvecFaute: "Attention aux Fotes",
    titreCorrige: "Attention aux fautes",
    accroche: "Il y a une faute dans le titre. Tape dessus pour la corriger, et le jeu commence.",
    bienvu: "Évidemment que tu l'as vue.",
    regle: "Remplis la grille. Le mot mystère se cache dans la colonne colorée.",
    indice: "Indice",
    effacer: "⌫",
    mystere: "BOUGIES",
    mots: [
      { mot: "LUMBAGO", def: "Ce mal de dos qui te bloque quand tu te penches pour ramasser tes cadeaux" },
      { mot: "PANTOUFLES", def: "Désormais, tes chaussures de soirée" },
      { mot: "LUNETTES", def: "Sans elles, impossible de lire le chiffre sur ton gâteau" },
      { mot: "GENOUX", def: "Ils craquent plus fort que les pétards de ta fête" },
      { mot: "ANTIQUE", def: "Objet ancien et précieux, qui prend de la valeur avec les années… comme toi" },
      { mot: "FÊTARDE", def: "Ce que tu étais avant de t'endormir sur le canapé à 22h30" },
      { mot: "BISOU", def: "Le seul cadeau gratuit que tu ne refuses jamais" },
    ],
    victoire: "Grille bouclée. Tu pourrais en écrire, des mots fléchés.",
  },

  // ── Jeu 2 : On dit pas comme ça ! (un texte, 10 fautes) ───────────────
  // Chaque faute est entre crochets dans le texte ; `fautes` donne, dans
  // l'ordre du texte, la correction et le pop-up affiché quand elle la trouve.
  onDitPas: {
    titre: "On dit pas comme ça !",
    regle: "Un texte, 10 fautes. Tape sur chaque faute pour la corriger. 5 erreurs permises.",
    trouvees: "fautes trouvées",
    pasLa: "Non, ce mot-là va très bien.",
    texte:
      "Joyeux anniversaire ! [Sa] y est, c'est ton jour ! Aujourd'hui, tu [a] le droit de tout faire : rire trop fort, danser faux et manger du gâteau au petit-déjeuner. On [c'est] tous réunis pour te souhaiter une année pleine de joie. J'ai [acheter] des confettis, des ballons et assez de bonne humeur pour tenir jusqu'à l'an prochain. Le gâteau est prêt, les bougies sont allumées, et les pompiers sont prévenus, on ne sait jamais. [Quant] tu souffleras, fais un vœu, un grand ! Et si tu en veux [d'avantage], fais-en deux. Tu es [sensée] passer la plus belle journée de l'année, alors on compte sur toi. [Après qu'on soit] passés à table, on lancera la playlist et personne ne pourra nous arrêter. Et si un petit coup de blues pointe son nez, un fou rire suffira à [palier au] problème. Parce que [quelque soit] ton âge, la joie, c'est comme le gâteau : ça se partage, et il en reste toujours une part pour toi.",
    fautes: [
      { correction: "Ça", niveau: "Facile", popup: "Ça y est, tu as trouvé la première ! Et ça, ça mérite des confettis." },
      { correction: "as", niveau: "Facile", popup: "« Tu as », avec un s. Comme dans « tu as le droit de tout faire » : profites-en !" },
      { correction: "s'est", niveau: "Facile", popup: "On s'est réunis, du verbe « se réunir ». Et on s'est surtout réunis pour toi." },
      { correction: "acheté", niveau: "Facile", popup: "Astuce : remplace par « vendu ». « J'ai vendu », donc « j'ai acheté ». La bonne humeur, en revanche, était gratuite." },
      { correction: "Quand", niveau: "Facile", popup: "« Quant », c'est pour « quant à moi ». « Quand », c'est le moment, celui de souffler !" },
      { correction: "davantage", niveau: "Difficile", popup: "« Davantage », en un seul mot, veut dire « plus ». Un avantage, c'est autre chose : par exemple, avoir le droit de faire deux vœux." },
      { correction: "censée", niveau: "Difficile", popup: "« Sensée », c'est raisonnable. « Censée », c'est supposée faire quelque chose. Aujourd'hui, tu n'es pas censée être raisonnable." },
      { correction: "Après qu'on sera", niveau: "Difficile", popup: "Le piège des pros ! Après « après que », on met l'indicatif, jamais le subjonctif. Bravo, l'experte !" },
      { correction: "pallier le", niveau: "Difficile", popup: "Double piège : deux « l », et pas de « au ». Un palier, c'est dans l'escalier. Le fou rire, lui, pallie tout." },
      { correction: "quel que soit", niveau: "Difficile", popup: "En trois mots, et « quel » s'accorde ! Tu as tout trouvé : la grammaire, c'est ta joie. Joyeux anniversaire !" },
    ],
    suite: "Continuer",
    victoire: "10/10. Les gens n'ont plus qu'à bien se tenir.",
    defaite: "Cinq erreurs ?! Qui es-tu et qu'as-tu fait de Melo ??",
  },

  // ── Jeu 3 : L'œil de la coloriste ─────────────────────────────────────
  oeil: {
    titre: "L'œil de la coloriste",
    regle: "Une seule case n'a pas tout à fait la même nuance. Trouve-la ! 15 niveaux, 3 erreurs permises.",
    niveau: "Niveau",
    rate: "Raté ! C'était celle-là.",
    victoire: "Œil de lynx. Tu peux ouvrir ton salon de colorimétrie demain.",
    defaite: "Bon… l'œil fatigue un peu avec l'âge. C'est normal. On réessaie ?",
  },

  // ── Jeu 4 : Quelle saison es-tu ? ─────────────────────────────────────
  // `fichier` = image dans shared/photos/png/tenues/ ; `vaMoi` = bonne réponse.
  saison: {
    titre: "Quelle saison es-tu ?",
    regle: "Je t'essaie des tenues. Dis-moi franchement si la couleur te va. Il en faut 6 sur 8.",
    ouiVa: "Ça me va",
    nonVa: "Ça me va pas",
    juste: "Bien vu !",
    faux: "Euh… non.",
    suivant: "Tenue suivante",
    tenues: [
      { nom: "Moutarde", fichier: "moutarde", vaMoi: true, com: "Chaude, lumineuse, ça réveille ton teint. Validé par la coloriste." },
      { nom: "Rose fluo", fichier: "rose-fluo", vaMoi: false, com: "On n'est pas en 2007 à un concert de Tokio Hotel." },
      { nom: "Bleu canard", fichier: "bleu-canard", vaMoi: true, com: "Profond et élégant. Tu pourrais aller à un mariage comme ça." },
      { nom: "Gris perle", fichier: "gris-perle", vaMoi: false, com: "Ça te donne une mine de lundi matin. Un lundi de novembre." },
      { nom: "Terracotta", fichier: "terracotta", vaMoi: true, com: "Chaleur, soleil, apéro en terrasse. Parfait." },
      { nom: "Bleu glacier", fichier: "bleu-glacier", vaMoi: false, com: "Superbe… sur une Reine des Neiges. Toi, ça te fait le teint d'un yaourt." },
      { nom: "Vert olive", fichier: "vert-olive", vaMoi: true, com: "Une vraie couleur de coloriste. Tu as l'œil, et le teint qui va avec." },
      { nom: "Lavande pastel", fichier: "lavande-pastel", vaMoi: false, com: "Mignon, mais ça te délave. On dirait que t'as dormi dans le sèche-linge." },
    ],
    victoire: "Diagnostic posé : tu connais ton teint par cœur. La coloriste, c'est toi.",
    defaite: "Bon, tu t'es habillée dans le noir ce matin ? On réessaie.",
  },

  debug: {
    titrePanneau: "🛠 Debug",
  },
};

// Tous les textes visibles de l'application, centralisés ici (même règle que
// pour Emeline : aucune chaîne visible en dur ailleurs). Une blague se
// retouche jusqu'au dernier moment : tout se fait dans ce seul fichier.

export default {
  // ── Entrée : le nuancier ──────────────────────────────────────────────
  entree: {
    surtitre: "Avant de commencer…",
    titre: "Choisis ta couleur",
    consigne: "Elle va habiller toute l'appli. Pas de pression, hein.",
    valider: "C'est ma couleur",
    // Un commentaire par nuance, affiché quand elle la sélectionne.
    nuances: [
      { nom: "Terracotta", hex: "#C4673F", com: "Chaude, terrienne, un peu caliente. Validé." },
      { nom: "Bleu canard", hex: "#1F6F78", com: "Le choix des gens qui savent. Très bon pour le teint." },
      { nom: "Vert sauge", hex: "#7E9A72", com: "Apaisant. Pratique, vu ce qui t'attend." },
      { nom: "Rose poudré", hex: "#D69A9A", com: "Douce en apparence. On connaît la vérité." },
      { nom: "Moutarde", hex: "#C89B2C", com: "Audacieux. Ça pique un peu, comme toi quand on dit « malgré que »." },
      { nom: "Prune", hex: "#6E3B5C", com: "Mystérieuse et élégante. On va dire que ça te ressemble." },
      { nom: "Corail", hex: "#E3735E", com: "Pétillant ! 38 ans et toute son énergie." },
      { nom: "Bleu nuit", hex: "#27355C", com: "Classe absolue. Rien à redire (pour une fois)." },
      { nom: "Vert olive", hex: "#6B6B2E", com: "Une coloriste qui choisit l'olive ? Respect." },
      { nom: "Lavande", hex: "#9C8AC4", com: "Ça sent bon le linge propre et la sérénité." },
      { nom: "Rouille", hex: "#9C4A26", com: "Rouille… pas comme toi, t'inquiète. Enfin, pas encore." },
      { nom: "Émeraude", hex: "#1E7F5C", com: "Précieuse. Comme toi. Bon, on avance." },
    ],
  },

  // ── Hub ───────────────────────────────────────────────────────────────
  hub: {
    surtitre: "Joyeux anniversaire",
    ans: "ans",
    consigneDebut: "Chaque jeu gagné te rend une couleur… et te donne un an de plus.",
    consigneMilieu: "Encore un effort, tu reprends des couleurs !",
    consigneFin: "Te voilà en pleine couleur. Et à 38 ans. Il est temps.",
    nuancier: "Ton nuancier",
    boutonBougie: "Souffler ma bougie",
    gagne: "Gagné",
    menu: "Options",
    sonActive: "Son activé",
    sonCoupe: "Son coupé",
    changerCouleur: "Changer de couleur",
    installer: "Ajouter à l'écran d'accueil",
    instructionsIOS: "Touche « Partager » puis « Sur l'écran d'accueil ».",
    reinitialiser: "Tout recommencer",
    confirmationReset: "Sûre ? Tu vas perdre toutes tes couleurs (et rajeunir, c'est déjà ça).",
    annuler: "Annuler",
    confirmerReset: "Oui, tout effacer",
    fermer: "Fermer",
  },

  // ── Fin : la bougie ───────────────────────────────────────────────────
  bougie: {
    titre: "Fais un vœu…",
    consigne: "…et souffle sur ton téléphone !",
    boutonMicro: "Je suis prête à souffler",
    ecoute: "Souffle fort ! 🌬️",
    plusFort: "Plus fort que ça, mamie !",
    secours: "Pas de micro ? Tape sur la flamme.",
    eteinte: "Vœu enregistré ✨",
  },

  ending: {
    titre: "Bon anniversaire Melo 🎨",
    message: "Et on dit bien trente-huit. Pas « presque quarante ».",
    boutonCadeau: "Et maintenant… ton cadeau",
    cadeauTitre: "Bon pour un massage",
    cadeauTexte: "Parce que corriger tout le monde, ça noue les épaules.",
    cadeauConsigne: "Scanne-moi (ou garde une capture d'écran).",
    ouvrirLien: "Ouvrir le lien",
    retourHub: "Retour au menu",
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
    bolGagne: "+1 couleur · +1 an",
    rejouer: "Rejouer",
    dejaGagneMaisRejouable: "Déjà gagné, mais tu peux rejouer",
    victoireParDefaut: "Bravo !",
    defaiteParDefaut: "Raté… mais tu peux réessayer autant que tu veux.",
  },

  // ── Jeu 1 : Mots Flêchés ──────────────────────────────────────────────
  // Le mot mystère se lit dans la colonne surlignée : la lettre n°i du mot
  // mystère doit exister dans le mot n°i. La grille se cale toute seule.
  // ✏️ Remplace les mots par vos souvenirs (8 lettres max, c'est mieux).
  motsFleches: {
    titre: "Mots Flêchés",
    titreCorrige: "Mots Fléchés",
    accroche: "Il y a une faute dans le titre. Tape dessus pour la corriger, et le jeu commence.",
    bienvu: "Évidemment que tu l'as vue.",
    regle: "Remplis la grille. Le mot mystère se cache dans la colonne colorée.",
    indice: "Indice",
    effacer: "⌫",
    mystere: "NUANCE",
    mots: [
      { mot: "TEINT", def: "La première chose qu'une coloriste regarde sur ton visage" },
      { mot: "SOUFFLER", def: "Ce que tu devras faire sur ta bougie, à la fin" },
      { mot: "JANVIER", def: "Le mois où tu prends un an (cette fois, c'est fait)" },
      { mot: "NUANCIER", def: "Le petit carnet préféré des coloristes" },
      { mot: "FLECHES", def: "Les mots ___ : ton passe-temps du dimanche" },
      { mot: "ETE", def: "Saison aux couleurs douces et froides, en colorimétrie" },
    ],
    victoire: "Grille bouclée. Tu pourrais en écrire, des mots fléchés.",
  },

  // ── Jeu 2 : On dit pas comme ça ! ─────────────────────────────────────
  // La faute est entre crochets [ ]. `choix[0]` est TOUJOURS la bonne
  // réponse (l'ordre est mélangé à l'affichage).
  onDitPas: {
    titre: "On dit pas comme ça !",
    regle: "Repère la faute dans chaque phrase, tape dessus, puis corrige-la. 3 vies.",
    etape1: "Où est la faute ?",
    etape2: "On dit plutôt…",
    pasLa: "Non, ce mot-là va très bien.",
    mauvaiseCorrection: "Aïe. Pas digne de toi, ça.",
    suivant: "Suivant",
    phrases: [
      {
        phrase: "[Au jour d'aujourd'hui], tu as 38 ans.",
        choix: ["Aujourd'hui", "Au jour de ce jour", "À ce jour d'hui"],
        com: "« Aujourd'hui » veut déjà dire « au jour d'hui ». Ça fait trois fois « jour ». Trois !",
      },
      {
        phrase: "[Malgré que] tu vieillisses, tu restes au top.",
        choix: ["Bien que", "Malgré qu'", "Malgré le fait que tu"],
        com: "« Bien que », merci. Et oui, tu vieillis, ça au moins c'est correct.",
      },
      {
        phrase: "Il faut [pallier à] ce manque de bougies.",
        choix: ["pallier", "palier à", "pallier pour"],
        com: "On pallie quelque chose, pas « à » quelque chose. Comme on supporte tes corrections.",
      },
      {
        phrase: "Tu te [rappelles de] notre premier fou rire ?",
        choix: ["rappelles", "rappelles d'", "souviens"],
        com: "On se rappelle quelque chose, on se souvient DE quelque chose. Toi, tu te souviens de tout.",
      },
      {
        phrase: "On l'a fêté [comme même], ton anniv.",
        choix: ["quand même", "comme-même", "quand-même"],
        com: "« Quand même ». En deux mots, sans tiret. Note pour ceux qui t'envoient des SMS.",
      },
      {
        phrase: "On doit [prévoir à l'avance] le gâteau.",
        choix: ["prévoir", "prévoir en avance", "pré-prévoir"],
        com: "Prévoir, c'est déjà à l'avance. Sinon c'est « improviser », et ça, c'est pas toi.",
      },
      {
        phrase: "[Si j'aurais] su, j'aurais acheté plus de bougies.",
        choix: ["Si j'avais", "Si j'aurai", "Si j'eusse"],
        com: "« Les si n'aiment pas les -rais. » Tu l'as déjà dit au moins 400 fois.",
      },
      {
        phrase: "On se retrouve [au coiffeur] avant la soirée ?",
        choix: ["chez le coiffeur", "à la coiffeur", "au coiffage"],
        com: "On va CHEZ quelqu'un, AU magasin. Le coiffeur n'est pas un endroit, c'est un monsieur.",
      },
      {
        phrase: "C'est [de ça dont] je te parle depuis une heure.",
        choix: ["de ça que", "ça de dont", "de ça duquel"],
        com: "« De ça » + « dont », c'est deux fois la même info. Comme tes rides du lion. 😇",
      },
      {
        phrase: "On va [monter en haut] pour souffler les bougies.",
        choix: ["monter", "monter vers en haut", "remonter en haut"],
        com: "On monte rarement en bas. Pléonasme validé, faute corrigée, bravo la prof.",
      },
    ],
    victoire: "10/10. Les gens n'ont plus qu'à bien se tenir.",
    defaite: "Trois erreurs ?! Qui es-tu et qu'as-tu fait de Melo ??",
  },

  // ── Jeu 3 : L'œil de la coloriste ─────────────────────────────────────
  oeil: {
    titre: "L'œil de la coloriste",
    regle: "Une seule case n'a pas tout à fait la même nuance. Trouve-la ! 15 niveaux, 3 erreurs permises.",
    niveau: "Niveau",
    rate: "Raté ! C'était celle-là.",
    victoire: "Œil de lynx. Tu peux ouvrir ton salon de colorimétrie demain.",
    defaite: "Bon… l’œil fatigue un peu avec l’âge. C’est normal. On réessaie ?",
  },

  // ── Jeu 4 : Quelle saison es-tu ? ─────────────────────────────────────
  // ✏️ `vaMoi` = est-ce que cette couleur lui va ? Pré-rempli comme si elle
  // était « Automne » (couleurs chaudes et profondes) : adapte selon elle.
  // `com` s'affiche après sa réponse, qu'elle ait juste ou faux.
  saison: {
    titre: "Quelle saison es-tu ?",
    regle: "Je t'essaie des tenues. Dis-moi franchement si la couleur te va. Il en faut 6 sur 8.",
    ouiVa: "Ça me va",
    nonVa: "Ça me va pas",
    juste: "Bien vu !",
    faux: "Euh… non.",
    suivant: "Tenue suivante",
    tenues: [
      { nom: "Moutarde", hex: "#C99A2E", vaMoi: true, com: "Chaude, lumineuse, ça réveille ton teint. Validé par la coloriste." },
      { nom: "Rose fluo", hex: "#FF3EA5", vaMoi: false, com: "On n'est pas en 2007 à un concert de Tokio Hotel." },
      { nom: "Bleu canard", hex: "#1D6B73", vaMoi: true, com: "Profond et élégant. Tu pourrais aller à un mariage comme ça." },
      { nom: "Gris perle", hex: "#C9CDD3", vaMoi: false, com: "Ça te donne une mine de lundi matin. Un lundi de novembre." },
      { nom: "Terracotta", hex: "#B8613D", vaMoi: true, com: "Chaleur, soleil, apéro en terrasse. Parfait." },
      { nom: "Bleu glacier", hex: "#A9D8F0", vaMoi: false, com: "Superbe… sur une Reine des Neiges. Toi, ça te fait le teint d'un yaourt." },
      { nom: "Vert olive", hex: "#6E6A2F", vaMoi: true, com: "Une vraie couleur de coloriste. Tu as l'œil, et le teint qui va avec." },
      { nom: "Lavande pastel", hex: "#CDBDEB", vaMoi: false, com: "Mignon, mais ça te délave. On dirait que t'as dormi dans le sèche-linge." },
    ],
    victoire: "Diagnostic posé : tu connais ton teint par cœur. La coloriste, c'est toi.",
    defaite: "Bon, tu t'es habillée dans le noir ce matin ? On réessaie.",
  },

  debug: {
    titrePanneau: "🛠 Debug",
  },
};

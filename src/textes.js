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
    stars: "Stars",
    starsCode: "jules",
    starsDemande: "Code secret ?",
    starsValider: "Valider",
    starsFaux: "Raté. Ce n'est pas le bon code.",
    starsActif: "Mode Stars activé : les réponses sont surlignées en rouge.",
    starsDesactiver: "Désactiver le mode Stars",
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
    voirVideo: "▶ Ta surprise",
    musique: "🎵 Encore !",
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
    // Une phrase est tirée au hasard à chaque apparition (jamais deux fois
    // de suite la même). Ajoute, enlève ou réécris librement.
    "mots-fleches": {
      lancement: { image: "mf-lancement", phrases: [
        "Un stylo, un café, c'est parti.",
        "Comme le dimanche matin, mais sans le journal.",
        "Lunettes sur le nez ? On y va.",
        "Le cruciverbiste qui sommeille en toi est réveillé ?",
      ] },
      rate: { image: "odp-lancement", phrases: [
        "Mmmh.... Relis la définition",
        "Ce mot n'existe pas. Même au Scrabble.",
        "Presque. Enfin… non.",
        "Tu inventes des mots maintenant ?",
        "Compte les cases, ça aide.",
      ] },
      indice: { image: "odp-lancement", phrases: ["👀", "Regarde bien…", "Elle est là, juste sous tes yeux."] },
      moitie: { image: "mf-bravo", phrases: [
        "À mi-chemin, championne.",
        "La moitié ! Le reste, c'est du gâteau.",
        "Ça sent les bougies…",
      ] },
    },
    "on-dit-pas": {
      lancement: { image: "odp-lancement", phrases: [
        "Sortez une feuille.",
        "Stylo rouge en main ?",
        "Interro surprise !",
        "Bescherelle autorisé.",
      ] },
      erreur: { image: "odp-erreur", phrases: [
        "Ah bah bravo",
        "Ça, c'était juste. Grosse honte.",
        "Tu corriges les gens corrects, maintenant ?",
        "Zéro pointé sur celle-là.",
        "Relis-toi, mademoiselle.",
      ] },
      serie: { image: "odp-bravo", phrases: [
        "La prof est fière.",
        "Rien ne t'échappe.",
        "Académie française, prépare un fauteuil.",
        "Bon point !",
      ] },
      moitie: { image: "odp-bravo", phrases: [
        "Encore 5 copies à corriger.",
        "La moitié des fautes sont tombées.",
        "Plus que 5. Tu les sens ?",
      ] },
    },
    oeil: {
      lancement: { image: "oeil-lancement", phrases: [
        "Ouvre grand les yeux.",
        "Monte la luminosité, ça va piquer.",
        "Les coloristes ne clignent pas des yeux.",
      ] },
      erreur: { image: "oeil-erreur", phrases: [
        "Lunettes, peut-être ?",
        "Oh une daltonienne 🌝",
        "Les cases se moquent de toi.",
        "C'est pas celle-là, mais l'intention y est.",
        "Essuie tes lunettes et recommence.",
      ] },
      // 3e erreur = partie perdue
      defaite: { image: "oeil-erreur", phrases: ["Oh une daltonienne 🌝"] },
      serie: { image: "oeil-bravo", phrases: [
        "Œil de lynx confirmé.",
        "Pantone t'appelle.",
        "Personne ne voit ça. Sauf toi.",
        "Coloriste diplômée, ou presque.",
      ] },
      dernier: { image: "oeil-lancement", phrases: ["Le plus dur. Concentre-toi.", "Dernier niveau. Respire."] },
    },
    saison: {
      lancement: { image: "saison-lancement", phrases: [
        "La boutique ouvre ! Souris, ça vend.",
        "Première cliente en approche !",
        "Rideau levé, foulards repassés.",
      ] },
      erreur: { image: "saison-erreur", phrases: [
        "Tu t'es vue avec ça ?",
        "Le cercle chromatique pleure.",
        "Elle va le rendre, c'est sûr.",
        "Remboursée, la cliente.",
        "Même ta mère n'oserait pas.",
      ] },
      bon: { image: "saison-bravo", phrases: [
        "Validé par la coloriste.",
        "Vendu !",
        "Elle va faire des jalouses.",
        "Le chiffre d'affaires explose.",
      ] },
    },
    tous: {
      victoire: { phrases: ["Trop forte.", "Évidemment.", "Facile pour toi.", "Une couleur de plus !"] },
      defaite: { image: "../bonus-defaite", phrases: [
        "On réessaie, ça arrive aux meilleures.",
        "Allez, une revanche.",
        "Même pas mal. On recommence ?",
      ] },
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
      "Joyeux anniversaire ! [Sa] y est, c'est ton jour ! Aujourd'hui, tu [a] le droit de tout faire : rire trop fort, danser faux et manger du gâteau au petit-déjeuner.\n\nOn [c'est] tous réunis pour te souhaiter une année pleine de joie. J'ai [acheter] des confettis, des ballons et assez de bonne humeur pour tenir jusqu'à l'an prochain. Le gâteau est prêt, les bougies sont allumées, et les pompiers sont prévenus, on ne sait jamais.\n\n[Quant] tu souffleras, fais un vœu, un grand ! Et si tu en veux [d'avantage], fais-en deux. Tu es [sensée] passer la plus belle journée de l'année, alors on compte sur toi.\n\n[Après qu'on soit] passés à table, on lancera la playlist et personne ne pourra nous arrêter. Et si un petit coup de blues pointe son nez, un fou rire suffira à [palier au] problème.\n\nParce que [quelque soit] ton âge, la joie, c'est comme le gâteau : ça se partage, et il en reste toujours une part pour toi.",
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
    titre: "Dalto?",
    regle: "Une seule case n'a pas tout à fait la même nuance. Trouve-la ! 15 niveaux, 3 erreurs permises.",
    niveau: "Niveau",
    rate: "Raté ! C'était celle-là.",
    victoire: "Œil de lynx. Tu peux ouvrir ton salon de colorimétrie demain.",
    defaite: "Bon… l'œil fatigue un peu avec l'âge. C'est normal. On réessaie ?",
  },

  // ── Jeu 4 : La boutique de Melo ───────────────────────────────────────
  // Des clientes (des Melo en pull de couleur) passent au comptoir. Il faut
  // leur donner vite le foulard qui fait ressortir leur pull : la couleur
  // OPPOSÉE sur le cercle chromatique. Chaque cliente a une barre de patience.
  saison: {
    titre: "La boutique de Melo",
    regle: "Les clientes défilent au comptoir ! Donne à chacune le foulard qui fait ressortir son pull : la couleur opposée (jaune ↔ violet, bleu ↔ orange, rose ↔ vert…). Vite, elles s'impatientent. 12 clientes, 3 mécontentes max.",
    servies: "clientes ravies",
    // Clientes : `fichier` = photo dans tenues/, `foulard` = la bonne réponse
    clientes: [
      { fichier: "moutarde", pull: "moutarde", foulard: "violet" },
      { fichier: "rose-fluo", pull: "rose fluo", foulard: "vert" },
      { fichier: "bleu-canard", pull: "bleu canard", foulard: "orange" },
      { fichier: "terracotta", pull: "terracotta", foulard: "bleu" },
      { fichier: "bleu-glacier", pull: "bleu glacier", foulard: "orange" },
      { fichier: "vert-olive", pull: "vert olive", foulard: "framboise" },
      { fichier: "lavande-pastel", pull: "lavande", foulard: "jaune" },
    ],
    foulards: {
      violet: "#7B4FC0",
      vert: "#2FA65F",
      orange: "#F2852A",
      bleu: "#1F6FA8",
      framboise: "#B8336A",
      jaune: "#EDC12F",
    },
    demandes: [
      "Il me faut un foulard qui fait ressortir mon pull !",
      "Bonjour ! Un petit foulard pour réveiller tout ça ?",
      "J'ai un mariage samedi. Au secours.",
      "Qu'est-ce qui irait avec ça ? Vite, je suis garée en double file.",
      "On m'a dit que vous étiez coloriste ?",
      "Je veux qu'on me remarque. Mais avec goût.",
    ],
    reussi: ["Sublime !", "Je me trouve canon.", "Je reviendrai !", "Mais quel œil !", "Je le garde sur moi."],
    rate: ["Euh… non.", "Vous êtes sûre ?", "On dirait un drapeau.", "Je vais réfléchir… ailleurs."],
    partie: "Trop long… elle est partie chez la concurrence.",
    victoire: "12 clientes ravies. La boutique affiche complet.",
    defaite: "Trois clientes mécontentes… Les avis Google vont piquer. On réessaie ?",
  },

  debug: {
    titrePanneau: "🛠 Debug",
  },
};

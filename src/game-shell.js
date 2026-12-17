// Coquille commune aux 5 jeux : barre de nav, overlay de pause, gestion du
// cycle de vie (loading → intro → playing → win/lose), et surtout
// l'application stricte du contrat destroy(). Voir 09 §4.
//
// Ce module transforme n'importe quel `gameModule` (contrat init/start/
// pause/resume/destroy, voir 09 §4.1) en un écran compatible avec le
// routeur : { mount(container, routerApi, params) -> { destroy() } }.
// Le routeur n'a donc jamais besoin de connaître le contrat des jeux.

import state from "./state.js";
import loader from "./loader.js";
import textes from "./textes.js";
import audio from "./audio.js";
import apparition from "./apparition.js";
import { lancerConfettis } from "./confettis.js";

const IMAGE_BRAVO = { "mots-fleches": "mf-bravo", "on-dit-pas": "odp-bravo", oeil: "oeil-bravo", saison: "saison-bravo" };

const DUREE_COMPTE_A_REBOURS = 3;

// Référence à l'instance de jeu actuellement en cours (init() a été appelé,
// destroy() pas encore), pour que le panneau de debug puisse déclencher
// api.win() / api.lose() sans que ce module ait besoin de connaître debug.js.
let instanceActive = null;

function getApiJeuActif() {
  return instanceActive && instanceActive.jeuInitialise ? instanceActive.apiJeu : null;
}

function creerIcone(glyphe, label) {
  const span = document.createElement("span");
  span.textContent = glyphe;
  span.setAttribute("role", "img");
  span.setAttribute("aria-label", label);
  return span;
}

function jouerSonSiDisponible(nom) {
  // sfx.js est produit en phase 3 (brief sons synthétisés). Import
  // dynamique pour ne jamais faire planter un jeu si le son n'est pas
  // encore en place, et pour ne jamais créer de second AudioContext.
  import("./sfx.js")
    .then((mod) => mod.default.play(nom))
    .catch(() => {});
}

/**
 * Enveloppe un gameModule pour en faire un écran routable.
 */
function creerEcranDeJeu(gameModule) {
  return {
    mount(container, routerApi) {
      return new InstanceJeu(gameModule, container, routerApi);
    },
  };
}

class InstanceJeu {
  constructor(gameModule, container, routerApi) {
    this.gameModule = gameModule;
    this.container = container;
    this.routerApi = routerApi;
    this.timers = new Set();
    this.jeuInitialise = false;
    this.enPause = false;
    this.detruit = false;

    this.apiJeu = {
      win: (payload) => this.gererFin(true, payload),
      lose: (payload) => this.gererFin(false, payload),
      playSound: (nom) => jouerSonSiDisponible(nom),
      quit: () => this.routerApi.goHub(),
      apparition: (moment) => {
        if (!this.detruit) apparition.montrer(this.gameModule.id, moment);
      },
      cacherApparition: () => apparition.cacher(),
    };

    this._onVisibilityChange = () => {
      if (document.visibilityState === "hidden" && this.jeuInitialise && !this.enPause) {
        this.mettreEnPause();
      }
    };
    document.addEventListener("visibilitychange", this._onVisibilityChange);

    this.lienCss = null;
    this.chargerCssDuJeu();

    this.construireChrome();
    // Mimiqui différe le démarrage de sa musique (voir game.js) : sa vidéo
    // d'intro a son propre son, la musique de fond attend qu'elle soit
    // terminée pour ne pas se superposer.
    if (!gameModule.musiqueDifferee) {
      audio.jouerMusiqueEcran(gameModule.id);
    }
    this.demarrerChargement();
  }

  // Chaque jeu peut fournir son propre game.css (voir 09 §2). Chargé au
  // montage, retiré au destroy() — sinon les styles d'un jeu contaminent
  // les écrans suivants.
  chargerCssDuJeu() {
    if (!this.gameModule.cssPath) return;
    this.lienCss = document.createElement("link");
    this.lienCss.rel = "stylesheet";
    this.lienCss.href = this.gameModule.cssPath;
    document.head.appendChild(this.lienCss);
  }

  minuteur(fn, delai) {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, delai);
    this.timers.add(id);
    return id;
  }

  // ── Construction du chrome (nav + zone de contenu) ──────────────────

  construireChrome() {
    this.container.innerHTML = "";
    this.container.classList.add("game-shell");

    const nav = document.createElement("div");
    nav.className = "game-shell__nav barre-haut";

    const cotéGauche = document.createElement("div");
    cotéGauche.className = "game-shell__nav-side";
    this.boutonQuitter = document.createElement("button");
    this.boutonQuitter.className = "game-shell__bouton";
    this.boutonQuitter.appendChild(creerIcone("←", "Quitter"));
    this.boutonQuitter.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.apiJeu.quit();
    });
    cotéGauche.appendChild(this.boutonQuitter);

    this.titre = document.createElement("div");
    this.titre.className = "game-shell__titre";
    this.titre.textContent = this.gameModule.title || "";

    const cotéDroit = document.createElement("div");
    cotéDroit.className = "game-shell__nav-side";

    this.boutonPause = document.createElement("button");
    this.boutonPause.className = "game-shell__bouton";
    this.boutonPause.appendChild(creerIcone("⏸", "Pause"));
    this.boutonPause.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.togglePause();
    });
    cotéDroit.appendChild(this.boutonPause);

    this.boutonSon = document.createElement("button");
    this.boutonSon.className = "game-shell__bouton";
    this.majIconeSon();
    this.boutonSon.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.toggleSon();
    });
    cotéDroit.appendChild(this.boutonSon);

    nav.append(cotéGauche, this.titre, cotéDroit);

    this.zoneContenu = document.createElement("div");
    this.zoneContenu.className = "game-shell__contenu zone-jeu";

    this.container.append(nav, this.zoneContenu);
  }

  majIconeSon() {
    this.boutonSon.innerHTML = "";
    this.boutonSon.appendChild(
      creerIcone(state.get().sonActif ? "🔊" : "🔇", "Son")
    );
  }

  toggleSon() {
    state.setSonActif(!state.get().sonActif);
    this.majIconeSon();
  }

  // ── Chargement, intro, lancement ────────────────────────────────────

  demarrerChargement() {
    this.afficherMessage(textes.gameShell.chargement);
    loader
      .precharger(this.gameModule.assets || [])
      .then(() => {
        if (this.detruit) return;
        this.afficherIntro();
      })
      .catch((erreur) => {
        if (this.detruit) return;
        this.afficherErreurChargement(erreur);
      });
  }

  afficherMessage(texte) {
    this.zoneContenu.innerHTML = "";
    const p = document.createElement("p");
    p.className = "sous-titre";
    p.style.cssText =
      "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;";
    p.textContent = texte;
    this.zoneContenu.appendChild(p);
  }

  afficherErreurChargement() {
    this.zoneContenu.innerHTML = "";
    const bloc = document.createElement("div");
    bloc.className = "carte";
    bloc.style.cssText =
      "position:absolute;inset:var(--esp-l);display:flex;flex-direction:column;gap:var(--esp-m);align-items:center;justify-content:center;text-align:center;";
    bloc.innerHTML = `<p class="sous-titre">${textes.gameShell.erreurChargement}</p>`;

    const reessayer = document.createElement("button");
    reessayer.className = "bouton-principal";
    reessayer.textContent = textes.gameShell.reessayer;
    reessayer.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.demarrerChargement();
    });

    const retourHub = document.createElement("button");
    retourHub.className = "bouton-secondaire";
    retourHub.textContent = textes.gameShell.retourHub;
    retourHub.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.apiJeu.quit();
    });

    bloc.append(reessayer, retourHub);
    this.zoneContenu.appendChild(bloc);
  }

  afficherIntro() {
    this.zoneContenu.innerHTML = "";
    const bloc = document.createElement("div");
    bloc.className = "carte";
    bloc.style.cssText =
      "position:absolute;inset:var(--esp-l);display:flex;flex-direction:column;gap:var(--esp-m);align-items:center;justify-content:center;text-align:center;";

    const regle = document.createElement("p");
    regle.className = "sous-titre";
    regle.textContent = this.gameModule.regleEnUnePhrase || "";
    bloc.appendChild(regle);

    const jouer = document.createElement("button");
    jouer.className = "bouton-principal";
    jouer.textContent = textes.gameShell.jouer;
    jouer.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.lancerPartie();
    });
    bloc.appendChild(jouer);

    this.zoneContenu.appendChild(bloc);
  }

  lancerPartie() {
    this.zoneContenu.innerHTML = "";
    try {
      this.gameModule.init(this.zoneContenu, this.apiJeu);
      this.jeuInitialise = true;
      instanceActive = this;
      this.gameModule.start();
    } catch (e) {
      console.error(`Erreur au lancement du jeu ${this.gameModule.id}`, e);
      this.apiJeu.quit();
    }
  }

  // ── Pause ────────────────────────────────────────────────────────────

  togglePause() {
    if (this.enPause) {
      this.lancerCompteARebours();
    } else {
      this.mettreEnPause();
    }
  }

  mettreEnPause() {
    if (!this.jeuInitialise || this.enPause) return;
    this.enPause = true;
    try {
      this.gameModule.pause();
    } catch (e) {
      console.error(`Erreur pause() du jeu ${this.gameModule.id}`, e);
    }
    this.afficherOverlayPause();
  }

  afficherOverlayPause() {
    this.overlay = document.createElement("div");
    this.overlay.className = "overlay-pause";

    const carte = document.createElement("div");
    carte.className = "carte overlay-pause__carte";
    carte.innerHTML = `<p class="sous-titre" style="text-align:center;color:var(--nuit);">${textes.gameShell.petitePause}</p>`;

    const reprendre = document.createElement("button");
    reprendre.className = "bouton-principal";
    reprendre.textContent = textes.gameShell.reprendre;
    reprendre.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.lancerCompteARebours();
    });

    const recommencer = document.createElement("button");
    recommencer.className = "bouton-secondaire";
    recommencer.textContent = textes.gameShell.recommencer;
    recommencer.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.recommencer();
    });

    const quitter = document.createElement("button");
    quitter.className = "bouton-secondaire";
    quitter.textContent = textes.gameShell.quitter;
    quitter.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.apiJeu.quit();
    });

    carte.append(reprendre, recommencer, quitter);
    this.overlay.appendChild(carte);
    this.zoneContenu.appendChild(this.overlay);
  }

  lancerCompteARebours() {
    if (!this.overlay) return;
    const carte = this.overlay.querySelector(".overlay-pause__carte");
    carte.innerHTML = `<p class="overlay-pause__compte">${DUREE_COMPTE_A_REBOURS}</p>`;

    let n = DUREE_COMPTE_A_REBOURS;
    const tick = () => {
      n -= 1;
      if (this.detruit) return;
      if (n <= 0) {
        this.overlay.remove();
        this.overlay = null;
        this.enPause = false;
        try {
          this.gameModule.resume();
        } catch (e) {
          console.error(`Erreur resume() du jeu ${this.gameModule.id}`, e);
        }
        return;
      }
      carte.innerHTML = `<p class="overlay-pause__compte">${n}</p>`;
      this.minuteur(tick, 1000);
    };
    this.minuteur(tick, 1000);
  }

  recommencer() {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
    this.enPause = false;
    try {
      this.gameModule.destroy();
    } catch (e) {
      console.error(`Erreur destroy() du jeu ${this.gameModule.id}`, e);
    }
    this.jeuInitialise = false;
    // gererFin() a coupé la musique si on rejoue depuis l'écran de fin ;
    // jouerMusiqueEcran() est un no-op si elle tourne déjà (rejouer depuis
    // la pause, où elle n'a jamais été coupée) — et reste un no-op silencieux
    // pour le jeu 5 (aucune piste dans la table, voir audio.js). Mimiqui
    // rejoue son intro vidéo à chaque partie (voir game.js) : même report
    // qu'au premier lancement, pas de musique avant la fin de la vidéo.
    if (!this.gameModule.musiqueDifferee) {
      audio.jouerMusiqueEcran(this.gameModule.id);
    }
    this.lancerPartie();
  }

  // ── Fin de partie ────────────────────────────────────────────────────

  gererFin(victoire, payload = {}) {
    // La partie est terminée : on arrête le jeu tout de suite (RAF, timers,
    // listeners) plutôt que de le laisser tourner derrière l'écran de fin.
    // Musique coupée ici aussi — pas seulement au destroy() — pour ne
    // jamais tourner sous les sfx/sons dédiés de victoire d'un jeu (ex. le
    // youpi du jeu 5, joué à plein volume, qui ne doit rien avoir dessus).
    audio.arreterMusique();
    if (this.jeuInitialise) {
      try {
        this.gameModule.destroy();
      } catch (e) {
        console.error(`Erreur destroy() du jeu ${this.gameModule.id}`, e);
      }
      this.jeuInitialise = false;
      if (instanceActive === this) instanceActive = null;
    }

    const dejaGagne = state.estGagne(this.gameModule.id);
    if (victoire) {
      state.gagnerJeu(this.gameModule.id);
    }
    if (victoire) lancerConfettis();
    apparition.montrer(this.gameModule.id, victoire ? "victoire" : "defaite", {
      imageParDefaut: IMAGE_BRAVO[this.gameModule.id],
    });

    this.zoneContenu.innerHTML = "";
    const bloc = document.createElement("div");
    bloc.className = "carte";
    bloc.style.cssText =
      "position:absolute;inset:var(--esp-l);display:flex;flex-direction:column;gap:var(--esp-m);align-items:center;justify-content:center;text-align:center;";

    const texte =
      payload.texte ||
      (victoire ? textes.gameShell.victoireParDefaut : textes.gameShell.defaiteParDefaut);
    const titre = document.createElement("p");
    titre.className = "sous-titre";
    titre.textContent =
      victoire && dejaGagne
        ? textes.gameShell.dejaGagneMaisRejouable
        : texte;
    bloc.appendChild(titre);

    if (victoire && !dejaGagne) {
      jouerSonSiDisponible("bol-gagne");
      const bol = document.createElement("p");
      bol.className = "legende gain-pastille";
      bol.textContent = textes.gameShell.bolGagne;
      bloc.appendChild(bol);
    }

    const rejouer = document.createElement("button");
    rejouer.className = "bouton-principal";
    rejouer.textContent = textes.gameShell.rejouer;
    rejouer.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.recommencer();
    });

    const retourHub = document.createElement("button");
    retourHub.className = "bouton-secondaire";
    retourHub.textContent = textes.gameShell.retourHub;
    retourHub.addEventListener("click", () => {
      jouerSonSiDisponible("clic");
      this.apiJeu.quit();
    });

    bloc.append(rejouer, retourHub);
    this.zoneContenu.appendChild(bloc);
  }

  // ── destroy() — voir 09 §4.2, le point le plus important du projet ──

  destroy() {
    this.detruit = true;
    apparition.cacher();

    audio.arreterMusique();

    for (const id of this.timers) window.clearTimeout(id);
    this.timers.clear();

    document.removeEventListener("visibilitychange", this._onVisibilityChange);

    if (this.jeuInitialise) {
      try {
        this.gameModule.destroy();
      } catch (e) {
        console.error(`Erreur destroy() du jeu ${this.gameModule.id}`, e);
      }
      this.jeuInitialise = false;
    }

    if (instanceActive === this) instanceActive = null;

    if (this.lienCss) {
      this.lienCss.remove();
      this.lienCss = null;
    }

    this.container.innerHTML = "";
  }
}

export default { creerEcranDeJeu, getApiJeuActif };

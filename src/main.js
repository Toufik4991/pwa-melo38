// Bootstrap de l'application Melo. Même squelette que pour Emeline.

import router from "./router.js";
import state from "./state.js";
import audio from "./audio.js";
import gameShell from "./game-shell.js";
import pwaInstall from "./pwa-install.js";
import stars from "./stars.js";
import { verifierMiseAJour } from "./version.js";
import rotate from "./screens/rotate.js";
import errorScreen, { installerGestionnaireGlobal } from "./screens/error.js";
import entree from "./screens/entree.js";
import hub from "./screens/hub.js";
import bougie from "./screens/bougie.js";
import ending from "./screens/ending.js";
import debug from "./debug.js";
import { appliquerCouleur } from "./couleur.js";

import jeuMotsFleches from "../games/01-mots-fleches/game.js";
import jeuOnDitPas from "../games/02-on-dit-pas/game.js";
import jeuOeil from "../games/03-oeil-coloriste/game.js";
import jeuSaison from "../games/04-styliste/game.js";

function initialiserHauteurFiable() {
  function maj() {
    document.documentElement.style.setProperty("--vh", `${window.innerHeight * 0.01}px`);
  }
  maj();
  window.addEventListener("resize", maj);
  window.addEventListener("orientationchange", maj);
}

function initialiserAudio() {
  audio.attacherDeblocageAuPremierTap();
  audio.setMuet(!state.get().sonActif);
  state.subscribe((s) => audio.setMuet(!s.sonActif));
}

function enregistrerEcrans() {
  router.enregistrerEcran("error", errorScreen);
  router.enregistrerEcran("entree", entree);
  router.enregistrerEcran("hub", hub);
  router.enregistrerEcran("bougie", bougie);
  router.enregistrerEcran("ending", ending);
  router.enregistrerEcran("mots-fleches", gameShell.creerEcranDeJeu(jeuMotsFleches));
  router.enregistrerEcran("on-dit-pas", gameShell.creerEcranDeJeu(jeuOnDitPas));
  router.enregistrerEcran("oeil", gameShell.creerEcranDeJeu(jeuOeil));
  router.enregistrerEcran("saison", gameShell.creerEcranDeJeu(jeuSaison));
}

function enregistrerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  let dejaRecharge = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (dejaRecharge) return;
    dejaRecharge = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((reg) => reg.update().catch(() => {}))
      .catch((e) => console.error("Échec d'enregistrement du service worker", e));
  });
}

function demarrer() {
  initialiserHauteurFiable();
  initialiserAudio();
  appliquerCouleur(state.get());
  state.subscribe(appliquerCouleur);
  rotate.initialiser();
  installerGestionnaireGlobal(router);
  pwaInstall.installerEcouteur();
  stars.appliquer();
  enregistrerEcrans();
  enregistrerServiceWorker();
  debug.initialiser({ router, state, gameShell });
  router.demarrer(state.get().couleur ? "hub" : "entree");
  verifierMiseAJour();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") verifierMiseAJour();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", demarrer);
} else {
  demarrer();
}

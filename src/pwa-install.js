// Détection et déclenchement de l'installation PWA. Voir 09 §10.
//
// `beforeinstallprompt` peut se déclencher avant même que le hub soit
// monté : on l'écoute une fois pour toutes ici, dès le bootstrap, et le hub
// vient juste consulter l'état au moment d'afficher son menu.

let evenementDiffere = null;

function installerEcouteur() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    evenementDiffere = event;
  });
  window.addEventListener("appinstalled", () => {
    evenementDiffere = null;
  });
}

function estInstallee() {
  const modeStandalone =
    window.matchMedia?.("(display-mode: standalone)").matches || false;
  const modeIOSStandalone = window.navigator.standalone === true;
  return modeStandalone || modeIOSStandalone;
}

function estIOS() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function peutProposerInstallation() {
  return !estInstallee() && (evenementDiffere !== null || estIOS());
}

async function proposerInstallation() {
  if (evenementDiffere) {
    evenementDiffere.prompt();
    try {
      await evenementDiffere.userChoice;
    } catch (e) {}
    evenementDiffere = null;
    return "prompt";
  }
  if (estIOS()) {
    return "instructions-ios";
  }
  return "indisponible";
}

export default {
  installerEcouteur,
  estInstallee,
  estIOS,
  peutProposerInstallation,
  proposerInstallation,
};

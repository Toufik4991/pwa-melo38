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
  const ua = window.navigator.userAgent;
  // Les iPad récents se présentent comme un Mac : on les reconnaît au tactile.
  return /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

// Navigateurs intégrés aux applis (Instagram, Facebook, Messenger, Snapchat…) :
// ils ne savent pas ajouter une page à l'écran d'accueil.
function estNavigateurIntegre() {
  return /FBAN|FBAV|FB_IAB|Instagram|Messenger|Snapchat|LinkedInApp|Line\/|TikTok|musical_ly|GSA\//i.test(
    window.navigator.userAgent
  );
}

function peutProposerInstallation() {
  return !estInstallee();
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
  if (estNavigateurIntegre()) return "app-integree";
  if (estIOS()) {
    return /CriOS|FxiOS|EdgiOS/i.test(navigator.userAgent) ? "ios-autre" : "instructions-ios";
  }
  if (/android/i.test(navigator.userAgent)) return "android";
  return "indisponible";
}

const ICONE_PARTAGE = `<svg class="icone-partage" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>`;

// Petit mode d'emploi illustré, selon le téléphone et le navigateur.
function guide(cas) {
  const etapes = {
    "instructions-ios": [
      `En bas de Safari, touche <b>···</b> (ou directement ${ICONE_PARTAGE}).`,
      `Touche <b>Partager</b> ${ICONE_PARTAGE}.`,
      `Fais défiler vers le bas et choisis <b>Sur l'écran d'accueil</b>.`,
      `Touche <b>Ajouter</b> en haut à droite. Ouvre ensuite l'appli depuis sa nouvelle icône.`,
    ],
    "ios-autre": [
      `Dans la barre d'adresse, touche ${ICONE_PARTAGE}.`,
      `Choisis <b>Sur l'écran d'accueil</b> (fais défiler si besoin).`,
      `Si ça n'apparaît pas : ouvre ce lien dans <b>Safari</b> et recommence.`,
    ],
    "app-integree": [
      `Ce lien est ouvert dans une appli (Instagram, Messenger…) qui ne sait pas faire ça.`,
      `Touche <b>···</b> en haut à droite puis <b>Ouvrir dans le navigateur</b> (Safari ou Chrome).`,
      `Une fois dans le navigateur, reviens ici et touche à nouveau ce bouton.`,
    ],
    android: [
      `En haut à droite de Chrome, touche <b>⋮</b>.`,
      `Choisis <b>Ajouter à l'écran d'accueil</b> ou <b>Installer l'application</b>.`,
      `Confirme avec <b>Installer</b>.`,
    ],
    indisponible: [
      `Ouvre ce lien sur ton téléphone, dans Safari (iPhone) ou Chrome (Android).`,
      `Puis reviens dans ce menu et touche à nouveau ce bouton.`,
    ],
  };
  const div = document.createElement("div");
  div.className = "guide-installe";
  div.innerHTML = `<ol>${(etapes[cas] || etapes.indisponible).map((e) => `<li>${e}</li>`).join("")}</ol>`;
  return div;
}

export default {
  installerEcouteur,
  estInstallee,
  estIOS,
  peutProposerInstallation,
  proposerInstallation,
  guide,
};

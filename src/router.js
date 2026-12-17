// Machine à états des écrans. Voir 09 §3.
//
// Règles absolues :
// - go(id) détruit systématiquement l'écran précédent avant d'afficher le suivant
// - un seul écran monté dans le DOM à la fois, jamais d'empilement
// - goHub() doit fonctionner depuis n'importe où, y compris après une exception

import textes from "./textes.js";

const DELAI_DOUBLE_RETOUR_MS = 2000;

const ecrans = new Map(); // id -> { mount(container, api, params) -> instance|void }

let ecranMonte = null; // { id, instance }
let dernierEcranId = "hub";
let dernierParams = {};
let dernierRetourTimestamp = 0;
let toastRetourTimeoutId = null;

function conteneurApp() {
  return document.getElementById("app");
}

function enregistrerEcran(id, module) {
  ecrans.set(id, module);
}

function detruireEcranCourant() {
  if (!ecranMonte) return;
  const { id, instance } = ecranMonte;
  ecranMonte = null;
  try {
    if (instance && typeof instance.destroy === "function") {
      instance.destroy();
    }
  } catch (e) {
    console.error(`Erreur pendant destroy() de l'écran "${id}"`, e);
  }
}

function go(id, params = {}, options = {}) {
  const module = ecrans.get(id);
  if (!module) {
    console.error(`Écran inconnu : "${id}"`);
    if (id !== "hub") return goHub();
    return; // éviter la boucle infinie si "hub" lui-même est mal enregistré
  }

  detruireEcranCourant();

  const app = conteneurApp();
  app.innerHTML = "";
  const enveloppe = document.createElement("div");
  enveloppe.className = "ecran";
  enveloppe.id = `ecran-${id}`;
  app.appendChild(enveloppe);

  if (!options.silencieux) {
    try {
      history.pushState({ ecran: id }, "", "");
    } catch (e) {
      // history.pushState peut échouer en navigation privée stricte ; l'app
      // continue, seul le bouton retour Android sera moins précis.
    }
  }

  dernierEcranId = id;
  dernierParams = params;

  let instance = null;
  try {
    instance = module.mount(enveloppe, api, params) || null;
  } catch (e) {
    console.error(`Erreur au montage de l'écran "${id}"`, e);
    if (id !== "error") {
      return go("error", { origine: id }, { silencieux: true });
    }
  }

  ecranMonte = { id, instance };
}

function goHub() {
  go("hub", {}, {});
}

function reessayerDernierEcran() {
  go(dernierEcranId, dernierParams, {});
}

function ecranCourant() {
  return ecranMonte ? ecranMonte.id : null;
}

function afficherToastRetour() {
  const existant = document.getElementById("toast-retour");
  if (existant) existant.remove();

  const toast = document.createElement("div");
  toast.id = "toast-retour";
  toast.textContent = textes.router.appuieEncorePourQuitter;
  toast.style.cssText = `
    position: fixed;
    left: 50%;
    bottom: calc(32px + env(safe-area-inset-bottom));
    transform: translateX(-50%);
    background: var(--nuit);
    color: var(--creme);
    padding: 12px 20px;
    border-radius: var(--r-grand);
    font-size: 14px;
    font-weight: 500;
    z-index: 9998;
    pointer-events: none;
  `;
  document.body.appendChild(toast);

  if (toastRetourTimeoutId) window.clearTimeout(toastRetourTimeoutId);
  toastRetourTimeoutId = window.setTimeout(() => toast.remove(), DELAI_DOUBLE_RETOUR_MS);
}

function gererPopstate() {
  const idCourant = ecranMonte ? ecranMonte.id : "hub";

  if (idCourant !== "hub") {
    // Depuis n'importe quel écran, un retour matériel ramène au hub.
    go("hub", {}, { silencieux: true });
    try {
      history.pushState({ ecran: "hub" }, "", "");
    } catch (e) {}
    return;
  }

  // Déjà sur le hub : double appui pour quitter réellement l'app.
  const maintenant = Date.now();
  if (maintenant - dernierRetourTimestamp < DELAI_DOUBLE_RETOUR_MS) {
    // Second appui : on laisse l'historique se dépiler, l'app se ferme.
    return;
  }
  dernierRetourTimestamp = maintenant;
  afficherToastRetour();
  try {
    history.pushState({ ecran: "hub" }, "", "");
  } catch (e) {}
}

function demarrer(ecranInitial = "hub") {
  try {
    history.replaceState({ ecran: ecranInitial }, "", "");
  } catch (e) {}
  window.addEventListener("popstate", gererPopstate);
  go(ecranInitial, {}, { silencieux: true });
}

const api = {
  go,
  goHub,
  reessayerDernierEcran,
};

export default {
  enregistrerEcran,
  demarrer,
  go,
  goHub,
  reessayerDernierEcran,
  ecranCourant,
};

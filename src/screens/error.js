// Écran d'erreur universel. Voir 09 §9.
//
// window.onerror et unhandledrejection basculent ici plutôt que de laisser
// une page blanche. "Retour au hub" est toujours présent : c'est la garantie
// qu'une exception JS ne bloque jamais l'utilisatrice.

import textes from "../textes.js";

function clic() {
  import("../sfx.js")
    .then((mod) => mod.default.play("clic"))
    .catch(() => {});
}

let routerRef = null;
let surEcranErreur = false;

function installerGestionnaireGlobal(router) {
  routerRef = router;

  // `capture: true` est indispensable ici : les erreurs de chargement de
  // ressource (une <img> ou un <audio> en 404) ne bullent pas et ne
  // déclenchent PAS le window.onerror classique. Seule la phase de capture
  // les intercepte. C'est ce qui permet à un asset manquant de basculer sur
  // l'écran d'erreur au lieu de laisser une image cassée silencieuse.
  // Différence avec le projet Emeline : une ressource manquante (image,
  // vidéo, police…) ne bascule PAS sur l'écran d'erreur. Chaque écran a son
  // propre repli (photo → rond neutre, vidéo → photo), et une police qui ne
  // charge pas hors ligne ne doit jamais casser le cadeau. Seules les vraies
  // erreurs JavaScript basculent ici.
  window.addEventListener(
    "error",
    (event) => {
      const estRessource = event.target && event.target !== window;
      if (estRessource) {
        console.warn("Ressource introuvable", event.target.src || event.target.href);
        return;
      }
      console.error("Erreur globale interceptée", event.error || event.message);
      basculerSurErreur();
    },
    { capture: true }
  );

  window.addEventListener("unhandledrejection", (event) => {
    console.error("Promesse rejetée non gérée", event.reason);
    basculerSurErreur();
  });
}

function basculerSurErreur() {
  if (!routerRef || surEcranErreur) return; // évite la boucle si l'écran d'erreur lui-même plante
  routerRef.go("error", {}, {});
}

const module = {
  mount(container) {
    surEcranErreur = true;

    container.classList.add("ecran-erreur");

    const titre = document.createElement("p");
    titre.className = "titre-ecran";
    titre.textContent = textes.error.titre;

    const actions = document.createElement("div");
    actions.className = "ecran-erreur__actions";

    const reessayer = document.createElement("button");
    reessayer.className = "bouton-principal";
    reessayer.textContent = textes.error.reessayer;
    reessayer.addEventListener("click", () => {
      clic();
      routerRef.reessayerDernierEcran();
    });

    const retourHub = document.createElement("button");
    retourHub.className = "bouton-secondaire";
    retourHub.textContent = textes.error.retourHub;
    retourHub.addEventListener("click", () => {
      clic();
      routerRef.goHub();
    });

    actions.append(reessayer, retourHub);
    container.append(titre, actions);

    return {
      destroy() {
        surEcranErreur = false;
      },
    };
  },
};

export default module;
export { installerGestionnaireGlobal };

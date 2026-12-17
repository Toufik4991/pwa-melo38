// Entrée : Melo choisit sa couleur dans un nuancier façon « Pantone ».
// La couleur devient l'accent de toute l'appli (voir main.js).

import state from "../state.js";
import textes from "../textes.js";
import config from "../config.js";

const T = textes.entree;

function sfx(nom) {
  import("../sfx.js").then((m) => m.default.play(nom)).catch(() => {});
}

export default {
  mount(container, router) {
    container.classList.add("ecran-entree");
    const timers = new Set();
    const attendre = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };
    let choisie = null;
    let validee = false;

    container.innerHTML = `
      <div class="entree__tete barre-haut">
        <p class="entree__surtitre">${T.surtitre}</p>
        <h1 class="titre-ecran">${T.titre}</h1>
        <p class="legende">${T.consigne}</p>
      </div>
      <div class="entree__grille" role="listbox" aria-label="${T.titre}"></div>
      <div class="entree__pied barre-bas">
        <p class="entree__com" aria-live="polite">&nbsp;</p>
        <button class="bouton-principal" disabled>${T.valider}</button>
      </div>
      <div class="entree__eclabousse" aria-hidden="true"></div>
    `;

    const grille = container.querySelector(".entree__grille");
    const com = container.querySelector(".entree__com");
    const valider = container.querySelector(".bouton-principal");
    const eclabousse = container.querySelector(".entree__eclabousse");

    T.nuances.forEach((n, i) => {
      const puce = document.createElement("button");
      puce.className = "entree__puce";
      puce.setAttribute("role", "option");
      puce.style.setProperty("--c", n.hex);
      puce.style.animationDelay = `${i * 40}ms`;
      puce.innerHTML = `<span class="entree__puce-couleur"></span><span class="entree__puce-nom">${n.nom}</span><span class="entree__puce-code">${n.hex}</span>`;
      puce.addEventListener("click", () => {
        if (validee) return;
        sfx("tap");
        choisie = n;
        grille.querySelectorAll(".entree__puce").forEach((p) => p.classList.toggle("choisie", p === puce));
        document.documentElement.style.setProperty("--accent", n.hex);
        com.textContent = n.com;
        com.classList.remove("apparait");
        void com.offsetWidth;
        com.classList.add("apparait");
        valider.disabled = false;
      });
      grille.appendChild(puce);
    });

    const actuelle = state.get().couleur;
    if (actuelle) {
      const idx = T.nuances.findIndex((n) => n.hex === actuelle.hex);
      if (idx >= 0) grille.children[idx].click();
    }

    valider.addEventListener("click", () => {
      if (!choisie || validee) return;
      validee = true;
      sfx("bol-gagne");
      state.setCouleur({ nom: choisie.nom, hex: choisie.hex });
      const r = valider.getBoundingClientRect();
      eclabousse.style.setProperty("--x", `${r.left + r.width / 2}px`);
      eclabousse.style.setProperty("--y", `${r.top + r.height / 2}px`);
      const age = config.ageDepart + state.nbGagnes();
      const sousTitre = age < config.ageFinal ? `${age} ans… pour l'instant` : `${age} ans, en pleine couleur`;
      eclabousse.innerHTML = `<span>${config.prenom}<br><small>${sousTitre}</small></span>`;
      eclabousse.classList.add("actif");
      attendre(() => router.go("hub"), 1900);
    });

    return {
      destroy() {
        for (const id of timers) clearTimeout(id);
        timers.clear();
        // Choix non validé : on remet la couleur enregistrée.
        if (!validee) {
          const c = state.get().couleur;
          if (c) document.documentElement.style.setProperty("--accent", c.hex);
          else document.documentElement.style.removeProperty("--accent");
        }
      },
    };
  },
};

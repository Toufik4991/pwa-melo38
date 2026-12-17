// Jeu 4 — Quelle saison es-tu ? Son visage dans un miroir, une tenue qui
// change de couleur à chaque manche : « ça me va » ou « ça me va pas ».
// Les bonnes réponses sont dans textes.saison.tenues (champ vaMoi).

import textes from "../../src/textes.js";
import config from "../../src/config.js";

const T = textes.saison;
const SCORE_MINI = 6;

const module = {
  id: "saison",
  title: T.titre,
  cssPath: "games/04-quelle-saison/game.css",
  regleEnUnePhrase: T.regle,
  assets: [config.photos.visage],

  init(container, api) {
    this.api = api;
    this.container = container;
    this.timers = new Set();
    this.enPause = false;
    this.fini = false;
    this.index = 0;
    this.score = 0;
    this.repondu = false;

    container.innerHTML = `
      <div class="ss">
        <div class="ss__haut">
          <span class="ss__progression"></span>
          <span class="ss__score"></span>
        </div>
        <div class="ss__miroir-zone">
          <div class="ss__miroir">
            <svg class="ss__decor" viewBox="0 0 300 380" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
              <defs><clipPath id="ss-ovale"><ellipse cx="150" cy="190" rx="138" ry="178"/></clipPath></defs>
              <g clip-path="url(#ss-ovale)">
                <rect width="300" height="380" fill="#f3ede4"/>
                <image class="ss__visage" href="${config.photos.visage}" x="70" y="40" width="160" height="245" preserveAspectRatio="xMidYMax meet"/>
                <path class="ss__tenue" d="M40 380 C40 300 70 270 112 258 L134 252 L150 290 L166 252 L188 258 C230 270 260 300 260 380 Z"/>
                <path class="ss__tenue-ombre" d="M134 252 L150 290 L166 252 L160 250 L150 272 L140 250 Z" />
                <path class="ss__pli" d="M92 300 C96 330 94 356 90 380 M208 300 C204 330 206 356 210 380" />
              </g>
              <ellipse cx="150" cy="190" rx="138" ry="178" fill="none" stroke="#c9a46a" stroke-width="10"/>
              <ellipse cx="150" cy="190" rx="131" ry="171" fill="none" stroke="#e6cf9f" stroke-width="2"/>
            </svg>
            <span class="ss__etiquette"></span>
          </div>
        </div>
        <div class="ss__retour" aria-live="polite">
          <p class="ss__verdict"></p>
          <p class="ss__com"></p>
        </div>
        <div class="ss__actions barre-bas"></div>
      </div>`;

    this.el = {
      progression: container.querySelector(".ss__progression"),
      score: container.querySelector(".ss__score"),
      tenue: container.querySelector(".ss__tenue"),
      ombre: container.querySelector(".ss__tenue-ombre"),
      etiquette: container.querySelector(".ss__etiquette"),
      retour: container.querySelector(".ss__retour"),
      verdict: container.querySelector(".ss__verdict"),
      com: container.querySelector(".ss__com"),
      actions: container.querySelector(".ss__actions"),
    };
  },

  minuteur(fn, ms) {
    const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms);
    this.timers.add(id);
  },

  start() {
    this.afficherTenue();
  },

  majHaut() {
    this.el.progression.textContent = `Tenue ${this.index + 1} / ${T.tenues.length}`;
    this.el.score.textContent = `${this.score} ✓`;
  },

  afficherTenue() {
    const t = T.tenues[this.index];
    this.repondu = false;
    this.majHaut();
    this.el.tenue.style.fill = t.hex;
    this.el.ombre.style.fill = t.hex;
    this.el.etiquette.textContent = t.nom;
    this.el.etiquette.classList.remove("arrive");
    void this.el.etiquette.offsetWidth;
    this.el.etiquette.classList.add("arrive");
    this.el.retour.className = "ss__retour";
    this.el.verdict.textContent = "";
    this.el.com.textContent = "";

    this.el.actions.innerHTML = "";
    const oui = document.createElement("button");
    oui.className = "ss__choix ss__choix--oui";
    oui.textContent = `😍 ${T.ouiVa}`;
    const non = document.createElement("button");
    non.className = "ss__choix ss__choix--non";
    non.textContent = `🙅‍♀️ ${T.nonVa}`;
    oui.addEventListener("click", () => this.repondre(true));
    non.addEventListener("click", () => this.repondre(false));
    this.el.actions.append(non, oui);
  },

  repondre(vaMoi) {
    if (this.enPause || this.fini || this.repondu) return;
    this.repondu = true;
    const t = T.tenues[this.index];
    const juste = vaMoi === t.vaMoi;
    if (juste) this.score += 1;
    this.api.playSound(juste ? "touche" : "erreur");
    this.majHaut();
    this.el.verdict.textContent = juste ? T.juste : T.faux;
    this.el.com.textContent = t.com;
    this.el.retour.className = `ss__retour visible ${juste ? "juste" : "faux"}`;

    this.el.actions.innerHTML = "";
    const suivant = document.createElement("button");
    suivant.className = "bouton-principal";
    const derniere = this.index === T.tenues.length - 1;
    suivant.textContent = derniere ? "Verdict" : T.suivant;
    suivant.addEventListener("click", () => {
      if (this.enPause || this.fini) return;
      this.api.playSound("clic");
      if (derniere) {
        this.fini = true;
        const bilan = `${this.score}/${T.tenues.length}. `;
        if (this.score >= SCORE_MINI) this.api.win({ texte: bilan + T.victoire });
        else this.api.lose({ texte: bilan + T.defaite });
      } else {
        this.index += 1;
        this.afficherTenue();
      }
    });
    this.el.actions.appendChild(suivant);
  },

  pause() { this.enPause = true; },
  resume() { this.enPause = false; },

  destroy() {
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
    if (this.container) this.container.innerHTML = "";
  },
};

export default module;

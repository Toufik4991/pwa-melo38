// Jeu 2 — On dit pas comme ça ! Pour chaque bulle : taper la faute, puis
// choisir la bonne correction. 3 vies sur les 10 phrases.

import textes from "../../src/textes.js";

const T = textes.onDitPas;
const VIES = 3;

function decouper(phrase) {
  // "[faute]" = un seul jeton fautif ; le reste, un jeton par mot.
  const jetons = [];
  const re = /\[([^\]]+)\]/;
  const m = phrase.match(re);
  const avant = m ? phrase.slice(0, m.index) : phrase;
  const apres = m ? phrase.slice(m.index + m[0].length) : "";
  const mots = (txt) => txt.split(/\s+/).filter(Boolean).map((t) => ({ texte: t, faute: false }));
  jetons.push(...mots(avant));
  if (m) {
    // ponctuation collée juste après la faute (", ." …) : on la garde à part
    const ponct = apres.match(/^[,.;:!?…]+/);
    jetons.push({ texte: m[1], faute: true, colle: ponct ? ponct[0] : "" });
    jetons.push(...mots(ponct ? apres.slice(ponct[0].length) : apres));
  }
  return jetons;
}

function melanger(tab) {
  const t = [...tab];
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

const module = {
  id: "on-dit-pas",
  title: T.titre,
  cssPath: "games/02-on-dit-pas/game.css",
  regleEnUnePhrase: T.regle,
  assets: [],

  init(container, api) {
    this.api = api;
    this.container = container;
    this.timers = new Set();
    this.enPause = false;
    this.fini = false;
    this.index = 0;
    this.vies = VIES;
    container.innerHTML = `
      <div class="odp">
        <div class="odp__haut">
          <span class="odp__progression"></span>
          <span class="odp__vies"></span>
        </div>
        <div class="odp__scene">
          <div class="odp__bulle"><p class="odp__phrase"></p></div>
          <p class="odp__etape"></p>
          <p class="odp__toast" aria-live="polite"></p>
        </div>
        <div class="odp__actions barre-bas"></div>
      </div>`;
    this.el = {
      progression: container.querySelector(".odp__progression"),
      vies: container.querySelector(".odp__vies"),
      bulle: container.querySelector(".odp__bulle"),
      phrase: container.querySelector(".odp__phrase"),
      etape: container.querySelector(".odp__etape"),
      toast: container.querySelector(".odp__toast"),
      actions: container.querySelector(".odp__actions"),
    };
  },

  minuteur(fn, ms) {
    const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms);
    this.timers.add(id);
  },

  start() {
    this.afficherPhrase();
  },

  majHaut() {
    this.el.progression.textContent = `${Math.min(this.index + 1, T.phrases.length)} / ${T.phrases.length}`;
    this.el.vies.textContent = "♥".repeat(this.vies) + "♡".repeat(VIES - this.vies);
  },

  toast(texte, type = "") {
    const t = this.el.toast;
    t.textContent = texte;
    t.className = `odp__toast visible ${type}`;
  },

  perdreVie() {
    this.api.playSound("erreur");
    this.vies -= 1;
    this.majHaut();
    this.el.vies.classList.remove("secoue");
    void this.el.vies.offsetWidth;
    this.el.vies.classList.add("secoue");
    if (this.vies <= 0) {
      this.fini = true;
      this.minuteur(() => this.api.lose({ texte: T.defaite }), 900);
      return true;
    }
    return false;
  },

  afficherPhrase() {
    const p = T.phrases[this.index];
    this.majHaut();
    this.el.toast.className = "odp__toast";
    this.el.etape.textContent = T.etape1;
    this.el.actions.innerHTML = "";
    this.el.phrase.innerHTML = "";
    this.el.bulle.classList.remove("arrive");
    void this.el.bulle.offsetWidth;
    this.el.bulle.classList.add("arrive");
    this.etape = 1;

    decouper(p.phrase).forEach((j) => {
      const b = document.createElement("button");
      b.className = "odp__jeton";
      b.textContent = j.texte;
      if (j.faute) this.jetonFaute = b;
      b.addEventListener("click", () => {
        if (this.enPause || this.fini || this.etape !== 1) return;
        if (j.faute) {
          this.api.playSound("touche");
          b.classList.add("trouve");
          this.etape = 2;
          this.el.toast.className = "odp__toast";
          this.afficherChoix(p);
        } else {
          b.classList.remove("rate");
          void b.offsetWidth;
          b.classList.add("rate");
          this.toast(T.pasLa, "erreur");
          this.perdreVie();
        }
      });
      this.el.phrase.append(b);
      if (j.colle) this.el.phrase.append(j.colle);
      this.el.phrase.append(" ");
    });
  },

  afficherChoix(p) {
    this.el.etape.textContent = T.etape2;
    this.el.actions.innerHTML = "";
    const bonne = p.choix[0];
    melanger(p.choix).forEach((choix) => {
      const b = document.createElement("button");
      b.className = "odp__choix";
      b.textContent = choix;
      b.addEventListener("click", () => {
        if (this.enPause || this.fini || this.etape !== 2) return;
        if (choix === bonne) {
          this.api.playSound("victoire");
          this.etape = 3;
          this.jetonFaute.textContent = bonne;
          this.jetonFaute.classList.replace("trouve", "corrige");
          this.toast(p.com, "succes");
          this.el.etape.textContent = "";
          this.afficherSuivant();
        } else {
          b.disabled = true;
          b.classList.add("faux");
          this.toast(T.mauvaiseCorrection, "erreur");
          this.perdreVie();
        }
      });
      this.el.actions.appendChild(b);
    });
  },

  afficherSuivant() {
    this.el.actions.innerHTML = "";
    const b = document.createElement("button");
    b.className = "bouton-principal";
    b.textContent = this.index === T.phrases.length - 1 ? "🎉" : T.suivant;
    b.addEventListener("click", () => {
      if (this.enPause || this.fini) return;
      this.api.playSound("clic");
      this.index += 1;
      if (this.index >= T.phrases.length) {
        this.fini = true;
        this.api.win({ texte: T.victoire });
      } else {
        this.afficherPhrase();
      }
    });
    this.el.actions.appendChild(b);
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

// Jeu 3 — L'œil de la coloriste. Une case a une nuance très légèrement
// différente ; l'écart rétrécit à chaque niveau. 15 niveaux, 3 erreurs.

import textes from "../../src/textes.js";

const T = textes.oeil;
const NIVEAUX = 15;
const VIES = 3;

// La difficulté monte un peu à chaque niveau : grilles plus grandes et
// nuances de plus en plus proches.
const GRILLES = [3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7];
function tailleGrille(niveau) {
  return GRILLES[Math.min(niveau, GRILLES.length) - 1];
}

// Écart de luminosité (points de % HSL).
function ecart(niveau) {
  // Difficulté qui monte régulièrement, sans palier : 12 au niveau 1,
  // 3 au niveau 15 (chaque niveau réduit l'écart d'environ 9 %).
  return 12 * Math.pow(3 / 12, (niveau - 1) / (NIVEAUX - 1));
}

const module = {
  id: "oeil",
  title: T.titre,
  cssPath: "games/03-oeil-coloriste/game.css",
  regleEnUnePhrase: T.regle,
  assets: [],

  init(container, api) {
    this.api = api;
    this.container = container;
    this.timers = new Set();
    this.enPause = false;
    this.verrou = false;
    this.niveau = 1;
    this.vies = VIES;
    container.innerHTML = `
      <div class="oeil">
        <div class="oeil__haut">
          <span class="oeil__niveau"></span>
          <span class="oeil__vies"></span>
        </div>
        <div class="oeil__barre"><span></span></div>
        <div class="oeil__zone"><div class="oeil__grille"></div></div>
        <p class="oeil__info" aria-live="polite">&nbsp;</p>
      </div>`;
    this.el = {
      niveau: container.querySelector(".oeil__niveau"),
      vies: container.querySelector(".oeil__vies"),
      barre: container.querySelector(".oeil__barre span"),
      zone: container.querySelector(".oeil__zone"),
      grille: container.querySelector(".oeil__grille"),
      info: container.querySelector(".oeil__info"),
    };
  },

  minuteur(fn, ms) {
    const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms);
    this.timers.add(id);
  },

  start() {
    this.serie = 0;
    this.construireNiveau();
    this.minuteur(() => this.api.apparition("lancement"), 400);
  },

  majHaut() {
    this.el.niveau.textContent = `${T.niveau} ${this.niveau} / ${NIVEAUX}`;
    this.el.vies.textContent = "♥".repeat(this.vies) + "♡".repeat(VIES - this.vies);
    this.el.barre.style.width = `${((this.niveau - 1) / NIVEAUX) * 100}%`;
  },

  construireNiveau() {
    this.verrou = false;
    this.majHaut();
    const n = tailleGrille(this.niveau);
    const h = Math.floor(Math.random() * 360);
    const s = 40 + Math.random() * 30;
    const l = 42 + Math.random() * 16;
    const d = ecart(this.niveau) * (Math.random() < 0.5 ? 1 : -1);
    const base = `hsl(${h} ${s}% ${l}%)`;
    const intrus = `hsl(${h} ${s}% ${l + d}%)`;
    this.cible = Math.floor(Math.random() * n * n);

    const g = this.el.grille;
    const cote = Math.min(this.el.zone.clientWidth, this.el.zone.clientHeight, 420);
    g.style.width = g.style.height = `${cote}px`;
    g.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    g.style.gap = `${n >= 7 ? 4 : n >= 6 ? 5 : 7}px`;
    g.innerHTML = "";
    for (let i = 0; i < n * n; i++) {
      const b = document.createElement("button");
      b.className = "oeil__case";
      if (i === this.cible) b.dataset.reponse = "";
      b.style.background = i === this.cible ? intrus : base;
      b.style.animationDelay = `${(i % n) * 25 + Math.floor(i / n) * 25}ms`;
      b.addEventListener("click", () => this.choisir(i, b));
      g.appendChild(b);
    }
    this.el.info.textContent = `Écart de nuance : ${Math.round(Math.abs(d) * 10) / 10} %`;
  },

  choisir(i, b) {
    if (this.enPause || this.verrou) return;
    this.verrou = true;
    const caseCible = this.el.grille.children[this.cible];
    if (i === this.cible) {
      this.api.playSound("touche");
      b.classList.add("trouvee");
      this.niveau += 1;
      this.serie += 1;
      if (this.serie === 5) this.api.apparition("serie");
      if (this.niveau === NIVEAUX) this.minuteur(() => this.api.apparition("dernier"), 500);
      if (this.niveau > NIVEAUX) {
        this.el.barre.style.width = "100%";
        this.minuteur(() => this.api.win({ texte: T.victoire }), 700);
        return;
      }
      this.minuteur(() => this.construireNiveau(), 450);
    } else {
      this.api.playSound("erreur");
      b.classList.add("ratee");
      caseCible.classList.add("montree");
      this.el.info.textContent = T.rate;
      this.vies -= 1;
      this.serie = 0;
      this.majHaut();
      if (this.vies > 0) this.api.apparition("erreur");
      if (this.vies <= 0) {
        this.minuteur(() => this.api.lose({ texte: T.defaite }), 1200);
        return;
      }
      this.minuteur(() => this.construireNiveau(), 1300);
    }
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

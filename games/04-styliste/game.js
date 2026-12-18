// Jeu 4 — La boutique de Melo. Des clientes (des Melo en pull de couleur)
// passent au comptoir ; il faut leur tendre le foulard de la couleur OPPOSÉE
// à leur pull avant que leur patience ne s'épuise. Ça accélère.
// L'id reste "saison" pour ne pas casser la sauvegarde.

import textes from "../../src/textes.js";
import config from "../../src/config.js";

const T = textes.saison;
const OBJECTIF = 12;
const VIES = 3;
const FOULARDS = Object.keys(T.foulards);
const hasard = (t) => t[Math.floor(Math.random() * t.length)];
const melanger = (t) => t.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
const photo = (f) => `${config.photos.dossierTenues}/${f}.${config.photos.ext}`;

// Patience (ms) selon le nombre de clientes déjà servies.
const patience = (n) => Math.max(5200, 14400 - n * 800); // 2× plus de temps

function svgFoulardPlie(c) {
  return `<svg viewBox="0 0 70 50" aria-hidden="true">
    <path d="M4 14 Q35 4 66 14 L66 40 Q35 50 4 40Z" fill="${c}"/>
    <path d="M4 14 Q35 4 66 14 L66 22 Q35 12 4 22Z" fill="#fff" opacity=".22"/>
    <path d="M12 26 Q35 18 58 26 M12 33 Q35 25 58 33" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/>
    <path d="M58 38 l4 10 M62 37 l5 9 M54 39 l2 10" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;
}

function svgFoulardPorte(c) {
  return `<svg viewBox="0 0 200 120" aria-hidden="true">
    <path d="M10 30 C50 70 150 70 190 30 C196 46 180 74 140 86 C110 94 90 94 60 86 C20 74 4 46 10 30Z" fill="${c}"/>
    <path d="M30 44 C70 74 130 74 170 44" stroke="#fff" stroke-width="3" opacity=".3" fill="none"/>
    <path d="M86 78 C80 96 74 108 64 118 L84 118 C92 106 98 94 100 82Z" fill="${c}"/>
    <path d="M104 80 C112 94 120 104 134 114 L116 118 C106 108 100 96 98 84Z" fill="${c}" opacity=".85"/>
    <ellipse cx="100" cy="80" rx="12" ry="9" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="2"/>
  </svg>`;
}

const module = {
  id: "saison",
  title: T.titre,
  cssPath: "games/04-styliste/game.css",
  regleEnUnePhrase: T.regle,
  assets: T.clientes.map((c) => photo(c.fichier)),

  init(container, api) {
    this.api = api;
    this.container = container;
    this.timers = new Set();
    this.enPause = false;
    this.fini = false;
    this.score = 0;
    this.vies = VIES;
    this.cliente = null;
    this.raf = 0;

    container.innerHTML = `
      <div class="bq">
        <div class="bq__haut">
          <span class="bq__score"></span>
          <span class="bq__vies" aria-label="vies"></span>
        </div>
        <div class="bq__scene">
          <div class="bq__mur" aria-hidden="true">
            <div class="bq__enseigne">Chez Melo<small>coloriste</small></div>
            <div class="bq__etagere g"><i></i><i></i><i></i></div>
            <div class="bq__etagere d"><i></i><i></i><i></i></div>
          </div>
          <div class="bq__piste"></div>
          <div class="bq__comptoir" aria-hidden="true"></div>
          <p class="bq__message" aria-live="polite"></p>
        </div>
        <div class="bq__rayon barre-bas"></div>
      </div>`;
    this.el = {
      score: container.querySelector(".bq__score"),
      vies: container.querySelector(".bq__vies"),
      piste: container.querySelector(".bq__piste"),
      message: container.querySelector(".bq__message"),
      rayon: container.querySelector(".bq__rayon"),
    };
    // couleurs des pulls pliés sur les étagères
    const piles = ["#C99A2E", "#FF3EA5", "#1D6B73", "#C0603A", "#A9DDE6", "#6E7A2A", "#CDBDEB"];
    container.querySelectorAll(".bq__etagere i").forEach((i, k) => { i.style.background = piles[k % piles.length]; });
    this.majHaut();
  },

  minuteur(fn, ms) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      if (this.enPause) return this.minuteur(fn, 300);
      fn();
    }, ms);
    this.timers.add(id);
  },

  start() {
    this.api.apparition("lancement");
    this.minuteur(() => this.nouvelleCliente(), 1300);
    const boucle = (t) => {
      this.raf = requestAnimationFrame(boucle);
      this.avancer(t);
    };
    this.raf = requestAnimationFrame(boucle);
  },

  majHaut() {
    this.el.score.textContent = `🛍️ ${this.score} / ${OBJECTIF} ${T.servies}`;
    this.el.vies.textContent = "💖".repeat(this.vies) + "🤍".repeat(VIES - this.vies);
  },

  dire(texte, classe = "") {
    this.el.message.textContent = texte;
    this.el.message.className = `bq__message visible ${classe}`;
  },

  nouvelleCliente() {
    if (this.fini) return;
    const precedente = this.cliente?.donnees;
    const d = hasard(T.clientes.filter((c) => c !== precedente));
    const autres = melanger(FOULARDS.filter((f) => f !== d.foulard)).slice(0, 2);
    const el = document.createElement("div");
    el.className = "bq__cliente entre";
    el.innerHTML = `
      <span class="bq__bulle">${hasard(T.demandes)}</span>
      <div class="bq__patience"><i></i></div>
      <div class="bq__corps">
        <img src="${photo(d.fichier)}" alt="Cliente en pull ${d.pull}" draggable="false"/>
        <div class="bq__foulard-porte"></div>
      </div>`;
    this.el.piste.appendChild(el);
    this.cliente = { el, donnees: d, ecoule: -450, duree: patience(this.score), servie: false };
    this.el.message.className = "bq__message";

    this.el.rayon.innerHTML = "";
    melanger([d.foulard, ...autres]).forEach((nom) => {
      const b = document.createElement("button");
      b.className = "bq__choix";
      b.dataset.couleur = nom;
      if (nom === d.foulard) b.dataset.reponse = "";
      b.setAttribute("aria-label", `Foulard ${nom}`);
      b.innerHTML = `${svgFoulardPlie(T.foulards[nom])}<span>${nom}</span>`;
      b.addEventListener("click", () => this.donner(nom, b));
      this.el.rayon.appendChild(b);
    });
  },

  avancer(t) {
    const c = this.cliente;
    const dt = this.dernier ? Math.min(t - this.dernier, 80) : 0;
    this.dernier = t;
    if (!c || c.servie || this.fini || this.enPause) return;
    c.ecoule += dt;
    const reste = Math.max(0, 1 - Math.max(0, c.ecoule) / c.duree);
    const barre = c.el.querySelector(".bq__patience i");
    barre.style.transform = `scaleX(${reste})`;
    c.el.classList.toggle("impatiente", reste < 0.35);
    if (reste <= 0) this.rate(T.partie, true);
  },

  donner(nom, bouton) {
    const c = this.cliente;
    if (!c || c.servie || this.enPause || this.fini) return;
    c.servie = true;
    this.api.playSound("tap");
    this.el.rayon.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    bouton.classList.add("choisi");
    const f = c.el.querySelector(".bq__foulard-porte");
    f.innerHTML = svgFoulardPorte(T.foulards[nom]);
    f.classList.add("pose");
    this.minuteur(() => (nom === c.donnees.foulard ? this.reussi() : this.rate(hasard(T.rate), false)), 350);
  },

  reussi() {
    const c = this.cliente;
    this.score += 1;
    this.majHaut();
    this.api.playSound("touche");
    c.el.classList.add("ravie");
    c.el.querySelector(".bq__bulle").textContent = hasard(T.reussi);
    this.dire(`${c.donnees.pull} + ${c.donnees.foulard} = parfait ✨`, "juste");
    if (this.score === 1 || this.score % 4 === 0) this.api.apparition("bon");
    if (this.score >= OBJECTIF) {
      this.fini = true;
      this.minuteur(() => this.api.win({ texte: T.victoire }), 1100);
      return;
    }
    this.suivante(c, "sort-gauche", 900);
  },

  rate(phrase, partie) {
    const c = this.cliente;
    c.servie = true;
    this.vies -= 1;
    this.majHaut();
    this.api.playSound("erreur");
    this.api.apparition("erreur");
    c.el.classList.add("fachee");
    c.el.querySelector(".bq__bulle").textContent = phrase;
    this.dire(`Il fallait du ${c.donnees.foulard} pour un pull ${c.donnees.pull}.`, "faux");
    this.el.rayon.querySelectorAll("button").forEach((b) => {
      b.disabled = true;
      if (b.dataset.couleur === c.donnees.foulard) b.classList.add("indice");
    });
    if (this.vies <= 0) {
      this.fini = true;
      this.minuteur(() => this.api.lose({ texte: `${this.score}/${OBJECTIF}. ${T.defaite}` }), 1400);
      return;
    }
    this.suivante(c, "sort-droite", 1500);
  },

  suivante(c, sortie, attente) {
    this.minuteur(() => {
      c.el.classList.add(sortie);
      this.minuteur(() => c.el.remove(), 500);
      this.minuteur(() => this.nouvelleCliente(), 250);
    }, attente);
  },

  pause() { this.enPause = true; },
  resume() { this.enPause = false; this.dernier = 0; },

  destroy() {
    cancelAnimationFrame(this.raf);
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
    if (this.container) this.container.innerHTML = "";
  },
};

export default module;

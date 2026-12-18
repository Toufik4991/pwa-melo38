// Jeu 4 — Styliste intergalactique. Des extraterrestres traversent l'écran ;
// mini-Melo doit leur lancer la tenue de la couleur OPPOSÉE à leur peau
// (cercle chromatique) avant qu'ils ne repartent. Ça accélère.
// L'id reste "saison" pour ne pas casser la sauvegarde.

import textes from "../../src/textes.js";
import config from "../../src/config.js";

const T = textes.saison;
const OBJECTIF = 12;
const VIES = 3;
const NOMS = Object.keys(T.couleurs);
const hasard = (t) => t[Math.floor(Math.random() * t.length)];
const melanger = (t) => t.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

// Durée de traversée (ms) selon le nombre de clients déjà servis.
const duree = (n) => Math.max(2500, 7000 - n * 420);

function svgAlien(peau, forme) {
  // Trois silhouettes originales : rond, haricot, à trois yeux.
  const yeux = forme === 2
    ? `<circle cx="38" cy="40" r="8" fill="#fff"/><circle cx="60" cy="34" r="9" fill="#fff"/><circle cx="82" cy="40" r="8" fill="#fff"/>
       <circle cx="39" cy="41" r="3.6" fill="#221c18"/><circle cx="61" cy="35" r="4" fill="#221c18"/><circle cx="81" cy="41" r="3.6" fill="#221c18"/>`
    : `<ellipse cx="45" cy="40" rx="10" ry="12" fill="#fff"/><ellipse cx="75" cy="40" rx="10" ry="12" fill="#fff"/>
       <circle class="pupille" cx="44" cy="42" r="4.6" fill="#221c18"/><circle class="pupille" cx="74" cy="42" r="4.6" fill="#221c18"/>`;
  const tete = forme === 1
    ? `<path d="M22 48 C18 14 102 14 98 48 C96 70 24 70 22 48Z" fill="${peau}"/>`
    : `<ellipse cx="60" cy="44" rx="40" ry="32" fill="${peau}"/>`;
  return `<svg class="sty__alien-svg" viewBox="0 0 120 190" aria-hidden="true">
    <g class="sty__antennes" stroke="${peau}" stroke-width="5" stroke-linecap="round" fill="none">
      <path d="M44 18 C40 6 34 2 28 0"/><path d="M76 18 C80 6 86 2 92 0"/>
    </g>
    <circle cx="28" cy="2" r="6" fill="${peau}"/><circle cx="92" cy="2" r="6" fill="${peau}"/>
    <rect x="34" y="108" width="14" height="70" rx="7" fill="${peau}" class="sty__jambe g"/>
    <rect x="72" y="108" width="14" height="70" rx="7" fill="${peau}" class="sty__jambe d"/>
    <rect x="18" y="82" width="12" height="46" rx="6" fill="${peau}"/>
    <rect x="90" y="82" width="12" height="46" rx="6" fill="${peau}"/>
    <rect x="30" y="72" width="60" height="56" rx="18" fill="${peau}"/>
    <path class="sty__tshirt" d="M28 80 L44 70 L76 70 L92 80 L100 96 L88 102 L86 132 L34 132 L32 102 L20 96Z"
      fill="transparent" stroke="none"/>
    ${tete}
    ${yeux}
    <path class="sty__bouche" d="M48 58 Q60 64 72 58" stroke="#221c18" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function svgTshirt(c) {
  return `<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M8 12 L22 4 C26 10 38 10 42 4 L56 12 L62 26 L50 30 L50 54 L14 54 L14 30 L2 26Z"
    fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

const module = {
  id: "saison",
  title: T.titre,
  cssPath: "games/04-styliste/game.css",
  regleEnUnePhrase: T.regle,
  assets: [`${config.photos.dossierApparitions}/saison-lancement.${config.photos.ext}`],

  init(container, api) {
    this.api = api;
    this.container = container;
    this.timers = new Set();
    this.enPause = false;
    this.fini = false;
    this.score = 0;
    this.vies = VIES;
    this.client = null;
    this.raf = 0;

    container.innerHTML = `
      <div class="sty">
        <div class="sty__haut">
          <span class="sty__score"></span>
          <span class="sty__vies" aria-label="vies"></span>
        </div>
        <div class="sty__scene">
          <div class="sty__etoiles" aria-hidden="true"></div>
          <div class="sty__sol" aria-hidden="true"></div>
          <div class="sty__melo">
            <img src="${config.photos.dossierApparitions}/saison-lancement.${config.photos.ext}" alt="Melo" draggable="false"/>
            <span class="sty__melo-corps" aria-hidden="true"></span>
          </div>
          <div class="sty__piste"></div>
          <p class="sty__message" aria-live="polite"></p>
        </div>
        <div class="sty__rayon barre-bas"></div>
      </div>`;
    this.el = {
      score: container.querySelector(".sty__score"),
      vies: container.querySelector(".sty__vies"),
      scene: container.querySelector(".sty__scene"),
      piste: container.querySelector(".sty__piste"),
      melo: container.querySelector(".sty__melo"),
      message: container.querySelector(".sty__message"),
      rayon: container.querySelector(".sty__rayon"),
    };
    const etoiles = container.querySelector(".sty__etoiles");
    for (let i = 0; i < 26; i++) {
      const e = document.createElement("i");
      e.style.left = `${Math.random() * 100}%`;
      e.style.top = `${Math.random() * 70}%`;
      e.style.animationDelay = `${Math.random() * 3}s`;
      etoiles.appendChild(e);
    }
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
    this.minuteur(() => this.nouveauClient(), 1400);
    const boucle = (t) => {
      this.raf = requestAnimationFrame(boucle);
      this.avancer(t);
    };
    this.raf = requestAnimationFrame(boucle);
  },

  majHaut() {
    this.el.score.textContent = `👽 ${this.score} / ${OBJECTIF} ${T.habilles}`;
    this.el.vies.textContent = "💜".repeat(this.vies) + "🖤".repeat(VIES - this.vies);
  },

  dire(texte, classe = "") {
    this.el.message.textContent = texte;
    this.el.message.className = `sty__message visible ${classe}`;
  },

  nouveauClient() {
    if (this.fini) return;
    const peau = hasard(NOMS.filter((n) => !this.client || n !== this.client.peau));
    const bonne = T.couleurs[peau].oppose;
    const autres = melanger(NOMS.filter((n) => n !== bonne && n !== peau)).slice(0, 2);
    const el = document.createElement("div");
    el.className = "sty__alien";
    el.innerHTML = `<span class="sty__bulle">${hasard(T.arrivee)}</span>${svgAlien(T.couleurs[peau].hex, Math.floor(Math.random() * 3))}`;
    this.el.piste.appendChild(el);
    this.client = { el, peau, bonne, debut: null, ecoule: 0, duree: duree(this.score), servi: false };
    this.el.message.className = "sty__message";

    this.el.rayon.innerHTML = "";
    melanger([bonne, ...autres]).forEach((nom) => {
      const b = document.createElement("button");
      b.className = "sty__choix";
      b.dataset.couleur = nom;
      if (nom === bonne) b.dataset.reponse = "";
      b.setAttribute("aria-label", `Tenue ${nom}`);
      b.innerHTML = `${svgTshirt(T.couleurs[nom].hex)}<span>${nom}</span>`;
      b.addEventListener("click", () => this.lancer(nom, b));
      this.el.rayon.appendChild(b);
    });
  },

  avancer(t) {
    const c = this.client;
    if (!c || c.servi || this.fini) { this.dernier = t; return; }
    const dt = this.dernier ? Math.min(t - this.dernier, 80) : 0;
    this.dernier = t;
    if (this.enPause) return;
    c.ecoule += dt;
    const p = Math.min(c.ecoule / c.duree, 1);
    // de la droite (hors écran) jusqu'à mini-Melo
    const largeur = this.el.scene.clientWidth;
    const depart = largeur + 10;
    const arrivee = this.el.melo.offsetLeft + this.el.melo.offsetWidth - 10;
    c.x = depart + (arrivee - depart) * p;
    c.el.style.transform = `translateX(${c.x}px)`;
    c.el.classList.toggle("presse", p > 0.7);
    if (p >= 1) this.rate(T.parti, true);
  },

  lancer(nom, bouton) {
    const c = this.client;
    if (!c || c.servi || this.enPause || this.fini) return;
    c.servi = true;
    this.api.playSound("saut");
    this.el.rayon.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    bouton.classList.add("choisi");

    // le t-shirt vole de Melo jusqu'au client
    const vol = document.createElement("div");
    vol.className = "sty__vol";
    vol.innerHTML = svgTshirt(T.couleurs[nom].hex);
    const scene = this.el.scene.getBoundingClientRect();
    const m = this.el.melo.getBoundingClientRect();
    const a = c.el.getBoundingClientRect();
    vol.style.left = `${m.left - scene.left + m.width / 2 - 24}px`;
    vol.style.top = `${m.top - scene.top + m.height * 0.45}px`;
    vol.style.setProperty("--dx", `${a.left - m.left + a.width / 2 - m.width / 2}px`);
    vol.style.setProperty("--dy", `${a.top - m.top + a.height * 0.5 - m.height * 0.45}px`);
    this.el.scene.appendChild(vol);
    this.el.melo.classList.remove("lance"); void this.el.melo.offsetWidth; this.el.melo.classList.add("lance");

    this.minuteur(() => {
      vol.remove();
      c.el.querySelector(".sty__tshirt").setAttribute("fill", T.couleurs[nom].hex);
      if (nom === c.bonne) this.reussi();
      else this.rate(hasard(T.rate), false);
    }, 420);
  },

  reussi() {
    const c = this.client;
    this.score += 1;
    this.majHaut();
    this.api.playSound("touche");
    c.el.classList.add("content");
    c.el.querySelector(".sty__bouche").setAttribute("d", "M44 54 Q60 72 76 54");
    c.el.querySelector(".sty__bulle").textContent = hasard(T.reussi);
    this.dire(`${c.peau} + ${c.bonne} = parfait ✨`, "juste");
    if (this.score === 1 || this.score % 4 === 0) this.api.apparition("bon");
    if (this.score >= OBJECTIF) {
      this.fini = true;
      this.minuteur(() => this.api.win({ texte: T.victoire }), 1100);
      return;
    }
    this.suivant(c);
  },

  rate(phrase, parti) {
    const c = this.client;
    c.servi = true;
    this.vies -= 1;
    this.majHaut();
    this.api.playSound("erreur");
    this.api.apparition("erreur");
    c.el.classList.add(parti ? "parti" : "fache");
    if (!parti) c.el.querySelector(".sty__bouche").setAttribute("d", "M46 62 Q60 50 74 62");
    c.el.querySelector(".sty__bulle").textContent = phrase;
    this.dire(`Il fallait du ${c.bonne} pour une peau ${c.peau}.`, "faux");
    this.el.rayon.querySelectorAll("button").forEach((b) => {
      b.disabled = true;
      if (b.dataset.couleur === c.bonne) b.classList.add("indice");
    });
    if (this.vies <= 0) {
      this.fini = true;
      this.minuteur(() => this.api.lose({ texte: `${this.score}/${OBJECTIF}. ${T.defaite}` }), 1300);
      return;
    }
    this.suivant(c, 1500);
  },

  suivant(c, attente = 1000) {
    this.minuteur(() => {
      c.el.classList.add("sortie");
      this.minuteur(() => c.el.remove(), 600);
      this.nouveauClient();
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

// Jeu 2 — On dit pas comme ça ! Un texte d'anniversaire truffé de 10 fautes.
// Elle tape sur chaque faute : le mot se corrige et un pop-up explique la
// règle. Taper un mot correct coûte une vie (5 erreurs permises).

import textes from "../../src/textes.js";

const T = textes.onDitPas;
const VIES = 5;

// Découpe le texte en jetons : un par mot, et un seul pour chaque [faute].
function decouper(texte) {
  const jetons = [];
  const re = /\[([^\]]+)\]/g;
  let dernier = 0;
  let m;
  let n = 0;
  const mots = (txt) => txt.split(/(\n\n|\s+)/).filter((t) => t.length).forEach((t) => {
    if (t === "\n\n") jetons.push({ paragraphe: true });
    else jetons.push(/^\s+$/.test(t) ? { espace: " " } : { texte: t });
  });
  while ((m = re.exec(texte))) {
    mots(texte.slice(dernier, m.index));
    jetons.push({ texte: m[1], faute: n++ });
    dernier = m.index + m[0].length;
  }
  mots(texte.slice(dernier));
  return jetons;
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
    this.vies = VIES;
    this.trouvees = new Set();
    this.serie = 0;
    this.popupOuvert = false;
    this.moitieDite = false;

    container.innerHTML = `
      <div class="odp">
        <div class="odp__haut">
          <span class="odp__compte"></span>
          <span class="odp__vies"></span>
        </div>
        <div class="odp__page"><p class="odp__texte"></p></div>
        <p class="odp__toast" aria-live="polite"></p>
        <div class="odp__popup" hidden>
          <div class="odp__popup-carte">
            <span class="odp__niveau"></span>
            <p class="odp__correction"></p>
            <p class="odp__explication"></p>
            <button class="bouton-principal odp__suite">${T.suite}</button>
          </div>
        </div>
      </div>`;
    this.el = {
      compte: container.querySelector(".odp__compte"),
      vies: container.querySelector(".odp__vies"),
      texte: container.querySelector(".odp__texte"),
      toast: container.querySelector(".odp__toast"),
      popup: container.querySelector(".odp__popup"),
      niveau: container.querySelector(".odp__niveau"),
      correction: container.querySelector(".odp__correction"),
      explication: container.querySelector(".odp__explication"),
    };
    container.querySelector(".odp__suite").addEventListener("click", () => this.fermerPopup());

    decouper(T.texte).forEach((j) => {
      if (j.paragraphe) {
        this.el.texte.append(document.createElement("br"), document.createElement("br"));
        return;
      }
      if (j.espace) return this.el.texte.append(j.espace);
      const s = document.createElement("span");
      s.className = "odp__mot";
      s.textContent = j.texte;
      if (j.faute !== undefined) s.dataset.faute = j.faute;
      s.addEventListener("click", () => this.taper(s, j));
      this.el.texte.append(s);
    });
    this.majHaut();
  },

  minuteur(fn, ms) {
    const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms);
    this.timers.add(id);
  },

  start() {
    this.minuteur(() => this.api.apparition("lancement"), 400);
  },

  majHaut() {
    this.el.compte.textContent = `${this.trouvees.size} / ${T.fautes.length} ${T.trouvees}`;
    this.el.vies.textContent = "♥".repeat(this.vies) + "♡".repeat(VIES - this.vies);
  },

  taper(span, jeton) {
    if (this.enPause || this.fini || this.popupOuvert) return;
    if (jeton.faute === undefined) {
      if (span.classList.contains("corrige")) return;
      this.api.playSound("erreur");
      span.classList.remove("rate");
      void span.offsetWidth;
      span.classList.add("rate");
      this.toast(T.pasLa);
      this.serie = 0;
      this.vies -= 1;
      this.majHaut();
      if (this.vies <= 0) {
        this.fini = true;
        this.minuteur(() => this.api.lose({ texte: T.defaite }), 800);
      } else {
        this.api.apparition("erreur");
      }
      return;
    }
    if (this.trouvees.has(jeton.faute)) return;
    const f = T.fautes[jeton.faute];
    this.trouvees.add(jeton.faute);
    this.serie += 1;
    this.api.playSound("victoire");
    span.classList.add("corrige");
    span.innerHTML = `<s>${span.textContent}</s> ${f.correction}`;
    this.majHaut();
    this.el.niveau.textContent = f.niveau;
    this.el.niveau.className = `odp__niveau ${f.niveau.toLowerCase().startsWith("diff") ? "difficile" : ""}`;
    this.el.correction.innerHTML = `<s>${jeton.texte}</s> → <strong>${f.correction}</strong>`;
    this.el.explication.textContent = f.popup;
    this.api.cacherApparition();
    this.el.popup.hidden = false;
    this.popupOuvert = true;
  },

  fermerPopup() {
    if (!this.popupOuvert) return;
    this.api.playSound("clic");
    this.el.popup.hidden = true;
    this.popupOuvert = false;
    if (this.trouvees.size >= T.fautes.length) {
      this.fini = true;
      this.api.win({ texte: T.victoire });
      return;
    }
    if (!this.moitieDite && this.trouvees.size >= T.fautes.length / 2) {
      this.moitieDite = true;
      this.api.apparition("moitie");
    } else if (this.serie > 0 && this.serie % 3 === 0) {
      this.api.apparition("serie");
    }
  },

  toast(texte) {
    const t = this.el.toast;
    t.textContent = texte;
    t.classList.remove("visible");
    void t.offsetWidth;
    t.classList.add("visible");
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

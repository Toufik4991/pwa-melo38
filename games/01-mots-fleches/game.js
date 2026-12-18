// Jeu 1 — Mots Fléchés. D'abord corriger la faute du titre (forcément), puis
// remplir une grille dont la colonne colorée donne le mot mystère.
// Clavier AZERTY maison : pas de clavier système qui fait sauter l'écran.

import textes from "../../src/textes.js";

const T = textes.motsFleches;
const RANGEES_CLAVIER = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN⌫"];

function normaliser(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, "");
}

function construireGrille() {
  const mystere = normaliser(T.mystere);
  const mots = T.mots.map((m) => ({ mot: normaliser(m.mot), def: m.def }));
  // Pour chaque mot, toutes les positions possibles de sa lettre mystère ;
  // on garde la combinaison qui donne la grille la plus étroite.
  const options = mots.map((m, i) => {
    const pos = [];
    for (let k = 0; k < m.mot.length; k++) if (m.mot[k] === mystere[i]) pos.push(k);
    if (pos.length === 0) console.warn(`[mots-fleches] "${m.mot}" ne contient pas "${mystere[i]}"`);
    return pos.length ? pos : [0];
  });
  let meilleur = null;
  const essayer = (i, choix) => {
    if (i === mots.length) {
      const col = Math.max(...choix);
      const larg = Math.max(...mots.map((m, j) => col - choix[j] + m.mot.length));
      if (!meilleur || larg < meilleur.larg) meilleur = { larg, choix: [...choix], col };
      return;
    }
    for (const k of options[i]) { choix.push(k); essayer(i + 1, choix); choix.pop(); }
  };
  essayer(0, []);
  const lignes = mots.map((m, i) => ({ ...m, idx: meilleur.choix[i], debut: meilleur.col - meilleur.choix[i] }));
  return { lignes, colonne: meilleur.col, largeur: meilleur.larg };
}

const module = {
  id: "mots-fleches",
  title: T.titre,
  cssPath: "games/01-mots-fleches/game.css",
  regleEnUnePhrase: T.regle,
  assets: [],

  init(container, api) {
    this.api = api;
    this.container = container;
    this.timers = new Set();
    this.enPause = false;
    this.fini = false;
    this.grille = construireGrille();
    this.saisies = this.grille.lignes.map((l) => Array(l.mot.length).fill(""));
    this.reveles = this.grille.lignes.map((l) => Array(l.mot.length).fill(false));
    this.ligneActive = 0;
    this.curseur = 0;
    this._onKey = (e) => this.gererClavierPhysique(e);
    document.addEventListener("keydown", this._onKey);
  },

  minuteur(fn, ms) {
    const id = setTimeout(() => { this.timers.delete(id); fn(); }, ms);
    this.timers.add(id);
  },

  start() {
    this.afficherTitreAFaute();
  },

  // ── Étape 0 : la faute du titre ──────────────────────────────────────
  afficherTitreAFaute() {
    const c = this.container;
    c.innerHTML = `
      <div class="mf-faute">
        <p class="mf-faute__accroche">${T.accroche}</p>
        <div class="mf-faute__titre"></div>
        <p class="mf-faute__bienvu" aria-live="polite"></p>
      </div>`;
    const titre = c.querySelector(".mf-faute__titre");
    const bienvu = c.querySelector(".mf-faute__bienvu");
    const avant = T.titreAvecFaute.split(" ");
    const apres = T.titreCorrige.split(" ");
    let erreurs = 0;
    const boutons = avant.map((mot, i) => {
      const b = document.createElement("button");
      b.className = "mf-faute__mot";
      b.textContent = mot;
      const estFaute = mot !== apres[i];
      if (estFaute) b.dataset.reponse = "";
      b.addEventListener("click", () => {
        if (this.enPause || this.fini) return;
        if (estFaute) {
          this.api.playSound("victoire");
          b.textContent = apres[i] || mot;
          b.classList.add("corrigee");
          bienvu.textContent = T.bienvu;
          titre.style.pointerEvents = "none";
          this.minuteur(() => this.afficherGrille(), 1600);
        } else {
          this.api.playSound("erreur");
          b.classList.remove("secoue");
          void b.offsetWidth;
          b.classList.add("secoue");
          erreurs += 1;
          // Jamais bloquée : au bout de 3 essais, la faute se met à clignoter.
          if (erreurs >= 3) boutons.forEach((x, k) => avant[k] !== apres[k] && x.classList.add("indice"));
        }
      });
      titre.appendChild(b);
      return b;
    });
  },

  // ── Étape 1 : la grille ──────────────────────────────────────────────
  afficherGrille() {
    const c = this.container;
    const { lignes, colonne, largeur } = this.grille;
    c.innerHTML = `
      <div class="mf">
        <div class="mf__def" aria-live="polite"><span class="mf__def-num"></span><span class="mf__def-texte"></span></div>
        <div class="mf__grille-zone"><div class="mf__grille"></div></div>
        <div class="mf__outils">
          <button class="mf__indice">💡 ${T.indice}</button>
          <div class="mf__mystere"></div>
        </div>
        <div class="mf__clavier barre-bas"></div>
      </div>`;

    const zone = c.querySelector(".mf__grille-zone");
    const grille = c.querySelector(".mf__grille");
    const taille = Math.floor(Math.min(40, (zone.clientWidth - 16) / largeur, (zone.clientHeight - 8) / lignes.length));
    grille.style.setProperty("--case", `${taille}px`);
    grille.style.gridTemplateColumns = `repeat(${largeur}, var(--case))`;

    this.cases = lignes.map((l, r) => {
      const ligneCases = [];
      for (let col = 0; col < largeur; col++) {
        const k = col - l.debut;
        const div = document.createElement("div");
        if (k < 0 || k >= l.mot.length) {
          div.className = "mf__vide";
        } else {
          div.className = "mf__case" + (col === colonne ? " mystere" : "");
          if (k === 0) div.dataset.num = r + 1;
          div.dataset.sol = l.mot[k];
          div.addEventListener("click", () => {
            if (this.enPause || this.fini) return;
            this.api.playSound("tap");
            this.ligneActive = r;
            this.curseur = k;
            this.rafraichir();
          });
          ligneCases.push(div);
        }
        grille.appendChild(div);
      }
      return ligneCases;
    });

    const clavier = c.querySelector(".mf__clavier");
    RANGEES_CLAVIER.forEach((rangee) => {
      const ligne = document.createElement("div");
      ligne.className = "mf__rangee";
      for (const touche of rangee) {
        const b = document.createElement("button");
        b.className = "mf__touche" + (touche === "⌫" ? " effacer" : "");
        b.textContent = touche === "⌫" ? T.effacer : touche;
        b.addEventListener("click", () => (touche === "⌫" ? this.effacer() : this.taper(touche)));
        ligne.appendChild(b);
      }
      clavier.appendChild(ligne);
    });

    c.querySelector(".mf__indice").addEventListener("click", () => this.donnerIndice());
    this.rafraichir();
    this.moitieDite = false;
    this.minuteur(() => this.api.apparition("lancement"), 500);
  },

  rafraichir() {
    const { lignes } = this.grille;
    lignes.forEach((l, r) => {
      this.cases[r].forEach((div, k) => {
        div.textContent = this.saisies[r][k];
        div.classList.toggle("active", r === this.ligneActive);
        div.classList.toggle("curseur", r === this.ligneActive && k === this.curseur);
        div.classList.toggle("revelee", this.reveles[r][k]);
        div.classList.toggle("juste", this.ligneJuste(r));
      });
    });
    const l = lignes[this.ligneActive];
    this.container.querySelector(".mf__def-num").textContent = this.ligneActive + 1;
    this.container.querySelector(".mf__def-texte").textContent = l.def;
    const mystere = lignes.map((li, r) => (this.ligneJuste(r) ? li.mot[li.idx] : "·")).join("");
    this.container.querySelector(".mf__mystere").textContent = mystere;
  },

  ligneJuste(r) {
    return this.saisies[r].join("") === this.grille.lignes[r].mot;
  },

  taper(lettre) {
    if (this.enPause || this.fini || !this.cases) return;
    const r = this.ligneActive;
    const l = this.grille.lignes[r];
    if (this.ligneJuste(r)) return this.ligneSuivante();
    this.api.playSound("tap");
    this.saisies[r][this.curseur] = lettre;
    if (this.curseur < l.mot.length - 1) this.curseur += 1;
    this.verifierLigne(r);
    this.rafraichir();
  },

  effacer() {
    if (this.enPause || this.fini || !this.cases) return;
    const r = this.ligneActive;
    if (this.ligneJuste(r)) return;
    this.api.playSound("tap");
    if (this.saisies[r][this.curseur] === "" && this.curseur > 0) this.curseur -= 1;
    this.saisies[r][this.curseur] = "";
    this.reveles[r][this.curseur] = false;
    this.rafraichir();
  },

  donnerIndice() {
    if (this.enPause || this.fini || !this.cases) return;
    const r = this.ligneActive;
    const mot = this.grille.lignes[r].mot;
    const k = this.saisies[r].findIndex((ch, i) => ch !== mot[i]);
    if (k < 0) return;
    this.api.playSound("touche");
    this.api.apparition("indice");
    this.saisies[r][k] = mot[k];
    this.reveles[r][k] = true;
    this.curseur = Math.min(k + 1, mot.length - 1);
    this.verifierLigne(r);
    this.rafraichir();
  },

  verifierLigne(r) {
    const plein = this.saisies[r].every((ch) => ch);
    if (!plein) return;
    if (this.ligneJuste(r)) {
      this.api.playSound("bol-gagne");
      if (this.grille.lignes.every((_, i) => this.ligneJuste(i))) return this.gagner();
      const justes = this.grille.lignes.filter((_, i) => this.ligneJuste(i)).length;
      if (!this.moitieDite && justes >= Math.ceil(this.grille.lignes.length / 2)) {
        this.moitieDite = true;
        this.api.apparition("moitie");
      }
      this.minuteur(() => this.ligneSuivante(), 350);
    } else {
      this.api.playSound("erreur");
      this.api.apparition("rate");
      this.cases[r].forEach((d) => {
        d.classList.remove("faux");
        void d.offsetWidth;
        d.classList.add("faux");
      });
    }
  },

  ligneSuivante() {
    const n = this.grille.lignes.length;
    for (let i = 1; i <= n; i++) {
      const r = (this.ligneActive + i) % n;
      if (!this.ligneJuste(r)) {
        this.ligneActive = r;
        const k = this.saisies[r].findIndex((ch) => !ch);
        this.curseur = k < 0 ? 0 : k;
        this.rafraichir();
        return;
      }
    }
  },

  gagner() {
    this.fini = true;
    this.rafraichir();
    this.container.querySelector(".mf").classList.add("gagne");
    this.minuteur(() => this.api.win({ texte: T.victoire }), 2200);
  },

  gererClavierPhysique(e) {
    if (!this.cases) return;
    if (/^[a-zA-Z]$/.test(e.key)) this.taper(e.key.toUpperCase());
    else if (e.key === "Backspace") this.effacer();
  },

  pause() { this.enPause = true; },
  resume() { this.enPause = false; },

  destroy() {
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
    document.removeEventListener("keydown", this._onKey);
    this.cases = null;
    if (this.container) this.container.innerHTML = "";
  },
};

export default module;

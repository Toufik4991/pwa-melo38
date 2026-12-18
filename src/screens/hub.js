// Hub : sa photo en noir et blanc qui se colore à chaque jeu gagné,
// l'âge qui monte de 34 à 38, et le nuancier qui se remplit.

import state from "../state.js";
import textes from "../textes.js";
import config from "../config.js";
import pwaInstall from "../pwa-install.js";
import audio from "../audio.js";
import stars from "../stars.js";
import { VERSION } from "../version.js";
import { lancerConfettis } from "../confettis.js";

const T = textes.hub;

// Ordre d'affichage + couleur de la pastille gagnée pour chaque jeu.
const JEUX = [
  {
    id: "mots-fleches",
    titre: textes.motsFleches.titre,
    couleur: "#E2A93B",
    icone: `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M5 15h30M5 25h30M15 5v30M25 5v30" stroke="currentColor" stroke-width="2"/><path d="M8 10h4m-1.5-2 2 2-2 2" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`,
  },
  {
    id: "on-dit-pas",
    titre: textes.onDitPas.titre,
    couleur: "#C4673F",
    icone: `<svg viewBox="0 0 40 40"><path d="M6 8h28a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H17l-7 6v-6H6a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 19h16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M10 15l20 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>`,
  },
  {
    id: "oeil",
    titre: textes.oeil.titre,
    couleur: "#1F6F78",
    icone: `<svg viewBox="0 0 40 40"><path d="M3 20s6-11 17-11 17 11 17 11-6 11-17 11S3 20 3 20Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="20" cy="20" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="20" cy="20" r="2.2" fill="currentColor"/></svg>`,
  },
  {
    id: "saison",
    titre: textes.saison.titre,
    couleur: "#8C76C0",
    icone: `<svg viewBox="0 0 40 40"><path d="M8 14h24l-2 20a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2L8 14Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M15 17v-5a5 5 0 0 1 10 0v5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  },
];

function sfx(nom) {
  import("../sfx.js").then((m) => m.default.play(nom)).catch(() => {});
}

// 0 jeu → noir et blanc ; 4 jeux → pleine couleur.
function filtrePhoto(n) {
  const g = 1 - n / JEUX.length;
  return `grayscale(${g}) contrast(${1.05 - g * 0.05})`;
}

export default {
  mount(container, router) {
    container.classList.add("ecran-hub");
    audio.jouerMusiqueEcran("hub");

    const timers = new Set();
    const attendre = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };

    const s = state.get();
    const gagnes = state.nbGagnes();
    const dejaVues = s.couleursVues;
    const affiche = dejaVues; // ce qu'on montre avant l'animation

    container.innerHTML = `
      <header class="hub__tete barre-haut">
        <span class="hub__tete-cale" aria-hidden="true"></span>
        <div class="hub__tete-centre">
          <h1 class="titre-ecran hub__titre">${config.chiffreBougie}<span class="hub__titre-emoji">🥳</span></h1>
        </div>
        <button class="hub__menu-bouton" aria-label="${T.menu}">
          <svg viewBox="0 0 24 24" width="24" height="24"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>
        </button>
      </header>

      <section class="hub__portrait">
        <div class="hub__cadre">
          <img class="hub__photo" src="${config.photos.menu[affiche]}" alt="${config.prenom}" draggable="false" />
          <img class="hub__photo hub__photo--suivante" alt="" draggable="false" />
        </div>
        <span class="hub__gain" aria-live="polite">${T.gainAnimation}</span>
      </section>

      <p class="hub__consigne"></p>

      <p class="hub__jauge-titre">${T.jauge}</p>
      <section class="hub__nuancier" aria-label="${T.jauge}">
        ${JEUX.map((j) => `<span class="hub__pastille" style="--c:${j.couleur}" data-id="${j.id}"></span>`).join("")}
      </section>

      <section class="hub__jeux">
        ${JEUX.map(
          (j) => `
          <button class="hub__jeu" data-id="${j.id}" style="--c:${j.couleur}">
            <span class="hub__jeu-icone">${j.icone}</span>
            <span class="hub__jeu-titre">${j.titre}</span>
            <span class="hub__jeu-etat">✓ ${T.gagne}</span>
          </button>`
        ).join("")}
      </section>

      <div class="hub__bas barre-bas">
        <button class="bouton-principal hub__bougie glow-respire" hidden>🕯️ ${T.boutonBougie}</button>
      </div>
    `;

    const photo = container.querySelector(".hub__photo");
    const photoSuivante = container.querySelector(".hub__photo--suivante");
    const gain = container.querySelector(".hub__gain");
    // Précharge les 5 visages pour que le fondu soit instantané.
    config.photos.menu.forEach((src) => { const i = new Image(); i.src = src; });
    const consigne = container.querySelector(".hub__consigne");
    const boutonBougie = container.querySelector(".hub__bougie");

    // Photo manquante : on remplace par un rond neutre plutôt qu'une icône cassée.
    photo.addEventListener("error", () => photo.classList.add("absente"), { once: true });

    function majConsigne(n) {
      consigne.textContent = T.phrases[Math.min(n, T.phrases.length - 1)];
    }

    const ordre = s.ordreGains;

    function majVisuel(n, { anime = false } = {}) {
      if (anime) {
        // fondu enchaîné vers le visage suivant, déjà un peu plus coloré
        photoSuivante.src = config.photos.menu[n];
        photoSuivante.style.filter = filtrePhoto(n);
        photoSuivante.classList.remove("apparait");
        void photoSuivante.offsetWidth;
        photoSuivante.classList.add("apparait");
        attendre(() => {
          photo.src = config.photos.menu[n];
          photo.style.filter = filtrePhoto(n);
          photoSuivante.classList.remove("apparait");
        }, 1300);
      } else {
        photo.src = config.photos.menu[n];
        photo.style.filter = filtrePhoto(n);
      }
      const visibles = ordre.slice(0, n);
      container.querySelectorAll(".hub__pastille").forEach((p) => {
        p.classList.toggle("pleine", visibles.includes(p.dataset.id));
      });
      majConsigne(n);
      boutonBougie.hidden = n < JEUX.length;
    }

    container.querySelectorAll(".hub__jeu").forEach((b) => {
      b.classList.toggle("gagne", state.estGagne(b.dataset.id));
      b.addEventListener("click", () => {
        sfx("clic");
        router.go(b.dataset.id);
      });
    });

    majVisuel(affiche);

    // ── Animation « +1 couleur, +1 sourire » pour chaque nouveau gain ──
    if (gagnes > dejaVues) {
      let n = dejaVues;
      const etape = () => {
        n += 1;
        sfx("bol-gagne");
        majVisuel(n, { anime: true });
        const pastille = container.querySelector(`.hub__pastille[data-id="${ordre[n - 1]}"]`);
        if (pastille) pastille.classList.add("tombe");
        gain.classList.remove("pop");
        void gain.offsetWidth;
        gain.classList.add("pop");
        if (n < gagnes) attendre(etape, 1800);
        else {
          state.marquerCouleursVues();
          if (n === JEUX.length) attendre(() => lancerConfettis({ nombre: 200 }), 900);
        }
      };
      attendre(etape, 700);
    }

    boutonBougie.addEventListener("click", () => {
      sfx("clic");
      router.go("bougie");
    });

    // ── Menu d'options ──
    const menuBouton = container.querySelector(".hub__menu-bouton");
    menuBouton.addEventListener("click", () => {
      sfx("clic");
      ouvrirMenu(container, router);
    });

    return {
      destroy() {
        for (const id of timers) clearTimeout(id);
        timers.clear();
        // Si on quitte en pleine animation, on considère les gains comme vus.
        state.marquerCouleursVues();
      },
    };
  },
};

function lancerGouttes(container) {
  const zone = document.createElement("div");
  zone.className = "hub__gouttes";
  const couleurs = [...JEUX.map((j) => j.couleur), getComputedStyle(document.documentElement).getPropertyValue("--accent")];
  for (let i = 0; i < 28; i++) {
    const g = document.createElement("span");
    g.style.left = `${Math.random() * 100}%`;
    g.style.background = couleurs[i % couleurs.length];
    g.style.animationDelay = `${Math.random() * 900}ms`;
    g.style.setProperty("--taille", `${8 + Math.random() * 12}px`);
    zone.appendChild(g);
  }
  container.appendChild(zone);
  setTimeout(() => zone.remove(), 4000);
}

function ouvrirMenu(container, router) {
  const voile = document.createElement("div");
  voile.className = "feuille-voile";
  const feuille = document.createElement("div");
  feuille.className = "feuille barre-bas";
  voile.appendChild(feuille);

  const fermer = () => voile.remove();
  voile.addEventListener("click", (e) => { if (e.target === voile) fermer(); });

  const ajouter = (texte, fn, classe = "bouton-secondaire") => {
    const b = document.createElement("button");
    b.className = classe;
    b.textContent = texte;
    b.addEventListener("click", () => { sfx("clic"); fn(b); });
    feuille.appendChild(b);
    return b;
  };

  const majSon = (b) => (b.textContent = state.get().sonActif ? `🔊 ${T.sonActive}` : `🔇 ${T.sonCoupe}`);
  const bSon = ajouter("", (b) => { state.setSonActif(!state.get().sonActif); majSon(b); });
  majSon(bSon);

  ajouter(`🎨 ${T.changerCouleur}`, () => { fermer(); router.go("entree"); });

  if (!pwaInstall.estInstallee()) {
    ajouter(`📲 ${T.installer}`, async (b) => {
      const r = await pwaInstall.proposerInstallation();
      if (r === "prompt") return;
      if (b.nextElementSibling?.classList.contains("guide-installe")) return;
      b.after(pwaInstall.guide(r));
    });
  }

  ajouter(`🌟 ${T.stars}`, (b) => {
    if (b.nextElementSibling?.classList.contains("feuille__stars-zone")) return;
    const zone = document.createElement("div");
    zone.className = "feuille__stars-zone";
    zone.style.cssText = "display:flex;flex-direction:column;gap:8px";
    const info = document.createElement("p");
    info.className = "legende";
    info.style.textAlign = "center";
    if (stars.estActif()) {
      info.textContent = T.starsActif;
      const off = document.createElement("button");
      off.className = "bouton-secondaire";
      off.textContent = T.starsDesactiver;
      off.addEventListener("click", () => { stars.regler(false); zone.remove(); });
      zone.append(info, off);
    } else {
      const ligne = document.createElement("form");
      ligne.className = "feuille__stars";
      ligne.innerHTML = `<input type="password" autocomplete="off" autocapitalize="none" placeholder="${T.starsDemande}" aria-label="${T.starsDemande}"/>
        <button class="bouton-principal" type="submit">${T.starsValider}</button>`;
      const champ = ligne.querySelector("input");
      ligne.addEventListener("submit", (e) => {
        e.preventDefault();
        if (champ.value.trim().toLowerCase() === T.starsCode) {
          stars.regler(true);
          sfx("victoire");
          info.textContent = T.starsActif;
          ligne.remove();
        } else {
          sfx("erreur");
          info.textContent = T.starsFaux;
          champ.value = "";
        }
      });
      zone.append(ligne, info);
      setTimeout(() => champ.focus(), 50);
    }
    b.after(zone);
  });

  ajouter(`↺ ${T.reinitialiser}`, (b) => {
    const p = document.createElement("p");
    p.className = "legende";
    p.style.textAlign = "center";
    p.textContent = T.confirmationReset;
    const oui = document.createElement("button");
    oui.className = "bouton-principal";
    oui.style.background = "var(--erreur)";
    oui.textContent = T.confirmerReset;
    oui.addEventListener("click", () => {
      state.reinitialiser();
      fermer();
      router.go("entree");
    });
    b.replaceWith(p, oui);
  });

  ajouter(T.fermer, fermer, "bouton-principal");
  const v = document.createElement("p");
  v.className = "legende";
  v.style.cssText = "text-align:center;opacity:.5;font-size:11px";
  v.textContent = `version ${VERSION}`;
  feuille.appendChild(v);
  container.appendChild(voile);
}

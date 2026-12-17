// Fin, étape 1 : la bougie. Melo souffle VRAIMENT sur son téléphone (le
// micro détecte le souffle). Règle du « jamais bloqué » : un tap sur la
// flamme l'éteint aussi, micro refusé ou pas, et le retour au menu reste
// toujours visible.

import state from "../state.js";
import textes from "../textes.js";
import config from "../config.js";
import audio from "../audio.js";

const T = textes.bougie;

const SEUIL_SOUFFLE = 0.11; // niveau RMS (0-1) considéré comme un souffle
const DUREE_SOUFFLE_MS = 450; // souffle cumulé nécessaire pour éteindre
const DELAI_AVANT_FIN = 2600;

function sfx(nom) {
  import("../sfx.js").then((m) => m.default.play(nom)).catch(() => {});
}

export default {
  mount(container, router) {
    container.classList.add("ecran-bougie");
    audio.arreterMusique();

    let flux = null;
    let ctxAnalyse = null;
    let ctxPropre = false;
    let rafId = null;
    let eteinte = false;
    const timers = new Set();
    const attendre = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };

    container.innerHTML = `
      <div class="bougie__nav barre-haut">
        <button class="game-shell__bouton bougie__retour" aria-label="${textes.ending.retourHub}">←</button>
      </div>
      <div class="bougie__textes">
        <h1 class="titre-ecran">${T.titre}</h1>
        <p class="bougie__consigne">${T.consigne}</p>
      </div>
      <div class="bougie__scene">
        <div class="bougie__halo"></div>
        <button class="bougie__objet" aria-label="Bougie">
          <span class="bougie__flamme-ancre"><span class="bougie__flamme">
            <svg viewBox="0 0 24 34" width="44" height="62"><path d="M12 0C12 9 3 11 3 21a9 9 0 0 0 18 0C21 11 12 9 12 0Z" fill="#F2B640"/><path d="M12 12c0 5-4.5 6-4.5 10.5a4.5 4.5 0 0 0 9 0C16.5 18 12 17 12 12Z" fill="#FFF3D1"/></svg>
          </span></span>
          <span class="bougie__fumee"><svg viewBox="0 0 24 80" width="22" height="74"><path d="M12 78C12 78 4 62 12 50C20 38 4 24 12 12C16 6 12 2 12 0" fill="none" stroke="#8b8179" stroke-width="3" stroke-linecap="round"/></svg></span>
          <span class="bougie__meche"></span>
          <span class="bougie__chiffres">${config.chiffreBougie}</span>
        </button>
        <div class="bougie__gateau"><span></span></div>
      </div>
      <div class="bougie__bas barre-bas">
        <div class="bougie__jauge" hidden><span></span></div>
        <button class="bouton-principal bougie__micro">🎤 ${T.boutonMicro}</button>
        <p class="legende bougie__secours">${T.secours}</p>
      </div>
    `;

    const objet = container.querySelector(".bougie__objet");
    const flamme = container.querySelector(".bougie__flamme");
    const boutonMicro = container.querySelector(".bougie__micro");
    const consigne = container.querySelector(".bougie__consigne");
    const jauge = container.querySelector(".bougie__jauge");
    const jaugeBarre = jauge.querySelector("span");
    const secours = container.querySelector(".bougie__secours");

    container.querySelector(".bougie__retour").addEventListener("click", () => {
      sfx("clic");
      router.goHub();
    });

    function couperMicro() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      if (flux) flux.getTracks().forEach((t) => t.stop());
      flux = null;
      if (ctxPropre && ctxAnalyse) ctxAnalyse.close().catch(() => {});
      ctxAnalyse = null;
    }

    function eteindre() {
      if (eteinte) return;
      eteinte = true;
      couperMicro();
      sfx("souffle");
      container.classList.add("eteinte");
      flamme.style.transform = "";
      jauge.hidden = true;
      boutonMicro.hidden = true;
      secours.hidden = true;
      consigne.textContent = T.eteinte;
      state.marquerBougieSoufflee();
      attendre(() => router.go("ending"), DELAI_AVANT_FIN);
    }

    objet.addEventListener("click", eteindre);

    boutonMicro.addEventListener("click", async () => {
      sfx("clic");
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        secours.classList.add("insiste");
        return;
      }
      boutonMicro.disabled = true;
      try {
        flux = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
      } catch (e) {
        boutonMicro.disabled = false;
        secours.classList.add("insiste");
        return;
      }
      if (eteinte) return couperMicro();

      ctxAnalyse = audio.getContext();
      if (!ctxAnalyse) {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctxAnalyse = new AC();
        ctxPropre = true;
      }
      if (ctxAnalyse.state === "suspended") ctxAnalyse.resume().catch(() => {});

      const source = ctxAnalyse.createMediaStreamSource(flux);
      const analyseur = ctxAnalyse.createAnalyser();
      analyseur.fftSize = 1024;
      source.connect(analyseur); // jamais vers la sortie : pas de larsen
      const donnees = new Float32Array(analyseur.fftSize);

      boutonMicro.hidden = true;
      jauge.hidden = false;
      consigne.textContent = T.ecoute;

      let cumul = 0;
      let dernier = performance.now();
      let indiceAffiche = false;
      const boucle = (t) => {
        const dt = Math.min(100, t - dernier);
        dernier = t;
        analyseur.getFloatTimeDomainData(donnees);
        let somme = 0;
        for (let i = 0; i < donnees.length; i++) somme += donnees[i] * donnees[i];
        const rms = Math.sqrt(somme / donnees.length);

        // La flamme se couche en fonction de la force du souffle.
        const force = Math.min(1, rms / SEUIL_SOUFFLE);
        flamme.style.transform = `rotate(${force * 28}deg) scaleY(${1 + force * 0.25}) scaleX(${1 - force * 0.35})`;

        if (rms > SEUIL_SOUFFLE) {
          cumul += dt;
        } else {
          cumul = Math.max(0, cumul - dt * 0.5);
          if (rms > SEUIL_SOUFFLE * 0.45 && !indiceAffiche) {
            indiceAffiche = true;
            consigne.textContent = T.plusFort;
          }
        }
        jaugeBarre.style.width = `${Math.min(100, (cumul / DUREE_SOUFFLE_MS) * 100)}%`;

        if (cumul >= DUREE_SOUFFLE_MS) return eteindre();
        rafId = requestAnimationFrame(boucle);
      };
      rafId = requestAnimationFrame(boucle);
    });

    return {
      destroy() {
        couperMicro();
        for (const id of timers) clearTimeout(id);
        timers.clear();
      },
    };
  },
};

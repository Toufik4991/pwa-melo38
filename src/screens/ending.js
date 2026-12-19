// Fin : après la bougie, écran sombre et une invitation. Un tap (obligatoire
// pour que le téléphone accepte le son) fait apparaître le GIF d'anniversaire
// avec la chanson. Si une vidéo est configurée, un bouton « Ta surprise » la
// lance ensuite. Sans GIF, on affiche sa photo radieuse à la place.

import textes from "../textes.js";
import config from "../config.js";
import audio from "../audio.js";
import state from "../state.js";
import { lancerConfettis as lancerConfettisPage } from "../confettis.js";

const T = textes.ending;

function sfx(nom) {
  import("../sfx.js").then((m) => m.default.play(nom)).catch(() => {});
}

export default {
  mount(container, router) {
    container.classList.add("ecran-fin");
    audio.arreterMusique();
    let video = null;
    const timers = new Set();
    const attendre = (fn, ms) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };

    container.innerHTML = `
      <button class="fin__invitation">${textes.bougie.invitationVideo}</button>
      <div class="fin__scene" hidden>
        <div class="fin__media"></div>
        <div class="fin__bas barre-bas">
          <p class="fin__message">${T.message}</p>
          <p class="fin__revoir" hidden>${T.revoir}</p>
          <div class="fin__boutons">
            <button class="bouton-secondaire fin__encore" hidden>${T.musique}</button>
            <button class="bouton-principal fin__video" hidden>${T.voirVideo}</button>
          </div>
          <button class="bouton-secondaire fin__bye">${T.bye}</button>
        </div>
      </div>
      <div class="fin__confettis" aria-hidden="true"></div>
    `;

    const invitation = container.querySelector(".fin__invitation");
    const scene = container.querySelector(".fin__scene");
    const media = container.querySelector(".fin__media");
    const boutonVideo = container.querySelector(".fin__video");
    const boutonEncore = container.querySelector(".fin__encore");
    let chanson = null;

    function photoDeSecours() {
      media.innerHTML = `<img class="fin__photo" src="${config.photos.menu[4]}" alt="${config.prenom}" />`;
    }

    function afficherGif() {
      if (!config.gif) return photoDeSecours();
      const img = document.createElement("img");
      img.className = "fin__gif";
      img.src = config.gif;
      img.alt = `Joyeux anniversaire ${config.prenom}`;
      img.addEventListener("error", photoDeSecours, { once: true });
      media.innerHTML = "";
      media.appendChild(img);
    }

    // Musique d'anniversaire : un <audio> dans la page (le bouton son le
    // coupe aussi), lancé dans le geste du tap pour que l'iPhone l'accepte.
    function chanter() {
      if (!config.musiqueAnniversaire) return;
      if (!chanson) {
        chanson = document.createElement("audio");
        chanson.src = config.musiqueAnniversaire;
        chanson.preload = "auto";
        chanson.setAttribute("playsinline", "");
        chanson.muted = !state.get().sonActif;
        chanson.addEventListener("ended", () => { boutonEncore.hidden = false; });
        container.appendChild(chanson);
      }
      boutonEncore.hidden = true;
      chanson.currentTime = 0;
      chanson.play().catch(() => { boutonEncore.hidden = false; });
    }

    function lancerVideo() {
      sfx("clic");
      if (chanson) chanson.pause();
      boutonVideo.hidden = true;
      boutonEncore.hidden = true;
      video = document.createElement("video");
      video.className = "fin__video-el";
      video.src = config.video;
      if (config.posterVideo) video.poster = config.posterVideo;
      video.playsInline = true;
      video.preload = "auto";
      video.muted = !state.get().sonActif;
      video.addEventListener("error", afficherGif, { once: true });
      video.addEventListener("ended", () => {
        container.querySelector(".fin__revoir").hidden = false;
      });
      video.addEventListener("click", () => {
        video.currentTime = 0;
        video.play().catch(() => {});
      });
      media.innerHTML = "";
      media.appendChild(video);
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    }

    function lancer() {
      invitation.classList.add("part");
      scene.hidden = false;
      afficherGif();
      chanter();
      if (config.video) boutonVideo.hidden = false;
      requestAnimationFrame(() => scene.classList.add("visible"));
      attendre(lancerConfettis, 600);
    }

    function lancerConfettis() {
      const zone = container.querySelector(".fin__confettis");
      const couleurs = ["#E2A93B", "#C4673F", "#1F6F78", "#8C76C0", "var(--accent)"];
      for (let i = 0; i < 40; i++) {
        const c = document.createElement("span");
        c.style.left = `${Math.random() * 100}%`;
        c.style.background = couleurs[i % couleurs.length];
        c.style.animationDelay = `${Math.random() * 1500}ms`;
        c.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
        zone.appendChild(c);
      }
      lancerConfettisPage({ nombre: 180 });
    }

    invitation.addEventListener("click", lancer, { once: true });
    boutonVideo.addEventListener("click", lancerVideo);
    boutonEncore.addEventListener("click", chanter);
    container.querySelector(".fin__bye").addEventListener("click", () => {
      sfx("clic");
      router.goHub();
    });

    return {
      destroy() {
        for (const id of timers) clearTimeout(id);
        if (chanson) {
          chanson.pause();
          chanson.removeAttribute("src");
        }
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
      },
    };
  },
};

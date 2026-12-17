// Fin : après la bougie, écran sombre et une invitation. Un tap (obligatoire
// pour que le téléphone accepte le son) lance la vidéo en fondu.
// Sans vidéo configurée, on affiche sa photo couronnée à la place.

import textes from "../textes.js";
import config from "../config.js";
import audio from "../audio.js";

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
          <button class="bouton-secondaire fin__bye">${T.bye}</button>
        </div>
      </div>
      <div class="fin__confettis" aria-hidden="true"></div>
    `;

    const invitation = container.querySelector(".fin__invitation");
    const scene = container.querySelector(".fin__scene");
    const media = container.querySelector(".fin__media");

    function photoDeSecours() {
      media.innerHTML = `<img class="fin__photo" src="${config.photos.menu[4]}" alt="${config.prenom}" />`;
    }

    function lancer() {
      sfx("clic");
      invitation.classList.add("part");
      scene.hidden = false;
      if (config.video) {
        video = document.createElement("video");
        video.className = "fin__video";
        video.src = config.video;
        if (config.posterVideo) video.poster = config.posterVideo;
        video.playsInline = true;
        video.preload = "auto";
        video.addEventListener("error", photoDeSecours, { once: true });
        video.addEventListener("ended", () => {
          container.querySelector(".fin__revoir").hidden = false;
        });
        video.addEventListener("click", () => {
          video.currentTime = 0;
          video.play().catch(() => {});
        });
        media.appendChild(video);
        // Lancé dans le geste du tap : le son est autorisé, même sur iPhone.
        video.play().catch(() => {
          video.muted = true;
          video.play().catch(() => {});
        });
      } else {
        photoDeSecours();
      }
      requestAnimationFrame(() => scene.classList.add("visible"));
      attendre(lancerConfettis, 900);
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
      sfx("victoire");
    }

    invitation.addEventListener("click", lancer, { once: true });
    container.querySelector(".fin__bye").addEventListener("click", () => {
      sfx("clic");
      router.goHub();
    });

    return {
      destroy() {
        for (const id of timers) clearTimeout(id);
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
      },
    };
  },
};

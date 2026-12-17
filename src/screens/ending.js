// Fin, étape 2 : la vidéo, le message, puis le cadeau (QR code du massage).

import textes from "../textes.js";
import config from "../config.js";
import qrcode from "../../vendor/qrcode.mjs";

const T = textes.ending;

function sfx(nom) {
  import("../sfx.js").then((m) => m.default.play(nom)).catch(() => {});
}

function creerQr() {
  if (config.qrImage) {
    return `<img class="fin__qr-img" src="${config.qrImage}" alt="QR code" />`;
  }
  try {
    const qr = qrcode(0, "M");
    qr.addData(config.lienMassage);
    qr.make();
    return qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
  } catch (e) {
    return "";
  }
}

export default {
  mount(container, router) {
    container.classList.add("ecran-fin");

    const media = config.video
      ? `<video class="fin__video" src="${config.video}" ${config.posterVideo ? `poster="${config.posterVideo}"` : ""} autoplay muted playsinline loop preload="metadata"></video>`
      : `<img class="fin__video" src="${config.photos.hub}" alt="" />`;

    container.innerHTML = `
      <div class="fin__contenu barre-haut">
        <div class="fin__cadre">${media}</div>
        <h1 class="titre-ecran fin__titre">${T.titre}</h1>
        <p class="fin__message">${T.message}</p>
        <button class="bouton-principal fin__cadeau-bouton glow-respire">🎁 ${T.boutonCadeau}</button>
        <div class="fin__cadeau" hidden>
          <p class="fin__cadeau-sur">${config.prenom} · ${config.ageFinal} ans</p>
          <h2 class="fin__cadeau-titre">${T.cadeauTitre}</h2>
          <p class="fin__cadeau-texte">${T.cadeauTexte}</p>
          <div class="fin__qr">${creerQr()}</div>
          <p class="legende">${T.cadeauConsigne}</p>
          <a class="fin__lien" href="${config.lienMassage}" target="_blank" rel="noopener">${T.ouvrirLien}</a>
        </div>
        <button class="bouton-secondaire fin__retour">${T.retourHub}</button>
      </div>
      <div class="fin__confettis" aria-hidden="true"></div>
    `;

    const video = container.querySelector("video");
    if (video) {
      // Vidéo introuvable : on bascule sur sa photo, jamais d'écran noir.
      video.addEventListener("error", () => {
        const img = document.createElement("img");
        img.className = "fin__video";
        img.src = config.photos.hub;
        video.replaceWith(img);
      }, { once: true });
      // Un tap sur la vidéo active le son (lecture auto forcément muette).
      video.addEventListener("click", () => { video.muted = !video.muted; });
    }

    if (config.qrImage || !config.lienMassage) {
      const lien = container.querySelector(".fin__lien");
      if (!config.lienMassage) lien.remove();
    }

    const boutonCadeau = container.querySelector(".fin__cadeau-bouton");
    const cadeau = container.querySelector(".fin__cadeau");
    boutonCadeau.addEventListener("click", () => {
      sfx("victoire");
      boutonCadeau.hidden = true;
      cadeau.hidden = false;
      requestAnimationFrame(() => cadeau.classList.add("ouvert"));
      setTimeout(() => cadeau.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
    });

    container.querySelector(".fin__retour").addEventListener("click", () => {
      sfx("clic");
      router.goHub();
    });

    const confettis = container.querySelector(".fin__confettis");
    const couleurs = ["#E2A93B", "#C4673F", "#1F6F78", "#8C76C0", "var(--accent)"];
    for (let i = 0; i < 36; i++) {
      const c = document.createElement("span");
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = couleurs[i % couleurs.length];
      c.style.animationDelay = `${Math.random() * 1500}ms`;
      c.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
      confettis.appendChild(c);
    }
    sfx("victoire");

    return {
      destroy() {
        if (video) {
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
      },
    };
  },
};

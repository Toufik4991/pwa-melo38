// Pluie de confettis sur toute la page (victoire d'un jeu, fin…).
// Posée sur <body>, indépendante des écrans : elle se nettoie toute seule.

const COULEURS = ["#E2A93B", "#C4673F", "#1F6F78", "#8C76C0", "#E3735E", "#7E9A72", "#F2B640"];

export function lancerConfettis({ nombre = 140, duree = 3600 } = {}) {
  const reduire = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zone = document.createElement("div");
  zone.className = "pluie-confettis";
  zone.setAttribute("aria-hidden", "true");
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  const couleurs = accent ? [...COULEURS, accent, accent] : COULEURS;
  const n = reduire ? 30 : nombre;
  for (let i = 0; i < n; i++) {
    const c = document.createElement("span");
    const forme = i % 4;
    c.className = `pluie-confettis__piece forme-${forme}`;
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = couleurs[i % couleurs.length];
    c.style.setProperty("--derive", `${(Math.random() - 0.5) * 160}px`);
    c.style.setProperty("--rot", `${Math.random() * 1080 - 540}deg`);
    c.style.animationDuration = `${duree * (0.6 + Math.random() * 0.5)}ms`;
    c.style.animationDelay = `${Math.random() * 700}ms`;
    zone.appendChild(c);
  }
  document.body.appendChild(zone);
  setTimeout(() => zone.remove(), duree * 1.3 + 800);
}

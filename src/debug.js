// Panneau de debug minimal, visible seulement avec ?debug dans l'URL.
// Sert à tester la fin sans rejouer les 4 jeux à chaque fois.

import textes from "./textes.js";

function initialiser({ router, state, gameShell }) {
  if (!new URLSearchParams(window.location.search).has("debug")) return;

  const bouton = document.createElement("button");
  bouton.textContent = "🛠";
  bouton.style.cssText =
    "position:fixed;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:10000;width:40px;height:40px;border-radius:50%;background:#2a2521;color:#fff;font-size:18px;opacity:.7;";
  document.body.appendChild(bouton);

  const panneau = document.createElement("div");
  panneau.style.cssText =
    "position:fixed;left:8px;right:8px;bottom:calc(56px + env(safe-area-inset-bottom));z-index:10000;background:#2a2521;color:#fff;padding:12px;border-radius:12px;font:13px system-ui;display:none;max-height:70%;overflow:auto;";
  document.body.appendChild(panneau);

  const ligne = (label, actions) => {
    const p = document.createElement("div");
    p.style.cssText = "margin:6px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;";
    p.append(label);
    for (const [txt, fn] of actions) {
      const b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#5a524b;color:#fff;padding:6px 10px;border-radius:8px;";
      b.addEventListener("click", fn);
      p.appendChild(b);
    }
    panneau.appendChild(p);
  };

  panneau.innerHTML = `<strong>${textes.debug.titrePanneau}</strong>`;
  ligne("Écrans :", ["entree", "hub", "bougie", "ending"].map((id) => [id, () => router.go(id)]));
  ligne("Jeux :", state.JEUX_IDS.map((id) => [id, () => router.go(id)]));
  ligne("Jeux gagnés :", [0, 1, 2, 3, 4].map((n) => [String(n), () => { state.debugDefinirGagnes(n); router.go("hub"); }]));
  ligne("Jeu en cours :", [
    ["Gagner", () => gameShell.getApiJeuActif()?.win()],
    ["Perdre", () => gameShell.getApiJeuActif()?.lose()],
  ]);
  ligne("", [["Tout réinitialiser", () => { state.reinitialiser(); router.go("entree"); }]]);

  bouton.addEventListener("click", () => {
    panneau.style.display = panneau.style.display === "none" ? "block" : "none";
  });
}

export default { initialiser };

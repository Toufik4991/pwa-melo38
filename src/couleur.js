// La couleur choisie par Melo habille toute l'appli. Les nuances claires et
// foncées sont calculées ici (et non avec color-mix en CSS, que certains
// iPhone pas à jour ne comprennent pas).
function melanger(hex, autre, part) {
  const a = hex.match(/\w\w/g).map((x) => parseInt(x, 16));
  const b = autre.match(/\w\w/g).map((x) => parseInt(x, 16));
  return "#" + a.map((v, i) => Math.round(v * part + b[i] * (1 - part)).toString(16).padStart(2, "0")).join("");
}

export function appliquerCouleur(s) {
  const racine = document.documentElement.style;
  const hex = s.couleur && s.couleur.hex ? s.couleur.hex : "#C4673F";
  racine.setProperty("--accent", hex);
  racine.setProperty("--accent-clair", melanger(hex, "#faf6f0", 0.2));
  racine.setProperty("--accent-fond", melanger(hex, "#faf6f0", 0.1));
  racine.setProperty("--accent-fonce", melanger(hex, "#000000", 0.75));
  // Version légèrement transparente pour le fond du menu (le motif de fête
  // transparaît dessous), et couleur d'écriture lisible sur ce fond.
  const [r, g, b] = hex.match(/\w\w/g).map((x) => parseInt(x, 16));
  racine.setProperty("--accent-voile", `rgba(${r}, ${g}, ${b}, 0.82)`);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const clair = lum > 0.62;
  racine.setProperty("--sur-accent", clair ? "#2a2521" : "#ffffff");
  racine.setProperty("--sur-accent-doux", clair ? "rgba(42, 37, 33, 0.72)" : "rgba(255, 255, 255, 0.85)");
  racine.setProperty("--trait-accent", clair ? "rgba(42, 37, 33, 0.35)" : "rgba(255, 255, 255, 0.55)");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", hex);
}


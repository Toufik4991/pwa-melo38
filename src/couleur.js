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
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", melanger(hex, "#faf6f0", 0.1));
}


// Préchargement des assets d'un jeu avant son lancement. Voir 09 §4.4.
//
// Timeout de 10 s : au-delà, l'appelant doit basculer sur l'écran ERROR
// plutôt que de laisser l'utilisatrice face à un écran figé.

const TIMEOUT_MS = 10000;

function extensionAudio(chemin) {
  return /\.(mp3|wav|ogg|m4a)$/i.test(chemin);
}

function chargerImage(chemin) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(chemin);
    img.onerror = () => reject(new Error(`Image introuvable : ${chemin}`));
    img.src = chemin;
  });
}

function chargerAudio(chemin) {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.oncanplaythrough = () => resolve(chemin);
    audio.onerror = () => reject(new Error(`Audio introuvable : ${chemin}`));
    audio.src = chemin;
    audio.load();
  });
}

function chargerUn(chemin) {
  return extensionAudio(chemin) ? chargerAudio(chemin) : chargerImage(chemin);
}

/**
 * Précharge une liste de chemins d'assets, avec un timeout global.
 * Résout la liste des chemins chargés, ou rejette avec le nom du premier
 * asset manquant / la raison du timeout.
 */
function precharger(chemins) {
  if (!chemins || chemins.length === 0) return Promise.resolve([]);

  const chargements = Promise.all(chemins.map(chargerUn));
  const timeout = new Promise((_, reject) => {
    setTimeout(
      () => reject(new Error("Délai de préchargement dépassé (10 s)")),
      TIMEOUT_MS
    );
  });

  return Promise.race([chargements, timeout]);
}

export default { precharger };

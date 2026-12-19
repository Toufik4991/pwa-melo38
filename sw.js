// Service worker versionné. Voir 09 §10.
//
// ⚠️ Incrémenter CACHE_VERSION à chaque déploiement. Un service worker mal
// versionné sert éternellement l'ancienne version : un bug corrigé côté
// code ne sera jamais vu par l'utilisatrice tant que le cache n'est pas
// invalidé.
//
// Stratégie : RÉSEAU D'ABORD, repli sur le cache seulement hors ligne.
// Un cache-d'abord semblait plus "PWA", mais pendant un développement actif
// il sert indéfiniment une version périmée dès qu'une visite a eu lieu une
// fois — exactement le bug observé (le téléphone n'affichait jamais les
// mises à jour). Réseau d'abord garantit la dernière version dès qu'il y a
// une connexion, et le cache ne sert que de secours hors ligne.

const CACHE_VERSION = "melo-v10";

// Précache : le cœur de l'app + les 4 jeux (tout est léger, pas d'assets lourds).
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./shared/fonts/fraunces.woff2",
  "./src/main.js",
  "./src/config.js",
  "./src/apparition.js",
  "./src/couleur.js",
  "./src/stars.js",
  "./src/version.js",
  "./src/confettis.js",
  "./shared/deco/fond-fete.svg",
  "./src/router.js",
  "./src/state.js",
  "./src/audio.js",
  "./src/sfx.js",
  "./src/textes.js",
  "./src/pwa-install.js",
  "./src/loader.js",
  "./src/game-shell.js",
  "./src/debug.js",
  "./src/screens/entree.js",
  "./src/screens/hub.js",
  "./src/screens/bougie.js",
  "./src/screens/ending.js",
  "./src/screens/error.js",
  "./src/screens/rotate.js",
  "./src/styles/reset.css",
  "./src/styles/theme.css",
  "./src/styles/shell.css",
  "./src/styles/ecrans.css",
  "./games/01-mots-fleches/game.js",
  "./games/01-mots-fleches/game.css",
  "./games/02-on-dit-pas/game.js",
  "./games/02-on-dit-pas/game.css",
  "./games/03-oeil-coloriste/game.js",
  "./games/03-oeil-coloriste/game.css",
  "./games/04-styliste/game.js",
  "./games/04-styliste/game.css",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .catch((e) => console.error("Échec du précache", e))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cles) =>
        Promise.all(
          cles
            .filter((cle) => cle !== CACHE_VERSION)
            .map((cle) => caches.delete(cle))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // Sons et vidéos : laissés au navigateur (lecture par morceaux, que Safari
  // gère mal à travers un service worker).
  if (/\.(mp3|mp4|m4a|mov|webm)(\?|$)/i.test(event.request.url)) return;

  event.respondWith(
    // ⚠️ Trouvé au test (26/08/2026) : fetch(event.request) tout court reste
    // soumis au cache HTTP normal du navigateur (Cache-Control envoyé par
    // GitHub Pages) — un "réseau d'abord" qui sert quand même une réponse
    // vieille de plusieurs minutes depuis ce cache-là ne corrige rien tant
    // que ce délai n'est pas passé. { cache: "no-store" } force une vraie
    // requête réseau, à chaque fois.
    fetch(event.request, { cache: "no-store" })
      .then((reponseReseau) => {
        if (reponseReseau && reponseReseau.status === 200) {
          const copie = reponseReseau.clone();
          caches
            .open(CACHE_VERSION)
            .then((cache) => cache.put(event.request, copie))
            .catch(() => {});
        }
        return reponseReseau;
      })
      .catch(() => caches.match(event.request))
  );
});

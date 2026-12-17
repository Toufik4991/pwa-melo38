# Melo a 38 ans 🎨

Cadeau d'anniversaire surprise pour le **7 janvier**. Une PWA mobile, sur le même moteur que celle d'Emeline (routeur, `game-shell`, `destroy()`, audio iOS, sons synthétisés, règle du « jamais bloquée »).

## Le parcours

1. **Entrée : le nuancier.** Melo choisit sa couleur parmi 12 nuances ; elle habille toute l'appli.
2. **Menu.** Son visage passe de ronchon (en noir et blanc) à radieuse et couronnée (en couleur), un cran par jeu gagné. Une phrase taquine accompagne chaque étape.
3. **Les 4 jeux**, avec ses **apparitions** : son visage surgit avec une bulle au lancement, quand elle se trompe, quand elle enchaîne…
   - **Mots fléchés** : corriger d'abord la faute du titre (« Fotes »), puis remplir la grille. Mot mystère : BOUGIES.
   - **On dit pas comme ça !** : un texte d'anniversaire avec 10 fautes à trouver, chacune expliquée dans un pop-up. 5 erreurs permises.
   - **L'œil de la coloriste** : 5 niveaux faciles, puis 10 niveaux franchement durs (écart de nuance jusqu'à 1,5 %).
   - **Quelle saison es-tu ?** : son vrai pull recoloré en 8 couleurs, « ça me va » ou pas.
4. **La bougie** : elle souffle sur le micro (ou tape sur la flamme).
5. **La vidéo** : un tap lance la vidéo en fondu, avec le son. Bouton « Bye » pour revenir au menu.

## Où modifier quoi

| Fichier | Contenu |
| --- | --- |
| `src/textes.js` | Tous les textes : phrases du menu, apparitions, mots fléchés, texte à fautes, tenues… |
| `src/config.js` | Chemin de la vidéo de fin, chiffre sur la bougie |
| `shared/photos/png/` | Les visages détourés d'origine (pour Canva) |
| `shared/photos/webp/` | Les mêmes en WebP, utilisés par l'appli (bien plus légers) |

**La vidéo** : dépose-la dans `shared/video/` et indique son chemin dans `config.video`. Sans vidéo, l'écran final montre sa photo couronnée.

## Tester

```bash
python3 -m http.server 8000
# puis http://localhost:8000/?debug sur le téléphone (même wifi) ou dans le navigateur
```

Avec **`?debug`** dans l'adresse, un bouton 🛠 apparaît. Il permet de sauter directement à un écran, de gagner ou perdre le jeu en cours, de régler le nombre de jeux gagnés ou de tout réinitialiser. Sans `?debug`, il est invisible.

⚠️ **Le micro ne fonctionne qu'en HTTPS** (ou sur `localhost`). Sur GitHub Pages, aucun souci. En test sur le wifi local (`http://192.168…`), seul le tap sur la flamme marchera.

## Mettre en ligne

Comme pour Emeline : un nouveau dépôt GitHub, puis Settings → Pages → branche `main`. Pense à incrémenter `CACHE_VERSION` dans `sw.js` à chaque mise à jour.

Un dépôt public rend les photos et la vidéo accessibles à qui trouve l'adresse. Les pages sont en `noindex`, donc invisibles sur Google, mais le dépôt lui-même reste consultable.

## Ce qui change par rapport au projet Emeline

- Une ressource manquante n'affiche plus l'écran d'erreur : chaque écran a son repli.
- La police des titres (Fraunces, licence OFL) est embarquée : l'appli marche hors ligne.
- Pas de musique de fond pour l'instant (voir `MUSIQUE_PAR_ECRAN` dans `src/audio.js`).

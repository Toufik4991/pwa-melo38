# Melo a 38 ans 🎨

Cadeau d'anniversaire surprise pour le **7 janvier**. Une PWA mobile, sur le même moteur que celle d'Emeline (routeur, `game-shell`, `destroy()`, audio iOS, sons synthétisés, règle du « jamais bloquée »).

## Le parcours

1. **Entrée : le nuancier.** Melo choisit sa couleur parmi 12 nuances façon Pantone. Cette couleur habille toute l'appli (on peut la changer depuis le menu ⋯).
2. **Hub.** Sa photo est en noir et blanc. Chaque jeu gagné ajoute une pastille au nuancier, recolore un peu la photo et la fait vieillir d'un an : 34 → 38.
3. **Les 4 jeux**
   - **Mots Fléchés** : il faut d'abord corriger la faute du titre (« Flêchés »), puis remplir la grille. Le mot mystère est NUANCE.
   - **On dit pas comme ça !** : 10 phrases, il faut taper la faute puis choisir la correction. 3 vies.
   - **L'œil de la coloriste** : trouver la case de nuance différente, sur 15 niveaux. 3 erreurs permises.
   - **Quelle saison es-tu ?** : son visage avec 8 tenues de couleur, « ça me va » ou « ça me va pas ». Il en faut 6 sur 8.
4. **La bougie « 38 »** : elle souffle vraiment sur son téléphone (le micro détecte le souffle). Un tap sur la flamme marche aussi, si le micro est refusé.
5. **La fin** : la vidéo, le message, puis le bouton « ton cadeau », qui révèle le **bon pour un massage avec son QR code**.

## Ce qu'il te reste à fournir

Tout se règle dans **deux fichiers** :

| Fichier | Quoi |
| --- | --- |
| `src/config.js` | Les photos, la vidéo, le lien du massage (le QR code est généré automatiquement à partir de ce lien) |
| `src/textes.js` | Toutes les blagues, les définitions des mots fléchés, les phrases à corriger, les tenues |

**Assets à déposer** (les images actuelles sont des dessins provisoires marqués « ta photo ici ») :

- [ ] `shared/photos/` : un **portrait carré** pour le hub (800×800, visage centré)
- [ ] `shared/photos/` : son **visage détouré** (PNG transparent, du haut des cheveux jusqu'au bas du cou) pour le jeu des saisons
- [ ] `shared/video/` : la **vidéo de fin** en MP4 (H.264, verticale, moins de 15 Mo idéalement)
- [ ] Le **lien du massage** dans `config.lienMassage`, ou une image de QR code dans `config.qrImage`

Puis mets à jour les chemins dans `src/config.js`.

**À personnaliser dans `textes.js` :**

- [ ] Les **mots fléchés** : remplace les définitions par vos souvenirs. Seule règle : la lettre n°1 du mot mystère doit se trouver dans le mot 1, la lettre n°2 dans le mot 2, et ainsi de suite. La grille se cale toute seule.
- [ ] Les **tenues** (`saison.tenues`, champ `vaMoi`) : elles sont pré-remplies comme si Melo était « Automne » (couleurs chaudes). Adapte-les à sa vraie carnation.
- [ ] Glisse de **vraies phrases de la bande** dans `onDitPas.phrases` : la faute va entre crochets, et la bonne réponse se met toujours en premier dans `choix`.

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

- **Une ressource manquante n'affiche plus l'écran d'erreur.** Chaque écran a son propre repli (une photo absente devient un rond neutre, une vidéo absente est remplacée par sa photo). Seules les vraies erreurs JavaScript basculent sur l'écran « Oups ».
- La police des titres (Fraunces, licence OFL) est **embarquée** : l'appli marche aussi hors ligne.
- Pas de musique de fond pour l'instant. Pour en ajouter, voir `MUSIQUE_PAR_ECRAN` dans `src/audio.js`.

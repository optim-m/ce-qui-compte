# Ce qui compte

Un jeu incrémental en français, pour iPhone. On compte des moutons pour endormir quelqu'un, et le compteur monte. Cinq actes, une fin, plusieurs heures.

**Jouer : https://optim-m.github.io/ce-qui-compte/**

> Le code, les tests et les états de partie de ce dépôt dévoilent toute l'histoire. Jouez d'abord.

<img src="captures/debut.png" alt="Le début du jeu : des moutons sautent une barrière" width="300">

## Sur l'écran d'accueil de l'iPhone

1. Ouvrez l'adresse dans Safari.
2. Touchez « Partager » (dans le menu de la page s'il n'est pas affiché), puis « Sur l'écran d'accueil ». Gardez « Ouvrir comme app web ».
3. Jouez depuis l'icône : le jeu occupe tout l'écran et fonctionne aussi hors connexion.

L'icône garde sa propre partie, à part de celle de Safari.

## Sauvegarde

- La partie s'enregistre toute seule sur l'appareil.
- **Réglages > Copier le code** met toute la partie dans un code. Gardez-le dans une note pour la mettre à l'abri.
- **Réglages > Coller un code**, ou **J'ai un code de partie** sur l'écran de départ, la recharge sur n'importe quel appareil.
- Le numéro de version est affiché sur l'écran de départ et dans les réglages.

## Développement

Aucune dépendance pour le jeu : du JavaScript simple, assemblé en une seule page.

| Dossier | Contenu |
|---|---|
| `src/` | le jeu : moteur (`core`, `act1` à `act5`), décor, son, interface, sauvegarde |
| `web/` | icônes, manifeste et mode hors connexion du site |
| `docs/` | le site publié par GitHub Pages, produit par `npm run build` |
| `tools/` | assemblage, simulations et tests |
| `build/` | états de partie pour les tests, polices réduites |

```sh
npm install                        # Playwright, pour les tests seulement
npx playwright install chromium    # le navigateur des tests
npm run build                      # assemble docs/ (site) et dist/ (page seule)
npm test                           # moteur, version web, gestes, sauvegarde, reprises
npm run partie                     # un robot joue une partie complète, sans écran
```

Pour publier une nouvelle version : changer le numéro dans `src/version.js`, lancer `npm run build`, puis envoyer sur `main`. Le format des sauvegardes doit rester lisible : une partie commencée avec une ancienne version doit pouvoir continuer.

## Crédits

- Inspiré par *Universal Paperclips*, de Frank Lantz. Le code, les textes et les dessins sont originaux.
- Musique : « Au clair de la lune », chanson traditionnelle.
- Caractères : [Averia Serif Libre](fonts/OFL.txt), de Dan Sayers, licence SIL OFL 1.1, réduits et renommés « Veille ».

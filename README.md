# Coco-Brico, l'aide-mémoire bricolage

Fiches pratiques pour répondre vite à une question de bricolage : chauffage, électricité, plomberie, quincaillerie, outillage. Le site s'installe sur le téléphone et marche sans réseau.

Projet personnel et indépendant. Les informations sont indicatives : la notice du fabricant, les textes en vigueur et l'avis d'un professionnel passent avant. Les points marqués **À VÉRIFIER** ne sont pas confirmés par une source suffisante.

## Ajouter une fiche

Aucun code à toucher : tout se passe dans le dossier `data`.

1. Ouvrir le fichier du rayon, par exemple `data/plomberie.json`.
2. Copier une fiche existante, de son `{` à son `}`, et la coller à la suite. Mettre une virgule entre deux fiches, pas après la dernière.
3. Changer l'`id` : minuscules, chiffres et tirets, jamais utilisé ailleurs.
4. Remplir les champs (tableau ci-dessous).
5. Ajouter l'`id` dans `data/liens.json`, avec 2 ou 3 fiches proches pour « Voir aussi ».
6. Annoncer la fiche dans `data/nouveautes.json`, tout en haut de la liste, avec un nouvel `id`.
7. Contrôler : `node outils/verifier.mjs`, puis `node outils/tester-recherche.mjs`. Il faut lire « Aucune erreur » et « 0 ratée(s) ».
8. Publier. Les téléphones affichent ensuite « Nouvelle version, appuyer pour actualiser ».

| Champ | Contenu |
|---|---|
| `titre` | Court, avec les mots du client |
| `sousCategorie` | Un `id` de sous-catégorie de `data/rayons.json` |
| `motsCles`, `synonymes` | Tout ce qu'un client pourrait dire |
| `avertissement` | Facultatif : `conduit-fumee`, `tableau-electrique` ou `gaz` |
| `reponse` | 2 phrases au maximum |
| `reponseSources` | Numéros des sources, par exemple `["s1"]` |
| `questionsClient` | Questions à poser |
| `solution` | `courante`, puis `alternatives` (`cas` + `texte`) |
| `regles` | `obligatoire` (loi), `norme` (NF, DTU, notice), `conseil` |
| `complements` | Produits à ne pas oublier |
| `erreurs` | `"danger": true` pour un risque de blessure, de feu ou d'intoxication |
| `professionnel` | Quand renvoyer vers un professionnel |
| `faq` | `q` (question) et `r` (réponse) |
| `sources` | `id`, `titre`, `editeur`, `url` en https, `consulteLe` |
| `verifieLe` | Date au format `2026-12-23` |

Deux marques importantes :

- `"sources": ["s1"]` relie une phrase à sa source. Une règle ou un chiffre sans source est refusé par le contrôle.
- `"aVerifier": true` affiche « À VÉRIFIER » quand la source manque ou n'est pas assez solide. Pour la réponse principale : `"reponseAVerifier": true`.

## Les autres fichiers de contenu

| Fichier | Rôle |
|---|---|
| `data/rayons.json` | Rayons, sous-catégories, avertissements de sécurité |
| `data/synonymes.json` | `groupes` : mots équivalents. `expressions` : phrases de clients qui mènent à une fiche |
| `data/reperes.json` | Tableaux, comparatifs, schémas et dictionnaire client |
| `data/liens.json` | « Voir aussi » et calculs proposés dans les fiches |
| `data/urgence.json` | Page « Urgence » : numéros et gestes, repris de la fiche « Gestes d'urgence » |
| `data/pieces.json` | « Reconnaître une pièce » (dessins dans `js/pieces.js`) |
| `data/etapes.json` | « Pas à pas » (dessins dans `js/etapes.js`) |
| `data/nouveautes.json` | Page « Quoi de neuf » |
| `outils/recherches.json` | Phrases de clients du test de recherche |
| `data/situations.json` | « Quoi demander au client » : questions, choix, puis fiche |
| `data/paniers.json` | « Panier complet » |
| `data/calculateurs.json` | Valeurs, hypothèses et sources des calculs |

`PLAN-FICHES.md` donne la liste des fiches.

## Voir le site sur son ordinateur

Le site ne s'ouvre pas en double-cliquant sur `index.html` : il faut un petit serveur.

```
python -m http.server 8123
```

Puis ouvrir `http://localhost:8123`.

## Installer sur le téléphone

- **Android (Chrome)** : menu ⋮, puis « Ajouter à l'écran d'accueil ».
- **iPhone (Safari)** : bouton Partager, puis « Sur l'écran d'accueil ».

Ouvrir le site une première fois avec du réseau : il marche ensuite sans connexion.

## Notes personnelles

Les favoris, les notes, les questions sans réponse, le carnet et les paniers cochés restent sur le téléphone et ne sont envoyés nulle part. La page « Plus » permet d'exporter et d'importer les notes, les questions, le carnet et les favoris. Ne pas y noter le nom ni les coordonnées d'un client.

## Ajouter un fichier

Un nouveau fichier dans `css`, `js`, `data` ou `icones` doit être ajouté à la liste `FICHIERS` de `sw.js`, sinon il manquera hors ligne. Le contrôle le signale.

## Outils de terrain

- `data/decoder.json` : `produits`, chacun avec `regarder`, `lignes` (`mot`, `sens`, `repere`) et `fiches`.
- `data/idees.json` : idées reçues, `verdict` = `vrai`, `faux` ou `depend`, `reponse`, `fiche`.
- `data/compatibles.json` : paires `a` + `b`, `verdict` = `oui`, `non` ou `condition`, `pourquoi`, `fiche`.
- `data/pannes.json` : `arbre` est une question (`q`, `aide`, `oui`, `non`) ou une cause (`cause`, `faire`, `fiche`, `pro`).
- `data/etiquettes.json` : `motif` reconnaît le texte tapé (majuscules, sans accent, virgule changée en point). `$1` reprend ce qui a été lu. Il faut une `fiche` ou des `sources`.
- `data/langues.json` : chaque phrase et chaque choix sont traduits dans toutes les langues. Traductions non relues par des personnes dont c'est la langue.
- « Mes accès » : le texte des deux QR codes est chiffré (PBKDF2 puis AES-GCM) avec un code choisi sur le téléphone. Il n'est jamais envoyé ni exporté. Code oublié : tout effacer.

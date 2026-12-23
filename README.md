# Aide-mémoire bricolage

Fiches pratiques pour répondre vite à une question de bricolage : chauffage, électricité, plomberie, quincaillerie, outillage. Le site s'installe sur le téléphone et marche sans réseau.

Projet personnel et indépendant. Les informations sont indicatives : la notice du fabricant, les textes en vigueur et l'avis d'un professionnel passent avant. Les points marqués **À VÉRIFIER** ne sont pas confirmés par une source suffisante.

## Ajouter une fiche

Aucun code à toucher : tout se passe dans le dossier `data`.

1. Ouvrir le fichier du rayon, par exemple `data/plomberie.json`.
2. Copier une fiche existante, de son `{` à son `}`, et la coller à la suite. Mettre une virgule entre deux fiches, pas après la dernière.
3. Changer l'`id` : minuscules, chiffres et tirets, jamais utilisé ailleurs.
4. Remplir les champs (tableau ci-dessous).
5. Contrôler : `node outils/verifier.mjs`. Il faut lire « Aucune erreur ».
6. Publier. Les téléphones affichent ensuite « Nouvelle version, appuyer pour actualiser ».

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
| `data/synonymes.json` | Mots équivalents pour la recherche |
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

Les favoris, les notes et les paniers cochés restent sur le téléphone et ne sont envoyés nulle part. La page « Plus » permet d'exporter et d'importer les notes et les favoris.

## Ajouter un fichier

Un nouveau fichier dans `css`, `js`, `data` ou `icones` doit être ajouté à la liste `FICHIERS` de `sw.js`, sinon il manquera hors ligne. Le contrôle le signale.

# Coco-Brico, l'aide-mémoire bricolage

Nom affiché : Coco-Brico. Ne pas changer l'adresse du site, les clés `amb:`, le nom du cache ni `application: 'aide-memoire-bricolage'` dans l'export : les notes déjà enregistrées en dépendent.

PWA statique en français pour un conseiller de vente : trouver une réponse fiable en moins de 15 secondes, devant un client, d'une main. Le contenu est public.

## Règles de fiabilité (prioritaires)

- Vérifier chaque norme et chaque chiffre par une recherche web avant de l'écrire. Rien de mémoire.
- Sources préférées : Légifrance, AIDA/Ineris, Service-Public, ministères, ADEME, France Rénov', INRS, ANSES, Consuel, Promotelec, AFNOR, CSTB, AQC, notices de fabricants. Un forum seul ne suffit jamais.
- Vérifier la version en vigueur, surtout NF C 15-100, règles des poêles, gaz et aides financières.
- Ne citer une source que si la page lue dit vraiment la phrase. Lue seulement en extrait : l'écrire dans son titre.
- Pas de confirmation solide, ou sources contradictoires : `aVerifier: true`. Ne jamais inventer une valeur ni une source.
- Reformuler. Ne pas recopier le texte des normes.
- Gaz, tableau électrique, conduit de fumée : avertissement de sécurité et renvoi vers un professionnel.
- `obligatoire` = loi ou règlement. `norme` = NF, DTU, notice. `conseil` = le reste.
- Un chiffre présent dans plusieurs fiches doit être le même partout : chercher dans `data/` avant d'écrire.

## Interdits (site public)

Pas de logo ni de nom d'enseigne de bricolage, pas de prix, pas d'information interne ou personnelle.

Outil à usage personnel : ne rien ajouter qui le fasse connaître à un client (QR code du site, lien, nom). Les pages montrées au client sont dans `NEUTRES` (`js/app.js`), et le partage envoie le texte seul.

## Publication

- **Demander l'accord avant chaque push.**
- Avant de proposer un push : `node outils/verifier.mjs` et `node outils/tester-recherche.mjs` sans erreur, et essai au format téléphone.

## Technique

- HTML, CSS et JavaScript sans framework ni dépendance, sans étape de construction. Hébergé sur GitHub Pages, donc **chemins relatifs partout**.
- `js/app.js` : pages et navigation par `#/…`. `js/recherche.js` : recherche. `js/stockage.js` : données du téléphone (clés `amb:`). `js/calculateurs.js` : calculs. `js/schemas.js` : schémas SVG. `js/pieces.js` : pièces à reconnaître. `js/etapes.js` : scènes des pas à pas. `js/regle.js` : règle à l'écran. `js/etiquettes.js` : lecture des marquages. `js/qr.js` : dessin des QR codes.
- `js/coffre.js` : « Mes accès », chiffré sur le téléphone. Ne jamais mettre son contenu dans l'export, la recherche, une adresse ou un message d'erreur.
- `sw.js` : tout est servi depuis le cache, puis comparé au site à l'ouverture. Pas de numéro de version à changer. Nouveau fichier : l'ajouter à `FICHIERS`. Ne jamais supprimer d'autres caches que le sien : l'adresse peut être partagée avec d'autres sites.
- Tout texte venant de `data/` ou des notes passe par `esc()`.
- `data/reperes.json` reprend des chiffres des fiches : si une fiche change, corriger aussi les tableaux et `data/calculateurs.json`.
- `data/pannes.json`, `data/etiquettes.json`, `data/decoder.json`, `data/idees.json` et `data/compatibles.json` reprennent aussi des chiffres des fiches : les corriger ensemble.
- `data/urgence.json` reprend la fiche `gestes-urgence` : changer les deux ensemble. Le bouton Urgence reste visible sur toutes les pages.
- Question mal comprise par la recherche : l'ajouter à `outils/recherches.json`, puis corriger `data/synonymes.json`.
- Contenu dans `data/`, code ailleurs. Format des fiches : voir `README.md`.
- Téléphone d'abord. Tablette à partir de 640 px, ordinateur à partir de 1000 px (menu à gauche) : à contrôler aussi.
- Écran de 375 px sans débordement, thèmes clair et sombre, boutons d'au moins 48 px.
- Animations : un quart de seconde au plus, sauf les schémas, qui s'arrêtent seuls. Toujours coupées avec « réduire les animations ».

## Style des textes

Phrases courtes, français simple, mots techniques expliqués. Réponse principale : 2 phrases, 230 caractères environ.

## À revoir

- Janvier 2027 : prime énergie des chauffe-eau thermodynamiques, aides, règles de vente des climatiseurs.
- Points ouverts : `node outils/verifier.mjs` les liste.

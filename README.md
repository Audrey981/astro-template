# Modèle de site vitrine (Astro)

Base réutilisable pour les sites vitrines : Astro, site statique, **sans cookie, sans traceur,
sans ressource chargée depuis un site tiers**, télémétrie d'Astro désactivée.

## Démarrer un nouveau projet

1. Copier ce dépôt (bouton « Use this template » sur GitHub, ou copie du dossier sans `.git`).
2. `npm install`
3. Personnaliser **`src/config/site.ts`** : nom, domaine, coordonnées, mentions légales,
   hébergeur (`hebergeurs.ovh`, `hebergeurs.amen`…), navigation, crédits.
4. Remplacer les images d'exemple de `src/images/` (mêmes noms, ou adapter les imports),
   le logo `src/images/logo.svg`, les favicons et `og-image.jpg` dans `public/`.
5. Rédiger les textes des pages dans `src/pages/`.
6. Adapter les couleurs et polices dans `src/styles/global.css` (bloc `:root`).
7. Supprimer `src/pages/composants.astro` si la vitrine des composants n'est pas utile en ligne
   (elle n'est de toute façon ni indexée ni dans le plan du site).
8. Changer `name` dans `package.json`.

## Commandes

| Commande | Action |
| :-- | :-- |
| `npm run dev` | Serveur local sur `localhost:4321` |
| `npm run build` | Site de production dans `dist/` (OVH, Amen) |
| `npm run build:github` | Même chose, en « noindex » (préproduction) |
| `npm run preview` | Prévisualise `dist/` |
| `npm run check-externes` | Vérifie `dist/` : aucune ressource externe, aucun script inline, aucun traceur |

Tous les scripts définissent `ASTRO_TELEMETRY_DISABLED=1` (syntaxe Linux/macOS).
Pour le désactiver aussi en dehors des scripts : `npx astro telemetry disable`.

## Hébergement

### GitHub Pages (préproduction)
Le workflow `.github/workflows/deploy.yml` compile et publie à chaque push sur `main`.
Dans le dépôt : **Settings → Pages → Source : GitHub Actions**.
- Le préfixe d'URL (`/nom-du-depot`) est géré automatiquement (`BASE_PATH`).
- Le site y est en `noindex` et le `robots.txt` bloque tout : seule la version finale est indexée.

### OVH, Amen (production)
1. `npm run build` puis `npm run check-externes`
2. Envoyer **le contenu** de `dist/` en **SFTP** (FileZilla : protocole « SFTP », port 22), jamais en FTP simple
   (identifiants et fichiers transmis en clair), de préférence avec un compte dédié au site, à la racine du site :
   dossier `www/` chez OVH, dossier racine indiqué par Amen.
   Le fichier caché `.htaccess` doit être envoyé aussi (afficher les fichiers cachés dans le client SFTP).
3. Activer le certificat SSL (Let's Encrypt) dans l'espace client de l'hébergeur.

`public/.htaccess` (testé sur Apache 2.4) : HTTPS forcé, URL sans `.html` ni `/` final,
page 404, en-têtes de sécurité, cache longue durée pour `/_astro/`.
La redirection vers `www.` est commentée : à activer selon le domaine.

## Confidentialité et sécurité

- Polices hébergées sur le site (`src/fonts/`), apparition au défilement en CSS pur
  (attribut `data-apparition`, sans bibliothèque ni JavaScript) : rien n'est chargé ailleurs.
- Politique de sécurité du contenu (`Content-Security-Policy`) dans chaque page (`Head.astro`)
  et dans `.htaccess` : tout doit venir du site lui-même. Les scripts ne sont jamais intégrés
  dans le HTML (`assetsInlineLimit: 0` dans `astro.config.mjs`).
- Pas de formulaire de contact : contact par téléphone / e-mail. Le composant `Formulaire.astro`
  est conservé pour mémoire mais n'envoie plus vers un service tiers (voir son en-tête).
- Liens vers des cartes ou réseaux sociaux : simples liens, rien n'est intégré.
- Aucun secret dans ce dépôt (`.env` est ignoré par git, voir `.env.example`).

## Polices

| Police | Usage | Licence |
| :-- | :-- | :-- |
| Satoshi | texte | ITF Free Font License (fontshare.com) : usage commercial gratuit, citer Indian Type Foundry |
| Bricolage Grotesque | titres `h1` à `h3` (variable `--font-display`) | SIL Open Font License 1.1 (Atelier Triay), copie dans `src/fonts/` |
| Kenzo | disponible, non utilisée | « Free to use: Personal and Commercial » (Frank Hemmekam) |

Pour changer la police des titres : remplacer les fichiers et les `@font-face` dans `global.css`,
puis `--font-display`. Penser à mettre à jour les crédits dans `mentionslegales.astro`.

## Images

Les images de `src/images/` et `public/` sont des images d'exemple abstraites, générées
pour ce modèle : aucun droit d'auteur, aucun crédit nécessaire. À remplacer pour chaque client.

## Composants (`src/components/`)

| Composant | Rôle | Utilisé dans |
| :-- | :-- | :-- |
| Head | `<head>` : SEO, Open Graph, JSON-LD, favicons, CSP | BaseLayout |
| Header, Navigation, Footer, BackToTop | Structure commune | BaseLayout |
| Hero | Titre h1 + texte + image, 1 ou 2 boutons (`lien2Label` : bouton en contour) | accueil, à propos, contact |
| HeroLeft | Image à gauche + texte | accueil |
| ImageBg | Section sur image de fond | accueil |
| Galerie | Galerie avec agrandissement | accueil |
| Avis | Témoignages | accueil |
| QuestionsFrequentes | FAQ dépliable | accueil |
| Action | Appel à l'action | toutes |
| FilAriane | Fil d'Ariane | à propos, contact |
| BlocTexte | Bloc de texte libre | à propos |
| Zone | Carte de la zone d'intervention | contact |
| Servicescards | Cartes cliquables (photo, titre, texte, lien d'action) | page `/composants` |
| Actualites | Actualités (données dans `src/data/actualites.ts`, prêt pour Storyblok) | page `/composants` |
| BlocTexteImage, TexteListe | Options `fond` (fond coloré) et `inverse` (image à gauche) | page `/composants` |
| Cgv | Gabarit de page de CGV | `/cgv` |
| Hero2, H1etTexte, Etapes, MembresEquipe, Presse, Slider, Nav, Logo | | page `/composants` |
| Formulaire | Formulaire (inactif, voir en-tête) | aucune |

Données structurées des pages de service (fil d'Ariane, service, FAQ) : fonctions prêtes dans
`src/utils/schema.ts`.

Liens internes : toujours `withBase('contact')` (de `src/utils/url.ts`), jamais `/contact`
en dur, pour fonctionner avec ou sans préfixe GitHub Pages.

## Conventions communes à tous les sites

Les notions ci-dessous sont expliquées pas à pas dans [`GUIDE-DU-CODE.md`](GUIDE-DU-CODE.md).

- **Espacements** : `--espace-section` (entre rubriques) et `--marge-page` (marges latérales,
  contenu limité à 1150 px) dans `global.css`. Chaque rubrique : `padding: var(--espace-section) var(--marge-page);`
  Fil d'Ariane, titres et boutons sont ainsi alignés sur la même verticale.
- **Images** : composant `<Image>` d'Astro (`widths` + `sizes`), jamais `<img src={image.src}>`.
- **Boutons** : `.bouton-fonce` (plein) et `.bouton-clair` (contour), marge en haut seulement.
  Textes précis et variés selon la page (« Demander un devis de… »), pas de « En savoir plus » partout.
- **Liens externes** (carte, réseaux) : nouvel onglet, `rel="noopener noreferrer"` et texte caché
  « (nouvel onglet) » (classe `.sr-only`).
- **Menu** : sans « Accueil » (le logo y ramène), intitulés courts possibles (`court` dans
  `siteConfig.navigation`), seuil du hamburger à mesurer selon les liens (`Navigation.astro` et `Header.astro`).
- **Pied de page** : grille alignée (logo + colonnes de même largeur).
- **Icônes** : SVG en trait (`stroke="currentColor"`), pas d'emojis.


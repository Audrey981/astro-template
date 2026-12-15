## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Produit

Avant de rédiger des textes ou de faire un choix de design, lire `PRODUCT.md` :
à qui s'adresse le site, l'action attendue du visiteur, le positionnement, ce qui est hors projet
et les principes du projet. En cas de doute, ces principes tranchent.

## Conventions du modèle

Voir la section « Conventions communes à tous les sites » du README et `GUIDE-DU-CODE.md` :
espacements (`--espace-section`, `--marge-page`), `<Image>` d'Astro pour toutes les images,
apparition au défilement en CSS pur (`data-apparition`), boutons `.bouton-fonce` / `.bouton-clair`,
liens externes en nouvel onglet avec `.sr-only`, icônes SVG en trait, aucune ressource externe
(`npm run check-externes` doit passer).

## Exigences SEO (à respecter à chaque modification)

- Canonique et plan du site sur le domaine définitif (`url` de `src/config/site.ts`), jamais `localhost`.
- Pas de `noindex` ni de `robots.txt` bloquant, sauf 404 et vitrine des composants (et préproduction).
- Une seule adresse par page : HTTPS forcé, redirection `www.` (dans `public/.htaccess`), URL sans `.html` ni `/` final.
- Un seul H1 par page ; `<title>` et meta description uniques (120 à 160 caractères).
- Images : `<Image>` d'Astro (dimensions automatiques), attribut `alt` toujours présent.
- Données structurées dans `<script type="application/ld+json">` (via `Head.astro` / `src/utils/schema.ts`),
  cohérentes avec ce qui est affiché (nom, adresse, FAQ visibles sur la page). Open Graph sur chaque page.
- Contenu dans le HTML (site statique), HTML sémantique (`header`, `nav`, `main`, `footer`, titres dans l'ordre).
- Textes propres à chaque page et au client (communes, délais, chantiers réels), pas de texte générique.
- Après chaque `npm run build` : `npm run check-externes` et `npm run check-seo` doivent passer.

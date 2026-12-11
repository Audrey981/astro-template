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

## Conventions du modèle

Voir la section « Conventions communes à tous les sites » du README et `GUIDE-DU-CODE.md` :
espacements (`--espace-section`, `--marge-page`), `<Image>` d'Astro pour toutes les images,
apparition au défilement en CSS pur (`data-apparition`), boutons `.bouton-fonce` / `.bouton-clair`,
liens externes en nouvel onglet avec `.sr-only`, icônes SVG en trait, aucune ressource externe
(`npm run check-externes` doit passer).

// src/data/actualites.ts
// ─────────────────────────────────────────────────────────────
// Source des actualités affichées sur la page d'accueil.
//
// AUJOURD'HUI : actualités provisoires écrites ci-dessous.
// PLUS TARD (Storyblok) : seule la fonction `getActualites()` change.
//   Elle interrogera l'API Storyblok AU MOMENT DE LA COMPILATION (le site reste
//   100 % statique chez l'hébergeur, aucun appel à Storyblok depuis le navigateur) puis
//   convertira chaque « story » avec `depuisStoryblok()`. Le composant
//   Actualites.astro n'aura pas à être modifié.
//
// Prévu pour Storyblok :
//   - Type de contenu « actualite » avec les champs : titre (texte), date (date),
//     texte (texte long, sans mise en forme), image (asset), lien (lien, facultatif).
//   - Images : la politique de sécurité du site (img-src 'self') interdit les images
//     hébergées ailleurs. Le composant utilise <Image> d'Astro, qui télécharge et
//     optimise les images distantes à la compilation : il faudra seulement ajouter
//     `image: { domains: ['a.storyblok.com'] }` dans astro.config.mjs.
//   - Mise à jour : une publication dans Storyblok déclenche (webhook) une GitHub
//     Action qui recompile le site et l'envoie chez l'hébergeur (SFTP).
//   - Clé d'accès « public » Storyblok dans une variable d'environnement
//     (STORYBLOK_TOKEN), jamais dans le code.
// ─────────────────────────────────────────────────────────────

import imgActu1 from '../images/galerie-01.webp';
import imgActu2 from '../images/galerie-02.webp';
import imgActu3 from '../images/galerie-03.webp';

export interface Actualite {
  titre: string;
  /** Date de publication au format AAAA-MM-JJ */
  date: string;
  texte: string;
  /** Image locale (import) ou adresse d'une image distante (Storyblok) */
  image?: {
    src: ImageMetadata | string;
    alt: string;
    width?: number;
    height?: number;
  };
  /** Lien facultatif (page du site ou adresse externe) */
  lien?: { label: string; href: string };
}

/** Actualités d'exemple, à remplacer (ou à brancher sur Storyblok). */
const actualitesProvisoires: Actualite[] = [
  {
    titre: "[Exemple] Une actualité avec un lien externe",
    date: "2026-03-15",
    texte: "Texte court de l'actualité : ce qui s'est passé, où, pour qui.",
    image: { src: imgActu1, alt: "Description de la photo" },
    lien: { label: "Lire l'article", href: "https://www.exemple.fr" }
  },
  {
    titre: "[Exemple] Une actualité avec un lien vers une page du site",
    date: "2026-02-10",
    texte: "Texte court de l'actualité. Le lien ci-dessous mène à une page du site.",
    image: { src: imgActu2, alt: "Description de la photo" },
    lien: { label: "Nous contacter", href: "contact" }
  },
  {
    titre: "[Exemple] Une actualité sans lien",
    date: "2026-01-05",
    texte: "Texte court de l'actualité.",
    image: { src: imgActu3, alt: "Description de la photo" }
  }
];

/** Les `nombre` actualités les plus récentes. */
export async function getActualites(nombre = 3): Promise<Actualite[]> {
  // PLUS TARD : remplacer par l'appel à Storyblok, par exemple
  //   const rep = await fetch(`https://api.storyblok.com/v2/cdn/stories?content_type=actualite&sort_by=content.date:desc&per_page=${nombre}&token=${import.meta.env.STORYBLOK_TOKEN}`);
  //   const { stories } = await rep.json();
  //   return stories.map(depuisStoryblok);
  return [...actualitesProvisoires]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, nombre);
}

/** Conversion d'une « story » Storyblok vers le format du site (prête pour plus tard). */
export function depuisStoryblok(story: any): Actualite {
  const c = story.content ?? {};
  return {
    titre: c.titre ?? story.name,
    date: (c.date ?? story.first_published_at ?? '').slice(0, 10),
    texte: c.texte ?? '',
    image: c.image?.filename
      ? { src: c.image.filename, alt: c.image.alt ?? '', width: 800, height: 600 }
      : undefined,
    lien: c.lien?.cached_url ? { label: "Lire la suite", href: c.lien.cached_url } : undefined
  };
}

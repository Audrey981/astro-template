# Guide du code

Ce guide explique les notions du modèle qui demandent un peu d'explication : images responsives,
variables d'espacement, grid, apparition au défilement, slots nommés, et les règles du
premier écran (Hero).
Le reste (structure des dossiers, composants avec `interface Props`, `<style>` dans chaque
composant, variables de `global.css`, `withBase()`) suit les habitudes d'Astro.

---

## 1. Les images : `<Image>` au lieu de `<img>`

**Avant (modèle)**

```astro
<img src={image.src} alt="…" width={800} height={600} />
```

Le navigateur téléchargeait toujours la même image, même sur un petit téléphone.

**Maintenant**

```astro
---
import { Image } from 'astro:assets';
import photo from '../images/section-1.webp';
---
<Image
  src={photo}
  alt="Description de la photo"
  widths={[400, 800]}
  sizes="(max-width: 760px) 90vw, 360px"
/>
```

- `src` : l'image **importée** (pas `photo.src`). Astro connaît alors sa taille, inutile de
  donner `width` et `height`.
- `widths` : les largeurs qu'Astro fabrique à la construction (ici 400 px et 800 px, en WebP).
- `sizes` : la largeur à laquelle l'image s'affiche, pour que le navigateur choisisse le bon
  fichier. Se lit comme une suite de « si… alors » :
  « si l'écran fait 760 px ou moins, l'image occupe 90 % de la largeur, sinon 360 px ».
- `loading="eager"` et `fetchpriority="high"` : seulement pour l'image du haut de page (Hero),
  pour qu'elle s'affiche tout de suite. Les autres se chargent quand on s'en approche.

Dans les props des composants, une image est typée `ImageMetadata` (c'est ce que renvoie un
`import` d'image). Dans le modèle, c'était `any` : ça marche pareil, c'est juste plus précis.

---

## 2. Les espaces : deux variables pour tout le site

Dans `src/styles/global.css`, bloc `:root` :

```css
--espace-section: clamp(2.5rem, 6vw, 4.5rem);
--marge-page: max(5%, calc((100% - 1150px) / 2));
```

- `--espace-section` : l'espace en haut et en bas de chaque rubrique.
  `clamp(min, idéal, max)` = 6 % de la largeur de l'écran, jamais moins de 2,5rem (40 px),
  jamais plus de 4,5rem (72 px).
- `--marge-page` : la marge à gauche et à droite. Sur petit écran, 5 % de la largeur ;
  sur grand écran, ce qu'il faut pour que le contenu ne dépasse pas 1150 px de large, centré.

Chaque rubrique les utilise de la même façon :

```css
.ma-rubrique {
  padding: var(--espace-section) var(--marge-page);
}
```

Résultat : tous les contenus (fil d'Ariane, titres, boutons) commencent sur la même ligne
verticale, et les rubriques sont espacées pareil partout.
**Pour changer l'espacement de tout le site, il suffit de modifier ces deux lignes.**

---

## 3. La mise en page : grid à côté de flexbox

Le modèle utilisait surtout flexbox. Certains composants utilisent maintenant **CSS grid**,
plus simple quand on veut des colonnes de même largeur.

```css
.cartes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)); /* 3 colonnes égales */
  gap: 1.5rem;                                      /* espace entre les cartes */
}

@media (max-width: 860px) {
  .cartes {
    grid-template-columns: minmax(0, 1fr);          /* 1 seule colonne */
  }
}
```

- `1fr` = « une part de la place disponible ». `repeat(3, 1fr)` = trois parts égales.
- `minmax(0, 1fr)` : pareil, mais empêche un mot très long d'élargir une colonne.

Utilisé dans : Servicescards, BlocTexteImage, Actualites, Footer. Galerie et Etapes restent surtout en flexbox (grid seulement pour quelques détails).

---

## 4. L'apparition au défilement : `data-apparition` au lieu d'AOS

AOS (bibliothèque JavaScript) a été retiré. À la place, un léger glissement vers le haut en CSS pur,
à la fin de `global.css`. Pour faire apparaître un élément au défilement, il suffit d'ajouter l'attribut :

```astro
<div data-apparition>…</div>
```

- Aucun JavaScript, rien à installer.
- Les navigateurs qui ne savent pas faire (anciens Safari, Firefox pour l'instant) affichent
  simplement le contenu, sans animation. Rien ne reste caché.
- Si le visiteur a demandé « réduire les animations » dans son système, pas d'animation non plus.
- Pas de fondu (opacité) : un texte à moitié transparent fait échouer les tests de contraste
  (Lighthouse, PageSpeed), qui analysent la page sans la faire défiler. Le texte reste donc opaque.

Attention : `html` et `body` sont en `overflow-x: clip` (et pas `hidden`). Avec `hidden`,
l'animation ne se déclenche plus. Un commentaire le rappelle dans `global.css`.

---

## 5. Les « slots » nommés (composant Hero)

Un slot, c'est un emplacement dans un composant que la page remplit avec son propre contenu.
Le modèle utilisait déjà le slot par défaut (`<slot />`). Le Hero en a deux de plus, **nommés** :

```astro
<!-- Dans Hero.astro -->
<slot name="avant-titre" />          <!-- ce qui va au-dessus du H1 -->
<h1>{Astro.slots.has('titre') ? <slot name="titre" /> : titre}</h1>
```

```astro
<!-- Dans une page -->
<Hero titre="Location de vélos à Saint-Brieuc" …>
  <Image slot="avant-titre" src={logoActivite} alt="Nom de l'activité" … />
  <Fragment slot="titre">Location de vélos à <span class="insecable">Saint-Brieuc</span></Fragment>
  <p>Texte d'introduction (slot par défaut)</p>
</Hero>
```

- `slot="avant-titre"` : le logo est placé au-dessus du titre.
- `slot="titre"` : remplace le texte du H1 quand on a besoin de balises dedans
  (ici `.insecable`, qui empêche « Saint-Brieuc » d'être coupé en fin de ligne).
- `Astro.slots.has('titre')` : « la page a-t-elle rempli ce slot ? » Sinon, on affiche la
  prop `titre`, comme avant. Les autres pages n'ont donc rien à changer.

---

## 6. Petites classes utilitaires (dans `global.css`)

| Classe | Rôle |
| :-- | :-- |
| `.bouton-fonce` | Bouton plein (déjà dans le modèle) |
| `.bouton-clair` | Bouton en contour, pour une action secondaire à côté d'un bouton plein |
| `.insecable` | Empêche un groupe de mots d'être coupé en fin de ligne |
| `.sr-only` | Texte invisible à l'écran mais lu par les lecteurs d'écran (ex. « (nouvel onglet) ») |

---

## 7. Liens qui ouvrent un nouvel onglet

Dans Hero, BlocTexteImage et quelques pages, une petite fonction détecte les liens vers un
autre site :

```ts
const externe = (href?: string) => !!href && /^https?:\/\//.test(href);
```

« Le lien commence-t-il par `http://` ou `https://` ? » Si oui, le lien reçoit
`target="_blank"` (nouvel onglet), `rel="noopener noreferrer"` (sécurité : le site ouvert ne
peut pas agir sur notre page) et le texte caché « (nouvel onglet) » pour les lecteurs d'écran.

---

## 8. Le premier écran (Hero) : règles d'expérience utilisateur

Le premier écran décide si le visiteur reste. Ces règles viennent d'une comparaison avec
le site de l'hôtel Sedrez (Redon) : lui sait faire ressentir avec une grande photo, nos
sites savent dire clairement quoi et où. Le bon Hero fait les deux.

1. **Dire quoi et où dans le H1.** Le métier et la zone géographique, avec les mots que
   tapent les clients (« Terrassement et maçonnerie à Redon »). Pas de « Bienvenue chez… » :
   c'est vide pour le visiteur comme pour Google.
2. **Montrer le vrai.** Une vraie photo du client, de son lieu ou de son travail, visible
   dès le premier écran, **aussi sur mobile**. Pas de motif décoratif, pas de photo de banque
   d'images. Si les photos manquent, les demander (voir `CONTENU-A-VALIDER.md`).
3. **Une seule idée par écran.** Titre + une ou deux phrases au plus avant le bouton.
   Le reste du texte descend juste sous le Hero : il n'est pas perdu, il est mieux placé.
4. **Bouton principal visible sans défiler**, sur ordinateur (fenêtre de 1366 × 768) comme
   sur mobile (390 × 844). Si le titre fait plus de trois lignes, le raccourcir ou réduire
   le texte, plutôt que de laisser le bouton sous la ligne de flottaison.
5. **Un bouton dit ce qui se passe quand on clique** : « Appeler le 02 99… »,
   « Prendre rendez-vous », « Demander un devis ». Une formule plus chaleureuse
   (« Faisons ensemble le premier pas ») peut aller en accroche au-dessus, pas dans le bouton.
   Un seul bouton plein (`.bouton-fonce`) ; une action secondaire éventuelle en `.bouton-clair`.
6. **L'action principale reste accessible** pendant tout le défilement : bouton téléphone
   ou contact dans l'en-tête sur mobile (déjà dans le modèle), ou bouton collé en bas
   de l'écran.
7. **Une information utile et datée a sa place en haut** (bandeau : congés, prochaines
   dates, nouveauté), mais une seule, courte, et modifiable par le client dans le CMS.

**Vérification avant livraison** : capture du premier écran en 1366 × 768 et en 390 × 844.
Sur chacune, on doit voir sans défiler : le H1, une vraie image, le bouton principal.

> À améliorer dans le modèle : sur mobile, l'image du Hero passe sous les boutons et sort du
> premier écran (règle 2).

---

## Ajouter une carte dans Servicescards (exemple complet)

Voir `src/pages/composants.astro`. Chaque carte :

```ts
import photo from '../images/galerie-02.webp';   // en haut du fichier

const cartes = [
  {
    image: photo,
    imageAlt: "",                        // vide : le titre de la carte décrit déjà le lien
    titre: "Service 1",
    texte: "Courte description du service.",
    lien: withBase('service-1'),         // page de destination
    action: "Découvrir le service 1",    // texte du lien en bas de carte
  },
  // …
];
```

```astro
<Servicescards titre="Nos services" cartes={cartes} />
```

La grille fait 3 colonnes, puis 1 colonne sous 860 px. Avec 2 ou 4 cartes, adapter
`grid-template-columns` dans `Servicescards.astro` (`repeat(2, …)` ou `repeat(4, …)`)
pour éviter une carte seule sur sa ligne.

---

## Composants d'arguments et d'avis

Exemples complets dans `src/pages/composants.astro`.

- **Atouts** : grille d'arguments, petite icône dans un rond à gauche, titre et phrase à droite.
  Les icônes sont des SVG en trait (lucide.dev, licence ISC) rangés dans `src/icons`, importés
  en texte : `import route from '../icons/route.svg?raw';`. Le trait prend `--color-marque`.
  Options : `colonnes` (2, 3 ou 4 sur grand écran), `fond`, `intro`.
- **Etapes** : liste numérotée. Le texte d'une étape accepte du HTML (`<strong>`, liens).
  `fond={false}` pour un fond clair.
- **Avis** : plusieurs avis en cartes. Par avis, en option : `fonction`, `image` (logo ou
  capture du site), `lien` (site de la personne, ouvert dans un nouvel onglet),
  `etoiles: 0` pour un témoignage sans étoiles.
- **AvisUnique** : un seul avis mis en avant, grande citation centrée, nom et fonction,
  logo facultatif avec lien.

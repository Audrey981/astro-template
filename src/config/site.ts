// src/config/site.ts
// ─────────────────────────────────────────────────────────────
// Fichier unique à personnaliser pour chaque nouveau projet.
// Toutes les valeurs « À COMPLÉTER » doivent être remplacées.
// ─────────────────────────────────────────────────────────────

/** Hébergeurs déjà utilisés : choisir dans `hebergeur` plus bas.
 *  Vérifier les coordonnées sur le site de l'hébergeur avant mise en ligne. */
export const hebergeurs = {
  githubPages: {
    nom: "GitHub, Inc.",
    adresse: "88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis",
    site: "https://pages.github.com",
  },
  ovh: {
    nom: "OVH SAS",
    adresse: "2 rue Kellermann, 59100 Roubaix, France",
    site: "https://www.ovhcloud.com",
  },
  amen: {
    nom: "À COMPLÉTER (raison sociale d'Amen)",
    adresse: "À COMPLÉTER (voir les mentions légales d'amen.fr)",
    site: "https://www.amen.fr",
  },
} as const;

export const siteConfig = {
  // Identité
  name: "Nom de l'entreprise",
  tagline: "Activité principale, en quelques mots",
  description:
    "Description du site en une ou deux phrases (150 à 160 caractères) : activité, zone géographique, ce qui distingue l'entreprise.",
  // Domaine définitif, sans « / » final. Sert aux liens canoniques, au plan du site et au robots.txt.
  url: "https://www.exemple.fr",
  defaultOgImage: "/og-image.jpg", // image de partage (1200 × 630), dans public/
  themeColor: "#d8edf6",
  langue: "fr-FR",

  // Coordonnées (laisser une chaîne vide pour masquer un champ)
  telephone: "+33600000000",
  telephoneAffiche: "06 00 00 00 00",
  email: "contact@exemple.fr",
  facebook: "",
  instagram: "",
  adresse: {
    rue: "",
    ville: "Ville",
    codePostal: "00000",
    pays: "FR",
  },
  // Lien vers la fiche Google de l'entreprise (bouton « Partager » de la fiche) :
  // s'ouvre dans un nouvel onglet, rien n'est chargé sur le site
  carteUrl: "",
  geo: null as null | { latitude: number; longitude: number },
  horaires: {
    jours: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    ouverture: "08:00",
    fermeture: "18:00",
  },
  // Horaires en clair (pied de page) ; chaîne vide pour masquer
  horairesAffiches: "Du lundi au vendredi, de 8 h à 18 h",
  // Zone d'intervention (données structurées des pages de service)
  zoneIntervention: ["Département 1", "Département 2"],

  // Navigation principale (en-tête, menu mobile, pied de page). Chemins sans le préfixe de base.
  // « court » : intitulé raccourci pour le menu horizontal de l'en-tête (le menu mobile et le pied
  //   de page gardent le label complet). « accent: true » : lien mis en avant (pastille).
  // « Accueil » n'apparaît pas dans le menu de l'en-tête : le logo ramène à l'accueil.
  navigation: [
    { label: "Accueil", href: "" },
    { label: "À propos", href: "apropos" },
    { label: "Contact", href: "contact" },
  ] as { label: string; href: string; court?: string; accent?: boolean; external?: boolean }[],

  // Pages légales en plus de mentions légales et confidentialité (pied de page), ex. :
  //   { label: "CGV", href: "cgv" }   (gabarit : src/components/Cgv.astro, exemple : src/pages/cgv.astro)
  pagesLegales: [
    { label: "CGV", href: "cgv" },
  ] as { label: string; href: string }[],

  // Mentions légales
  legal: {
    raisonSociale: "À COMPLÉTER",
    formeJuridique: "À COMPLÉTER (EI, SARL, SAS…)",
    siret: "À COMPLÉTER",
    tvaIntra: "", // n° de TVA intracommunautaire, si l'entreprise en a un
    adresseSiege: "À COMPLÉTER",
    directeurPublication: "À COMPLÉTER",
    identiteGraphique: "", // ex. « Prénom Nom, utilisée avec autorisation »
  },
  hebergeur: hebergeurs.githubPages as { nom: string; adresse: string; site: string },

  // Crédits affichés dans le pied de page
  creditsPhotos: null as null | { nom: string; url?: string },
  createur: { nom: "Pas à page", url: "https://pasapage.fr" },
};

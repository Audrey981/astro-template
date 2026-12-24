// Vérifie le site construit (dist/) avant la mise en ligne : la partie automatisable de la
// liste de contrôle SEO. À lancer après `npm run build` : `npm run check-seo`.
// Ne remplace pas la Search Console ni le test des résultats enrichis de Google (voir README).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const siteConfig = readFileSync('src/config/site.ts', 'utf8');
const urlSite = (siteConfig.match(/url:\s*"([^"]+)"/) || [])[1]?.replace(/\/+$/, '');
const preprod = process.env.PUBLIC_NOINDEX === 'true';

const erreurs = [];
const avertissements = [];
const err = (page, msg) => erreurs.push(`${page} : ${msg}`);
const avert = (page, msg) => avertissements.push(`${page} : ${msg}`);

if (!existsSync(dist)) {
  console.error('Dossier dist/ absent : lancer d\'abord `npm run build`.');
  process.exit(1);
}
if (!urlSite || /exemple\.fr/.test(urlSite)) avert('site.ts', `adresse du site encore générique (${urlSite}) : la renseigner avant la mise en ligne`);

const attr = (balise, nom) => (balise.match(new RegExp(`\\s${nom}="([^"]*)"`, 'i')) || [])[1];
// Toutes les pages, y compris celles rangées en dossiers (format « dossier/index.html »).
const pages = readdirSync(dist, { recursive: true })
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.replace(/\\/g, '/'));
const nomCourt = (f) => f === 'index.html' ? f : f.replace(/\/index\.html$/, '.html');
const titres = new Map();
const descriptions = new Map();

for (const page of pages) {
  const html = readFileSync(join(dist, page), 'utf8');
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  const noindex = /noindex/.test(robots);

  if (/localhost|127\.0\.0\.1/.test(html)) err(page, 'adresse « localhost » trouvée');

  // Indexation
  if (noindex && !preprod && !['404.html', 'composants.html'].includes(nomCourt(page))) err(page, 'noindex sur une page qui devrait être indexée');
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (!noindex) {
    if (!canon) err(page, 'balise canonique absente');
    else if (urlSite && !canon.startsWith(urlSite)) err(page, `canonique hors du domaine (${canon})`);
  }

  // Balises et contenu
  const titre = (html.match(/<title>([^<]*)<\/title>/) || [])[1]?.trim();
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1]?.trim();
  if (!titre) err(page, 'balise <title> absente');
  if (!desc) err(page, 'meta description absente');
  if (!noindex) {
    if (titre) titres.set(titre, [...(titres.get(titre) || []), page]);
    if (desc) descriptions.set(desc, [...(descriptions.get(desc) || []), page]);
    if (desc && (desc.length < 70 || desc.length > 170)) avert(page, `meta description de ${desc.length} caractères (idéal : 120 à 160)`);
  }
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (!noindex && h1 !== 1) err(page, `${h1} titre(s) H1 (il en faut un seul)`);
  if (/\[(Provisoire|Texte provisoire|À compléter|Exemple)/i.test(html) && !noindex) avert(page, 'texte provisoire encore présent');

  // Images : texte alternatif et dimensions (sauf l'image vide de l'agrandissement de la galerie)
  for (const img of html.match(/<img\b[^>]*>/g) || []) {
    const src = attr(img, 'src') || '';
    if (!src) continue;
    // alt vide (« alt » seul) accepté : image décorative ou déjà décrite par un titre
    if (!/\salt(=|[\s/>])/i.test(img)) err(page, `image sans attribut alt (${src.slice(-40)})`);
    if (!attr(img, 'width') || !attr(img, 'height')) err(page, `image sans dimensions (${src.slice(-40)})`);
  }

  // Données structurées dans leur balise, JSON valide
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  ld.forEach((json, i) => { try { JSON.parse(json); } catch { err(page, `données structurées n° ${i + 1} : JSON invalide`); } });
  const horsScript = html.replace(/<script[\s\S]*?<\/script>/g, '');
  if (/"@context"\s*:/.test(horsScript)) err(page, 'données structurées hors d\'une balise <script type="application/ld+json">');

  // Open Graph
  for (const og of ['og:title', 'og:description', 'og:image', 'og:url']) {
    if (!html.includes(`property="${og}"`)) err(page, `balise ${og} absente`);
  }

  // HTTPS : pas de ressource en http://
  for (const m of html.matchAll(/\s(?:src|href)="(http:\/\/[^"]+)"/g)) err(page, `ressource non sécurisée : ${m[1]}`);

  // HTML sémantique
  for (const balise of ['header', 'nav', 'main', 'footer']) {
    if (!new RegExp(`<${balise}[\\s>]`).test(html)) avert(page, `pas de balise <${balise}>`);
  }
}

for (const [t, p] of titres) if (p.length > 1) err(p.join(', '), `même <title> : « ${t} »`);
for (const [d, p] of descriptions) if (p.length > 1) err(p.join(', '), 'même meta description');

// Plan du site et robots.txt
const sitemaps = readdirSync(dist).filter((f) => /^sitemap.*\.xml$/.test(f));
if (!sitemaps.length) err('sitemap', 'plan du site absent');
for (const f of sitemaps) {
  const xml = readFileSync(join(dist, f), 'utf8');
  for (const [, loc] of xml.matchAll(/<loc>([^<]*)<\/loc>/g)) {
    if (/localhost/.test(loc)) err(f, `adresse localhost : ${loc}`);
    else if (urlSite && !loc.startsWith(urlSite)) err(f, `adresse hors du domaine : ${loc}`);
    if (/\/(404|composants)$/.test(loc)) err(f, `page non indexable dans le plan du site : ${loc}`);
  }
}
const robotsTxt = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (!robotsTxt) err('robots.txt', 'absent');
else {
  if (/^Disallow:\s*\/\s*$/m.test(robotsTxt) && !preprod) err('robots.txt', 'bloque tout le site (Disallow: /)');
  if (!/Sitemap:\s*https:\/\//.test(robotsTxt)) err('robots.txt', 'ne mentionne pas le plan du site');
}

// Résultat
if (avertissements.length) {
  console.log(`\n${avertissements.length} point(s) à vérifier :`);
  avertissements.forEach((a) => console.log(`  ⚠ ${a}`));
}
if (erreurs.length) {
  console.error(`\n✗ ${erreurs.length} erreur(s) :`);
  erreurs.forEach((e) => console.error(`  ✗ ${e}`));
  process.exit(1);
}
console.log(`\n✓ ${pages.length} pages vérifiées : canoniques et plan du site sur ${urlSite}, un H1 par page, titres et descriptions uniques, images avec alt et dimensions, données structurées et Open Graph valides, aucun localhost.`);

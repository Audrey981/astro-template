// Vérifie le site compilé (dist/) :
//  1. aucune ressource (script, style, image, police…) chargée depuis un autre site ;
//  2. aucun script inline (bloqué par la politique de sécurité « script-src 'self' ») ;
//  3. aucun mot-clé de traceur ou de cookie connu.
// Usage : npm run build && npm run check-externes
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const DIST = 'dist';
const fichiers = [];
(function parcourir(dossier) {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) parcourir(chemin);
    else fichiers.push(chemin);
  }
})(DIST);

const problemes = [];
const externe = /^(https?:)?\/\//i;
const traceurs = /google-analytics|googletagmanager|gtag\(|matomo|plausible|umami|hotjar|clarity\.ms|facebook\.net|fbq\(|document\.cookie|web3forms|fonts\.googleapis|fonts\.gstatic|unpkg\.com|jsdelivr|cdnjs/i;

for (const f of fichiers) {
  const ext = extname(f);
  if (!['.html', '.css', '.js', '.xml', '.txt', '.webmanifest'].includes(ext)) continue;
  const texte = readFileSync(f, 'utf8');

  if (ext === '.html') {
    // ressources chargées automatiquement par le navigateur
    const motifs = [
      /<(?:script|img|iframe|source|audio|video|embed|track)\b[^>]*\bsrc=["']([^"']+)/gi,
      /<link\b(?=[^>]*\brel=["'](?:stylesheet|preload|modulepreload|icon|apple-touch-icon|manifest|prefetch|preconnect|dns-prefetch)["'])[^>]*\bhref=["']([^"']+)/gi,
      /\bsrcset=["']([^"']+)/gi,
      /url\(\s*["']?([^"')]+)/gi,
      /<form\b[^>]*\baction=["']([^"']+)/gi
    ];
    for (const m of motifs) for (const r of texte.matchAll(m))
      if (externe.test(r[1].trim())) problemes.push(`${f} : ressource externe ${r[1]}`);

    for (const r of texte.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = r[1];
      if (/type=["']application\/ld\+json["']/i.test(attrs)) continue;
      if (/\bsrc=/i.test(attrs)) continue;
      if (r[2].trim()) problemes.push(`${f} : script inline (${r[2].trim().slice(0, 60)}…)`);
    }
  }
  if (ext === '.css') {
    for (const r of texte.matchAll(/url\(\s*["']?([^"')]+)/gi))
      if (externe.test(r[1].trim())) problemes.push(`${f} : ressource externe ${r[1]}`);
    for (const r of texte.matchAll(/@import\s+(?:url\()?["']?([^"');]+)/gi))
      if (externe.test(r[1].trim())) problemes.push(`${f} : @import externe ${r[1]}`);
  }
  const t = texte.match(traceurs);
  if (t) problemes.push(`${f} : mot-clé suspect « ${t[0]} »`);
}

if (problemes.length) {
  console.error(`✗ ${problemes.length} problème(s) :\n` + problemes.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`✓ ${fichiers.length} fichiers vérifiés : aucune ressource externe, aucun script inline, aucun traceur.`);

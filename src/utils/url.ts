// Construit un lien interne qui fonctionne avec ou sans préfixe de base
// (ex. « /mon-depot » sur GitHub Pages, « / » chez OVH ou Amen).
export function withBase(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  if (!clean) return base || '/';
  return `${base}/${clean}`;
}

// URL absolue sur le domaine définitif (liens canoniques, Open Graph, JSON-LD).
export function absoluteUrl(siteUrl: string, path = ''): string {
  if (/^https?:\/\//.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  return clean ? `${siteUrl.replace(/\/+$/, '')}/${clean}` : siteUrl.replace(/\/+$/, '');
}

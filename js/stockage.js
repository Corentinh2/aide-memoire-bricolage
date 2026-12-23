// Données personnelles : uniquement sur le téléphone (localStorage).
const P = 'amb:';
const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(P + cle)) ?? defaut; } catch { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(P + cle, JSON.stringify(v)); return true; } catch { return false; } };
const liste = cle => { const v = lire(cle, []); return Array.isArray(v) ? v : []; };

export const favoris = () => liste('favoris');
export const estFavori = id => favoris().includes(id);
export function basculerFavori(id) {
  const f = favoris(); ecrire('favoris', f.includes(id) ? f.filter(x => x !== id) : [id, ...f]); return !f.includes(id);
}
export const recents = () => liste('recents');
export const ajouterRecent = id => ecrire('recents', [id, ...recents().filter(x => x !== id)].slice(0, 8));

export const coches = id => liste('panier:' + id);
export const enregistrerCoches = (id, l) => ecrire('panier:' + id, l);

export const notes = () => lire('notes', {}) || {};
export const note = id => notes()[id]?.texte || '';
export function enregistrerNote(id, texte) {
  const n = notes();
  if (texte.trim()) n[id] = { texte, date: new Date().toISOString() }; else delete n[id];
  return ecrire('notes', n);
}
export const theme = () => { try { return localStorage.getItem(P + 'theme') || ''; } catch { return ''; } };
export function changerTheme(t) {
  try { t ? localStorage.setItem(P + 'theme', t) : localStorage.removeItem(P + 'theme'); } catch { /* stockage bloqué */ }
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
}

export const exporter = () => JSON.stringify({ application: 'aide-memoire-bricolage', version: 1, exporteLe: new Date().toISOString(), favoris: favoris(), notes: notes() }, null, 2);

// Import sans perte : une note différente est ajoutée à la suite de celle du téléphone.
export function importer(texte) {
  const d = JSON.parse(texte);
  if (d?.application !== 'aide-memoire-bricolage' || !d.notes || typeof d.notes !== 'object') throw new Error('format');
  const n = notes(); let total = 0;
  for (const [id, x] of Object.entries(d.notes)) {
    if (!/^[a-z0-9-]+$/.test(id) || typeof x?.texte !== 'string' || !x.texte.trim()) continue;
    const ici = n[id]?.texte;
    if (ici?.includes(x.texte)) continue;
    n[id] = { texte: ici && !x.texte.includes(ici) ? ici + '\n\n' + x.texte : x.texte, date: new Date().toISOString() }; total++;
  }
  const f = Array.isArray(d.favoris) ? d.favoris.filter(x => typeof x === 'string') : [];
  if (!ecrire('notes', n) || !ecrire('favoris', [...new Set([...favoris(), ...f])])) throw new Error('stockage');
  return total;
}

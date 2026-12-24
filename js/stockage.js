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
// Questions sans réponse : { id, texte, date, faite }.
export const questions = () => liste('questions').filter(q => q && typeof q.texte === 'string');
export function ajouterQuestion(texte) {
  const t = texte.trim().slice(0, 500); if (!t) return false;
  return ecrire('questions', [{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), texte: t, date: new Date().toISOString(), faite: false }, ...questions()]);
}
export const basculerQuestion = id => ecrire('questions', questions().map(q => q.id === id ? { ...q, faite: !q.faite } : q));
export const supprimerQuestion = id => ecrire('questions', questions().filter(q => q.id !== id));
export const carnet = () => { const c = lire('carnet', ''); return typeof c === 'string' ? c : ''; };
export const enregistrerCarnet = t => ecrire('carnet', t);
export const nouveauteVue = () => lire('nouveaute', '');
export const marquerNouveaute = id => ecrire('nouveaute', id);

export const departement = () => { const d = lire('departement', ''); return /^\d\d$/.test(d) ? d : ''; };
export const enregistrerDepartement = d => ecrire('departement', d);

// Échelle de la règle : pixels par millimètre, propre à cet écran.
export const echelle = () => { const e = lire('echelle', null); return e?.px > 2 && e.px < 20 ? e : null; };
export const enregistrerEchelle = e => ecrire('echelle', e);

export const theme = () => { try { return localStorage.getItem(P + 'theme') || ''; } catch { return ''; } };
export function changerTheme(t) {
  try { t ? localStorage.setItem(P + 'theme', t) : localStorage.removeItem(P + 'theme'); } catch { /* stockage bloqué */ }
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
}

export const exporter = () => JSON.stringify({ application: 'aide-memoire-bricolage', version: 1, exporteLe: new Date().toISOString(), favoris: favoris(), notes: notes(), questions: questions(), carnet: carnet() }, null, 2);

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
  const q = questions(), connues = new Set(q.map(x => x.texte));
  const ajout = (Array.isArray(d.questions) ? d.questions : []).filter(x => typeof x?.texte === 'string' && x.texte.trim() && !connues.has(x.texte))
    .map((x, i) => ({ id: Date.now().toString(36) + i, texte: x.texte.slice(0, 500), date: isNaN(Date.parse(x.date)) ? new Date().toISOString() : x.date, faite: !!x.faite }));
  const c = carnet(), venu = typeof d.carnet === 'string' ? d.carnet : '';
  const nouveauCarnet = !venu.trim() || c.includes(venu) ? c : c && !venu.includes(c) ? c + '\n\n' + venu : venu;
  total += ajout.length + (nouveauCarnet !== c ? 1 : 0);
  if (!ecrire('questions', [...q, ...ajout]) || !ecrire('carnet', nouveauCarnet)) throw new Error('stockage');
  const f = Array.isArray(d.favoris) ? d.favoris.filter(x => typeof x === 'string') : [];
  if (!ecrire('notes', n) || !ecrire('favoris', [...new Set([...favoris(), ...f])])) throw new Error('stockage');
  return total;
}

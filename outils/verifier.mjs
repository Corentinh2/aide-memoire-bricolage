// Contrôle des fiches avant publication : node outils/verifier.mjs
import { readFileSync, readdirSync } from 'node:fs';
const base = new URL('../', import.meta.url);
const lire = f => readFileSync(new URL(f, base), 'utf8');
const erreurs = [], aVerifier = [], ids = new Set();
const { rayons, avertissements } = JSON.parse(lire('data/rayons.json'));
const CHAMPS = ['id', 'titre', 'sousCategorie', 'motsCles', 'synonymes', 'reponse', 'questionsClient', 'solution', 'regles', 'complements', 'erreurs', 'professionnel', 'faq', 'sources', 'verifieLe'];
let total = 0;

for (const r of rayons) {
  let fiches;
  try { fiches = JSON.parse(lire(`data/${r.id}.json`)).fiches; } catch (e) { erreurs.push(`data/${r.id}.json illisible : ${e.message}`); continue; }
  for (const f of fiches) {
    total++;
    const ou = `${r.id} / ${f.id || f.titre || '?'}`, err = m => erreurs.push(`${ou} : ${m}`);
    const manquants = CHAMPS.filter(c => f[c] === undefined || f[c] === '');
    if (manquants.length) { err('champs manquants : ' + manquants.join(', ')); continue; }
    if (!/^[a-z0-9-]+$/.test(f.id)) err('id : minuscules, chiffres et tirets seulement');
    if (ids.has(f.id)) err('id déjà utilisé'); ids.add(f.id);
    if (!r.sousCategories.some(s => s.id === f.sousCategorie)) err(`sous-catégorie inconnue « ${f.sousCategorie} »`);
    if (f.avertissement && !avertissements[f.avertissement]) err(`avertissement inconnu « ${f.avertissement} »`);
    if ((f.reponse.match(/[.!?](\s|$)/g) || []).length > 2) err('la réponse dépasse 2 phrases');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.verifieLe)) err('verifieLe : format AAAA-MM-JJ');
    const connues = new Set(f.sources.map(s => s.id)), citees = new Set();
    for (const s of f.sources) if (!/^https:\/\//.test(s.url || '') || !s.titre || !s.editeur || !/^\d{4}-\d{2}-\d{2}$/.test(s.consulteLe || '')) err(`source ${s.id} incomplète`);
    const visiter = v => {
      if (Array.isArray(v)) return v.forEach(visiter);
      if (!v || typeof v !== 'object') return;
      for (const s of [...(v.sources || []), ...(v.reponseSources || [])]) if (typeof s === 'string') { citees.add(s); if (!connues.has(s)) err(`source inconnue « ${s} »`); }
      if (v.aVerifier) aVerifier.push(`${ou} : ${v.texte || v.q}`);
      Object.values(v).forEach(visiter);
    };
    visiter(f);
    if (f.reponseAVerifier) aVerifier.push(`${ou} : réponse principale`);
    for (const c of ['obligatoire', 'norme']) for (const x of f.regles[c] || []) if (!x.sources?.length && !x.aVerifier) err(`règle « ${c} » sans source ni aVerifier : ${x.texte || x}`);
    if (/\d/.test(f.reponse) && !f.reponseSources?.length) err('réponse chiffrée sans reponseSources');
    for (const x of [...f.faq, f.solution.courante, ...(f.solution.alternatives || [])]) if (/\d/.test(x.r || x.texte) && !x.sources?.length && !x.aVerifier) err(`chiffre sans source : ${x.r || x.texte}`);
    connues.forEach(s => { if (!citees.has(s)) err(`source ${s} jamais citée`); });
  }
}
// Pages « Quoi demander au client » et « Panier complet » : chaque lien doit mener à une fiche.
const lien = (id, ou) => { if (!ids.has(id)) erreurs.push(`${ou} : fiche inconnue « ${id} »`); };
const arbre = (n, ou) => { if (n.fiche) return lien(n.fiche, ou); if (!n.q || !n.choix?.length) return erreurs.push(`${ou} : question ou choix manquant`); n.choix.forEach(c => arbre(c, `${ou} › ${c.t}`)); };
const { situations } = JSON.parse(lire('data/situations.json')), { paniers } = JSON.parse(lire('data/paniers.json'));
situations.forEach(s => arbre(s, `situations / ${s.titre}`));
paniers.forEach(p => p.fiches.forEach(f => lien(f, `paniers / ${p.titre}`)));

const sw = lire('sw.js');
for (const d of ['css', 'js', 'data', 'icones']) for (const n of readdirSync(new URL(d + '/', base))) if (!sw.includes(`'${d}/${n}'`)) erreurs.push(`sw.js : ${d}/${n} absent de la liste FICHIERS`);

console.log(`${total} fiche(s) contrôlée(s).`);
if (aVerifier.length) console.log(`\nÀ VÉRIFIER (${aVerifier.length}) :\n- ` + aVerifier.join('\n- '));
if (erreurs.length) { console.error(`\nERREURS (${erreurs.length}) :\n- ` + erreurs.join('\n- ')); process.exit(1); }
console.log('\nAucune erreur.');

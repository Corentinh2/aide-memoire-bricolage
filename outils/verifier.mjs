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

// Repères, liens « Voir aussi » et nouveautés.
const rep = JSON.parse(lire('data/reperes.json')), li = JSON.parse(lire('data/liens.json')), nv = JSON.parse(lire('data/nouveautes.json')).nouveautes;
const pages = new Set();
for (const x of [...rep.tableaux, ...rep.comparatifs, ...rep.schemas]) {
  const ou = `repères / ${x.titre}`;
  if (pages.has(x.id)) erreurs.push(`${ou} : id déjà utilisé`); pages.add(x.id);
  if (!x.fiches?.length) erreurs.push(`${ou} : aucune fiche, donc aucune source`); x.fiches?.forEach(f => lien(f, ou));
  x.lignes?.forEach(l => { if (l.length !== x.colonnes.length) erreurs.push(`${ou} : ligne « ${l[0]} » incomplète`); });
}
rep.dictionnaire.forEach(m => { lien(m.fiche, `dictionnaire / ${m.nom}`); if (!m.dit?.length) erreurs.push(`dictionnaire / ${m.nom} : « dit » vide`); });
for (const id of ids) if (!li.voirAussi[id]?.length) erreurs.push(`data/liens.json : « ${id} » sans « voir aussi »`);
for (const [id, l] of Object.entries(li.voirAussi)) { lien(id, 'liens'); l.forEach(x => { lien(x, `liens / ${id}`); if (x === id) erreurs.push(`liens / ${id} : pointe vers elle-même`); }); }
Object.entries(li.calculs).forEach(([c, l]) => l.forEach(x => lien(x, `liens / calcul ${c}`)));
nv.forEach((n, i) => { if (!n.id || !n.titre || !n.points?.length || !/^\d{4}-\d{2}-\d{2}$/.test(n.date)) erreurs.push(`nouveautés : entrée ${i + 1} incomplète`); n.fiches?.forEach(f => lien(f, 'nouveautés')); });

// Urgence : numéros valides, gestes présents, et mêmes numéros que la fiche source.
const ur = JSON.parse(lire('data/urgence.json')); lien(ur.fiche, 'urgence');
const source = rayons.flatMap(r => JSON.parse(lire(`data/${r.id}.json`)).fiches).find(f => f.id === ur.fiche), texteSource = JSON.stringify(source || '');
for (const a of [...ur.numeros, ...ur.cas.flatMap(k => k.appels)]) if (!/^[\d ]+$/.test(a.numero) || !new RegExp(`(^|\\D)${a.numero}(\\D|$)`).test(texteSource)) erreurs.push(`urgence : numéro « ${a.numero} » absent de la fiche ${ur.fiche}`);
for (const k of ur.cas) if (!k.gestes?.length || !k.jamais) erreurs.push(`urgence / ${k.titre} : gestes ou « jamais » manquant`);

// Pièces à reconnaître et pas à pas : un dessin par pièce et par étape, une fiche pour chacun.
const { PIECES } = await import('../js/pieces.js'), { SCENES } = await import('../js/etapes.js'), vues = new Set();
for (const f of JSON.parse(lire('data/pieces.json')).familles) { if (!PIECES[f.image]) erreurs.push(`pièces / ${f.titre} : image inconnue`);
  for (const x of f.pieces) { lien(x.fiche, `pièces / ${x.nom}`); if (!PIECES[x.id]) erreurs.push(`pièces / ${x.nom} : dessin manquant`); if (vues.has(x.id)) erreurs.push(`pièces / ${x.id} : id déjà utilisé`); vues.add(x.id); if (!x.signe || !x.pour) erreurs.push(`pièces / ${x.nom} : texte manquant`); } }
for (const g of JSON.parse(lire('data/etapes.json')).guides) { lien(g.fiche, `pas à pas / ${g.titre}`); if (SCENES[g.id]?.length !== g.etapes.length) erreurs.push(`pas à pas / ${g.titre} : ${g.etapes.length} étapes pour ${SCENES[g.id]?.length || 0} dessins`); }

// Pannes : chaque réponse mène à une question ou à une cause avec sa fiche.
const branche = (n, ou) => { if (n?.q) { branche(n.oui, ou + ' › oui'); branche(n.non, ou + ' › non'); } else if (!n?.cause || !n.faire?.length) erreurs.push(`${ou} : cause ou geste manquant`); else lien(n.fiche, ou); };
for (const p of JSON.parse(lire('data/pannes.json')).pannes) branche(p.arbre, `pannes / ${p.titre}`);
// Étiquettes : une source ou une fiche pour chacune, et chaque exemple affiché doit être reconnu.
const { lireEtiquette } = await import('../js/etiquettes.js'), eq = JSON.parse(lire('data/etiquettes.json'));
for (const e of eq.entrees) { if (e.fiche) lien(e.fiche, `étiquettes / ${e.sigle}`); if (!e.fiche && !e.sources?.length) erreurs.push(`étiquettes / ${e.sigle} : aucune source`); if (!lireEtiquette(e.sigle, eq).some(x => x.id === e.id)) erreurs.push(`étiquettes / ${e.sigle} : exemple non reconnu`); }
// Langues : chaque phrase et chaque choix traduits partout.
const la = JSON.parse(lire('data/langues.json'));
for (const p of la.phrases) for (const x of [p, ...(p.choix || [])]) for (const l of la.langues) if (!x.t[l.id]) erreurs.push(`langues / ${x.fr} : pas de traduction en ${l.fr}`);

// Décoder, vrai ou faux, compatibilité : textes complets et une fiche derrière chaque réponse.
const vusD = new Set(), unique = (id, ou) => { if (!/^[a-z0-9-]+$/.test(id || '') || vusD.has(ou + id)) erreurs.push(`${ou} : id absent ou déjà utilisé « ${id} »`); vusD.add(ou + id); };
for (const x of JSON.parse(lire('data/decoder.json')).produits) { unique(x.id, 'décoder'); if (!x.regarder || !x.fiches?.length) erreurs.push(`décoder / ${x.titre} : conseil ou fiche manquant`); x.fiches.forEach(f => lien(f, `décoder / ${x.titre}`)); for (const l of x.lignes) if (!l.mot || !l.sens || !l.repere) erreurs.push(`décoder / ${x.titre} : ligne incomplète`); }
for (const g of JSON.parse(lire('data/idees.json')).groupes) for (const x of g.idees) { unique(x.id, 'vrai ou faux'); lien(x.fiche, `vrai ou faux / ${x.dit}`); if (!['vrai', 'faux', 'depend'].includes(x.verdict) || !x.reponse) erreurs.push(`vrai ou faux / ${x.dit} : verdict ou réponse manquant`); }
for (const g of JSON.parse(lire('data/compatibles.json')).groupes) for (const x of g.paires) { lien(x.fiche, `compatible / ${x.a} + ${x.b}`); if (!['oui', 'non', 'condition'].includes(x.verdict) || !x.pourquoi) erreurs.push(`compatible / ${x.a} + ${x.b} : verdict ou raison manquant`); }

const sw = lire('sw.js');
for (const d of ['css', 'js', 'data', 'icones']) for (const n of readdirSync(new URL(d + '/', base))) if (!sw.includes(`'${d}/${n}'`)) erreurs.push(`sw.js : ${d}/${n} absent de la liste FICHIERS`);

console.log(`${total} fiche(s) contrôlée(s).`);
if (aVerifier.length) console.log(`\nÀ VÉRIFIER (${aVerifier.length}) :\n- ` + aVerifier.join('\n- '));
if (erreurs.length) { console.error(`\nERREURS (${erreurs.length}) :\n- ` + erreurs.join('\n- ')); process.exit(1); }
console.log('\nAucune erreur.');

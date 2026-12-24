// Test de la recherche avec des phrases de clients : node outils/tester-recherche.mjs
// « phrase » → fiche attendue parmi les 2 premières. « ? » → aucune fiche ne traite vraiment le sujet.
import { readFileSync } from 'node:fs';
import { creerIndex } from '../js/recherche.js';
const j = n => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), 'utf8'));
const { rayons } = j('rayons'), s = j('synonymes');
const fiches = rayons.flatMap(r => j(r.id).fiches.map(f => ({ ...f, rayon: r.id })));
const chercher = creerIndex(fiches, s.groupes, f => rayons.find(r => r.id === f.rayon).sousCategories.find(c => c.id === f.sousCategorie)?.nom || '', s.expressions);
const CAS = j('../outils/recherches').cas;
let rates = 0;
for (const [phrase, attendu] of Object.entries(CAS)) {
  const l = chercher(phrase), deux = l.slice(0, 2).map(f => f.id);
  const bon = attendu === '?' ? !l.sur : l.sur && deux.some(x => attendu.split('|').includes(x));
  if (!bon) { rates++; console.log(`RATÉ  « ${phrase} » attendu ${attendu}, obtenu ${l.sur ? '' : '(incertain) '}${deux.join(', ') || 'rien'}`); }
}
for (const id of Object.keys(s.expressions)) if (!fiches.some(f => f.id === id)) { rates++; console.log('Fiche inconnue dans les expressions : ' + id); }
console.log(`${Object.keys(CAS).length} recherches, ${rates} ratée(s).`);
process.exit(rates ? 1 : 0);

// Recherche tolérante : accents, pluriels, fautes de frappe, synonymes.
const VIDES = new Set('a au aux avec ce ces combien comment dans de des du elle en est et faire faut il je la le les ma mes mettre mon ne on ou par pas peut peux pour puis puisje quel quelle quelles quels que qui sa se ses son sur un une vos votre y ai as avez avoir c d j l m n qu s t suis etre veux veut voudrai voudrais besoin cherche chercher trouver tout tous toute toutes temp temps plus tres trop bien ca cela chez moi mes client monsieur madame bonjour svp quoi quand sans si alors aussi meme deja encore encor'.split(' '));
// Verbes et mots passe-partout : ils départagent les fiches, sans suffire à en désigner une.
const FAIBLES = new Set('changer brancher poser installer remplacer mettre choisir acheter prendre reparer enlever refaire monter marche marcher fonctionne fonctionner probleme panne vieux vieille nouveau nouvelle neuf bon bonne grand petit type modele kit'.split(' '));

export function normaliser(texte) {
  return String(texte).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/²/g, '2').replace(/(\d)[,.](\d)/g, '$1v$2').replace(/(\d)\s+(a|mm2|mm|ma|w|kw)\b/g, '$1$2')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
const racine = m => m.length > 3 ? m.replace(/[sx]$/, '') : m;
// Les petits mots (« aux », « de ») ne comptent pas dans la note.
const pleins = l => { const p = l.filter(m => !VIDES.has(m)); return p.length ? p : l; };
const mots = t => normaliser(t).split(' ').filter(Boolean).map(racine);

function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let avant = null, ligne = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const suite = [i];
    for (let j = 1; j <= b.length; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      suite[j] = Math.min(ligne[j] + 1, suite[j - 1] + 1, ligne[j - 1] + cout);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) suite[j] = Math.min(suite[j], avant[j - 2] + 1);
    }
    avant = ligne; ligne = suite;
  }
  return ligne[b.length];
}

const textes = v => typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(textes)
  : v && typeof v === 'object' ? Object.entries(v).filter(([c]) => c !== 'sources').flatMap(([, x]) => textes(x)) : [];

// expressions : { idDeFiche: ['phrase de client', …] }. Tous les mots de la phrase doivent être dans la requête.
export function creerIndex(fiches, groupes, nomSousCategorie, expressions = {}) {
  const NEGATIONS = new Set(['plus', 'sans', 'trop']);
  const dits = Object.entries(expressions).flatMap(([id, l]) => l.map(t => ({ id, mots: mots(t).filter(m => !VIDES.has(m) || NEGATIONS.has(m)) })));
  const synonymes = groupes.map(g => g.map(t => mots(t)));
  const index = fiches.map(f => {
    const poids = new Map(); const phrases = [];
    const ajouter = (valeur, p) => textes(valeur).forEach(t => {
      const m = mots(t); phrases.push(' ' + m.join(' ') + ' ');
      m.forEach(x => { if (!VIDES.has(x)) poids.set(x, Math.max(poids.get(x) || 0, p)); });
    });
    ajouter(f.titre, 10); ajouter(f.synonymes, 8); ajouter(f.motsCles, 7); ajouter(nomSousCategorie(f), 4);
    ajouter(f.reponse, 4); ajouter(f.faq, 3); ajouter([f.solution, f.regles, f.questionsClient, f.complements, f.erreurs], 2);
    return { f, poids, phrases: phrases.join('|') };
  });

  const noteMot = (mot, poids) => {
    let note = 0;
    const max = mot.length >= 8 ? 2 : mot.length >= 4 ? 1 : 0;
    for (const [m, p] of poids) {
      if (m === mot) note = Math.max(note, p);
      else if (mot.length >= 2 && m.startsWith(mot)) note = Math.max(note, p * .8);
      else if (max && m.length >= 4 && distance(mot, m, max) <= (m[0] === mot[0] ? max : 1)) note = Math.max(note, p * .5);
    }
    return note;
  };

  return function chercher(requete) {
    const q = mots(requete); if (!q.length) return [];
    // Un groupe de synonymes présent dans la requête remplace les mots qu'il couvre.
    const pris = new Set(); const unites = [];
    synonymes.flatMap(g => g.map(t => ({ t, g }))).sort((a, b) => b.t.length - a.t.length).forEach(({ t, g }) => {
      for (let i = 0; i + t.length <= q.length; i++) {
        const places = t.map((_, k) => i + k);
        if (places.some(k => pris.has(k)) || !t.every((x, k) => x === q[i + k])) continue;
        places.forEach(k => pris.add(k)); unites.push({ mots: t, groupe: g });
      }
    });
    q.forEach((m, i) => { if (!pris.has(i) && !VIDES.has(m)) unites.push({ mots: [m], faible: FAIBLES.has(m) }); });
    const present = m => q.some(x => x === m || (m.length >= 5 && distance(x, m, 1) <= 1));
    const bonus = new Map();
    dits.forEach(d => { if (d.mots.length && d.mots.every(present)) bonus.set(d.id, Math.max(bonus.get(d.id) || 0, 20 + 10 * d.mots.length)); });
    if (!unites.length && !bonus.size) return [];
    const forts = unites.filter(u => !u.faible).length;

    const notes = index.map(({ f, poids, phrases }) => {
      let total = bonus.get(f.id) || 0, trouves = 0, solides = 0;
      unites.forEach(u => {
        const n = pleins(u.mots).map(m => noteMot(m, poids));
        let note = n.every(Boolean) ? n.reduce((a, b) => a + b, 0) / n.length : 0;
        if (u.groupe) u.groupe.forEach(t => { if (phrases.includes(' ' + t.join(' ') + ' ')) note = Math.max(note, 3, .7 * Math.min(...pleins(t).map(m => poids.get(m) || 0))); });
        if (u.faible) { total += note * .2; return; }
        if (note) { trouves++; total += note; if (note >= 5) solides++; }
      });
      // « sur » : la fiche parle vraiment du sujet demandé, pas seulement d'un mot au passage.
      return { f, trouves, total, bonus: bonus.has(f.id), sur: bonus.has(f.id) || (forts > 0 && trouves === forts && solides >= Math.ceil(forts / 2)) };
    }).filter(r => r.bonus || (forts ? r.trouves : r.total));
    const complet = notes.filter(r => r.bonus || (forts && r.trouves === forts));
    const tri = (complet.length ? complet : notes).sort((a, b) => b.bonus - a.bonus || b.trouves - a.trouves || b.total - a.total);
    const resultat = tri.map(r => r.f);
    resultat.sur = tri.some(r => r.sur);
    return resultat;
  };
}

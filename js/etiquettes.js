// Lit ce qui est écrit sur un emballage : IP44, classe II, A2, SDS-plus… Textes et sources dans data/etiquettes.json.
export const nettoyer = t => String(t).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/,/g, '.').replace(/[×*]/g, 'X').replace(/\s+/g, ' ').trim();
export function lireEtiquette(texte, d) {
  const t = nettoyer(texte), vus = []; if (!t) return vus;
  for (const m of t.matchAll(/\bIP ?([0-6X]) ?([0-8X])(?![0-9])/g)) {
    const s = d.ip.solides[m[1]], l = d.ip.liquides[m[2]]; if (!s && !l) continue;
    vus.push({ id: 'ip', sigle: `IP${m[1]}${m[2]}`, titre: 'Protection poussière et eau', dire: [s, l].filter(Boolean).join(' '), detail: d.ip.detail, fiche: d.ip.fiche, sources: d.ip.sources });
  }
  for (const m of t.matchAll(/\bIK ?(0[0-9]|10)\b/g)) vus.push({ id: 'ik', sigle: 'IK' + m[1], titre: 'Résistance aux chocs', dire: +m[1] ? `Résiste à un choc de ${d.ik.joules[+m[1]]}. L'échelle va de 00 à 10.` : 'Aucune protection contre les chocs.', fiche: d.ik.fiche, sources: d.ik.sources });
  for (const e of d.entrees) { let m = null; try { m = t.match(new RegExp(e.motif)); } catch { m = t === nettoyer(e.sigle) ? [t] : null; /* téléphone trop ancien pour ce motif */ } if (m) vus.push({ ...e, dire: e.dire.replace(/\$(\d)/g, (_, n) => (m[n] || '').replace('.', ',')) }); }
  return vus;
}

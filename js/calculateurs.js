// Calculateurs. Les valeurs, hypothèses et sources sont dans data/calculateurs.json.
const verif = '<span class="verif">À VÉRIFIER</span>';

export function puissance(surface, hauteur, niveau) {
  const arrondi = x => Math.ceil(x / 50) * 50;
  return { min: arrondi(surface * hauteur * niveau.min), max: arrondi(surface * hauteur * niveau.max) };
}

export function afficherCalculs(zone, d, esc) {
  const options = l => l.map((x, i) => `<option value="${i}">${esc(x.nom)}</option>`).join('');
  const lien = s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.editeur)} : ${esc(s.titre)}</a></li>`;
  // Les sources suivent le choix fait dans le calculateur (champ « sources » de chaque usage ou mur).
  const sources = (c, choix) => c.sources.filter(s => !choix?.sources || choix.sources.includes(s.id)).map(lien).join('');
  const bas = (c, id) => `<h3>Hypothèses</h3><ul>${c.hypotheses.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
    ${typeof c.aVerifier === 'string' ? `<p>${verif} ${esc(c.aVerifier)}</p>` : ''}
    <h3>Sources</h3><ul class="sources" id="${id}">${sources(c)}</ul>`;
  zone.innerHTML = `<h1>Calculs rapides</h1><p class="doux">Résultats indicatifs : ils ne remplacent ni la notice, ni l'avis d'un professionnel.</p>
  <div class="fiche">
  <details open><summary>Puissance de radiateur</summary><div>
    <label class="champ">Surface de la pièce (m²)<input id="r-s" inputmode="decimal" value="12"></label>
    <label class="champ">Hauteur sous plafond (m)<input id="r-h" inputmode="decimal" value="2,5"></label>
    <label class="champ">Isolation<select id="r-i">${options(d.radiateur.niveaux)}</select></label>
    <div class="resultat" id="r-r" aria-live="polite"></div>${bas(d.radiateur, 'r-src')}</div></details>
  <details><summary>Câble et disjoncteur</summary><div>
    <p class="alerte">Couper le courant avant toute intervention. Tableau : renvoyer vers un électricien.</p>
    <label class="champ">Usage du circuit<select id="c-u">${options(d.cable.usages)}</select></label>
    <div class="resultat" id="c-r" aria-live="polite"></div>${bas(d.cable, 'c-src')}</div></details>
  <details><summary>Choix de cheville</summary><div>
    <label class="champ">Mur<select id="v-m">${options(d.cheville.murs)}</select></label>
    <label class="champ">Charge<select id="v-c">${options(d.cheville.charges)}</select></label>
    <div class="resultat" id="v-r" aria-live="polite"></div>${bas(d.cheville, 'v-src')}</div></details></div>`;
  const $ = id => zone.querySelector('#' + id);
  const nombre = id => parseFloat($(id).value.replace(',', '.'));
  $('r-i').value = '1';
  const calculer = () => {
    const s = nombre('r-s'), h = nombre('r-h'), n = d.radiateur.niveaux[$('r-i').value];
    if (s > 0 && s <= 200 && h >= 1.8 && h <= 6) {
      const p = puissance(s, h, n);
      $('r-r').innerHTML = `<b>${p.min.toLocaleString('fr-FR')} à ${p.max.toLocaleString('fr-FR')} W</b>Résultat indicatif ${n.aVerifier ? verif : ''}`;
    } else $('r-r').textContent = 'Entrer une surface de 1 à 200 m² et une hauteur de 1,8 à 6 m.';
    const u = d.cable.usages[$('c-u').value];
    $('c-r').innerHTML = `<b>${esc(u.section)} · ${esc(u.disjoncteur)}</b>${esc(u.limite)} ${u.aVerifier ? verif : ''}`;
    $('c-src').innerHTML = sources(d.cable, u);
    const c = d.cheville.charges[$('v-c').value];
    $('v-r').innerHTML = `<b>${esc(d.cheville.murs[$('v-m').value][c.id])}</b>Vérifier la charge admise dans la notice.${c.id === 'lourde' ? ' <a href="#/fiche/fixer-charge-lourde">Voir la fiche « Fixer une charge lourde »</a>' : ''}`;
    $('v-src').innerHTML = sources(d.cheville, d.cheville.murs[$('v-m').value]);
  };
  zone.querySelectorAll('input,select').forEach(e => e.addEventListener('input', calculer));
  calculer();
}

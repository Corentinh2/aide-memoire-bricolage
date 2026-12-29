// Calculateurs. Les valeurs, hypothèses et sources sont dans data/calculateurs.json.
const verif = '<span class="verif">À VÉRIFIER</span>';
const fr = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
const pluriel = (n, mot) => `${fr(n)} ${mot}${n > 1 ? 's' : ''}`;

export function puissance(surface, hauteur, niveau) {
  const arrondi = x => Math.ceil(x / 50) * 50;
  return { min: arrondi(surface * hauteur * niveau.min), max: arrondi(surface * hauteur * niveau.max) };
}
// Longueur en m, largeur et profondeur en mm, cartouche en ml. Un joint en triangle fait la moitié du volume.
export function cartouches(longueur, largeur, profondeur, triangle, contenance) {
  const ml = longueur * largeur * profondeur * (triangle ? .5 : 1);
  return { ml, nombre: Math.max(1, Math.ceil(ml * 1.1 / contenance - 1e-9)) };
}
export const enduit = (surface, epaisseur, kg) => Math.ceil(surface * epaisseur * kg * 1.1 * 2 - 1e-9) / 2;
export const longueurVis = (cheville, epaisseur) => Math.ceil((cheville.longueur + epaisseur + cheville.vis) / 5 - 1e-9) * 5;
// Somme de watts tapés librement : « 2000 + 800 + 60 ». Les ampères supposent 230 V.
export const sommeWatts = t => (t.replace(/\b(\d)\s(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:[.,]\d+)?/g) || []).reduce((a, x) => a + parseFloat(x.replace(',', '.')), 0);
export const energie = (watts, heures, jours) => watts * heures * jours / 1000;
export const avecMarge = n => Math.ceil(n * 1.1 - 1e-9);
export const plusProche = (mm, tailles) => { const t = tailles.reduce((a, b) => Math.abs(b.mm - mm) < Math.abs(a.mm - mm) ? b : a); return Math.abs(t.mm - mm) <= 1.2 ? t : null; };

export function afficherCalculs(zone, d, esc, ouvert = 'radiateur') {
  const options = l => l.map((x, i) => `<option value="${i}">${esc(x.nom)}</option>`).join('');
  const lien = s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.editeur)} : ${esc(s.titre)}</a></li>`;
  // Les sources suivent le choix fait dans le calculateur (champ « sources » de chaque usage ou mur).
  const sources = (c, choix) => c.sources.filter(s => !choix?.sources || choix.sources.includes(s.id)).map(lien).join('');
  const bas = (c, id) => `<h3>Hypothèses</h3><ul>${c.hypotheses.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
    ${typeof c.aVerifier === 'string' ? `<p>${verif} ${esc(c.aVerifier)}</p>` : ''}
    ${c.sources ? `<h3>Sources</h3><ul class="sources" id="${id}">${sources(c)}</ul>` : ''}${c.fiche ? `<p><a class="bouton" href="#/fiche/${c.fiche}">Fiche et sources</a></p>` : ''}`;
  const champ = (nom, id, valeur) => `<label class="champ">${nom}<input id="${id}" inputmode="decimal" value="${valeur}"></label>`;
  const choix = (nom, id, l) => `<label class="champ">${nom}<select id="${id}">${options(l)}</select></label>`;
  const res = id => `<div class="resultat" id="${id}" aria-live="polite"></div>`;
  const bloc = (id, titre, contenu) => `<details id="calc-${id}"${id === ouvert ? ' open' : ''}><summary>${titre}</summary><div>${contenu}</div></details>`;
  zone.innerHTML = `<h1>Calculs rapides</h1><p class="doux">Résultats indicatifs : ils ne remplacent ni la notice, ni l'avis d'un professionnel.</p>
  <div class="fiche deux"><div>
  ${bloc('radiateur', 'Puissance de radiateur', champ('Surface de la pièce (m²)', 'r-s', '12') + champ('Hauteur sous plafond (m)', 'r-h', '2,5') + choix('Isolation', 'r-i', d.radiateur.niveaux) + res('r-r') + bas(d.radiateur, 'r-src'))}
  ${bloc('cable', 'Câble et disjoncteur', '<p class="alerte">Couper le courant avant toute intervention. Tableau : renvoyer vers un électricien.</p>' + choix('Usage du circuit', 'c-u', d.cable.usages) + res('c-r') + bas(d.cable, 'c-src'))}
  ${bloc('cheville', 'Choix de cheville', choix('Mur', 'v-m', d.cheville.murs) + choix('Charge', 'v-c', d.cheville.charges) + res('v-r') + bas(d.cheville, 'v-src'))}
  ${bloc('filetage', 'Convertir un filetage', choix('Taille connue', 'f-t', d.filetage.tailles.map(t => ({ nom: `${t.nom} = ${t.pouces} pouce` }))) + champ('Ou diamètre extérieur du mâle (mm)', 'f-m', '') + res('f-r') + bas(d.filetage, 'f-src'))}
  ${bloc('chauffe-eau', 'Taille de chauffe-eau', choix('Foyer', 'e-f', d.chauffeEau.foyers) + choix('Pose', 'e-p', [{ nom: 'Verticale' }, { nom: 'Horizontale' }]) + res('e-r') + bas(d.chauffeEau, 'e-src'))}
  </div><div>${bloc('pente', "Pente d'évacuation", champ('Longueur du tuyau (m)', 'p-l', '3') + res('p-r') + bas(d.pente))}
  ${bloc('mastic', 'Cartouches de mastic', champ('Longueur du joint (m)', 'm-l', '6') + choix('Forme', 'm-f', [{ nom: 'Dans un angle (triangle)' }, { nom: 'Entre deux surfaces (carré)' }]) + champ('Largeur (mm)', 'm-a', '8') + champ('Profondeur (mm)', 'm-p', '8') + champ('Cartouche (ml)', 'm-c', '300') + res('m-r') + bas(d.mastic))}
  ${bloc('enduit', "Quantité d'enduit", champ('Surface (m²)', 'q-s', '10') + champ('Épaisseur (mm)', 'q-e', '1') + res('q-r') + bas(d.enduit, 'q-src'))}
  ${bloc('vis', 'Chevilles et vis', champ('Nombre de points de fixation', 'x-n', '8') + choix('Cheville', 'x-c', d.vis.chevilles) + champ('Épaisseur à fixer (mm)', 'x-e', '20') + res('x-r') + bas(d.vis))}
  ${bloc('charge', 'Watts sur une prise', choix('Branché sur', 'w-s', d.charge.supports) + `<label class="champ">Watts des appareils<input id="w-w" inputmode="text" autocomplete="off" value="2000 + 800"></label>` + res('w-r') + bas(d.charge))}
  ${bloc('cout', "Coût d'un appareil", champ('Puissance (W)', 'k-w', '1500') + champ('Heures par jour', 'k-h', '4') + champ('Nombre de jours', 'k-j', '30') + champ('Prix du kWh sur la facture (€)', 'k-p', '') + res('k-r') + bas(d.cout))}</div></div>`;
  const $ = id => zone.querySelector('#' + id);
  const nombre = id => parseFloat($(id).value.replace(',', '.'));
  const entre = (x, a, b) => x >= a && x <= b;
  $('r-i').value = '1'; $('f-t').value = '2'; $('e-f').value = '2'; $('x-c').value = '1';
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
    const mm = nombre('f-m'), t = $('f-m').value.trim() ? (mm > 0 ? plusProche(mm, d.filetage.tailles) : null) : d.filetage.tailles[$('f-t').value];
    $('f-r').innerHTML = t ? `<b>${esc(t.nom)} = ${esc(t.pouces)} pouce</b>Mâle : ${fr(t.mm)} mm à l'extérieur.` : 'Aucune taille courante proche. Vérifier la mesure, ou venir avec la pièce.';
    const f = d.chauffeEau.foyers[$('e-f').value], plat = $('e-p').value === '1';
    const vol = x => plat ? Math.min(200, x + 50) : x, a = vol(f.min), b = vol(f.max);
    $('e-r').innerHTML = `<b>${a === b ? `Environ ${a}` : `${a} à ${b}`} L</b>${plat && f.max + 50 > 200 ? 'Horizontal limité à 200 L : pour ce foyer, préférer un modèle vertical.' : 'Ballon électrique, repère indicatif.'}`;
    const l = nombre('p-l');
    $('p-r').innerHTML = entre(l, .1, 50) ? `<b>${fr(l)} cm de dénivelé au moins</b>Jusqu'à ${fr(l * 3)} cm, soit 3 cm par mètre.` : 'Entrer une longueur de 0,1 à 50 m.';
    const [ml, ma, mp, mc] = ['m-l', 'm-a', 'm-p', 'm-c'].map(nombre);
    if (entre(ml, .1, 500) && entre(ma, 1, 50) && entre(mp, 1, 50) && entre(mc, 50, 1000)) {
      const k = cartouches(ml, ma, mp, $('m-f').value === '0', mc);
      $('m-r').innerHTML = `<b>${pluriel(k.nombre, 'cartouche')}</b>Environ ${fr(Math.round(k.ml))} ml de joint.`;
    } else $('m-r').textContent = 'Entrer une longueur, une largeur et une profondeur de 1 à 50 mm.';
    const es = nombre('q-s'), ee = nombre('q-e');
    $('q-r').innerHTML = entre(es, .1, 500) && entre(ee, .1, 50) ? `<b>${fr(enduit(es, ee, d.enduit.kg))} kg de poudre</b>Vérifier l'épaisseur maximale par couche sur le sac.` : 'Entrer une surface et une épaisseur.';
    const xn = nombre('x-n'), xe = nombre('x-e'), xc = d.vis.chevilles[$('x-c').value];
    $('x-r').innerHTML = entre(xn, 1, 1000) && entre(xe, 0, 200) ? `<b>${avecMarge(xn)} chevilles et vis, ${longueurVis(xc, xe)} mm mini</b>Cheville ${esc(xc.nom)}.` : 'Entrer un nombre de points et une épaisseur.';
    const ws = d.charge.supports[$('w-s').value], wt = sommeWatts($('w-w').value), trop = wt > ws.watts;
    $('w-r').innerHTML = wt > 0 && wt < 1e6 ? `<b class="${trop ? 'danger' : ''}">${trop ? 'Trop : ' : 'Ça passe : '}${fr(wt)} W</b>${fr(wt / 230)} A, pour ${fr(ws.watts)} W au plus. ${trop ? 'Brancher un appareil ailleurs, ou les faire marcher l\'un après l\'autre.' : esc(ws.note)}` : 'Écrire les watts, séparés par un +.';
    const [kw, kh, kj, kp] = ['k-w', 'k-h', 'k-j', 'k-p'].map(nombre);
    if (entre(kw, 1, 50000) && entre(kh, 0, 24) && entre(kj, 1, 366)) {
      const e = energie(kw, kh, kj);
      $('k-r').innerHTML = kp > 0 && kp < 10 ? `<b>${(e * kp).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</b>${fr(e)} kWh au plus, si l'appareil tourne sans s'arrêter.` : `<b>${fr(e)} kWh</b>Ajouter le prix du kWh pour avoir le coût.`;
    } else $('k-r').textContent = 'Entrer une puissance, 24 heures au plus par jour et 366 jours au plus.';
  };
  zone.querySelectorAll('input,select').forEach(e => e.addEventListener('input', () => { if (e.id === 'f-t') $('f-m').value = ''; calculer(); }));
  calculer();
  if (ouvert !== 'radiateur') $('calc-' + ouvert)?.scrollIntoView();
}

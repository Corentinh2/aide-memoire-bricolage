// Schémas dessinés en SVG, sans image extérieure. Textes et cotes suivent le thème (css/style.css) ; les matières ont leurs propres couleurs.
const O = '#2b3950';
export const t = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
export const p = (d, fond = 'none', trait = O, e = 1.4, plus = '') => `<path d="${d}" fill="${fond}" stroke="${trait}" stroke-width="${e}" stroke-linejoin="round" ${plus}/>`;
export const r = (x, y, w, h, rx = 0, fond = 'none', trait = O, e = 1.4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fond}" stroke="${trait}" stroke-width="${e}"/>`;
export const c = (x, y, ray, fond, trait = O, e = 1.4) => `<circle cx="${x}" cy="${y}" r="${ray}" fill="${fond}" stroke="${trait}" stroke-width="${e}"/>`;
export const n = x => Math.round(x * 10) / 10;
export const cote = (x1, y1, x2, y2) => x1 === x2 ? `<path class="cote" d="M${x1} ${y1}V${y2}M${x1 - 5} ${y1}H${x1 + 5}M${x1 - 5} ${y2}H${x1 + 5}"/>` : `<path class="cote" d="M${x1} ${y1}H${x2}M${x1} ${y1 - 5}V${y1 + 5}M${x2} ${y1 - 5}V${y1 + 5}"/>`;
const renvoi = (x1, y1, x2, y2) => `<path class="renvoi" d="M${x1} ${y1}L${x2} ${y2}"/><circle cx="${x2}" cy="${y2}" r="2.6" class="point"/>`;

// Matières : dégradés pour le relief, motifs pour les coupes de mur.
const deg = (id, sens, l) => `<linearGradient id="${id}" ${sens ? 'x2="0" y2="1"' : ''}>${l.map(([o, k]) => `<stop offset="${o}" stop-color="${k}"/>`).join('')}</linearGradient>`;
const ACIER = [[0, '#59677c'], [.28, '#f4f7fb'], [.55, '#a9b7c9'], [1, '#4a586d']], LAITON = [[0, '#8a6413'], [.28, '#ffe9a6'], [.6, '#d9a62e'], [1, '#7c590f']];
export const MAT = `<defs>${deg('acier', 0, ACIER)}${deg('acierV', 1, ACIER)}${deg('laiton', 0, LAITON)}${deg('laitonV', 1, LAITON)}
  ${deg('creux', 0, [[0, '#1f2937'], [.45, '#5a697f'], [1, '#1a2331']])}${deg('or', 0, [[0, '#b9821a'], [.35, '#fff0b8'], [.7, '#e0ab35'], [1, '#97690f']])}
  ${deg('rougeV', 1, [[0, '#ff8d80'], [.35, '#e0362b'], [1, '#8f140e']])}${deg('bleuV', 1, [[0, '#8fc4ff'], [.4, '#1f6fd1'], [1, '#0c3f86']])}${deg('email', 0, [[0, '#c4cfdd'], [.3, '#ffffff'], [.75, '#e6ecf4'], [1, '#aebccd']])}
  ${deg('nylonV', 1, [[0, '#5d6b7f'], [.35, '#d6dee8'], [1, '#66758a']])}${deg('fonte', 0, [[0, '#1d2430'], [.3, '#5b6678'], [1, '#171d27']])}
  <pattern id="beton" width="46" height="40" patternUnits="userSpaceOnUse"><path fill="#c3cad3" d="M0 0h46v40H0z"/><path fill="#dfe4ea" stroke="#8c97a5" d="M5 9q4-7 11-4 5 5 0 10-8 4-11-6zM29 23q8-5 12 1 1 8-7 8-8-2-5-9z"/><path fill="#a9b3bf" stroke="#8c97a5" d="M27 5q6-3 9 1t-4 6-5-7zM8 27q5-3 8 2 0 6-6 5-5-3-2-7z"/><circle cx="22" cy="19" r="1.500" fill="#8c97a5"/><circle cx="42" cy="14" r="1.300" fill="#8c97a5"/><circle cx="21" cy="36" r="1.300" fill="#8c97a5"/></pattern>
  <pattern id="platre" width="12" height="12" patternUnits="userSpaceOnUse"><path fill="#f3f1ec" d="M0 0h12v12H0z"/><circle cx="3" cy="3" r=".9" fill="#c5c0b5"/><circle cx="9" cy="7" r=".8" fill="#d2cdc2"/><circle cx="4" cy="10" r=".7" fill="#c5c0b5"/></pattern>
  <pattern id="brique" width="14" height="14" patternUnits="userSpaceOnUse"><path fill="#cc6b49" d="M0 0h14v14H0z"/><circle cx="4" cy="4" r="1.100" fill="#e39474"/><circle cx="10" cy="9" r="1.200" fill="#a94f31"/><circle cx="5" cy="11" r=".8" fill="#e39474"/></pattern>
  <pattern id="bois" width="80" height="16" patternUnits="userSpaceOnUse"><path fill="#d9a566" d="M0 0h80v16H0z"/><path fill="none" stroke="#b57c3d" d="M0 4q20-4 40 0t40 0M0 9q14 5 34 1t46-1M0 14q30-3 80 0"/></pattern>
  <pattern id="boisV" width="16" height="80" patternUnits="userSpaceOnUse"><path fill="#d9a566" d="M0 0h16v80H0z"/><path fill="none" stroke="#b57c3d" d="M4 0q-4 20 0 40t0 40M9 0q5 14 1 34t-1 46M14 0q-3 30 0 80"/></pattern>
  <pattern id="terre" width="60" height="44" patternUnits="userSpaceOnUse"><path fill="#7d5a3a" d="M0 0h60v44H0z"/><path fill="#9a7450" d="M8 12q5-5 10 0-1 6-6 5-5-1-4-5zM38 28q7-5 11 1-1 6-7 5-5-2-4-6z"/><path fill="#664629" d="M28 8q4-2 6 1-1 4-4 3zM14 32q4-3 7 1-2 4-5 3z"/><circle cx="50" cy="9" r="1.500" fill="#a88460"/><circle cx="29" cy="38" r="1.500" fill="#a88460"/></pattern></defs>`;
const svg = (h, titre, corps) => `<svg viewBox="0 0 340 ${h}" role="img" aria-label="${titre}">${MAT}${corps}</svg>`;
// Plusieurs vues d'un même dessin : vues([[code, bouton, phrase], …]) et <g data-v="code">.
const vues = l => `<div class="commandes n${l.length}">${l.map(([k, b, ph], i) => `<button type="button" class="bouton" data-vue="${k}" data-dire="${ph}" aria-pressed="${!i}">${b}</button>`).join('')}</div><p class="etat-schema" aria-live="polite"></p>`;

/* ---------- électricité ---------- */
const borne = (x, y, s) => `<circle cx="${x}" cy="${y}" r="5.500" class="borne"/>${s ? t(x, y - 10, s, 'petit') : ''}`;
const boitier = (x, nom) => `<rect x="${x}" y="66" width="80" height="104" rx="9" class="boite"/><rect x="${x + 5}" y="71" width="70" height="94" rx="6" class="boite fine"/>${t(x + 40, 56, nom, 'gras')}`;
// Ampoule à vis : les deux fils arrivent sur le culot.
const ampoule = (x, y) => `<g class="ampoule"><circle cx="${x}" cy="${y}" r="38" class="halo"/><path class="verre" d="M${x - 11} ${y + 27}C${x - 11} ${y + 17} ${x - 25} ${y + 12} ${x - 25} ${y - 3}a25 25 0 0 1 50 0C${x + 25} ${y + 12} ${x + 11} ${y + 17} ${x + 11} ${y + 27}z"/><path class="filament" d="M${x - 5} ${y + 24}L${x - 8} ${y}l4 6 4-6 4 6 4-6L${x + 5} ${y + 24}"/>${r(x - 12, y + 27, 24, 20, 3, 'url(#acier)')}${p(`M${x - 12} ${y + 34}L${x + 12} ${y + 31}M${x - 12} ${y + 41}L${x + 12} ${y + 38}`, 'none', '#4a586d')}${p(`M${x - 6} ${y + 47}H${x + 6}L${x + 3} ${y + 52}H${x - 3}z`, '#2b3950')}</g>`;

// Petit boîtier (trois côte à côte), et pièces de la coupe de radiateur.
const petit = (x, nom) => `<rect x="${x}" y="62" width="68" height="92" rx="8" class="boite"/>${t(x + 34, 50, nom, 'gras')}`;
const caisson = alveoles => p('M60 70H116V84M60 70V218H116V204', 'none', '#7d8ca3', 5) + (alveoles ? p('M116 84V204', 'none', '#7d8ca3', 5, 'stroke-dasharray="9 6"') : p('M116 84V204', 'none', '#7d8ca3', 5));
const chaud = d => `<path class="chaleur anime" d="${d}"/>`, air = d => `<path class="chaleur froid anime" d="${d}"/>`;
const rayons = [96, 122, 148, 174, 200].map(y => chaud(`M126 ${y}H300`)).join('');
const doux = [100, 144, 188].map(y => chaud(`M126 ${y}q14-10 28 0t28 0 28 0 28 0 28 0`)).join('');

/* ---------- forets : hélice calculée, pointe en bas ---------- */
const bande = (x, R, y, pas, h, fond) => { const a = [], b = []; for (let i = 0; i <= 12; i++) { const q = -Math.PI / 2 + Math.PI * i / 12, X = n(x + R * Math.sin(q)), Y = y - pas * q / (2 * Math.PI); a.push(`${X} ${n(Y)}`); b.unshift(`${X} ${n(Y + h)}`); } return p(`M${a.join('L')}L${b.join('L')}z`, fond, '#33415a', Math.max(.8, R / 26)); };
const helice = (x, R, y1, y2, pas, h, ame, fond) => { let s = r(n(x - R * ame), y1, n(2 * R * ame), y2 - y1, 0, 'url(#creux)', 'none'); for (let y = y2 - h - pas / 4; y > y1 - pas / 4; y -= pas / 2) s += bande(x, R, y, pas, h, fond); return s; };
const pointes = {
  beton: (x, y, R) => p(`M${x - R} ${y - R * .9}H${x + R}V${y - R * .1}L${x + R * .5} ${y + R * .35}H${x - R * .5}L${x - R} ${y - R * .1}z`, 'url(#acier)') + p(`M${x - R * 1.16} ${y - R * .42}L${x} ${y - R * .62}V${y + R * .72}L${x - R * 1.16} ${y + R * .16}z`, '#ffe08a', '#7c590f') + p(`M${x + R * 1.16} ${y - R * .42}L${x} ${y - R * .62}V${y + R * .72}L${x + R * 1.16} ${y + R * .16}z`, '#cf9a26', '#7c590f'),
  bois: (x, y, R) => p(`M${x - R} ${y - R * .5}V${y + R * .5}L${x - R * .72} ${y + R * .02}Q${x - R * .4} ${y - R * .12} ${x - R * .2} ${y + R * .06}L${x} ${y + R * .95}L${x + R * .2} ${y + R * .06}Q${x + R * .4} ${y - R * .12} ${x + R * .72} ${y + R * .02}L${x + R} ${y + R * .5}V${y - R * .5}z`, 'url(#acier)') + p(`M${x} ${y + R * .95}L${x + R * .2} ${y + R * .06}L${x} ${y - R * .1}z`, '#66758a', 'none'),
  metal: (x, y, R) => p(`M${x - R} ${y - R * .35}V${y}L${x} ${y + R * .6}V${y - R * .1}z`, '#f0dca0', '#6d5310') + p(`M${x + R} ${y - R * .35}V${y}L${x} ${y + R * .6}V${y - R * .1}z`, '#b98722', '#6d5310') + p(`M${x - R * .16} ${y + R * .5}L${x + R * .16} ${y + R * .42}`, 'none', '#6d5310', R / 14),
  carrelage: (x, y, R) => p(`M${x - R * .55} ${y - R * .5}L${x - R} ${y + R * .15}L${x} ${y + R * 1.5}V${y - R * .5}z`, '#ffe08a', '#7c590f') + p(`M${x + R * .55} ${y - R * .5}L${x + R} ${y + R * .15}L${x} ${y + R * 1.5}V${y - R * .5}z`, '#cf9a26', '#7c590f')
};
const corps = {
  beton: (x, y, R, y0) => helice(x, R, y0, y - R * .6, R * 4.4, R * .85, .56, 'url(#acier)'), bois: (x, y, R, y0) => helice(x, R, y0, y - R * .2, R * 5.4, R * 1.05, .62, 'url(#acier)'),
  metal: (x, y, R, y0) => helice(x, R, y0, y, R * 5.2, R * 1.55, .8, 'url(#or)'), carrelage: (x, y, R, y0) => r(n(x - R * .55), y0, n(R * 1.1), y - R * .4 - y0, 0, 'url(#acier)')
};
const queue = { beton: x => r(x - 9, 10, 18, 60, 3, 'url(#acier)') + p(`M${x - 3} 18V46a3 3 0 0 0 6 0V18z`, '#33415a', 'none') + r(x - 11, 62, 22, 14, 2, 'url(#acier)'), bois: x => p(`M${x - 6} 10H${x + 6}V52H${x - 6}zM${x - 2} 10V52M${x + 2} 10V52`, 'url(#acier)') + r(x - 14, 52, 28, 22, 2, 'url(#acier)'), metal: x => r(x - 13, 10, 26, 72, 2, 'url(#or)'), carrelage: x => r(x - 8, 10, 16, 66, 2, 'url(#acier)') };
const foret = (k, notes) => `<g data-v="${k}">${corps[k](52, 216, 13, 74)}${queue[k](52)}${pointes[k](52, 216, 13)}
  <g clip-path="url(#loupe)"><circle cx="206" cy="112" r="92" class="fond-loupe"/>${corps[k](206, 146, 30, -200)}${pointes[k](206, 146, 30)}</g><circle cx="206" cy="112" r="92" class="bord-loupe"/><circle cx="52" cy="216" r="25" class="bord-loupe mince"/><path class="renvoi" d="M74 204L122 150"/>${notes}</g>`;

/* ---------- vis et chevilles : tête à gauche ---------- */
export const filets = (x1, x2, y, R, pas) => { let s = ''; for (let x = x1; x < x2 - pas * .5; x += pas) s += p(`M${n(x)} ${y - R}L${n(x + pas * .5)} ${y - R - 2.6}L${n(x + pas)} ${y - R}L${n(x + pas * .55)} ${y + R}L${n(x + pas * .05)} ${y + R + 2.6}L${n(x - pas * .45)} ${y + R}z`, 'url(#acierV)', '#3b4960', .9); return s; };
export const visBois = (x1, x2, y) => p(`M${x1} ${y - 11}L${x1 + 13} ${y - 4.5}H${x2 - 14}L${x2} ${y}L${x2 - 14} ${y + 4.5}H${x1 + 13}L${x1} ${y + 11}z`, 'url(#acierV)') + filets(x1 + 30, x2 - 14, y, 4.2, 7);
export const boulon = (x1, x2, y) => p(`M${x1} ${y - 10}q-7 10 0 20h7v-20z`, 'url(#acierV)') + r(x1 + 7, y - 4.2, x2 - x1 - 7, 8.4, 1, 'url(#acierV)') + filets(x1 + 12, x2, y, 4, 5);
const objet = r(48, 36, 34, 152, 0, 'url(#bois)') + t(65, 26, 'objet', 'petit');

/* ---------- plomberie ---------- */
export const tuyau = (d, e) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${e + 12}"/><path d="${d}" fill="none" stroke="#d3dce7" stroke-width="${e + 9}"/><path d="${d}" fill="none" stroke="${O}" stroke-width="${e + 2.5}"/><path d="${d}" fill="none" class="interieur" stroke-width="${e}"/>`;
export const ecrou = (x, y, w, h) => r(x, y, w, h, 3, 'url(#email)') + p(Array.from({ length: 5 }, (_, i) => `M${n(x + w * (i + 1) / 6)} ${y + 2}V${y + h - 2}`).join(''), 'none', '#8797ab', 1.3);
export const SIPHON = 'M88 78V190a50 50 0 0 0 100 0V160Q188 132 216 132H338';
export const evier = (x, y, k) => p(`M${x} ${y}h${150 * k}v${7 * k}h-${8 * k}q-${2 * k} ${36 * k}-${34 * k} ${38 * k}h-${66 * k}q-${32 * k}-${2 * k}-${34 * k}-${38 * k}h-${8 * k}z`, 'url(#email)');
const pousse = `<path d="M296 58V34M296 44q-14-1-16-15 15 0 16 15M296 38q11-2 13-13-13 0-13 13" fill="none" stroke="#3f9a34" stroke-width="3" stroke-linecap="round"/>`;
const enterre = (haut, prof) => { const y = haut + prof; return p(`M124 ${haut}H244L236 ${y + 34}H132z`, 'url(#terre)', '#4f361f') + p(`M124 ${haut}H244L236 ${y + 34}H132z`, '#c79b6b', 'none', 0, 'fill-opacity=".34"') + `<path d="M134 ${y - 32}q8-5 16 0t16 0 16 0 16 0 16 0 18 0" fill="none" stroke="#e63a2c" stroke-width="5.500"/><path d="M134 ${y - 32}q8-5 16 0t16 0 16 0 16 0 16 0 18 0" fill="none" stroke="#ffd0c9" stroke-width="1.200" stroke-dasharray="4 5"/>` + c(184, y + 13, 13, '#d3302f', '#5c1111', 2) + c(184, y + 13, 9, '#3a0d0d', 'none') + c(184, y + 13, 7, '#2b2f38', '#0d0f13') + c(181, y + 11, 2.1, '#2f86e0', 'none') + c(187, y + 11, 2.1, '#d08a3f', 'none') + c(184, y + 16, 2.1, '#5fb546', 'none') + cote(102, haut, 102, y) + cote(262, y - 32, 262, y); };

/* ---------- chauffage ---------- */
// Conduit émaillé : 3 fois le diamètre, 37,5 cm au minimum. Échelle : 0,2 px par mm.
const poele = (code, d, cm) => { const l = d * .2, e = cm * 2, x = 38 + e, m = x + l / 2; return `<g data-v="${code}">${r(x, 4, l, 142, 0, 'url(#fonte)')}${r(x - 2, 44, l + 4, 7, 2, 'url(#fonte)')}${r(m - 22, 138, 44, 10, 2, 'url(#fonte)')}
  ${r(m - 50, 146, 100, 100, 7, 'url(#fonte)', '#0d1117', 2)}${r(m - 56, 142, 112, 8, 3, 'url(#fonte)', '#0d1117')}${r(m - 37, 160, 74, 54, 5, '#1a0f0a', '#8794a6', 2)}
  <ellipse cx="${m}" cy="206" rx="30" ry="8" fill="#ff6a1f" opacity=".55"/>${p(`M${m} 166c5 12 17 15 17 28a17 16 0 0 1-34 0c0-9 5-12 7-17 2 4 4 5 6 5 1-7 0-11 4-16z`, '#ff8a1f', 'none')}${p(`M${m + 1} 182c3 7 8 9 8 16a8.500 9 0 0 1-17 0c0-5 3-7 4-9 1 2 2 2 3 2 0-4 0-6 2-9z`, '#ffe066', 'none')}
  ${r(m - 27, 203, 34, 8, 4, '#7a4a24', '#3a2110')}${r(m - 6, 205, 32, 7, 3.5, '#8d5a2e', '#3a2110')}${r(m + 40, 176, 5, 24, 2, 'url(#acier)')}${r(m - 34, 222, 68, 12, 2, '#2a313d', '#0d1117')}${r(m - 42, 246, 9, 12, 1, '#1d2430')}${r(m + 33, 246, 9, 12, 1, '#1d2430')}
  ${cote(38, 78, x, 78)}${t(38 + e / 2, 69, String(cm).replace('.', ',') + ' cm', 'gras')}${t(x + l + 9, 26, 'Ø ' + d + ' mm', 'gras', 'start')}</g>`; };

export const SCHEMAS = {
  'types-forets': svg(262, 'Pointes de forets vues de près : béton, bois, métal et carrelage', `<defs><clipPath id="loupe"><circle cx="206" cy="112" r="92"/></clipPath></defs>
    ${foret('beton', renvoi(306, 214, 233, 144) + t(338, 230, 'plaquette en carbure,', 'petit', 'end') + t(338, 246, 'plus large que le corps', 'petit', 'end'))}
    ${foret('bois', renvoi(250, 222, 207, 172) + t(338, 236, 'pointe au centre, et', 'petit', 'end') + t(338, 252, 'deux couteaux sur les bords', 'petit', 'end'))}
    ${foret('metal', renvoi(250, 222, 210, 160) + t(338, 236, 'cône simple, deux arêtes', 'petit', 'end') + t(338, 252, 'tige lisse, souvent même diamètre', 'petit', 'end'))}
    ${foret('carrelage', renvoi(262, 222, 214, 172) + t(338, 236, 'fer de lance en carbure,', 'petit', 'end') + t(338, 252, 'tige lisse, sans hélice', 'petit', 'end'))}`)
    + vues([['beton', 'Béton', 'Pour béton, brique et pierre. Ici avec une queue SDS.'], ['bois', 'Bois', 'La pointe guide, les couteaux coupent net.'], ['metal', 'Métal', "Acier rapide (HSS). Pour l'inox : HSS au cobalt."], ['carrelage', 'Carrelage', 'Sans percussion. Grès cérame dur : foret diamanté.']]),

  'types-chevilles': svg(224, 'Comment chaque cheville tient dans son mur, en coupe', `
    <g data-v="plein">${r(82, 36, 226, 152, 0, 'url(#beton)')}${p('M82 97H214L224 112L214 127H82z', '#76818f')}${p('M80 93h5v5H160l4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5h8l6 6v16l-6 6h-8l-4 5-4-5-4 5-4-5-4 5-4-5-4 5-4-5H85v5h-5z', 'url(#nylonV)')}${p('M110 112H204', 'none', '#46536a', 9)}</g>
    <g data-v="molly">${r(82, 36, 28, 152, 0, 'url(#platre)')}${p('M78 92h4v40h-4z', 'url(#acierV)')}${r(82, 101, 30, 22, 0, 'url(#acierV)')}${p('M112 101L122 62L130 60L150 101H141L126 74L120 101zM112 123L122 162L130 164L150 123H141L126 150L120 123z', 'url(#acierV)')}${p('M112 106L140 84L150 104M112 118L140 140L150 120', 'none', '#7888a0', 4)}${r(146, 100, 22, 24, 3, 'url(#acierV)')}</g>
    <g data-v="bascule">${r(82, 36, 28, 152, 0, 'url(#platre)')}${r(82, 100, 28, 24, 0, '#5b6675')}${p('M80 96h4v32h-4z', 'url(#nylonV)')}${r(82, 104, 30, 16, 0, 'url(#nylonV)')}${p('M112 58q0-6 7-6h5q6 0 6 6v108q0 6-6 6h-5q-7 0-7-6z', 'url(#acier)')}${p('M117 62v36M125 62v36M117 126v36M125 126v36', 'none', '#7888a0', 1.500)}${r(130, 100, 14, 24, 3, 'url(#acierV)')}</g>
    <g data-v="resine">${[82, 134, 186, 238].map(x => r(x, 36, 14, 152, 0, 'url(#brique)')).join('')}${p('M82 36H252V50H82zM82 174H252V188H82zM82 72H252V80H82zM82 144H252V152H82z', 'url(#brique)')}${p('M82 98H96q6-9 19-9t19 9h14q6-10 19-10t19 10h14q8 2 8 14t-8 14h-14q-6 10-19 10t-19-10h-14q-6 9-19 9t-19-9H82z', '#9fc3ae', '#3c6b54')}${r(80, 98, 124, 28, 5, 'none', '#24483a', 1.600)}${p(Array.from({ length: 14 }, (_, i) => `M${84 + i * 8.5} 99V125`).join('') + 'M82 107H203M82 117H203', 'none', '#24483a', .8)}</g>
    ${objet}<g data-v="plein">${visBois(46, 222, 112)}</g><g data-v="molly bascule">${boulon(44, 186, 112)}</g><g data-v="resine">${r(26, 107.8, 168, 8.4, 1, 'url(#acierV)')}${filets(28, 194, 112, 4, 5)}${r(42, 94, 6, 36, 1, 'url(#acierV)')}${p('M30 98H42V126H30L27 119V105z', 'url(#acierV)')}</g>
    <g data-v="plein">${t(196, 212, 'béton, brique pleine, pierre', 'petit')}</g><g data-v="molly">${t(236, 70, 'jambes pliées', 'petit')}${t(236, 86, 'derrière la plaque', 'petit')}<path class="renvoi" d="M186 74L136 76"/>${t(160, 212, 'plaque de plâtre, vide derrière', 'petit')}</g>
    <g data-v="bascule">${t(228, 70, 'barre en travers', 'petit')}<path class="renvoi" d="M180 66L132 70"/>${t(160, 212, 'plaque de plâtre, vide derrière', 'petit')}</g><g data-v="resine">${t(196, 212, 'tamis rempli de résine', 'petit')}</g>`)
    + vues([['plein', 'Mur plein', 'Nylon : la vis écarte la cheville, qui serre le mur.'], ['molly', 'Molly', 'En vissant, les jambes se plient et serrent la plaque.'], ['bascule', 'Bascule', 'La barre se met en travers et répartit le poids.'], ['resine', 'Scellement', "La résine déborde dans les vides et bloque la tige."]]),

  siphon: svg(292, "Siphon en coupe : 5 cm d'eau restent dans le coude et bloquent les odeurs", `<defs><clipPath id="niveau"><path d="M0 145H216V292H0z"/></clipPath></defs>
    ${p('M126 22V10q0-8 8-8h14q8 0 8 8v6h-8v-5h-13v11z', 'url(#acier)')}${evier(13, 22, 1)}${r(74, 58, 28, 6, 1, '#4a586d')}${tuyau(SIPHON, 26)}
    <g data-v="plein coule"><path class="eau-pleine" stroke-width="26" clip-path="url(#niveau)" d="${SIPHON}"/><path d="M75 146q6-3 13 0t13 0M175 146q7-3 13 0t20-1" fill="none" stroke="#d7efff" stroke-width="2.500"/></g>
    ${ecrou(66, 74, 44, 20)}${ecrou(240, 110, 16, 44)}${ecrou(120, 238, 36, 16)}
    <g data-v="plein coule">${cote(126, 146, 126, 222)}${t(148, 180, '5 cm', 'gras')}${t(148, 195, "d'eau", 'petit')}</g>
    <g data-v="plein"><path class="odeur" d="M336 132q-7-8-14 0t-14 0-14 0-14 0-14 0"/><path class="stop" d="M212 122L230 142M230 122L212 142"/></g>
    <g data-v="vide"><path class="odeur monte anime" d="M336 132H216Q188 132 188 160V190a50 50 0 0 1-100 0V66"/><path class="odeur" d="M50 14q-7-7 0-13M88 20q-8-9 0-17M66 18q-8-8 0-15"/></g>
    <g data-v="coule"><path class="eau anime" d="M88 60V190a50 50 0 0 0 100 0V160Q188 136 216 136H338"/></g>
    ${t(296, 100, "vers l'égout", 'petit')}${t(230, 236, 'bouchon à dévisser', 'petit', 'start')}<path class="renvoi" d="M226 238L158 246"/>${t(138, 282, 'Siphon', 'gras')}`)
    + vues([['plein', 'Plein', "L'eau bloque l'odeur."], ['vide', 'Vide', "Plus d'eau : l'odeur remonte."], ['coule', "L'eau coule", "L'eau passe, et il en reste toujours."]]),

  'evacuation-pente': svg(262, "Évier, siphon et tuyau en pente d'au moins 1 cm par mètre jusqu'à la chute", `<defs><clipPath id="garde"><path d="M0 112H124V210H0z"/></clipPath></defs>
    ${p('M94 24V14q0-6 6-6h10q6 0 6 6v4h-6v-3h-9v9z', 'url(#acier)')}${evier(8, 24, .82)}${tuyau('M306 -6V268', 24)}${tuyau('M70 62V132a21 21 0 0 0 42 0V118Q112 103 128 105L292 130', 13)}
    <path class="eau-pleine" stroke-width="13" clip-path="url(#garde)" d="M70 62V132a21 21 0 0 0 42 0V118Q112 103 128 105L292 130"/>
    <path class="eau" d="M70 60V132a21 21 0 0 0 42 0V118Q112 103 128 105L294 130.500Q304 132 304 144V258"/>
    ${ecrou(56, 60, 28, 14)}${ecrou(77, 146, 28, 12)}${p('M168 96L165 126M171 96L168 126M232 106L229 136M235 106L232 136', 'none', O, 3)}${r(162, 84, 13, 12, 1, 'url(#acier)')}${r(226, 94, 13, 12, 1, 'url(#acier)')}${p('M290 120L286 142', 'none', O, 5)}
    <path class="trait fin" d="M128 160H288"/>${cote(128, 172, 288, 172)}${t(208, 192, '1 mètre', 'petit')}${t(204, 214, 'au moins 1 cm plus bas', 'gras')}${t(91, 184, 'siphon', 'petit')}${t(200, 74, 'colliers', 'petit')}${t(282, 26, 'chute', 'petit', 'end')}`)
    + `<button type="button" class="bouton" data-rejouer>Faire couler l'eau</button>`,

  'groupe-securite': svg(322, "Chauffe-eau avec son groupe de sécurité sur l'eau froide", `
    ${p('M36 -4H304V60Q304 88 276 88H64Q36 88 36 60z', 'url(#email)')}${t(170, 40, 'Chauffe-eau', 'gras sur-clair')}${r(140, 82, 60, 12, 4, '#4a586d')}
    ${r(84, 86, 16, 16, 0, 'url(#acier)')}${r(78, 102, 28, 20, 3, 'url(#laiton)')}<path d="M92 122V146Q92 160 78 160H-6" fill="none" stroke="#7d1a10" stroke-width="17"/><path d="M92 122V146Q92 160 78 160H-6" fill="none" stroke="#ea5a48" stroke-width="13"/><path d="M89 124V146Q89 157 78 157H0" fill="none" stroke="#ffb3a6" stroke-width="2.500"/>
    ${r(214, 86, 16, 12, 0, 'url(#acier)')}${r(206, 96, 32, 16, 3, 'url(#laiton)')}
    <path d="M346 152H262" fill="none" stroke="#0b3a75" stroke-width="17"/><path d="M346 152H262" fill="none" stroke="#3f93ea" stroke-width="13"/><path d="M344 148H262" fill="none" stroke="#bfe0ff" stroke-width="2.500"/>
    ${r(250, 141, 20, 22, 2, 'url(#laitonV)')}${p('M255 142V162M260 142V162M265 142V162', 'none', '#7c590f', 1.200)}${p('M204 112H240V126L236 132H208L204 126z', 'url(#acier)')}${p('M212 112V131M222 112V131M232 112V131', 'none', '#66758a', 1.200)}
    ${r(200, 131, 54, 40, 10, 'url(#acierV)')}${p('M186 137h12v28h-12l-4-7v-14z', '#222b38')}${r(206, 168, 34, 42, 8, 'url(#acier)')}
    ${p('M196 180h12v28h-12z', '#222b38')}${p('M154 180Q150 194 154 208L196 212V176z', 'url(#rougeV)', '#6e1212')}${p('M160 184H192M159 191H192M159 198H192M160 205H192', 'none', '#8f140e', 1.200)}
    ${c(246, 150, 9, 'url(#bleuV)', '#0b3a75')}${p('M240 154L236 186q4 6 11 2l6-34z', 'url(#bleuV)', '#0b3a75')}
    ${r(202, 210, 42, 7, 2, '#f2f6fb')}${p('M208 217H238V246H208z', '#e8eef5')}${p('M213 220H221V242H213zM225 220H233V242H225z', '#93a3b8')}
    <path class="eau goutte" d="M223 214V262"/>${p('M196 252H250L244 272H202z', 'url(#email)')}${tuyau('M223 270V284a13 13 0 0 0 26 0V282Q250 276 260 277L346 290', 9)}<path class="eau-pleine" stroke-width="9" d="M223 278V284a13 13 0 0 0 26 0V280"/>
    ${t(8, 142, 'eau chaude', 'petit', 'start')}${t(338, 134, 'eau froide', 'petit', 'end')}${t(8, 200, 'Soupape', 'gras', 'start')}${t(8, 216, 'à 7 bars', 'petit', 'start')}<path class="renvoi" d="M76 196L150 195"/>${t(338, 200, "robinet d'arrêt", 'petit', 'end')}<path class="renvoi" d="M262 190L252 180"/>${t(8, 262, "entonnoir et siphon,", 'petit', 'start')}${t(8, 278, "à l'air libre", 'petit', 'start')}<path class="renvoi" d="M128 260L194 260"/>`)
    + `<button type="button" class="bouton" data-rejouer>Pendant la chauffe</button>`,

  'mesure-filetage': svg(230, "Mesurer l'extérieur du filetage mâle au pied à coulisse", ['m21', 'm17', 'm26', 'm33'].map(k => { const mm = +k.slice(1), h = mm * 3, y = 108 - h / 2, b = y + h, dents = (Y, s) => Array.from({ length: 9 }, (_, i) => `L${158 + i * 10 + 5} ${Y + s * 5}L${158 + i * 10 + 10} ${Y}`).join('');
    return `<g data-v="${k}">${p(`M158 ${y}${dents(y, 1)}V${b}${Array.from({ length: 9 }, (_, i) => `L${248 - i * 10 - 5} ${b - 5}L${248 - i * 10 - 10} ${b}`).join('')}z`, 'url(#laitonV)', '#6d5310')}${p(Array.from({ length: 8 }, (_, i) => `M${163 + i * 10} ${y + 5}L${168 + i * 10} ${b}`).join(''), 'none', '#8a6413', 1.300)}${r(158, 108 - h * .3, 4, h * .6, 0, '#3a2a08', 'none')}
      ${r(248, y - 12, 34, h + 24, 3, 'url(#laitonV)', '#6d5310')}${p(`M248 ${y + h * .2}H282M248 ${b - h * .2}H282`, 'none', '#6d5310')}${r(282, y + 4, 62, h - 8, 0, 'url(#laitonV)', '#6d5310')}
      ${r(44, 4, 24, 218, 2, 'url(#acier)')}${p(Array.from({ length: 24 }, (_, i) => `M68 ${10 + i * 9}h-${i % 5 ? 6 : 11}`).join(''), 'none', '#2b3950', 1)}${p(`M44 ${y - 20}H200L224 ${y - 4}V${y}H44z`, 'url(#acierV)')}${p(`M34 ${b}H224V${b + 4}L200 ${b + 20}H34z`, 'url(#acierV)')}${r(30, b + 2, 52, 16, 2, 'url(#acierV)')}
      ${cote(96, y, 96, b)}${t(128, 113, mm + ' mm', 'gras')}</g>`; }).join('') + t(300, 222, 'filetage mâle', 'petit'))
    + vues([['m21', '15/21', '21 mm : 15/21, ou 1/2 pouce.'], ['m17', '12/17', '17 mm : 12/17, ou 3/8 de pouce.'], ['m26', '20/27', '26 mm, pas 27 : 20/27, ou 3/4 de pouce.'], ['m33', '26/34', '33 mm : 26/34, ou 1 pouce.']]),

  'va-et-vient': svg(304, 'Deux interrupteurs reliés par deux navettes, phase sur L du premier, lampe sur L du second', `
    ${boitier(50, 'Interrupteur 1')}${boitier(210, 'Interrupteur 2')}
    <path class="phase" d="M8 118H66"/><path class="navette" d="M114 98H226M114 146H226"/><path class="retour" d="M274 118H322V248H183"/><path class="neutre" d="M8 240H158"/><path class="terre" d="M8 262H112"/>${c(117, 262, 5, '#5fb546')}
    <path class="contact c1" d="M66 118L114 98"/><path class="contact c2" d="M274 118L226 98"/><path class="flux" d=""/>
    ${borne(66, 118, 'L')}${borne(114, 98, '1')}${borne(114, 146, '2')}${borne(226, 98, '1')}${borne(226, 146, '2')}${borne(274, 118, 'L')}${ampoule(170, 206)}
    ${t(170, 90, 'navette', 'petit')}${t(170, 138, 'navette', 'petit')}${t(6, 106, 'Phase', 'petit', 'start')}${t(6, 230, 'Neutre (bleu)', 'petit', 'start')}${t(6, 280, 'Terre (vert-jaune)', 'petit', 'start')}${t(6, 296, 'si borne de terre', 'petit', 'start')}${t(318, 268, 'retour lampe', 'petit', 'end')}${t(170, 280, 'Lampe', 'gras')}`)
    + '<div class="commandes"><button type="button" class="bouton" data-inter="0">Interrupteur 1</button><button type="button" class="bouton" data-inter="1">Interrupteur 2</button></div><p class="etat-schema" aria-live="polite"></p>',

  permutateur: svg(300, 'Deux va-et-vient avec un permutateur au milieu, sur quatre navettes', `
    ${petit(16, '1')}${petit(136, 'Permutateur')}${petit(256, '2')}
    <path class="phase" d="M8 190V108H28"/><path class="navette" d="M72 88H148M72 128H148M192 88H268M192 128H268"/><path class="retour" d="M312 108H332V244H183"/><path class="neutre" d="M8 236H158"/><path class="terre" d="M8 258H112"/>${c(117, 258, 5, '#5fb546')}
    <path class="contact c1" d="M28 108L72 88"/><path class="contact cp" d="M148 88H192M148 128H192"/><path class="contact c2" d="M312 108L268 88"/><path class="flux" data-genre="permutateur" d=""/>
    ${borne(28, 108, 'L')}${borne(72, 88, '1')}${borne(72, 128, '2')}${borne(148, 88)}${borne(148, 128)}${borne(192, 88)}${borne(192, 128)}${borne(268, 88, '1')}${borne(268, 128, '2')}${borne(312, 108, 'L')}${ampoule(170, 202)}
    ${t(110, 80, 'navette', 'petit')}${t(230, 80, 'navette', 'petit')}${t(110, 146, 'navette', 'petit')}${t(230, 146, 'navette', 'petit')}${t(16, 188, 'Phase', 'petit', 'start')}${t(6, 226, 'Neutre (bleu)', 'petit', 'start')}${t(6, 276, 'Terre (vert-jaune)', 'petit', 'start')}${t(6, 292, 'si borne de terre', 'petit', 'start')}${t(328, 264, 'retour lampe', 'petit', 'end')}${t(170, 276, 'Lampe', 'gras')}`)
    + '<div class="commandes n3"><button type="button" class="bouton" data-inter="0">Inter 1</button><button type="button" class="bouton" data-inter="1">Milieu</button><button type="button" class="bouton" data-inter="2">Inter 2</button></div><p class="etat-schema" aria-live="polite"></p>',

  telerupteur: svg(330, 'Trois poussoirs en parallèle commandent la bobine du télérupteur, dont le contact allume la lampe', `
    <rect x="206" y="66" width="118" height="122" rx="9" class="boite"/>${t(248, 58, 'Télérupteur', 'gras')}
    <path class="phase" d="M8 40H214M52 40V70M112 40V70M172 40V70M214 40H300V82"/><path class="navette" d="M52 106V136H214M112 106V136M172 106V136"/><path class="neutre" d="M236 172V262H183M8 262H158"/><path class="retour" d="M300 126V270H183"/>
    ${p('M214 136H236V120', 'none', '#e07b00', 4)}${r(222, 100, 28, 54, 3, 'url(#laiton)', '#6d5310')}${p('M222 110H250M222 118H250M222 126H250M222 134H250M222 142H250', 'none', '#7c590f', 1.6)}${p('M236 154V188', 'none', '#2f86e0', 4)}${t(236, 92, 'bobine', 'petit')}
    <path class="contact ct" d="M300 126L284 90"/>${borne(300, 82)}${borne(300, 126)}${t(292, 174, 'contact', 'petit', 'end')}
    ${[52, 112, 172].map((x, i) => `<g class="poussoir" data-p="${i}"><path class="contact" d="M${x} 106L${x + 14} 74"/>${borne(x, 70)}${borne(x, 106)}</g>`).join('')}
    ${t(6, 30, 'Phase', 'petit', 'start')}${t(112, 160, 'Poussoirs, en parallèle', 'petit')}${ampoule(170, 224)}${t(6, 252, 'Neutre (bleu)', 'petit', 'start')}${t(328, 290, 'retour lampe', 'petit', 'end')}${t(170, 298, 'Lampe', 'gras')}<path class="flux" data-genre="telerupteur" d=""/>`)
    + '<div class="commandes n3"><button type="button" class="bouton" data-inter="0">Poussoir 1</button><button type="button" class="bouton" data-inter="1">Poussoir 2</button><button type="button" class="bouton" data-inter="2">Poussoir 3</button></div><p class="etat-schema" aria-live="polite"></p>',

  'coupe-radiateur': svg(290, 'Coupe de côté de quatre radiateurs électriques', `
    ${r(20, 14, 26, 240, 0, 'url(#platre)')}${p('M20 254H330', 'none', '#8a97a9', 4)}${t(33, 274, 'mur', 'petit')}${t(250, 274, 'pièce', 'petit')}
    ${r(46, 90, 14, 10, 1, 'url(#acier)')}${r(46, 180, 14, 10, 1, 'url(#acier)')}
    <g data-v="convecteur">${p('M60 70V218M116 70V218', 'none', '#7d8ca3', 5)}${p('M60 70H116M60 218H116', 'none', '#7d8ca3', 5, 'stroke-dasharray="8 7"')}${p('M76 206l8-6 8 6 8-6 8 6', 'none', '#e0362b', 5, 'stroke-linecap="round"')}${air('M92 250V226')}${chaud('M92 190V84Q92 50 130 44H210')}${chaud('M92 190V84Q92 30 150 26H290')}<path class="renvoi" d="M150 214L108 206"/>${t(154, 219, 'résistance', 'petit', 'start')}${t(210, 66, 'air chaud, vers le haut', 'petit')}</g>
    <g data-v="rayonnant">${caisson(true)}${r(104, 78, 7, 132, 2, '#c9ced6')}${p('M107 88V200', 'none', '#e0362b', 3, 'stroke-dasharray="7 4"')}${rayons}<path class="renvoi" d="M150 236L110 206"/>${t(154, 241, 'plaque chauffante', 'petit', 'start')}${t(230, 60, 'rayons vers la pièce', 'petit')}</g>
    <g data-v="inertie">${caisson(false)}${r(76, 82, 26, 122, 3, 'url(#fonte)')}${p('M89 92V194', 'none', '#ff8d80', 4)}${doux}<path class="renvoi" d="M150 236L98 200"/>${t(154, 241, 'cœur : fonte, pierre…', 'petit', 'start')}${t(230, 60, 'chaleur douce et stable', 'petit')}</g>
    <g data-v="double">${caisson(false)}${r(72, 82, 24, 122, 3, 'url(#fonte)')}${p('M84 92V194', 'none', '#ff8d80', 4)}${p('M110 78V210', 'none', '#e0362b', 5)}${rayons}<path class="renvoi" d="M150 236L90 200"/>${t(154, 241, 'cœur', 'petit', 'start')}<path class="renvoi" d="M160 40L112 78"/>${t(164, 40, 'film ou façade chauffante', 'petit', 'start')}</g>`)
    + vues([['convecteur', 'Convecteur', "Il chauffe l'air, qui monte au plafond. Rapide, mais vite froid."], ['rayonnant', 'Rayonnant', 'Une plaque envoie des rayons vers la pièce. Rapide, mais vite froid.'], ['inertie', 'Inertie', 'Un cœur se charge de chaleur, puis la rend doucement. Lent au départ.'], ['double', 'Double cœur', 'La façade chauffe tout de suite, puis le cœur prend le relais.']]),

  'phase-distribuee': svg(348, 'Phase sur la borne 1 des deux interrupteurs, une navette entre les bornes L, lampe sur la borne 2 des deux', `
    ${boitier(50, 'Interrupteur 1')}${boitier(210, 'Interrupteur 2')}
    <path class="phase" d="M8 34H322V98H274M20 34V98H66"/><path class="navette" d="M114 118H226"/><path class="retour" d="M66 146H34V190H322M274 146H322V292H183"/><path class="neutre" d="M8 284H158"/><path class="terre" d="M8 306H112"/>${c(117, 306, 5, '#5fb546')}${c(20, 34, 4, '#d3302f', '#d3302f')}${c(322, 190, 4, '#8a4fd0', '#8a4fd0')}
    <path class="contact c1" d="M114 118L66 98"/><path class="contact c2" d="M226 118L274 98"/><path class="flux distribuee" d=""/>
    ${borne(66, 98, '1')}${borne(66, 146, '2')}${borne(114, 118, 'L')}${borne(226, 118, 'L')}${borne(274, 98, '1')}${borne(274, 146, '2')}${ampoule(170, 250)}
    ${t(170, 110, 'navette', 'petit')}${t(6, 22, 'Phase', 'petit', 'start')}${t(6, 274, 'Neutre (bleu)', 'petit', 'start')}${t(6, 324, 'Terre (vert-jaune)', 'petit', 'start')}${t(6, 340, 'si borne de terre', 'petit', 'start')}${t(318, 312, 'retour lampe', 'petit', 'end')}${t(170, 324, 'Lampe', 'gras')}`)
    + '<div class="commandes"><button type="button" class="bouton" data-inter="0">Interrupteur 1</button><button type="button" class="bouton" data-inter="1">Interrupteur 2</button></div><p class="etat-schema" aria-live="polite"></p>',

  'interrupteur-simple': svg(260, 'Interrupteur simple : phase sur L, retour de lampe sur 1', `
    <rect x="96" y="40" width="92" height="88" rx="9" class="boite"/><rect x="101" y="45" width="82" height="78" rx="6" class="boite fine"/>${t(142, 30, 'Interrupteur', 'gras')}
    <path class="phase" d="M8 86H112"/><path class="retour" d="M172 86H312V212H225"/><path class="neutre" d="M8 212H199"/>
    <g data-v="allume"><path class="contact" d="M112 86H172"/></g><g data-v="eteint"><path class="contact" d="M112 86L163 60"/></g>
    <g data-v="allume" class="allumee">${ampoule(212, 172)}<path class="flux anime" d="M8 86H312V212H225"/></g><g data-v="eteint">${ampoule(212, 172)}</g>
    ${borne(112, 86)}${borne(172, 86)}${t(112, 110, 'L', 'gras')}${t(172, 110, '1', 'gras')}${t(6, 74, 'Phase', 'petit', 'start')}${t(6, 202, 'Neutre (bleu)', 'petit', 'start')}${t(306, 76, 'retour lampe', 'petit', 'end')}${t(212, 246, 'Lampe', 'gras')}`)
    + vues([['allume', 'Allumé', 'Le contact est fermé : la phase va à la lampe.'], ['eteint', 'Éteint', 'Phase coupée. Pour travailler, couper quand même au disjoncteur.']]),

  volumes: svg(306, "Volumes vus de côté : 0 dans la baignoire, 1 au-dessus jusqu'à 2,25 m, 2 sur 60 cm autour", `
    <path d="M30 24V262H336" class="trait"/><path class="carreaux" d="M32 62H336M32 102H336M32 142H336M32 182H336M32 222H336M70 24V262M110 24V262M150 24V262M190 24V262M230 24V262M270 24V262M310 24V262"/>
    <rect x="32" y="58" width="146" height="142" class="v1"/><rect x="178" y="58" width="60" height="204" class="v2"/>
    ${p('M32 200H184V210H178V242Q178 256 164 256H48Q34 256 32 242z', 'url(#email)')}<path d="M40 210H170V238Q170 248 160 248H50Q40 248 40 238z" class="v0"/>${r(48, 256, 10, 6, 0, '#66758a')}${r(152, 256, 10, 6, 0, '#66758a')}
    ${p('M36 176V78Q36 68 46 68H64', 'none', '#8291a6', 5)}${p('M58 68H82L88 78H52z', 'url(#acier)')}<path d="M58 84L54 104M66 84L65 106M74 84L76 106M82 84L87 104" fill="none" stroke="#4aa8f0" stroke-width="2" stroke-dasharray="5 5"/>${p('M34 178h16v8H40z', 'url(#acier)')}
    ${t(114, 136, 'Volume 1', 'gras')}${t(114, 154, '12 V, IPX4', 'petit')}${t(105, 226, 'Volume 0', 'gras sur-clair')}${t(105, 241, '12 V, IPX7', 'petit sur-clair')}${t(208, 126, 'Vol. 2', 'gras')}${t(208, 144, 'IPX4', 'petit')}${t(208, 160, 'classe II', 'petit')}${t(288, 126, 'Hors', 'gras')}${t(288, 144, 'volumes', 'gras')}
    ${r(274, 176, 30, 30, 5, '#f7f9fc')}${c(289, 191, 10, '#e3e9f1')}${c(285, 191, 1.8, O)}${c(293, 191, 1.8, O)}${c(289, 186, 1.500, '#8797ab')}${t(289, 222, 'prise', 'petit')}
    ${t(135, 48, "jusqu'à 2,25 m de haut", 'petit')}${cote(178, 276, 238, 276)}${t(208, 298, '60 cm', 'gras')}`),

  'cable-enterre': svg(276, 'Câble enterré : profondeur et grillage avertisseur', `
    ${r(0, 58, 340, 218, 0, 'url(#terre)', 'none')}
    <g data-v="jardin">${enterre(58, 80)}<path d="M0 60H340" stroke="#4f9d3d" stroke-width="8" fill="none"/><path d="M${Array.from({ length: 48 }, (_, i) => `${3 + i * 7} 58l${i % 2 ? 2 : -2} -${6 + i * 5 % 5}`).join('M')}" stroke="#66b84f" stroke-width="2" fill="none"/>${pousse}${t(94, 104, '50 cm', 'gras sol-texte', 'end')}${t(271, 127, '20 cm', 'gras sol-texte', 'start')}</g>
    <g data-v="voiture">${enterre(66, 136)}${r(0, 54, 340, 13, 0, '#5b6472', '#39414d')}<path d="M6 60H340" stroke="#e9edf2" stroke-width="1.500" stroke-dasharray="14 12" fill="none"/>
      ${p('M112 44V32q0-6 8-7l22-3 16-15q3-3 9-3h32q6 0 10 4l15 14 24 4q8 2 8 9v9z', 'url(#bleuV)', '#0b2f5c', 1.800)}${p('M150 22L162 10q2-2 6-2h12v14zM186 8h12q4 0 7 3l11 11h-30z', '#cfe6fb', '#0b2f5c')}${c(142, 44, 11, '#1b2330')}${c(142, 44, 5, '#c9d3e2')}${c(228, 44, 11, '#1b2330')}${c(228, 44, 5, '#c9d3e2')}${t(94, 140, '85 cm', 'gras sol-texte', 'end')}${t(271, 191, '20 cm', 'gras sol-texte', 'start')}</g>
    ${t(12, 266, 'Grillage avertisseur rouge, puis gaine rouge', 'petit sol-texte', 'start')}`)
    + vues([['jardin', 'Jardin', '50 cm au moins, grillage 20 cm au-dessus.'], ['voiture', 'Passage de voiture', '85 cm au moins.']]),

  radiateur: svg(224, 'Radiateur : zone froide en haut, en bas ou partout', `<defs>${deg('rhaut', 1, [[0, '#2f7fd6'], [.34, '#5a9fe6'], [.5, '#f0856b'], [1, '#dd3b28']])}${deg('rbas', 1, [[0, '#dd3b28'], [.5, '#f0856b'], [.66, '#5a9fe6'], [1, '#2f7fd6']])}${deg('relief', 0, [[0, '#000'], [.18, '#fff'], [.5, '#fff'], [1, '#000']])}</defs>
    <path d="M56 44H24V214M284 170H316V214" fill="none" stroke="${O}" stroke-width="10"/><path d="M56 44H24V214M284 170H316V214" fill="none" stroke="#d9a62e" stroke-width="6.500"/>
    ${[['haut', 'url(#rhaut)'], ['bas', 'url(#rbas)'], ['tout', '#3f8adb']].map(([k, f]) => `<g data-v="${k}">${Array.from({ length: 7 }, (_, i) => r(n(60 + i * 31.6), 24, 30, 160, 9, f)).join('')}</g>`).join('')}
    ${Array.from({ length: 7 }, (_, i) => `<rect x="${n(60 + i * 31.6)}" y="24" width="30" height="160" rx="9" fill="url(#relief)" opacity=".22"/><rect x="${n(68 + i * 31.6)}" y="40" width="14" height="128" rx="6" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.500"/>`).join('')}
    <g data-v="haut">${[[88, 46, 7], [122, 58, 5], [150, 42, 8], [186, 54, 6], [220, 44, 7], [250, 58, 5]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width="1.500"/>`).join('')}</g><g data-v="bas">${p('M62 178V164q16-10 34-4t38-4 38 4 38-5 34 5 34 2v16q0 5-6 5H68q-6 0-6-5z', '#5d3f22', '#2f1e0e')}</g>
    ${p('M14 26q0-8 10-8h2q10 0 10 8v26H14z', 'url(#email)')}${p('M18 28v18M25 26v20M32 28v18', 'none', '#8797ab')}${r(16, 52, 18, 7, 1, 'url(#laiton)')}${r(281, 32, 12, 12, 2, 'url(#laiton)')}${r(293, 35, 7, 6, 1, 'url(#acier)')}
    ${t(6, 14, 'robinet', 'petit', 'start')}${t(334, 26, 'purgeur', 'petit', 'end')}<g data-v="haut">${t(170, 88, 'air', 'sur')}</g><g data-v="bas">${t(170, 178, 'boues', 'sur')}</g>`)
    + vues([['haut', 'Froid en haut', "De l'air : il faut purger."], ['bas', 'Froid en bas', 'Des boues : désembouage.'], ['tout', 'Froid partout', 'Souvent le robinet : sa tige est coincée.']]),

  'poele-distance': svg(270, 'Distance entre le conduit émaillé et un mur qui peut brûler', `
    ${r(10, 4, 28, 254, 0, 'url(#boisV)')}<path class="trait" d="M4 259H336"/>${poele('d150', 150, 45)}${poele('d125', 125, 37.5)}${poele('d80', 80, 37.5)}${t(43, 112, 'mur qui', 'petit', 'start')}${t(43, 127, 'peut brûler', 'petit', 'start')}`)
    + vues([['d150', 'Ø 150', '3 fois le diamètre : 45 cm.'], ['d125', 'Ø 125', '3 fois le diamètre : 37,5 cm.'], ['d80', 'Ø 80', '3 fois 8 cm ne suffit pas : 37,5 cm au minimum.']]),

  etagere: svg(244, "Étagère : longueur de l'équerre et écart entre deux équerres", `
    <g data-v="cote">${r(24, 10, 40, 222, 0, 'url(#beton)')}${r(64, 86, 216, 17, 1, 'url(#bois)')}${p('M66 104H212V111H74V208H66z', 'url(#acier)')}${p('M74 178Q82 124 172 111H160Q84 122 74 160z', 'url(#acier)')}
      ${[128, 192].map(y => p(`M74 ${y - 6}q6 6 0 12z`, 'url(#acierV)') + r(30, y - 5, 36, 10, 3, 'url(#nylonV)') + filets(34, 62, y, 2, 5)).join('')}${r(100, 32, 16, 54, 2, '#c8402f')}${r(117, 26, 13, 60, 2, '#1f6fd1')}${r(131, 38, 18, 48, 2, '#2f9a57')}${p('M104 42h8M121 38h5M135 48h10', 'none', '#fff', 2)}<g transform="translate(24 0)">${p('M204 86h34l-4-26h-26z', '#c9764a')}<path d="M221 60q-16-6-18-24 17 3 18 22M221 60q14-8 20-24-19 2-20 22M221 58V32" fill="#4fa548" stroke="#2c6b27" stroke-width="1.300"/></g>
      ${cote(64, 16, 280, 16)}${t(176, 34, 'profondeur', 'petit')}${cote(64, 222, 212, 222)}${t(284, 226, 'au moins les 2/3', 'gras')}</g>
    <g data-v="face">${r(8, 86, 324, 17, 1, 'url(#bois)')}${[62, 270].map(x => r(x, 103, 12, 74, 2, 'url(#acier)') + c(x + 6, 124, 3.5, '#4a586d') + c(x + 6, 160, 3.5, '#4a586d')).join('')}${[[90, 50, '#c8402f'], [104, 58, '#1f6fd1'], [118, 46, '#2f9a57'], [132, 54, '#d9a62e'], [146, 50, '#7a52b3']].map(([x, h, k]) => r(x, 86 - h, 13, h, 2, k)).join('')}${p('M206 86h40l-5-30h-30z', '#c9764a')}<path d="M226 56q-18-6-20-24 18 3 20 22M226 56q15-8 22-26-20 3-22 24" fill="#4fa548" stroke="#2c6b27" stroke-width="1.300"/>
      ${cote(68, 194, 276, 194)}${t(172, 214, '80 cm au plus', 'gras')}${t(172, 232, 'pour une planche de 3 cm', 'petit')}${cote(8, 116, 62, 116)}${t(6, 136, 'moins', 'petit', 'start')}${t(6, 151, 'de 15 cm', 'petit', 'start')}</g>`)
    + vues([['cote', 'De côté', "L'équerre soutient au moins les deux tiers."], ['face', 'De face', 'Plus long ? Ajouter une équerre au milieu.']]),

  cylindre: svg(236, 'Cylindre : cotes A et B mesurées depuis le centre du trou de vis', `
    ${r(74, 26, 196, 40, 0, 'url(#bois)')}${r(74, 146, 196, 24, 0, 'url(#bois)')}${t(172, 18, 'épaisseur de la porte', 'petit')}
    ${r(62, 66, 98, 38, 16, 'url(#laitonV)', '#6d5310')}${r(184, 66, 98, 38, 16, 'url(#laitonV)', '#6d5310')}${p('M66 98H278V138q0 8-8 8H74q-8 0-8-8z', 'url(#laitonV)', '#6d5310')}${r(160, 62, 24, 40, 3, 'url(#acier)')}${p('M164 62V44q0-6 8-6t8 6V62z', 'url(#acier)')}
    ${c(172, 126, 7, '#33260a', '#6d5310')}${p('M168 126h8M172 122v8', 'none', '#b98722', 1.500)}${p('M62 82H36M62 88H42', 'none', '#8a97a9', 3)}${c(24, 85, 14, 'url(#laitonV)', '#6d5310')}<circle cx="20" cy="85" r="4.500" class="trou-cle"/>
    ${t(8, 56, 'dehors', 'gras', 'start')}${t(334, 90, 'dedans', 'gras', 'end')}<path class="trait fin" d="M172 134V206"/><path class="trait fin" d="M62 100V206M282 100V206"/>${cote(62, 196, 172, 196)}${cote(172, 196, 282, 196)}${t(117, 189, 'A', 'gras')}${t(227, 189, 'B', 'gras')}${t(172, 226, 'centre du trou de vis', 'petit')}`)
};

// Va-et-vient classique : allumé quand les deux interrupteurs sont sur la même navette. Phase distribuée : allumé quand l'un est sur la phase (1) et l'autre sur la lampe (2).
export function animerSchema(zone, vibrer) {
  const $ = s => zone.querySelector(s);
  const rejouer = q => { q.classList.remove('anime'); q.getBoundingClientRect(); q.classList.add('anime'); };
  const boutons = [...zone.querySelectorAll('[data-vue]')];
  if (boutons.length) {
    const voir = b => {
      boutons.forEach(x => x.setAttribute('aria-pressed', x === b)); $('.etat-schema').textContent = b.dataset.dire;
      zone.querySelectorAll('[data-v]').forEach(g => { const oui = g.dataset.v.split(' ').includes(b.dataset.vue); g.style.display = oui ? '' : 'none'; if (oui) g.querySelectorAll('.anime').forEach(rejouer); });
    };
    boutons.forEach(b => b.onclick = () => { vibrer(); voir(b); }); return voir(boutons[0]);
  }
  const eau = $('.eau');
  if (eau) { rejouer(eau); $('[data-rejouer]').onclick = () => rejouer(eau); return; }
  const flux = $('.flux'); if (!flux) return;
  if (flux.dataset.genre === 'permutateur') {
    // Milieu à 1 : le permutateur croise les deux navettes.
    const e = [0, 0, 0], h = [88, 128];
    const maj = () => {
      const [a, m, b] = e, d = a ^ m, allumee = d === b;
      $('.c1').setAttribute('d', `M28 108L72 ${h[a]}`); $('.c2').setAttribute('d', `M312 108L268 ${h[b]}`); $('.cp').setAttribute('d', m ? 'M148 88L192 128M148 128L192 88' : 'M148 88H192M148 128H192');
      $('svg').classList.toggle('allumee', allumee);
      flux.setAttribute('d', allumee ? `M8 190V108H28L72 ${h[a]}H148L192 ${h[d]}H268L312 108H332V244H183` : ''); if (allumee) rejouer(flux);
      $('.etat-schema').textContent = allumee ? 'Lampe allumée : le courant passe d\'un bout à l\'autre.' : 'Lampe éteinte : le chemin est coupé.';
    };
    zone.querySelectorAll('[data-inter]').forEach(b => b.onclick = () => { e[b.dataset.inter] ^= 1; vibrer(); maj(); }); return maj();
  }
  if (flux.dataset.genre === 'telerupteur') {
    let allumee = false, retour = 0;
    const maj = () => {
      $('.ct').setAttribute('d', allumee ? 'M300 126V82' : 'M300 126L284 90'); $('svg').classList.toggle('allumee', allumee);
      flux.setAttribute('d', allumee ? 'M8 40H300V270H183' : ''); if (allumee) rejouer(flux);
      $('.etat-schema').textContent = allumee ? 'Une impulsion : le contact se ferme, la lampe s\'allume.' : 'Appuyer sur n\'importe quel poussoir pour allumer.';
    };
    const bras = [...zone.querySelectorAll('.poussoir .contact')], x = [52, 112, 172], relacher = () => bras.forEach((q, i) => q.setAttribute('d', `M${x[i]} 106L${x[i] + 14} 74`));
    zone.querySelectorAll('[data-inter]').forEach(b => b.onclick = () => { const i = +b.dataset.inter; clearTimeout(retour); relacher(); bras[i].setAttribute('d', `M${x[i]} 106V70`); retour = setTimeout(relacher, 350); allumee = !allumee; vibrer(); maj(); if (!allumee) $('.etat-schema').textContent = 'Nouvelle impulsion : le contact s\'ouvre, la lampe s\'éteint.'; }); return maj();
  }
  const pos = [0, 0], y = [98, 146], distribuee = flux.classList.contains('distribuee');
  const maj = () => {
    if (distribuee) {
      const allumee = pos[0] !== pos[1];
      $('.c1').setAttribute('d', `M114 118L66 ${y[pos[0]]}`); $('.c2').setAttribute('d', `M226 118L274 ${y[pos[1]]}`);
      $('svg').classList.toggle('allumee', allumee);
      flux.setAttribute('d', !allumee ? '' : pos[1] ? 'M8 34H20V98H66L114 118H226L274 146H322V292H183' : 'M8 34H322V98H274L226 118H114L66 146H34V190H322V292H183'); if (allumee) rejouer(flux);
      $('.etat-schema').textContent = allumee ? "Lampe allumée : l'un est sur 1 (phase), l'autre sur 2 (lampe)." : 'Lampe éteinte : les deux sont sur la même borne.';
      return;
    }
    const allumee = pos[0] === pos[1];
    $('.c1').setAttribute('d', `M66 118L114 ${y[pos[0]]}`); $('.c2').setAttribute('d', `M274 118L226 ${y[pos[1]]}`);
    $('svg').classList.toggle('allumee', allumee);
    flux.setAttribute('d', allumee ? `M8 118H66L114 ${y[pos[0]]}H226L274 118H322V248H183` : ''); if (allumee) rejouer(flux);
    $('.etat-schema').textContent = allumee ? 'Lampe allumée : les deux sont sur la même navette.' : 'Lampe éteinte : le courant ne passe plus.';
  };
  zone.querySelectorAll('[data-inter]').forEach(b => b.onclick = () => { pos[b.dataset.inter] ^= 1; vibrer(); maj(); });
  maj();
}

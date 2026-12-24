// « Reconnaître une pièce » : un petit dessin par pièce, dans un cadre de 120 × 90. Textes dans data/pieces.json.
import { p, r, c, n, MAT, filets } from './schemas.js';
const O = '#2b3950', A = 'url(#acier)', AV = 'url(#acierV)', L = 'url(#laiton)', LV = 'url(#laitonV)', E = 'url(#email)';
// Les matières sont définies une seule fois par page.
export const MATIERES = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${MAT}<defs><linearGradient id="cuivreV" x2="0" y2="1"><stop offset="0" stop-color="#8f3f1c"/><stop offset=".3" stop-color="#ffc49e"/><stop offset=".6" stop-color="#d97742"/><stop offset="1" stop-color="#7a3214"/></linearGradient><linearGradient id="pvcV" x2="0" y2="1"><stop offset="0" stop-color="#6b7480"/><stop offset=".3" stop-color="#d5dbe2"/><stop offset=".65" stop-color="#a3adb9"/><stop offset="1" stop-color="#606a76"/></linearGradient><linearGradient id="noirV" x2="0" y2="1"><stop offset="0" stop-color="#15181d"/><stop offset=".3" stop-color="#6a7380"/><stop offset="1" stop-color="#15181d"/></linearGradient></defs></svg>`;
export const vignette = (corps, titre = '') => `<svg viewBox="0 0 120 90" ${titre ? `role="img" aria-label="${titre}"` : 'aria-hidden="true"'}>${corps}</svg>`;

/* ampoules : culot en bas */
const verre = d => p(d, '#fff3c4', '#b98a00', 1.6);
const filetE = (x, y, l, h, k) => r(x - l / 2, y, l, h, 3, A) + p(Array.from({ length: k }, (_, i) => `M${x - l / 2} ${n(y + h * (i + .75) / k)}L${x + l / 2} ${n(y + h * (i + .35) / k)}`).join(''), 'none', '#4a586d', 1.6);
const spot = bas => p('M28 8H92L78 46Q76 52 70 52H50Q44 52 42 46z', E) + p('M34 14H86', 'none', '#8797ab') + bas;
/* empreintes : tête de vis vue de face */
const tete = creux => c(60, 45, 37, A) + c(60, 45, 31, 'none', '#7f8ea3', 1.2) + creux;
const lobes = (R, k, creux) => { const q = []; for (let i = 0; i <= 72; i++) { const a = Math.PI * 2 * i / 72, m = R * (1 - creux * (1 - Math.cos(a * k)) / 2); q.push(`${n(60 + m * Math.sin(a))} ${n(45 - m * Math.cos(a))}`); } return `M${q.join('L')}z`; };
const N = '#1d2634';
/* tubes : longueur et coupe */
const tube = (fond, trait, bout) => p('M4 28H86V62H4z', fond, trait) + `<ellipse cx="86" cy="45" rx="13" ry="17" fill="${fond}" stroke="${trait}" stroke-width="1.400"/>${bout}`;
const ov = (rx, ry, fond, trait = 'none') => `<ellipse cx="86" cy="45" rx="${rx}" ry="${ry}" fill="${fond}" stroke="${trait}" stroke-width="1.400"/>`;
const pans = (x, y, l, h, fond = LV) => r(x, y, l, h, 2, fond) + p(`M${x} ${n(y + h * .28)}H${x + l}M${x} ${n(y + h * .72)}H${x + l}`, 'none', '#7c590f', 1.1);
const male = (x, l, R = 13) => r(x, 45 - R + 2, l, 2 * R - 4, 0, LV) + p(Array.from({ length: Math.floor(l / 5) }, (_, i) => `M${x + i * 5} ${45 - R + 2}l2.500 -2.500 2.500 2.500l-1 ${2 * R - 4}l-2.500 2.500 -2.500 -2.500z`).join(''), LV, '#7c590f', .8);

export const PIECES = {
  e27: vignette(verre('M44 50C44 40 32 36 32 22a28 21 0 0 1 56 0C88 36 76 40 76 50z') + filetE(60, 50, 34, 26, 4) + p('M50 76H70L66 84H54z', N)),
  e14: vignette(verre('M51 54C40 44 44 24 60 3C76 24 80 44 69 54z') + filetE(60, 54, 18, 20, 4) + p('M54 74H66L63 80H57z', N)),
  b22: vignette(verre('M46 48C46 38 34 34 34 21a26 19 0 0 1 52 0C86 34 74 38 74 48z') + r(46, 48, 28, 28, 2, A) + c(43, 60, 4, A) + c(77, 60, 4, A) + r(50, 76, 7, 5, 1, L) + r(63, 76, 7, 5, 1, L)),
  gu10: vignette(spot(r(44, 52, 32, 16, 2, E) + r(47, 68, 6, 8, 0, A) + r(45, 76, 10, 6, 2, A) + r(67, 68, 6, 8, 0, A) + r(65, 76, 10, 6, 2, A))),
  gu53: vignette(spot(r(48, 52, 24, 12, 2, E) + r(53, 64, 2.4, 20, 1, A, O, 1) + r(65, 64, 2.4, 20, 1, A, O, 1))),
  g9: vignette(verre('M46 54V22q0-14 14-14t14 14V54z') + p('M54 50L52 26l5 8 3-8 3 8 5-8-2 24', 'none', '#e07b00', 1.6) + r(44, 54, 32, 12, 2, E) + p('M50 66v12q0 5 3.500 5t3.500-5V66M63 66v12q0 5 3.500 5t3.500-5V66', 'none', '#66758a', 2.4)),
  g13: vignette(r(-6, 23, 88, 44, 0, '#fffbe8', '#b9a45a') + r(82, 21, 16, 48, 3, A) + r(98, 33, 14, 5, 2, L) + r(98, 53, 14, 5, 2, L)),
  g5: vignette(r(-6, 31, 88, 28, 0, '#fffbe8', '#b9a45a') + r(82, 30, 14, 30, 3, A) + r(96, 38, 14, 3.500, 1.500, L) + r(96, 49, 14, 3.500, 1.500, L)),

  fente: vignette(tete(r(27, 40, 66, 10, 1, N, 'none'))),
  phillips: vignette(tete(p('M55 21h10l2 17 17 2v10l-17 2-2 17H55l-2-17-17-2V40l17-2z', N, 'none'))),
  pozidriv: vignette(tete(p('M55 21h10l2 17 17 2v10l-17 2-2 17H55l-2-17-17-2V40l17-2z', N, 'none') + p('M42 27L78 63M78 27L42 63', 'none', N, 2.600))),
  torx: vignette(tete(p(lobes(23, 6, .3), N, 'none'))),
  allen: vignette(tete(p('M60 23L79 34V56L60 67L41 56V34z', N, 'none'))),

  bois: vignette(p('M8 28L22 39V51L8 62z', AV) + r(22, 39.5, 28, 11, 0, AV) + p('M50 40H100L114 45L100 50H50z', AV) + filets(50, 102, 45, 5, 7)),
  placo: vignette(p('M8 28Q20 36 26 41V49Q20 54 8 62z', 'url(#noirV)', '#0b0d10') + p('M26 41H104L114 45L104 49H26z', 'url(#noirV)', '#0b0d10') + Array.from({ length: 13 }, (_, i) => p(`M${30 + i * 5.8} 41l2-4.500 2 4.500-1 8-2 4.500-2-4.500z`, '#59626e', '#0b0d10', .8)).join('')),
  autoforeuse: vignette(r(6, 29, 14, 32, 2, AV) + p('M6 38H20M6 52H20', 'none', '#4a586d') + r(20, 25, 5, 40, 1, AV) + r(25, 40, 60, 10, 0, AV) + filets(27, 84, 45, 5, 7) + p('M85 40H104L114 45L104 50H85z', AV) + p('M88 40Q98 44 104 50M96 40Q104 44 110 46', 'none', N, 2)),
  tirefond: vignette(r(4, 23, 18, 44, 2, AV) + p('M4 35H22M4 55H22', 'none', '#4a586d') + r(22, 37, 26, 16, 0, AV) + p('M48 38H98L114 45L98 52H48z', AV) + filets(48, 99, 45, 7, 10)),
  tole: vignette(p('M20 26Q4 30 4 45T20 64z', AV) + p('M20 40H98L114 45L98 50H20z', AV) + filets(22, 100, 45, 5, 6)),
  boulon: vignette(r(4, 25, 16, 40, 2, AV) + p('M4 36H20M4 54H20', 'none', '#4a586d') + r(20, 38, 90, 14, 1, AV) + filets(46, 110, 45, 6.500, 5) + r(70, 23, 18, 44, 3, AV) + p('M70 35H88M70 55H88', 'none', '#4a586d')),

  bicone: vignette(r(-4, 36, 36, 18, 0, 'url(#cuivreV)', '#6d2d12') + r(88, 36, 36, 18, 0, 'url(#cuivreV)', '#6d2d12') + r(38, 30, 44, 30, 2, LV) + pans(20, 24, 22, 42) + pans(78, 24, 22, 42) + pans(51, 26, 18, 38)),
  sertir: vignette(r(-4, 33, 40, 24, 0, '#f2f5f8', '#6b7480') + r(84, 33, 40, 24, 0, '#f2f5f8', '#6b7480') + r(44, 30, 32, 30, 2, LV) + r(14, 29, 34, 32, 3, AV) + r(72, 29, 34, 32, 3, AV) + p('M23 29v32M31 29v32M81 29v32M89 29v32', 'none', '#4a586d', 1.600) + c(41, 45, 3.500, N) + c(79, 45, 3.500, N)),
  glissement: vignette(r(-4, 34, 44, 22, 0, '#e8685c', '#7d1a10') + r(80, 34, 44, 22, 0, '#e8685c', '#7d1a10') + r(18, 28, 26, 34, 3, LV) + r(76, 28, 26, 34, 3, LV) + r(44, 31, 32, 28, 1, LV) + r(54, 24, 12, 42, 2, LV)),
  instantane: vignette(r(-4, 35, 30, 20, 0, '#5a9fe6', '#0b3a75') + r(94, 35, 30, 20, 0, '#5a9fe6', '#0b3a75') + r(12, 31, 14, 28, 3, '#3a4350') + r(94, 31, 14, 28, 3, '#3a4350') + r(24, 24, 72, 42, 8, E) + p('M36 24v42M84 24v42', 'none', '#8797ab', 2)),
  pvc: vignette(p('M-4 28H52Q92 28 92 66V96H56V66Q56 64 52 64H-4z', 'url(#pvcV)', '#414a55') + r(10, 24, 12, 44, 3, 'url(#pvcV)', '#414a55') + r(52, 74, 44, 11, 3, 'url(#pvcV)', '#414a55')),
  souder: vignette(p('M-4 34H56Q84 34 84 62V96H62V62Q62 56 56 56H-4z', 'url(#cuivreV)', '#6d2d12') + r(24, 31, 14, 28, 2, 'url(#cuivreV)', '#6d2d12') + r(59, 72, 28, 12, 2, 'url(#cuivreV)', '#6d2d12') + p('M22 31q3 14 0 28M59 86q14 4 28 0', 'none', '#dfe5ec', 3)),
  mamelon: vignette(male(12, 35) + male(73, 35) + pans(46, 22, 28, 46)),
  manchon: vignette(pans(18, 18, 84, 54) + `<ellipse cx="102" cy="45" rx="9" ry="26" fill="#d9a62e" stroke="#6d5310" stroke-width="1.400"/><ellipse cx="102" cy="45" rx="6" ry="18" fill="#3a2a08"/>` + p('M99 32q4 13 0 26M103 30q4 15 0 30', 'none', '#b98722', 1.200)),

  cuivre: vignette(tube('url(#cuivreV)', '#6d2d12', ov(10.500, 14.500, '#3b1a0c'))),
  per: vignette(`<g transform="translate(0 -19)">${tube('#e8685c', '#7d1a10', ov(8.500, 11, '#4a120c'))}</g><g transform="translate(0 21)">${tube('#4f97e2', '#0b3a75', ov(8.500, 11, '#0a2344'))}</g>`),
  multicouche: vignette(tube('#f4f7fa', '#6b7480', ov(10.500, 14, '#8a97a8', '#3b4960') + ov(9, 12, '#f4f7fa', '#6b7480') + ov(7, 9.500, '#1d2634')) + p('M12 42h40M12 47h28', 'none', '#9aa6b5', 2)),
  pvcgris: vignette(p('M-4 18H82V72H-4z', 'url(#pvcV)', '#414a55') + `<ellipse cx="82" cy="45" rx="19" ry="27" fill="#b3bcc7" stroke="#414a55" stroke-width="1.400"/><ellipse cx="82" cy="45" rx="16.500" ry="24" fill="#232b36"/>`),

  nylon: vignette(p('M14 27h5v36h-5z', 'url(#nylonV)') + p('M19 31H64l3-5 4 5 3-5 4 5 3-5 4 5 3-5 4 5h6l10 9v10l-10 9h-6l-4 5-3-5-4 5-3-5-4 5-3-5-4 5-3-5H19z', 'url(#nylonV)') + p('M56 45H112', 'none', O, 2) + p('M19 45H40', 'none', '#46536a', 8)),
  autoforeplac: vignette(p('M8 24Q18 24 22 32V58Q18 66 8 66z', AV) + p('M22 36H92L112 45L92 54H22z', AV) + Array.from({ length: 5 }, (_, i) => p(`M${28 + i * 14} 36l6-10 5 10-5 18-6 10-5-10z`, AV)).join('')),
  molly: vignette(p('M10 24h5v42h-5z', AV) + p('M15 26L30 31M15 64L30 59', 'none', '#66758a', 3) + r(15, 33, 78, 24, 2, AV) + p('M34 39H74M34 51H74', 'none', N, 5) + p('M34 45H74', 'none', '#c6d0dd', 3) + r(80, 32, 16, 26, 3, AV) + r(96, 41, 14, 8, 1, AV) + filets(96, 110, 45, 4, 4) + p('M10 35q-8 10 0 20z', AV)),
  bascule: vignette(r(6, 41, 104, 8, 1, AV) + filets(20, 110, 45, 4, 5) + p('M10 34q-7 11 0 22h6V34z', AV) + p('M70 40Q52 14 38 8L34 14Q46 26 58 45zM70 50Q52 76 38 82L34 76Q46 64 58 45z', AV) + r(62, 36, 16, 18, 3, AV)),
  goujon: vignette(r(4, 38, 108, 14, 1, AV) + filets(4, 52, 45, 6.500, 5) + r(18, 23, 14, 44, 2, AV) + p('M18 35H32M18 55H32', 'none', '#4a586d') + r(32, 20, 4, 50, 1, AV) + p('M78 36H98V54H78zM98 38L114 34V56L98 52z', AV) + p('M84 36v18M91 36v18', 'none', '#4a586d', 2)),
  tamis: vignette(r(34, 26, 80, 38, 6, '#dfe6ee') + p(Array.from({ length: 12 }, (_, i) => `M${40 + i * 6.200} 26V64`).join('') + 'M34 35H114M34 45H114M34 55H114', 'none', '#7f8ea3', 1.100) + r(28, 22, 7, 46, 2, '#aab6c5') + r(2, 40, 88, 10, 1, AV) + filets(2, 90, 45, 4.500, 5))
};

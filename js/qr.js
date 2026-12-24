// Dessine un QR code sans bibliothèque ni réseau. Mode octets (UTF-8), correction d'erreurs M, versions 1 à 20 (norme ISO/IEC 18004).
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26];
const BLOCS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16];
const modules = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
const utiles = v => Math.floor(modules(v) / 8) - ECC[v] * BLOCS[v];
export const MAXI = utiles(20) - 3;

const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
function diviseur(degre) {
  const r = Array(degre).fill(0); r[degre - 1] = 1; let racine = 1;
  for (let i = 0; i < degre; i++) { for (let j = 0; j < degre; j++) { r[j] = mul(r[j], racine); if (j + 1 < degre) r[j] ^= r[j + 1]; } racine = mul(racine, 2); }
  return r;
}
function reste(donnees, div) { const r = div.map(() => 0); for (const b of donnees) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; }

// Renvoie une grille de booléens : true = noir.
export function grilleQR(texte) {
  const octets = [...new TextEncoder().encode(texte)];
  let v = 1; while (v <= 20 && 4 + (v < 10 ? 8 : 16) + octets.length * 8 > utiles(v) * 8) v++;
  if (v > 20) throw new RangeError('texte trop long');
  const bits = [], met = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  met(4, 4); met(octets.length, v < 10 ? 8 : 16); octets.forEach(o => met(o, 8));
  const place = utiles(v) * 8; met(0, Math.min(4, place - bits.length)); met(0, (8 - bits.length % 8) % 8);
  for (let p = 0xec; bits.length < place; p ^= 0xec ^ 0x11) met(p, 8);
  const mots = []; for (let i = 0; i < bits.length; i += 8) mots.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));

  const nb = BLOCS[v], ecc = ECC[v], brut = Math.floor(modules(v) / 8), courts = nb - brut % nb, long = Math.floor(brut / nb), div = diviseur(ecc), blocs = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = mots.slice(k, k + long - ecc + (i < courts ? 0 : 1)); k += d.length; const e = reste(d, div); if (i < courts) d.push(null); blocs.push([...d, ...e]); }
  const suite = []; for (let i = 0; i < blocs[0].length; i++) for (const b of blocs) if (b[i] !== null) suite.push(b[i]);

  const t = v * 4 + 17, g = Array.from({ length: t }, () => Array(t).fill(false)), fixe = Array.from({ length: t }, () => Array(t).fill(false));
  const pose = (x, y, n) => { g[y][x] = !!n; fixe[y][x] = true; };
  for (let i = 0; i < t; i++) { pose(6, i, i % 2 === 0); pose(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [t - 4, 3], [3, t - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < t && y >= 0 && y < t) pose(x, y, d !== 2 && d !== 4);
  }
  if (v > 1) {
    const n = Math.floor(v / 7) + 2, pas = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, pos = [6]; for (let p = t - 7; pos.length < n; p -= pas) pos.splice(1, 0, p);
    pos.forEach((x, i) => pos.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) pose(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  }
  const format = masque => {
    let r = masque; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((masque << 10) | r) ^ 0x5412, bit = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) pose(8, i, bit(i)); pose(8, 7, bit(6)); pose(8, 8, bit(7)); pose(7, 8, bit(8)); for (let i = 9; i < 15; i++) pose(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) pose(t - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) pose(8, t - 15 + i, bit(i)); pose(8, t - 8, 1);
  };
  format(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const x = t - 11 + i % 3, y = Math.floor(i / 3); pose(x, y, (b >>> i) & 1); pose(y, x, (b >>> i) & 1); } }
  let k = 0;
  for (let d = t - 1; d >= 1; d -= 2) { if (d === 6) d = 5; for (let i = 0; i < t; i++) for (let j = 0; j < 2; j++) { const x = d - j, y = ((d + 1) & 2) === 0 ? t - 1 - i : i; if (!fixe[y][x] && k < suite.length * 8) { g[y][x] = !!((suite[k >>> 3] >>> (7 - (k & 7))) & 1); k++; } } }

  const M = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const applique = m => { for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) if (!fixe[y][x] && M[m](x, y) === 0) g[y][x] = !g[y][x]; };
  // Le masque retenu est celui qui laisse le moins de grandes zones unies.
  const note = () => {
    let s = 0, noirs = 0; const motif = /(?=10111010000|00001011101)/g;
    for (const lit of [(a, b) => g[a][b], (a, b) => g[b][a]]) for (let a = 0; a < t; a++) { const l = Array.from({ length: t }, (_, b) => lit(a, b) ? 1 : 0).join(''); for (const [z] of l.matchAll(/0{5,}|1{5,}/g)) s += z.length - 2; s += 40 * [...l.matchAll(motif)].length; }
    for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { noirs += g[y][x]; if (x && y && g[y][x] === g[y - 1][x] && g[y][x] === g[y][x - 1] && g[y][x] === g[y - 1][x - 1]) s += 3; }
    return s + 10 * Math.floor(Math.abs(noirs * 20 - t * t * 10) / (t * t));
  };
  let mieux = 0, bas = Infinity; for (let m = 0; m < 8; m++) { applique(m); format(m); const s = note(); if (s < bas) { bas = s; mieux = m; } applique(m); }
  applique(mieux); format(mieux);
  return g;
}
// Toujours noir sur blanc, avec la marge de 4 carrés, même en thème sombre.
export function dessinQR(texte) {
  const g = grilleQR(texte), t = g.length + 8;
  return `<svg viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="#fff" d="M0 0h${t}v${t}H0z"/><path fill="#000" d="${g.map((l, y) => l.map((n, x) => n ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join('')}"/></svg>`;
}

// Règle à l'écran. L'échelle se règle avec le petit côté d'une carte bancaire : 53,98 mm (format ID-1, ISO/IEC 7810).
import { echelle, enregistrerEchelle } from './stockage.js';
const CARTE = 53.98, fr = n => String(n).replace('.', ',');
export function pageRegle(vue, esc, filetages, mode) {
  const e = echelle(); if (mode === 'echelle' || !e) return regler(vue, e);
  const rond = mode === 'diametre', k = e.px, ecran = Math.min(vue.clientWidth, 460), haut = Math.max(260, Math.min(innerHeight - (rond ? 430 : 330), 620)), maxi = rond ? Math.floor(Math.min(ecran - 8, haut - 8) / k) : Math.floor((haut - 6) / k);
  let mm = Math.min(rond ? 21 : 40, maxi);
  vue.innerHTML = `<h1>Règle</h1><div class="rangee deux"><a class="bouton" href="#/regle"${rond ? '' : ' aria-current="true"'}>Longueur</a><a class="bouton" href="#/regle/diametre"${rond ? ' aria-current="true"' : ''}>Diamètre</a></div>
    <div class="mesure" style="height:${haut}px" id="zone" role="slider" tabindex="0" aria-label="Mesure en millimètres" aria-valuemin="1" aria-valuemax="${maxi}"><svg width="100%" height="${haut}" aria-hidden="true">${rond ? '<line class="fil" id="a" x2="100%"/><line class="fil" id="b" x2="100%"/><circle id="c" cx="50%"/>'
      : Array.from({ length: maxi + 1 }, (_, i) => `<path d="M0 ${(i * k + 1).toFixed(2)}H${i % 10 ? i % 5 ? 14 : 22 : 32}"/>${i % 10 ? '' : `<text x="38" y="${(i * k + (i ? 6 : 15)).toFixed(1)}">${i}</text>`}`).join('') + '<line class="fil" id="a" x2="100%"/>'}</svg></div>
    <div class="lecture"><button type="button" class="bouton" id="moins" aria-label="Un demi-millimètre de moins">−</button><output id="val"></output><button type="button" class="bouton" id="plus" aria-label="Un demi-millimètre de plus">+</button></div>
    <p id="aide" class="doux"></p><p class="doux">${rond ? 'Poser la pièce au milieu, puis glisser le doigt jusqu\'à ce que le cercle ou les deux lignes la touchent.' : 'Poser la pièce contre le bord du haut, puis glisser la ligne jusqu\'au bout.'} Mesure approchée : pour une pièce précise, prendre un pied à coulisse.</p><p><a class="bouton" href="#/regle/echelle">Refaire le réglage</a></p>
    ${e.dpr !== devicePixelRatio ? '<p class="incertain"><b>Réglage à refaire.</b> L\'affichage a changé depuis le dernier réglage.</p>' : ''}`;
  const zone = vue.querySelector('#zone'), pose = (id, y) => { const l = vue.querySelector(id); l.setAttribute('y1', y); l.setAttribute('y2', y); };
  const maj = v => {
    mm = Math.max(1, Math.min(maxi, Math.round(v * 2) / 2)); vue.querySelector('#val').textContent = fr(mm) + '\u00a0mm'; zone.setAttribute('aria-valuenow', mm); zone.setAttribute('aria-valuetext', fr(mm) + ' millimètres');
    if (!rond) return pose('#a', mm * k + 1);
    const c = vue.querySelector('#c'); c.setAttribute('cy', haut / 2); c.setAttribute('r', mm * k / 2); pose('#a', haut / 2 - mm * k / 2); pose('#b', haut / 2 + mm * k / 2);
    const f = filetages.map(l => ({ l, d: Math.abs(parseFloat(l[2]) - mm) })).sort((a, b) => a.d - b.d)[0];
    vue.querySelector('#aide').innerHTML = f && f.d <= 1.5 ? `<b>Si c'est un filetage mâle :</b> sans doute ${esc(f.l[0])}, soit ${esc(f.l[1])} pouce. <a href="#/fiche/filetages">Voir la fiche</a>` : '';
  };
  const suivre = ev => { const z = zone.getBoundingClientRect(); maj(rond ? 2 * Math.hypot(ev.clientX - z.left - z.width / 2, ev.clientY - z.top - haut / 2) / k : (ev.clientY - z.top - 1) / k); };
  zone.onpointerdown = ev => { try { zone.setPointerCapture(ev.pointerId); } catch { /* pointeur simulé */ } suivre(ev); }; zone.onpointermove = ev => { if (ev.buttons) suivre(ev); };
  zone.onkeydown = ev => { const s = { ArrowUp: rond ? .5 : -.5, ArrowDown: rond ? -.5 : .5, ArrowLeft: -.5, ArrowRight: .5 }[ev.key]; if (s) { ev.preventDefault(); ev.stopPropagation(); maj(mm + s); } };
  vue.querySelector('#moins').onclick = () => maj(mm - .5); vue.querySelector('#plus').onclick = () => maj(mm + .5); maj(mm);
}
function regler(vue, e) {
  let px = (e?.px || 6.2) * CARTE;
  vue.innerHTML = `<h1>Régler la règle</h1><p class="reponse">Poser une carte bancaire debout sur la carte dessinée, bord gauche contre bord gauche.</p>
    <div class="mesure etalon"><div id="carte"><span>petit côté de la carte</span></div></div>
    <p>Appuyer sur − ou + jusqu'à ce que le bord droit tombe juste. À faire une seule fois.</p>
    <div class="lecture"><button type="button" class="bouton" id="moins" aria-label="Plus étroit">−</button><input type="range" id="large" min="150" max="460" step="0.5" aria-label="Largeur de la carte"><button type="button" class="bouton" id="plus" aria-label="Plus large">+</button></div>
    <p><button type="button" class="bouton plein" id="ok">C'est juste, enregistrer</button></p><p id="etat" class="doux" aria-live="polite">Aucune donnée de la carte n'est lue : elle sert seulement de gabarit.</p>`;
  const r = vue.querySelector('#large'), maj = v => { px = Math.max(150, Math.min(460, v)); r.value = px; vue.querySelector('#carte').style.width = px + 'px'; };
  r.oninput = () => maj(+r.value); vue.querySelector('#moins').onclick = () => maj(px - 1); vue.querySelector('#plus').onclick = () => maj(px + 1); maj(px);
  vue.querySelector('#ok').onclick = () => { if (!enregistrerEchelle({ px: px / CARTE, dpr: devicePixelRatio })) vue.querySelector('#etat').textContent = 'Enregistrement impossible : stockage plein ou bloqué.'; else if (location.hash === '#/regle') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/regle'; };
}

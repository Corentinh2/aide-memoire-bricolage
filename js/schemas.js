// Schémas dessinés en SVG. Les couleurs viennent de css/style.css (clair et sombre).
const t = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
const inter = (x, nom) => `<rect x="${x}" y="70" width="76" height="96" rx="6" class="boite"/>${t(x + 38, 60, nom, 'gras')}`;
const borne = (x, y, n) => `<circle cx="${x}" cy="${y}" r="5" class="borne"/>${t(x, y - 9, n, 'petit')}`;

export const SCHEMAS = {
  'va-et-vient': `<svg viewBox="0 0 340 290" role="img" aria-label="Deux interrupteurs reliés par deux navettes, phase sur L du premier, lampe sur L du second">
    ${inter(52, 'Interrupteur 1')}${inter(212, 'Interrupteur 2')}
    <path class="phase" d="M12 118H66"/><path class="navette" d="M114 98H226M114 146H226"/><path class="retour" d="M274 118H320V232H196"/>
    <path class="contact c1" d="M66 118L114 98"/><path class="contact c2" d="M274 118L226 98"/>
    <path class="flux" d=""/>
    ${borne(66, 118, 'L')}${borne(114, 98, '1')}${borne(114, 146, '2')}${borne(226, 98, '1')}${borne(226, 146, '2')}${borne(274, 118, 'L')}
    ${t(170, 90, 'navette', 'petit')}${t(170, 138, 'navette', 'petit')}${t(8, 106, 'Phase', 'petit', 'start')}
    <circle cx="170" cy="232" r="26" class="lampe"/><path class="trait croix" d="M152 214L188 250M188 214L152 250"/>${t(170, 278, 'Lampe', 'gras')}
    <path class="neutre" d="M12 224H146"/><path class="terre" d="M12 242H112"/><circle cx="117" cy="242" r="5" class="borne"/>${t(12, 214, 'Neutre (bleu)', 'petit', 'start')}${t(12, 260, 'Terre (vert-jaune)', 'petit', 'start')}${t(12, 276, 'si borne de terre', 'petit', 'start')}${t(318, 252, 'retour lampe', 'petit', 'end')}</svg>
    <div class="commandes"><button type="button" class="bouton" data-inter="0">Interrupteur 1</button><button type="button" class="bouton" data-inter="1">Interrupteur 2</button></div><p class="etat-schema" aria-live="polite"></p>`,
  'evacuation-pente': `<svg viewBox="0 0 340 230" role="img" aria-label="Évier, siphon et tuyau en pente d'au moins 1 cm par mètre jusqu'à la chute">
    <path class="tube" d="M20 34H112V74H20z"/>${t(66, 58, 'Évier', 'gras')}
    <path class="tube" d="M276 20h26v196h-26z"/><path class="tuyau-bord" d="M65 73V112a18 18 0 0 0 36 0V110Q101 100 112 101L277 124"/><path class="tuyau" d="M65 75V112a18 18 0 0 0 36 0V110Q101 100 112 101L279 124"/>
    <path class="eau" d="M65 78V112a18 18 0 0 0 36 0V110Q101 100 112 101L280 124.500Q289 126 289 136V212"/>
    <path class="trait fin" d="M106 150H276"/><path class="cote" d="M106 144V156M276 144V156"/>${t(191, 172, '1 m de tuyau', 'petit')}${t(191, 190, 'au moins 1 cm plus bas', 'gras')}
    ${t(46, 158, 'Siphon', 'petit')}${t(308, 16, 'Chute', 'petit')}</svg><button type="button" class="bouton" data-rejouer>Faire couler l'eau</button>`,
  volumes: `<svg viewBox="0 0 340 300" role="img" aria-label="Volumes vus de côté : 0 dans la baignoire, 1 au-dessus jusqu'à 2,25 m, 2 sur 60 cm autour">
    <rect x="40" y="60" width="130" height="150" class="v1"/><path d="M40 210H170V258H40z" class="v0"/><rect x="170" y="60" width="62" height="198" class="v2"/>
    <path class="trait" d="M10 258H330M40 24V258"/><path class="trait fin" d="M40 60H232"/>
    ${t(105, 138, 'Volume 1', 'gras')}${t(105, 158, '12 V, IPX4', 'petit')}${t(105, 232, 'Volume 0', 'gras')}${t(105, 249, '12 V, IPX7', 'petit')}
    ${t(201, 138, 'Vol. 2', 'gras')}${t(201, 158, 'IPX4', 'petit')}${t(201, 174, 'classe II', 'petit')}${t(284, 138, 'Hors', 'gras')}${t(284, 156, 'volumes', 'gras')}
    <path class="cote" d="M170 274H232M170 268V280M232 268V280"/>${t(201, 293, '60 cm', 'petit')}${t(136, 50, "Jusqu'à 2,25 m de haut", 'petit')}${t(105, 278, 'Baignoire', 'petit')}</svg>`,
  cylindre: `<svg viewBox="0 0 340 220" role="img" aria-label="Cylindre : cotes A et B mesurées depuis le centre du trou de vis">
    <rect x="66" y="30" width="196" height="130" class="porte"/>${t(164, 24, 'Épaisseur de la porte', 'petit')}
    <rect x="56" y="70" width="216" height="46" rx="8" class="boite"/><circle cx="154" cy="104" r="6" class="trou"/><rect x="144" y="66" width="20" height="20" class="came"/>
    ${t(6, 98, 'Dehors', 'petit', 'start')}${t(334, 98, 'Dedans', 'petit', 'end')}<path class="trait fin" d="M154 110V184"/>
    <path class="cote" d="M56 176H154M56 168V184M154 168V184M272 168V184M154 176H272"/>${t(105, 198, 'A', 'gras')}${t(213, 198, 'B', 'gras')}${t(154, 214, 'centre du trou de vis', 'petit')}</svg>`
};

// Va-et-vient : la lampe s'allume quand les deux interrupteurs sont sur la même navette.
export function animerSchema(zone, vibrer) {
  const $ = s => zone.querySelector(s);
  const rejouer = p => { p.classList.remove('anime'); p.getBoundingClientRect(); p.classList.add('anime'); };
  const eau = $('.eau');
  if (eau) { rejouer(eau); $('[data-rejouer]').onclick = () => rejouer(eau); return; }
  const flux = $('.flux'); if (!flux) return;
  const pos = [0, 0], y = [98, 146];
  const maj = () => {
    const allumee = pos[0] === pos[1];
    $('.c1').setAttribute('d', `M66 118L114 ${y[pos[0]]}`); $('.c2').setAttribute('d', `M274 118L226 ${y[pos[1]]}`);
    zone.classList.toggle('schema-allume', allumee); $('svg').classList.toggle('allumee', allumee);
    flux.setAttribute('d', allumee ? `M12 118H66L114 ${y[pos[0]]}H226L274 118H320V232H196` : ''); if (allumee) rejouer(flux);
    $('.etat-schema').textContent = allumee ? 'Lampe allumée : les deux sont sur la même navette.' : 'Lampe éteinte : le courant ne passe plus.';
  };
  zone.querySelectorAll('[data-inter]').forEach(b => b.onclick = () => { pos[b.dataset.inter] ^= 1; vibrer(); maj(); });
  maj();
}

// Schémas dessinés en SVG. Les couleurs viennent de css/style.css (clair et sombre).
const t = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
const inter = (x, nom) => `<rect x="${x}" y="70" width="76" height="96" rx="6" class="boite"/>${t(x + 38, 60, nom, 'gras')}`;
const borne = (x, y, n) => `<circle cx="${x}" cy="${y}" r="5" class="borne"/>${t(x, y - 9, n, 'petit')}`;

export const SCHEMAS = {
  'va-et-vient': `<svg viewBox="0 0 340 300" role="img" aria-label="Deux interrupteurs reliés par deux navettes, phase sur L du premier, lampe sur L du second">
    ${inter(52, 'Interrupteur 1')}${inter(212, 'Interrupteur 2')}
    <path class="phase" d="M12 118H66"/><path class="navette" d="M114 98H226M114 146H226"/><path class="retour" d="M274 118H320V232H196"/>
    ${borne(66, 118, 'L')}${borne(114, 98, '1')}${borne(114, 146, '2')}${borne(226, 98, '1')}${borne(226, 146, '2')}${borne(274, 118, 'L')}
    ${t(170, 90, 'navette', 'petit')}${t(170, 138, 'navette', 'petit')}${t(8, 106, 'Phase', 'petit', 'start')}
    <circle cx="170" cy="232" r="26" class="lampe"/><path class="trait" d="M152 214L188 250M188 214L152 250"/>${t(170, 278, 'Lampe', 'gras')}
    <path class="neutre" d="M12 224H146"/><path class="terre" d="M12 242H146"/>${t(12, 214, 'Neutre (bleu)', 'petit', 'start')}${t(12, 260, 'Terre (vert-jaune)', 'petit', 'start')}${t(318, 252, 'retour lampe', 'petit', 'end')}</svg>`,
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

// Schémas dessinés en SVG. Les couleurs viennent de css/style.css (clair et sombre).
const t = (x, y, s, c = '', a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${s}</text>`;
const inter = (x, nom) => `<rect x="${x}" y="70" width="76" height="96" rx="6" class="boite"/>${t(x + 38, 60, nom, 'gras')}`;
const borne = (x, y, n) => `<circle cx="${x}" cy="${y}" r="5" class="borne"/>${t(x, y - 9, n, 'petit')}`;

// Plusieurs vues d'un même dessin : vues([[code, bouton, phrase], …]) et <g data-v="code">.
const vues = l => `<div class="commandes n${l.length}">${l.map(([c, b, p], i) => `<button type="button" class="bouton" data-vue="${c}" data-dire="${p}" aria-pressed="${!i}">${b}</button>`).join('')}</div><p class="etat-schema" aria-live="polite"></p>`;
const cote = (x1, y1, x2, y2) => x1 === x2 ? `<path class="cote" d="M${x1} ${y1}V${y2}M${x1 - 5} ${y1}H${x1 + 5}M${x1 - 5} ${y2}H${x1 + 5}"/>` : `<path class="cote" d="M${x1} ${y1}H${x2}M${x1} ${y1 - 5}V${y1 + 5}M${x2} ${y1 - 5}V${y1 + 5}"/>`;
const svg = (h, titre, corps) => `<svg viewBox="0 0 340 ${h}" role="img" aria-label="${titre}">${corps}</svg>`;
const SIPHON = 'M88 74V190a50 50 0 0 0 100 0V160Q188 132 216 132H336';
const filet = (x, y, w, h, pas) => Array.from({ length: Math.floor(w / pas) }, (_, i) => `<path class="filet" d="M${x + i * pas + 3} ${y}L${x + i * pas - 1} ${y + h}"/>`).join('');
// Conduit émaillé : 3 fois le diamètre, 37,5 cm au minimum. Échelle : 0,2 px par mm.
const poele = (code, d, cm) => { const l = d * .2, e = cm * 2, x = 34 + e; return `<g data-v="${code}"><rect x="${x}" y="8" width="${l}" height="142" class="metal"/><rect x="${x + l / 2 - 42}" y="150" width="84" height="98" rx="6" class="boite"/><rect x="${x + l / 2 - 28}" y="172" width="56" height="42" rx="4" class="vitre"/><path class="flamme" d="M${x + l / 2} 178c3 9 12 12 12 22a12 12 0 0 1-24 0c0-6 4-8 6-11 1 3 3 4 4 4 1-6-1-10 2-15z"/>${cote(34, 78, x, 78)}${t(34 + e / 2, 70, String(cm).replace('.', ',') + ' cm', 'gras')}${t(x + l + 8, 30, 'Ø ' + d, 'gras', 'start')}</g>`; };
const male = (code, mm) => { const h = mm * 3, y = 100 - h / 2; return `<g data-v="${code}"><rect x="150" y="${y}" width="104" height="${h}" class="laiton"/>${filet(154, y, 100, h, 9)}<path class="trait fin" d="M150 ${y}H100M150 ${y + h}H100"/>${cote(108, y, 108, y + h)}${t(98, 105, mm + ' mm', 'gras', 'end')}</g>`; };
const vis = (x1, x2, y) => `<rect x="${x1 - 8}" y="${y - 9}" width="8" height="18" rx="2" class="metal"/><rect x="${x1}" y="${y - 3.5}" width="${x2 - x1}" height="7" class="metal"/>${filet(x1 + 20, y - 4, x2 - x1 - 20, 8, 8)}`;
const objet = '<rect x="62" y="40" width="22" height="140" class="bois"/>';
const foret = (x, pointe) => `<rect x="${x - 7}" y="24" width="14" height="40" class="metal"/><rect x="${x - 13}" y="64" width="26" height="112" class="metal"/>${[0, 1, 2, 3].map(i => `<path class="helice" d="M${x - 13} ${90 + i * 24}L${x + 13} ${72 + i * 24}"/>`).join('')}${pointe}`;

const DESSINS = {
  siphon: svg(286, "Siphon en coupe : 5 cm d'eau restent dans le coude et bloquent les odeurs", `
    <defs><clipPath id="niveau"><path d="M0 149H211V286H0z"/></clipPath></defs>
    <path class="tube" d="M16 22H160V30Q158 74 112 74H64Q18 74 16 30z"/>${t(88, 52, 'Évier', 'gras')}
    <path class="tuyau-bord gros" d="${SIPHON}"/><path class="tuyau gros" d="${SIPHON}"/>
    <g data-v="plein coule"><path class="eau-pleine gros" clip-path="url(#niveau)" d="${SIPHON}"/><path class="surface" d="M71 149H105M171 149H211"/>${cote(120, 149, 120, 219)}${t(145, 182, '5 cm', 'gras')}${t(145, 197, "d'eau", 'petit')}</g>
    <g data-v="plein"><path class="odeur" d="M334 126q-8-8-16 0t-16 0-16 0-16 0-16 0"/><path class="stop" d="M224 118L242 142M242 118L224 142"/>${t(290, 104, 'odeur', 'petit')}</g>
    <g data-v="vide"><path class="odeur monte anime" d="M334 132H216Q188 132 188 160V190a50 50 0 0 1-100 0V66"/><path class="odeur" d="M78 78L88 64 98 78"/>${t(290, 104, 'odeur', 'petit')}</g>
    <g data-v="coule"><path class="eau anime" d="M88 78V190a50 50 0 0 0 100 0V160Q188 134 216 138H336"/></g>
    ${t(290, 176, "Vers l'égout", 'petit')}${t(138, 279, 'Siphon', 'gras')}`) + vues([['plein', 'Plein', "L'eau bloque l'odeur."], ['vide', 'Vide', "Plus d'eau : l'odeur remonte."], ['coule', "L'eau coule", "L'eau passe, et il en reste toujours."]]),

  'evacuation-pente': svg(248, "Évier, siphon et tuyau en pente d'au moins 1 cm par mètre jusqu'à la chute", `
    <defs><clipPath id="garde"><path d="M0 107H121V200H0z"/></clipPath></defs>
    <path class="tube" d="M14 24H128V30Q126 60 96 60H46Q16 60 14 30z"/>${t(71, 47, 'Évier', 'gras')}
    <path class="tuyau-bord large" d="M306 6V240"/><path class="tuyau large" d="M306 0V248"/>
    <path class="tuyau-bord" d="M71 60V126a20 20 0 0 0 40 0V112Q111 97 126 99L294 126"/><path class="tuyau" d="M71 58V126a20 20 0 0 0 40 0V112Q111 97 126 99L300 127"/>
    <path class="eau-pleine" clip-path="url(#garde)" d="M71 58V126a20 20 0 0 0 40 0V112Q111 97 126 99L300 127"/>
    <path class="eau" d="M71 62V126a20 20 0 0 0 40 0V112Q111 97 126 99L296 126Q306 128 306 138V240"/>
    <path class="collier" d="M168 92V118M236 103V129"/>
    <path class="trait fin" d="M126 152H290"/>${cote(126, 164, 290, 164)}${t(208, 184, '1 mètre', 'petit')}${t(208, 204, 'au moins 1 cm plus bas', 'gras')}
    ${t(91, 172, 'Siphon', 'petit')}${t(202, 82, 'collier', 'petit')}${t(284, 20, 'Chute', 'petit', 'end')}`) + `<button type="button" class="bouton" data-rejouer>Faire couler l'eau</button>`,

  radiateur: svg(214, 'Radiateur : zone froide en haut, en bas ou partout', `
    <g data-v="haut"><rect x="66" y="26" width="208" height="58" class="froid"/><rect x="66" y="84" width="208" height="86" class="chaud"/><g class="bulles"><circle cx="100" cy="48" r="8"/><circle cx="132" cy="60" r="6"/><circle cx="168" cy="46" r="9"/><circle cx="208" cy="58" r="6"/><circle cx="240" cy="48" r="8"/></g></g>
    <g data-v="bas"><rect x="66" y="26" width="208" height="86" class="chaud"/><rect x="66" y="112" width="208" height="58" class="froid"/><rect x="70" y="146" width="200" height="22" rx="8" class="boue"/></g>
    <g data-v="tout"><rect x="66" y="26" width="208" height="144" class="froid"/></g>
    <g class="colonnes-rad">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${66 + i * 34.7}" y="20" width="34.7" height="156" rx="9"/>`).join('')}</g>
    <path class="trait" d="M66 38H34V204M274 162H306V204"/><rect x="22" y="28" width="24" height="20" rx="5" class="laiton"/><circle cx="284" cy="34" r="6" class="borne"/><path class="trait" d="M274 34H279"/>${t(326, 24, 'purgeur', 'petit', 'end')}${t(14, 20, 'robinet', 'petit', 'start')}
    <g data-v="haut">${t(170, 74, 'air', 'sur')}</g><g data-v="bas">${t(170, 162, 'boues', 'sur')}</g>`) + vues([['haut', 'Froid en haut', "De l'air : il faut purger."], ['bas', 'Froid en bas', 'Des boues : désembouage.'], ['tout', 'Froid partout', 'Souvent le robinet : sa tige est coincée.']]),

  'poele-distance': svg(262, 'Distance entre le conduit émaillé et un mur qui peut brûler', `
    <rect x="12" y="8" width="22" height="240" class="bois"/><path class="trait" d="M6 248H334"/>${poele('d150', 150, 45)}${poele('d125', 125, 37.5)}${poele('d80', 80, 37.5)}
    ${t(39, 112, 'mur qui', 'petit', 'start')}${t(39, 127, 'peut brûler', 'petit', 'start')}`) + vues([['d150', 'Ø 150', '3 fois le diamètre : 45 cm.'], ['d125', 'Ø 125', '3 fois le diamètre : 37,5 cm.'], ['d80', 'Ø 80', '3 fois 8 cm ne suffit pas : 37,5 cm au minimum.']]),

  'interrupteur-simple': svg(230, 'Interrupteur simple : phase sur L, retour de lampe sur 1', `
    <rect x="96" y="44" width="92" height="78" rx="6" class="boite"/>${t(142, 34, 'Interrupteur', 'gras')}
    <path class="phase" d="M12 84H112"/><path class="retour" d="M172 84H300V176H248"/>
    <g data-v="allume"><path class="contact" d="M112 84H172"/></g><g data-v="eteint"><path class="contact" d="M112 84L162 58"/></g>
    ${borne(112, 84, '')}${borne(172, 84, '')}${t(112, 106, 'L', 'petit')}${t(172, 106, '1', 'petit')}
    <path class="neutre" d="M12 176H196"/>${t(12, 74, 'Phase', 'petit', 'start')}${t(12, 166, 'Neutre (bleu)', 'petit', 'start')}${t(306, 74, 'retour lampe', 'petit', 'end')}
    <g data-v="eteint"><circle cx="222" cy="176" r="26" class="lampe"/><path class="trait" d="M204 158L240 194M240 158L204 194"/></g>
    <g data-v="allume" class="allumee"><circle cx="222" cy="176" r="26" class="lampe"/><path class="trait croix" d="M204 158L240 194M240 158L204 194"/><path class="flux anime" d="M12 84H300V176H248"/></g>${t(222, 220, 'Lampe', 'gras')}`) + vues([['allume', 'Allumé', 'Le contact est fermé : la phase va à la lampe.'], ['eteint', 'Éteint', 'Phase coupée. Pour travailler, couper quand même au disjoncteur.']]),

  'cable-enterre': svg(262, 'Câble enterré : profondeur et grillage avertisseur', `
    <rect x="0" y="58" width="340" height="204" class="sol"/>
    <g data-v="jardin"><path class="herbe" d="M0 58H340"/><rect x="128" y="58" width="112" height="116" class="tranchee"/><path class="grillage" d="M136 106H232"/><circle cx="184" cy="151" r="13" class="gaine"/><circle cx="184" cy="151" r="5" class="cuivre"/>${cote(104, 58, 104, 138)}${t(96, 102, '50 cm', 'gras', 'end')}${cote(258, 106, 258, 138)}${t(267, 127, '20 cm', 'gras', 'start')}<path class="trait" d="M288 58V30M288 40q-12-2-14-14 14 0 14 14M288 34q10-2 12-12-12 0-12 12"/></g>
    <g data-v="voiture"><rect x="0" y="52" width="340" height="12" class="route"/><rect x="128" y="64" width="112" height="166" class="tranchee"/><path class="grillage" d="M136 162H232"/><circle cx="184" cy="207" r="13" class="gaine"/><circle cx="184" cy="207" r="5" class="cuivre"/>${cote(104, 58, 104, 194)}${t(96, 130, '85 cm', 'gras', 'end')}${cote(258, 162, 258, 194)}${t(267, 183, '20 cm', 'gras', 'start')}<path class="voiture" d="M118 40V26l22-4 14-14h48l16 14 28 4v14z"/><circle cx="144" cy="42" r="10" class="roue"/><circle cx="220" cy="42" r="10" class="roue"/></g>
    ${t(14, 252, 'Gaine rouge, grillage rouge', 'sol-texte', 'start')}`) + vues([['jardin', 'Jardin', '50 cm au moins, grillage 20 cm au-dessus.'], ['voiture', 'Passage de voiture', '85 cm au moins.']]),

  'groupe-securite': svg(300, "Chauffe-eau avec son groupe de sécurité sur l'eau froide", `
    <rect x="86" y="8" width="168" height="150" rx="26" class="tube"/>${t(170, 78, 'Chauffe-eau', 'gras')}${t(170, 96, 'électrique', 'petit')}
    <path class="chaude" d="M216 158V206H334"/>${t(334, 198, 'Eau chaude', 'petit', 'end')}
    <path class="froide" d="M6 206H106M124 158V186"/>${t(6, 198, 'Eau froide', 'petit', 'start')}
    <rect x="106" y="186" width="36" height="40" rx="5" class="laiton"/><rect x="142" y="198" width="16" height="16" rx="4" class="rouge"/>${t(170, 244, 'Groupe : 7 bars', 'gras', 'start')}
    <path class="tube" d="M106 244H142L132 258H116z"/><path class="tuyau-bord mince" d="M124 258V268a11 11 0 0 0 22 0V266Q146 260 154 262L330 284"/><path class="tuyau mince" d="M124 256V268a11 11 0 0 0 22 0V266Q146 260 154 262L334 284"/>
    <path class="eau" d="M124 228V268a11 11 0 0 0 22 0V266Q146 260 154 262L330 284"/>${t(8, 262, 'Entonnoir', 'petit', 'start')}${t(8, 278, 'et siphon', 'petit', 'start')}`) + `<button type="button" class="bouton" data-rejouer>Pendant la chauffe</button>`,

  'mesure-filetage': svg(200, 'Mesurer le diamètre extérieur du filetage mâle', `
    <path class="tube" d="M254 62H330V138H254z"/>${male('m21', 21)}${male('m17', 17)}${male('m26', 26)}${male('m33', 33)}${t(202, 178, "Filetage mâle : mesurer l'extérieur", 'petit')}`) + vues([['m21', '15/21', '21 mm : 15/21, ou 1/2 pouce.'], ['m17', '12/17', '17 mm : 12/17, ou 3/8 de pouce.'], ['m26', '20/27', '26 mm, pas 27 : 20/27, ou 3/4 de pouce.'], ['m33', '26/34', '33 mm : 26/34, ou 1 pouce.']]),

  'types-chevilles': svg(222, 'Comment chaque cheville tient dans son mur', `
    ${objet}${t(73, 30, 'objet', 'petit')}
    <g data-v="plein"><rect x="84" y="40" width="210" height="140" class="beton"/><path class="nylon" d="M84 98H170L178 90H196V130H178L170 122H84z"/>${vis(62, 200, 110)}${t(200, 204, 'Béton, brique pleine', 'petit')}</g>
    <g data-v="molly"><rect x="84" y="40" width="26" height="140" class="platre"/><path class="metal" d="M110 104L136 72 162 104zM110 116L136 148 162 116z"/>${vis(62, 190, 110)}${t(200, 204, 'Vide derrière la plaque', 'petit')}</g>
    <g data-v="bascule"><rect x="84" y="40" width="26" height="140" class="platre"/><rect x="111" y="66" width="12" height="88" rx="4" class="metal"/>${vis(62, 176, 110)}${t(206, 204, 'La barre se met en travers', 'petit')}</g>
    <g data-v="resine"><rect x="84" y="40" width="20" height="140" class="brique"/><rect x="148" y="40" width="14" height="140" class="brique"/><rect x="212" y="40" width="14" height="140" class="brique"/><path class="brique" d="M84 40H226V52H84zM84 168H226V180H84z"/><rect x="84" y="94" width="126" height="32" rx="6" class="resine"/><path class="tamis" d="M92 94V126M104 94V126M116 94V126M128 94V126M140 94V126M152 94V126M164 94V126M176 94V126M188 94V126M200 94V126"/>${vis(62, 200, 110)}${t(180, 204, 'Brique creuse, parpaing', 'petit')}</g>`) + vues([['plein', 'Mur plein', 'Nylon : la cheville gonfle et serre le mur.'], ['molly', 'Molly', "Plaque de plâtre : elle s'ouvre derrière."], ['bascule', 'Bascule', 'Plaque de plâtre avec du vide : la barre répartit le poids.'], ['resine', 'Scellement', 'Mur creux, charge lourde : résine dans un tamis.']]),

  etagere: svg(226, "Étagère : longueur de l'équerre et écart entre deux équerres", `
    <g data-v="cote"><rect x="40" y="16" width="26" height="196" class="beton"/><rect x="66" y="66" width="210" height="16" class="bois"/><path class="equerre" d="M71 176V87H206"/><path class="equerre mince" d="M71 150L170 87"/>${cote(66, 50, 276, 50)}${t(171, 40, 'profondeur de la planche', 'petit')}${cote(66, 196, 206, 196)}${t(140, 216, 'au moins les 2/3', 'gras')}<circle cx="68" cy="100" r="4" class="borne"/><circle cx="68" cy="166" r="4" class="borne"/></g>
    <g data-v="face"><rect x="12" y="70" width="316" height="16" class="bois"/><path class="equerre" d="M66 86V142M274 86V142"/>${cote(66, 164, 274, 164)}${t(170, 186, '80 cm au plus', 'gras')}${t(170, 204, 'pour une planche de 3 cm', 'petit')}${cote(12, 50, 66, 50)}${t(14, 36, 'moins de 15 cm', 'petit', 'start')}</g>`) + vues([['cote', 'De côté', "L'équerre soutient au moins les deux tiers."], ['face', 'De face', 'Plus long ? Ajouter une équerre au milieu.']]),

  'types-forets': svg(238, 'Pointes de forets : béton, bois et métal', `
    ${foret(60, '<path class="metal" d="M47 176H73L68 188H52z"/><path class="carbure" d="M42 184L60 172 78 184 60 200z"/>')}${foret(170, '<path class="metal" d="M157 176H183V186L176 178H174L170 204 166 178H164L157 186z"/>')}${foret(280, '<path class="metal" d="M267 176H293L280 196z"/>')}
    ${t(60, 17, 'Béton, brique', 'gras')}${t(170, 17, 'Bois', 'gras')}${t(280, 17, 'Métal', 'gras')}${t(60, 222, 'plaquette large', 'petit')}${t(170, 222, 'pointe centrale', 'petit')}${t(280, 222, 'cône simple', 'petit')}`)
};

export const SCHEMAS = {
  ...DESSINS,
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

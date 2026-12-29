import { creerIndex } from './recherche.js';
import * as S from './stockage.js';
import { afficherCalculs } from './calculateurs.js';
import { SCHEMAS, animerSchema } from './schemas.js';
import { PIECES, MATIERES } from './pieces.js';
import { SCENES, apercu } from './etapes.js';
import { pageRegle } from './regle.js';
import { pageCoffre } from './coffre.js';
import { lireEtiquette } from './etiquettes.js';

const vue = document.getElementById('vue');
// Espace insécable avant ? ! : ; » et entre un nombre et son unité.
const esc = t => String(t ?? '').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/ × /g, '\u00a0×\u00a0').replace(/(\d) (?=(?:m[mA²³]?|c?m[²³]?|mm²|k?W|A|V|L|bars?|°C|°f|kg|%)(?![\wÀ-ÿ]))/g, '$1\u00a0').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = async c => { const r = await fetch(c); if (!r.ok) throw new Error(c); return r.json(); };
const verif = '<span class="verif">À VÉRIFIER</span>';
const DESSINS = {
  chauffage: 'M12 3c1 4 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2 1-3 2-4 .3 1.500 1 2 1.500 2C11.500 9 10.500 6 12 3z',
  electricite: 'M13 2L5 14h6l-1 8 8-12h-6z',
  plomberie: 'M3 9h10a4 4 0 0 1 4 4v2h-5v-1H3zM8 9V5M5 5h6M14.500 18v3',
  quincaillerie: 'M8 3h8v4H8zM10 7v11l2 3 2-3V7M10 11l4-1M10 15l4-1',
  pratique: 'M12 3l9 16H3zM12 9v5M12 16.500v.5',
  outillage: 'M3 6h11v6H3zM14 8h3v2h-3M17 9h4M5 12l-1 8h5l1-8'
};
const DESSINS_OUTILS = {
  pannes: 'M12 3v4M12 7l-6 5v3M12 7l6 5v3M3.500 18h5M15.500 18h5M6 15.500v5M18 15.500v5', etiquette: 'M3 12V4h8l10 10-8 8zM7.500 8v.5', regle: 'M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4', langues: 'M3 4h11v8H8l-3 3v-3H3zM11 15v2h5l3 3v-3h2V9h-4M6 8h5',
  reconnaitre: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14.500 14.500L21 21M7.500 10h5M10 7.500v5', pas: 'M3 20h6v-5h6v-5h6V5M3 20v-1M12 6l2-2 2 2M14 4v4',
  decoder: 'M3 7V4h3M18 4h3v3M21 17v3h-3M6 20H3v-3M7 8v8M10 8v8M13 8v8M17 8v8', idees: 'M5 12l4 4 6-8M16 14l5 5M21 14l-5 5', compatible: 'M9 7H7a5 5 0 0 0 0 10h2M15 7h2a5 5 0 0 1 0 10h-2M8 12h8',
  calculs: 'M5 3h14v18H5zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2', reperes: 'M4 5h16v14H4zM4 10h16M10 5v14', paniers: 'M3 5h3l2 10h10l2-7H7M10 19v.5M17 19v.5',
  dictionnaire: 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9h6M9 13h4', questions: 'M8 9a4 4 0 1 1 6 3.500c-1.500 1-2 1.500-2 3M12 19v.5', situations: 'M4 5h16v11H11l-4 4v-4H4zM8 9h8M8 12h5'
};
// Maison en coupe : conduit, câble et tuyau. Tracée une fois à l'accueil.
const MAISON = '<svg class="maison" viewBox="0 0 200 130" aria-hidden="true"><path pathLength="1" d="M20 62L100 14l80 48M34 54v66h132V54M34 88h132M100 88v32"/><path pathLength="1" d="M136 35V10h12v32M142 42v46"/><path class="fil" pathLength="1" d="M34 72h30v16M64 100v-6h20M84 94v8"/><path class="fil" pathLength="1" d="M166 104h-24v-6h-14v6"/></svg>';
const dessin = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${d || ''}"/></svg>`;
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const vibrer = () => { if (!calme()) navigator.vibrate?.(12); };
let situations = [], paniers = [], rayons = [], avertissements = {}, fiches = [], chercher = () => [], calculs = null, requete = '', invite = null;
let reperes = { tableaux: [], comparatifs: [], schemas: [], dictionnaire: [] }, liens = { voirAussi: {}, calculs: {} }, nouveautes = [], urgence = { numeros: [], cas: [] }, familles = [], guides = [], pannes = [], etiquettes = { entrees: [] }, langues = { langues: [], phrases: [] }, decoder = [], idees = [], compatibles = [], quitter = null, chercherOutils = () => [], chercherUrgence = () => [];
const CALCULS = { radiateur: 'Puissance de radiateur', cable: 'Câble et disjoncteur', cheville: 'Choix de cheville', filetage: 'Convertir un filetage', 'chauffe-eau': 'Taille de chauffe-eau', pente: "Pente d'évacuation", mastic: 'Cartouches de mastic', enduit: "Quantité d'enduit", vis: 'Chevilles et vis', charge: 'Watts sur une prise', cout: "Coût d'un appareil" };
const jour = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

const rayonDe = f => rayons.find(r => r.id === f.rayon);
const sousCat = f => rayonDe(f).sousCategories.find(s => s.id === f.sousCategorie)?.nom || '';
const parId = ids => ids.map(id => fiches.find(f => f.id === id)).filter(Boolean);
const liste = l => `<ul class="liste">${l.map(f => `<li><a href="#/fiche/${f.id}">${esc(f.titre)}<small>${esc(rayonDe(f).nom)} · ${esc(sousCat(f))}</small></a></li>`).join('')}</ul>`;
const champ = () => `<div class="recherche"><input id="q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Rechercher une fiche" placeholder="Prise, conduit, cheville…" value="${esc(requete)}"></div>`;

/* ---------- pages ---------- */
const compte = id => { const n = fiches.filter(f => f.rayon === id).length; return n ? `${n} fiche${n > 1 ? 's' : ''}` : 'bientôt'; };
// Partage par le téléphone, sinon copie. Le texte seul : ni le nom ni l'adresse de l'application (usage personnel).
async function partager(titre, texte, etat) {
  if (navigator.share) { try { await navigator.share({ title: titre, text: texte }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(texte); etat.textContent = 'Texte copié : il suffit de le coller dans un message.'; }
  catch { etat.textContent = 'Partage impossible sur cet appareil.'; }
}
function accueil() {
  const fav = parId(S.favoris()).slice(0, 4), rec = parId(S.recents()).filter(f => !fav.includes(f)).slice(0, 4);
  vue.innerHTML = `<section class="hero">${MAISON}<h1>Que cherche le client ?</h1>${champ()}</section><div id="res" aria-live="polite"></div><div id="hors">
    <div class="acces seul"><a href="#/situations">Quoi demander au client<small>3 questions, la bonne fiche</small></a></div>
    ${nouveautes[0] && nouveautes[0].id !== S.nouveauteVue() ? `<ul class="liste neuf"><li><a href="#/nouveautes">Quoi de neuf<small>${esc(nouveautes[0].titre)}</small></a></li></ul>` : ''}
    ${fav.length ? `<h2>Mes favoris</h2>${liste(fav)}` : ''}
    <div class="tuiles">${rayons.map(r => `<a class="tuile" href="#/rayon/${r.id}"><span class="compte">${compte(r.id)}</span>${dessin(DESSINS[r.id])}<div><b>${esc(r.nom)}</b><span>${esc(r.detail)}</span></div></a>`).join('')}</div>
    ${rec.length ? `<h2>Vues récemment</h2>${liste(rec)}` : ''}</div>`;
  brancherRecherche();
}
function pageRecherche() {
  vue.innerHTML = `<h1>Chercher</h1>${champ()}<div id="res" aria-live="polite"></div>`;
  brancherRecherche(); vue.querySelector('#q').focus();
}
function brancherRecherche() {
  const q = vue.querySelector('#q'), res = vue.querySelector('#res'), hors = vue.querySelector('#hors');
  const maj = () => {
    requete = q.value; const actif = requete.trim().length > 1;
    if (hors) hors.hidden = actif;
    if (!actif) { res.innerHTML = ''; return; }
    const l = chercher(requete), o = chercherOutils(requete), aussi = o.sur ? o.slice(0, 3) : [];
    const utile = aussi.length ? `<h2>Aussi utile</h2><ul class="liste">${aussi.map(x => entree(x.lien, x.titre, x.detail)).join('')}</ul>` : '';
    const noter = '<p><button type="button" class="bouton plein" id="noter">Noter comme question sans réponse</button></p>';
    if (!l.length) res.innerHTML = `<p class="vide">Aucune fiche pour « ${esc(requete)} ». Essayer un autre mot ou passer par un rayon.</p>${utile}${noter}`;
    else if (!l.sur) res.innerHTML = `${utile.replace('Aussi utile', 'Sans doute ceci') || '<p class="incertain"><b>Pas de fiche précise sur ce sujet.</b> Les fiches ci-dessous en parlent seulement au passage.</p>'}${noter}<h2>Fiches proches</h2>${liste(l.slice(0, 5))}`;
    else res.innerHTML = `<h2>${l.length} fiche${l.length > 1 ? 's' : ''}</h2>${liste(l.slice(0, 3))}${utile}${l.length > 3 ? `<h2>Autres fiches</h2>${liste(l.slice(3))}` : ''}`;
    const urg = chercherUrgence(requete)[0];
    if (urg) res.insertAdjacentHTML('afterbegin', `<p class="alerte-recherche"><a class="appel" href="#/urgence/${urg.id}"><b>Urgence</b><span>${esc(urg.nom)} : les gestes et les numéros</span></a></p>`);
    const b = res.querySelector('#noter');
    if (b) b.onclick = () => { const ok = S.ajouterQuestion(requete); b.outerHTML = `<span class="doux">${ok ? 'Question notée.' : 'Enregistrement impossible.'} <a href="#/questions">Voir la liste</a></span>`; };
  };
  q.addEventListener('input', maj); q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); }); maj();
}
function pageRayon(id) {
  const r = rayons.find(x => x.id === id); if (!r) return introuvable();
  const siennes = fiches.filter(f => f.rayon === id);
  vue.innerHTML = `<header class="bandeau">${dessin(DESSINS[r.id])}<h1>${esc(r.nom)}</h1><p>${compte(r.id)} · ${esc(r.detail)}</p></header>` + (siennes.length ? r.sousCategories.map(s => {
    const l = siennes.filter(f => f.sousCategorie === s.id); return l.length ? `<h2>${esc(s.nom)}</h2>${liste(l)}` : '';
  }).join('') : '<p class="vide">Les fiches de ce rayon ne sont pas encore écrites.</p>');
}
function pageFavoris() {
  const f = parId(S.favoris()), r = parId(S.recents()), n = parId(Object.keys(S.notes()));
  vue.innerHTML = `<h1>Favoris</h1>${f.length ? liste(f) : '<p class="vide">Aucun favori. Ouvrir une fiche et appuyer sur « Favori ».</p>'}
    ${n.length ? `<h2>Avec une note</h2>${liste(n)}` : ''}${r.length ? `<h2>Vues récemment</h2>${liste(r)}` : ''}`;
}
const introuvable = () => { vue.innerHTML = '<h1>Page introuvable</h1><p><a class="bouton" href="#/">Retour à l\'accueil</a></p>'; };

function pageFiche(id) {
  const f = fiches.find(x => x.id === id); if (!f) return introuvable();
  S.ajouterRecent(id);
  const refs = l => (l || []).map(s => { const n = f.sources.findIndex(x => x.id === s) + 1; return n ? `<button type="button" class="ref" data-source="${n}" aria-label="Voir la source ${n}">[${n}]</button>` : ''; }).join('');
  const el = x => typeof x === 'string' ? esc(x) : `${x.danger ? '<span class="danger">Danger : </span>' : ''}${x.cas ? `<span class="cas">${esc(x.cas)}</span>` : ''}${esc(x.texte)} ${x.aVerifier ? verif : ''}${refs(x.sources)}`;
  const ul = l => `<ul>${l.map(x => `<li>${el(x)}</li>`).join('')}</ul>`;
  const bloc = (titre, contenu, ouvert) => contenu ? `<details${ouvert ? ' open' : ''}><summary>${titre}</summary><div>${contenu}</div></details>` : '';
  const niveau = (c, t) => f.regles?.[c]?.length ? `<div class="niveau ${c}"><h3>${t}</h3>${ul(f.regles[c])}</div>` : '';
  const total = (JSON.stringify(f).match(/"(?:reponseA|a)Verifier":true/g) || []).length;
  const date = d => d.split('-').reverse().join('/');
  const visent = (l, chemin, nom) => l.filter(x => x.fiches.includes(id)).map(x => entree(`#/${chemin}/${x.id}`, x.titre, nom)).join('');
  const aider = pannes.filter(p => JSON.stringify(p.arbre).includes(`"fiche":"${id}"`)).slice(0, 2).map(p => entree('#/panne/' + p.id, p.titre, 'Trouver la panne')).join('') + guides.filter(g => g.fiche === id).map(g => entree('#/pas/' + g.id, g.titre, 'Pas à pas dessiné')).join('') + familles.filter(x => x.pieces.some(y => y.fiche === id)).map(x => entree('#/reconnaitre/' + x.id, x.titre, 'Reconnaître la pièce')).join('') + visent(reperes.tableaux, 'repere', 'Tableau') + visent(reperes.schemas, 'repere', 'Schéma') + visent(reperes.comparatifs, 'repere', 'Comparatif')
    + Object.entries(liens.calculs).filter(([, l]) => l.includes(id)).map(([c]) => entree(`#/calculs/${c}`, CALCULS[c], 'Calcul')).join('') + visent(paniers, 'panier', 'Panier complet');
  vue.innerHTML = `<article class="fiche"><div class="entete"><a class="bouton" href="#/rayon/${f.rayon}">‹ ${esc(rayonDe(f).nom)}</a>
    <button type="button" class="bouton" id="fav" aria-pressed="${S.estFavori(id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l2.5 5.2 5.7.8-4.1 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/></svg>Favori</button></div>
    <h1>${esc(f.titre)}</h1>
    <div class="reponse filigrane">${dessin(DESSINS[f.rayon])}<p>${esc(f.reponse)} ${f.reponseAVerifier ? verif : ''}${refs(f.reponseSources)}</p></div>
    ${f.avertissement ? `<p class="alerte" role="note">${esc(avertissements[f.avertissement])}</p>` : ''}
    ${total ? `<p class="verif-total"><span class="verif">${total} point${total > 1 ? 's' : ''} à vérifier dans cette fiche</span></p>` : ''}
    <div class="rangee"><a class="bouton" href="#/client/${id}">Montrer au client</a><button type="button" class="bouton" id="partager">Partager</button></div><p class="doux" id="partage" aria-live="polite"></p>
    <div class="colonnes"><div>${bloc('Questions à poser au client', ul(f.questionsClient), true)}
    ${bloc('Solution courante et alternatives', `<p>${el(f.solution.courante)}</p>${f.solution.alternatives?.length ? `<h3>Selon le cas</h3>${ul(f.solution.alternatives)}` : ''}`, true)}
    ${bloc('Normes et obligations', niveau('obligatoire', 'OBLIGATOIRE (loi, règlement)') + niveau('norme', "NORME / RÈGLE DE L'ART") + niveau('conseil', 'CONSEIL'))}
    ${bloc('À ne pas oublier', ul(f.complements))}
    ${bloc('Erreurs et dangers', ul(f.erreurs))}
    ${bloc('Quand renvoyer vers un professionnel', ul(f.professionnel))}
    ${bloc('Questions fréquentes', f.faq.map(x => `<h3>${esc(x.q)}</h3><p>${esc(x.r)} ${x.aVerifier ? verif : ''}${refs(x.sources)}</p>`).join(''))}
    ${bloc('Sources', `<ol class="sources" id="sources">${f.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.editeur)} : ${esc(s.titre)}</a> <span class="doux">(lu le ${date(s.consulteLe)})</span></li>`).join('')}</ol>`)}</div>
    <div class="a-cote">${aider ? `<h2>Pour aller plus vite</h2><ul class="liste">${aider}</ul>` : ''}
    ${liens.voirAussi[id]?.length ? `<h2>Voir aussi</h2>${liste(parId(liens.voirAussi[id]))}` : ''}
    <h2><label for="note">Ma note</label></h2><textarea id="note" placeholder="Enregistrée sur cet appareil uniquement">${esc(S.note(id))}</textarea><p class="doux" id="etat" aria-live="polite"></p>
    <p class="doux">Fiche vérifiée le ${date(f.verifieLe)}. Informations indicatives : la notice du fabricant et les textes en vigueur priment.</p></div></div></article>`;
  vue.querySelector('#fav').onclick = e => { const b = e.currentTarget, oui = S.basculerFavori(id); b.setAttribute('aria-pressed', oui); b.classList.toggle('saute', oui); vibrer(); };
  vue.querySelector('#partager').onclick = () => partager(f.titre, texteFiche(f), vue.querySelector('#partage'));
  vue.querySelector('#note').oninput = e => { vue.querySelector('#etat').textContent = S.enregistrerNote(id, e.target.value) ? 'Note enregistrée' : 'Enregistrement impossible : stockage plein ou bloqué'; };
  vue.querySelectorAll('.ref').forEach(b => b.onclick = () => {
    const li = vue.querySelectorAll('#sources li')[b.dataset.source - 1]; li.closest('details').open = true;
    li.scrollIntoView({ block: 'center' }); li.querySelector('a').focus({ preventScroll: true });
  });
}
const texteFiche = f => [f.titre, f.reponse + (f.reponseAVerifier ? ' (À VÉRIFIER)' : ''), f.avertissement ? avertissements[f.avertissement] : '', 'Information indicative : la notice du produit passe avant.'].filter(Boolean).join('\n\n');
// Mode client : la réponse seule, en grand, sans les notes personnelles.
function pageClient(id) {
  const f = fiches.find(x => x.id === id); if (!f) return introuvable();
  vue.innerHTML = `<div class="entete"><a class="bouton" href="#/fiche/${id}">‹ Fermer</a></div><h1>${esc(f.titre)}</h1><div class="reponse geant filigrane">${dessin(DESSINS[f.rayon])}<p>${esc(f.reponse)} ${f.reponseAVerifier ? verif : ''}</p></div>
    ${f.avertissement ? `<p class="alerte" role="note">${esc(avertissements[f.avertissement])}</p>` : ''}
    <h2>À ne pas oublier</h2><ul class="grand">${f.complements.map(x => `<li>${esc(x.texte || x)}</li>`).join('')}</ul>
    <p class="doux">Information indicative : la notice du produit passe avant.</p>`;
}
// Repères : tableaux, comparatifs, schémas, dictionnaire. Contenu dans data/reperes.json.
function pageReperes() {
  const bloc = (titre, l) => `<h2>${titre}</h2><ul class="liste">${l.map(x => entree(`#/repere/${x.id}`, x.titre)).join('')}</ul>`;
  vue.innerHTML = `<h1>Repères</h1><ul class="liste neuf">${entree('#/dictionnaire', 'Dictionnaire client', "« Le machin qui… » : trouver le vrai nom")}</ul>
    ${bloc('Tableaux', reperes.tableaux)}${bloc('Comparatifs', reperes.comparatifs)}${bloc('Schémas', reperes.schemas)}`;
}
function pageRepere(id) {
  const x = [...reperes.tableaux, ...reperes.comparatifs, ...reperes.schemas].find(y => y.id === id); if (!x) return introuvable();
  const tableau = x.lignes ? `<div class="defile" tabindex="0" role="region" aria-label="${esc(x.titre)}"><table class="t${x.colonnes.length}"><thead><tr>${x.colonnes.map(c => c ? `<th scope="col">${esc(c)}</th>` : '<td></td>').join('')}</tr></thead>
    <tbody>${x.lignes.map(l => `<tr>${l.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  vue.innerHTML = `<div class="entete"><a class="bouton" href="#/reperes">‹ Repères</a></div><h1>${esc(x.titre)}</h1>
    ${x.choix ? `<p class="reponse">${esc(x.choix)}</p>` : ''}${x.alerte ? `<p class="alerte" role="note">${esc(x.alerte)}</p>` : ''}
    ${SCHEMAS[x.id] ? `<div class="schema">${SCHEMAS[x.id]}</div>` : ''}${x.points ? `<ul class="grand">${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
    ${tableau}${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}<h2>Détails et sources</h2>${liste(parId(x.fiches))}`;
  if (SCHEMAS[x.id]) animerSchema(vue.querySelector('.schema'), vibrer);
}
// Reconnaître une pièce : familles, puis pièces, puis détail. Contenu dans data/pieces.json, dessins dans js/pieces.js.
const carte = (lien, dessin, titre, detail) => `<a class="carte" href="${lien}"><div class="vignette">${dessin}</div><b>${esc(titre)}</b>${detail ? `<span>${esc(detail)}</span>` : ''}</a>`;
function pageReconnaitre(id) {
  const f = familles.find(x => x.id === id); if (id && !f) return introuvable();
  vue.innerHTML = MATIERES + (f ? `<div class="entete"><a class="bouton" href="#/reconnaitre">‹ Pièces</a></div><h1>${esc(f.titre)}</h1><p class="reponse">${esc(f.question)}</p><div class="cartes">${f.pieces.map(x => carte('#/piece/' + x.id, PIECES[x.id], x.nom, x.signe)).join('')}</div>`
    : `<h1>Reconnaître une pièce</h1><p class="doux">Le client a la pièce en main ? Choisir la famille, puis comparer.</p><div class="cartes">${familles.map(x => carte('#/reconnaitre/' + x.id, PIECES[x.image], x.titre, `${x.pieces.length} modèles`)).join('')}</div>`);
}
function pagePiece(id) {
  const f = familles.find(x => x.pieces.some(y => y.id === id)), x = f?.pieces.find(y => y.id === id); if (!x) return introuvable();
  const autres = f.pieces.filter(y => y !== x);
  vue.innerHTML = `${MATIERES}<div class="entete"><a class="bouton" href="#/reconnaitre/${f.id}">‹ ${esc(f.titre)}</a></div><h1>${esc(x.nom)}</h1><div class="schema grande-piece">${PIECES[id]}</div>
    <h2>Le reconnaître</h2><p class="grand-texte">${esc(x.signe)}</p>${x.confusion ? `<p class="note"><b>À ne pas confondre.</b> ${esc(x.confusion)}</p>` : ''}
    <h2>Ça sert à quoi ?</h2><p class="grand-texte">${esc(x.pour)}</p><h2>Détails et sources</h2>${liste(parId([x.fiche]))}
    <h2>Dans la même famille</h2><div class="cartes">${autres.map(y => carte('#/piece/' + y.id, PIECES[y.id], y.nom)).join('')}</div>`;
}
// Pas à pas : une étape par écran. Contenu dans data/etapes.json, dessins dans js/etapes.js.
function pagePas(id, etape) {
  const g = guides.find(x => x.id === id); if (id && !g) return introuvable();
  if (!g) { vue.innerHTML = `<h1>Pas à pas</h1><p class="doux">Une étape par écran, à montrer au client.</p><div class="cartes larges">${guides.map(x => carte('#/pas/' + x.id, apercu(x.id), x.titre, `${x.etapes.length} étapes`)).join('')}</div>`; return; }
  const k = etape === undefined ? 1 : +etape, e = g.etapes[k - 1], total = g.etapes.length; if (!e) return introuvable();
  const lienEtape = q => `#/pas/${id}${q > 1 ? '/' + q : ''}`;
  vue.innerHTML = `<div class="entete"><a class="bouton" href="#/pas">‹ Guides</a><a class="bouton" href="#/fiche/${g.fiche}">Voir la fiche</a></div><p class="fil">${esc(g.titre)}</p>
    <div class="progression" role="img" aria-label="Étape ${k} sur ${total}">${g.etapes.map((_, i) => `<i${i < k ? ' class="fait"' : ''}></i>`).join('')}</div><h1><span class="numero">${k}</span>${esc(e.titre)}</h1>
    ${k === 1 && g.alerte ? `<p class="alerte" role="note">${esc(g.alerte)}</p>` : ''}<div class="schema scene">${SCENES[id][k - 1]}</div><p class="grand-texte">${esc(e.texte)}</p>
    <div class="suivant">${k > 1 ? `<a class="bouton" href="${lienEtape(k - 1)}">‹ Avant</a>` : '<span></span>'}${k < total ? `<a class="bouton plein" href="${lienEtape(k + 1)}">Étape suivante ›</a>` : `<a class="bouton plein" href="#/fiche/${g.fiche}">Terminé : voir la fiche</a>`}</div>
    ${k === 1 ? `<h2>À préparer</h2><ul class="grand">${g.outils.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : ''}
    ${k === total ? `${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}${g.sources ? `<h2>Sources du guide</h2><ul class="sources">${g.sources.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.editeur)} : ${esc(x.titre)}</a></li>`).join('')}</ul>` : ''}` : ''}`;
}
function pageDictionnaire() {
  vue.innerHTML = `<div class="entete"><a class="bouton" href="#/reperes">‹ Repères</a></div><h1>Dictionnaire client</h1><p class="doux">Ce que dit le client, puis le vrai nom du produit. La recherche de l'accueil le connaît aussi.</p>
    <ul class="liste">${reperes.dictionnaire.map(m => `<li><a href="#/fiche/${m.fiche}"><small>« ${esc(m.dit[0])} »</small>${esc(m.nom)}<small>${esc(m.sert)}</small></a></li>`).join('')}</ul>`;
}
// Questions sans réponse et carnet : uniquement sur le téléphone.
function pageQuestions() {
  const l = S.questions(), item = q => `<li class="question-notee"><label><input type="checkbox" data-id="${esc(q.id)}"${q.faite ? ' checked' : ''}><span>${esc(q.texte)}<small>${esc(jour(q.date))}</small></span></label><button type="button" class="bouton" data-suppr="${esc(q.id)}" aria-label="Supprimer la question">✕</button></li>`;
  const ouvertes = l.filter(q => !q.faite), faites = l.filter(q => q.faite);
  vue.innerHTML = `<h1>Questions sans réponse</h1><form id="ajout"><label class="champ">Ce que le client a demandé<input id="nq" maxlength="500" autocomplete="off" enterkeyhint="done"></label><button class="bouton plein">Noter</button></form>
    <p class="doux" id="etat" aria-live="polite"></p>${ouvertes.length ? `<h2>À chercher (${ouvertes.length})</h2><ul class="questions">${ouvertes.map(item).join('')}</ul><p><button type="button" class="bouton" id="envoyer">Partager la liste</button></p>` : '<p class="vide">Aucune question en attente.</p>'}
    ${faites.length ? `<h2>Réglées</h2><ul class="questions">${faites.map(item).join('')}</ul>` : ''}
    <h2><label for="carnet">Mon carnet</label></h2><textarea id="carnet" placeholder="Notes libres, sans nom ni coordonnées de client">${esc(S.carnet())}</textarea><p class="doux" id="etat-carnet" aria-live="polite">Reste sur cet appareil.</p>`;
  const etat = vue.querySelector('#etat'), n = vue.querySelector('#nq');
  vue.querySelector('#ajout').onsubmit = e => { e.preventDefault(); if (!n.value.trim()) return n.focus(); if (S.ajouterQuestion(n.value)) { pageQuestions(); vue.querySelector('#etat').textContent = 'Question notée.'; } else etat.textContent = 'Enregistrement impossible : stockage plein ou bloqué'; };
  vue.querySelectorAll('[data-id]').forEach(c => c.onchange = () => { S.basculerQuestion(c.dataset.id); pageQuestions(); });
  // Deux appuis pour supprimer : le premier demande confirmation.
  vue.querySelectorAll('[data-suppr]').forEach(b => b.onclick = () => { if (b.dataset.sur) { S.supprimerQuestion(b.dataset.suppr); pageQuestions(); } else { b.dataset.sur = '1'; b.textContent = 'Supprimer ?'; } });
  const env = vue.querySelector('#envoyer'); if (env) env.onclick = () => partager('Questions sans réponse', ouvertes.map(q => '- ' + q.texte).join('\n'), etat);
  vue.querySelector('#carnet').oninput = e => { vue.querySelector('#etat-carnet').textContent = S.enregistrerCarnet(e.target.value) ? 'Carnet enregistré' : 'Enregistrement impossible : stockage plein ou bloqué'; };
}
// Urgence : gestes repris de la fiche « Gestes d'urgence ». Contenu dans data/urgence.json.
function pageUrgence(id) {
  const appel = (a, grand) => `<a class="appel${grand ? ' grand-appel' : ''}" href="${a.sms ? 'sms' : 'tel'}:${a.numero.replace(/ /g, '')}"><b>${esc(a.numero)}</b><span>${esc(a.nom)}${grand && a.detail ? `<small>${esc(a.detail)}</small>` : ''}</span></a>`;
  const enedis = d => d ? appel({ nom: 'Enedis, dépannage', numero: '09 72 67 50 ' + d }) : '';
  vue.innerHTML = `<h1>Urgence</h1><p class="alerte" role="note">Se mettre à l'abri d'abord, appeler ensuite.</p><div class="appels">${urgence.numeros.map(a => appel(a, true)).join('')}</div>
    <h2>Que se passe-t-il ?</h2><div class="fiche">${urgence.cas.map(k => `<details id="cas-${k.id}"${k.id === id ? ' open' : ''}><summary>${esc(k.titre)}</summary><div><ol class="gestes">${k.gestes.map(g => `<li>${esc(g)}</li>`).join('')}</ol>
      <p class="jamais"><b>Jamais :</b> ${esc(k.jamais)}</p>${k.appels.length ? `<div class="appels">${k.appels.map(a => appel(a)).join('')}</div>` : ''}
      ${k.enedis ? `<label class="champ">Numéro du département (2 chiffres)<input id="dep" inputmode="numeric" maxlength="2" value="${esc(S.departement())}"></label><div class="appels" id="enedis" aria-live="polite">${enedis(S.departement())}</div>` : ''}</div></details>`).join('')}</div>
    <h2>Détails et sources</h2>${liste(parId([urgence.fiche]))}`;
  const dep = vue.querySelector('#dep');
  if (dep) dep.oninput = () => { const d = /^\d\d$/.test(dep.value) && dep.value !== '00' ? dep.value : ''; if (d) S.enregistrerDepartement(d); vue.querySelector('#enedis').innerHTML = enedis(d); };
  // Un seul cas ouvert à la fois : l'écran reste court.
  if (id) (vue.querySelector('#cas-' + CSS.escape(id)) || vue).scrollIntoView();
  vue.querySelectorAll('.fiche details').forEach(d => d.addEventListener('toggle', () => { if (d.open) vue.querySelectorAll('.fiche details[open]').forEach(x => { if (x !== d) x.open = false; }); }));
}
function pageNouveautes() {
  if (nouveautes[0]) S.marquerNouveaute(nouveautes[0].id);
  vue.innerHTML = `<h1>Quoi de neuf</h1>${nouveautes.map(n => `<h2>${esc(n.titre)}</h2><p class="doux">${esc(jour(n.date))}</p><ul class="grand">${n.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${n.liens?.length ? `<div class="rangee">${n.liens.map(([u, t]) => `<a class="bouton" href="${esc(u)}">${esc(t)}</a>`).join('')}</div>` : ''}${n.fiches?.length ? liste(parId(n.fiches)) : ''}`).join('')}`;
}
// Quoi demander au client : on avance dans l'arbre, le chemin est dans l'adresse (le bouton retour marche).
const entree = (lien, titre, detail) => `<li><a href="${lien}">${esc(titre)}${detail ? `<small>${esc(detail)}</small>` : ''}</a></li>`;
function pageSituations() {
  vue.innerHTML = `<h1>Quoi demander au client</h1><p class="doux">Choisir ce que dit le client, puis poser les questions dans l'ordre.</p><ul class="liste">${situations.map(s => entree(`#/situation/${s.id}`, s.titre, s.detail)).join('')}</ul>`;
}
function pageSituation(id, chemin = '') {
  const s = situations.find(x => x.id === id); if (!s) return introuvable();
  const pas = chemin ? chemin.split('-') : []; let n = s; const dits = [];
  for (const i of pas) { n = n.choix?.[i]; if (!n?.choix) return introuvable(); dits.push(n.t); }
  const retour = pas.length ? `#/situation/${id}${pas.length > 1 ? '/' + pas.slice(0, -1).join('-') : ''}` : '#/situations';
  vue.innerHTML = `<div class="entete"><a class="bouton" href="${retour}">‹ Retour</a></div><p class="fil">${[s.titre, ...dits].map(esc).join(' › ')}</p>
    <h1 class="question">${esc(n.q)}</h1>${s.alerte && !pas.length ? `<p class="alerte" role="note">${esc(s.alerte)}</p>` : ''}
    <ul class="liste choix">${n.choix.map((c, i) => c.fiche ? entree(`#/fiche/${c.fiche}`, c.t, 'Fiche : ' + (fiches.find(f => f.id === c.fiche)?.titre || '')) : entree(`#/situation/${id}/${[...pas, i].join('-')}`, c.t)).join('')}</ul>`;
}
function pagePaniers() {
  vue.innerHTML = `<h1>Panier complet</h1><p class="doux">Choisir le projet, puis cocher avec le client.</p><ul class="liste">${paniers.map(p => entree(`#/panier/${p.id}`, p.titre)).join('')}</ul>`;
}
function pagePanier(id) {
  const p = paniers.find(x => x.id === id); if (!p) return introuvable();
  const coches = new Set(S.coches(id));
  vue.innerHTML = `<div class="entete"><a class="bouton" href="#/paniers">‹ Paniers</a><button type="button" class="bouton" id="vider">Tout décocher</button></div><h1>${esc(p.titre)}</h1><p class="reponse">${esc(p.note)}</p>
    ${p.groupes.map(g => `<h2>${esc(g.nom)}</h2><div class="coches">${g.articles.map(a => `<label><input type="checkbox" value="${esc(a)}"${coches.has(a) ? ' checked' : ''}><span>${esc(a)}</span></label>`).join('')}</div>`).join('')}
    <p><button type="button" class="bouton plein" id="partager">Partager la liste</button></p><p class="doux" id="partage" aria-live="polite"></p>
    <h2>Fiches utiles</h2>${liste(parId(p.fiches))}`;
  const cases = [...vue.querySelectorAll('.coches input')];
  const garder = () => S.enregistrerCoches(id, p.groupes.flatMap(g => g.articles).filter((a, i) => cases[i].checked));
  cases.forEach(c => c.onchange = () => { garder(); vibrer(); });
  // Rien de coché : toute la liste. Sinon, seulement ce qui reste à prendre.
  vue.querySelector('#partager').onclick = () => {
    const pris = new Set(S.coches(id)), g = p.groupes.map(x => ({ nom: x.nom, articles: x.articles.filter(a => !pris.has(a)) })).filter(x => x.articles.length);
    const etat = vue.querySelector('#partage'); if (!g.length) { etat.textContent = 'Tout est coché : rien à partager.'; return; }
    partager(p.titre, [p.titre + (pris.size ? ' : reste à prendre' : ''), ...g.map(x => x.nom + '\n' + x.articles.map(a => '- ' + a).join('\n'))].join('\n\n'), etat);
  };
  vue.querySelector('#vider').onclick = () => { cases.forEach(c => c.checked = false); garder(); };
}
// Trouver la panne : une question en oui ou non par écran. Contenu dans data/pannes.json.
function pagePannes() {
  vue.innerHTML = `<h1>Trouver la panne</h1><p class="doux">Répondre par oui ou non, jusqu'à la cause probable.</p><ul class="liste">${pannes.map(p => entree('#/panne/' + p.id, p.titre, p.detail)).join('')}</ul>`;
}
function pagePanne(id, chemin = '') {
  const p = pannes.find(x => x.id === id); if (!p || !/^[on]*$/.test(chemin)) return introuvable();
  let n = p.arbre; const dits = []; for (const r of chemin) { dits.push([n.q, r === 'o' ? 'Oui' : 'Non']); n = r === 'o' ? n.oui : n.non; if (!n) return introuvable(); }
  const base = '#/panne/' + id, haut = `<div class="entete"><a class="bouton" href="${chemin ? base + (chemin.length > 1 ? '/' + chemin.slice(0, -1) : '') : '#/pannes'}">‹ Retour</a>${chemin ? `<a class="bouton" href="${base}">Recommencer</a>` : ''}</div><p class="fil">${esc(p.titre)}</p>`;
  if (n.q) { vue.innerHTML = `${haut}<h1 class="question">${esc(n.q)}</h1>${n.aide ? `<p class="grand-texte">${esc(n.aide)}</p>` : ''}${p.alerte && !chemin ? `<p class="alerte" role="note">${esc(p.alerte)}</p>` : ''}
    <div class="ouinon"><a class="bouton plein" href="${base}/${chemin}o">Oui</a><a class="bouton plein" href="${base}/${chemin}n">Non</a></div>`; return; }
  const f = fiches.find(x => x.id === n.fiche);
  vue.innerHTML = `${haut}<p class="doux">Cause probable</p><h1>${esc(n.cause)}</h1>${f.avertissement ? `<p class="alerte" role="note">${esc(avertissements[f.avertissement])}</p>` : ''}${n.pro ? '<p class="note"><b>Faire venir un professionnel</b> si ces gestes ne suffisent pas.</p>' : ''}
    <h2>Que faire</h2><ol class="grand">${n.faire.map(x => `<li>${esc(x)}</li>`).join('')}</ol><h2>Détails et sources</h2>${liste([f])}
    <h2>Réponses données</h2><ul class="doux">${dits.map(([q, r]) => `<li>${esc(q)} <b>${r}</b></li>`).join('')}</ul>`;
}
// Lire une étiquette : le texte tapé est comparé à data/etiquettes.json.
let etiquette = '';
function pageEtiquette(id) {
  const e = etiquettes.entrees.find(x => x.id === id); if (id && !e) return introuvable(); if (e) etiquette = e.sigle;
  const groupes = [...new Set(etiquettes.entrees.map(x => x.groupe))];
  vue.innerHTML = `<h1>Lire une étiquette</h1><div class="recherche"><input id="et" type="search" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Ce qui est écrit sur l'emballage" placeholder="IP44, A2, SDS-plus…" value="${esc(etiquette)}"></div><div id="res" aria-live="polite"></div>
    ${groupes.map(g => `<h2>${esc(g)}</h2><div class="puces">${g === 'Électricité' ? '<button type="button" class="bouton" data-et="IP44">IP44</button><button type="button" class="bouton" data-et="IK08">IK08</button>' : ''}${etiquettes.entrees.filter(x => x.groupe === g).map(x => `<button type="button" class="bouton" data-et="${esc(x.sigle)}">${esc(x.sigle)}</button>`).join('')}</div>`).join('')}`;
  const c = vue.querySelector('#et'), res = vue.querySelector('#res');
  const maj = () => {
    etiquette = c.value; const l = lireEtiquette(etiquette, etiquettes);
    res.innerHTML = l.map(x => `<section class="lue"><h2>${esc(x.sigle)} : ${esc(x.titre)}</h2><p class="grand-texte">${esc(x.dire)}</p>${x.detail ? `<p class="doux">${esc(x.detail)}</p>` : ''}${x.fiche ? liste(parId([x.fiche])) : ''}${x.sources ? `<p class="sources">${x.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.editeur)} : ${esc(s.titre)}</a>`).join('<br>')}</p>` : ''}</section>`).join('')
      || (etiquette.trim().length > 1 ? '<p class="vide">Marquage inconnu. Vérifier la saisie, ou regarder la notice.</p>' : '');
  };
  c.oninput = maj; vue.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { c.value = b.dataset.et; maj(); scrollTo(0, 0); }); maj();
}
// Décoder une fiche produit : le sens de chaque chiffre de l'emballage. Contenu dans data/decoder.json.
function pageDecoder(id) {
  const x = decoder.find(y => y.id === id); if (id && !x) return introuvable();
  if (!x) { vue.innerHTML = `<h1>Décoder un emballage</h1><p class="doux">Choisir le produit : chaque chiffre est expliqué.</p><ul class="liste double">${decoder.map(y => entree('#/decoder/' + y.id, y.titre, y.lignes.slice(0, 3).map(l => l.mot).join(' · '))).join('')}</ul>`; return; }
  vue.innerHTML = `<div class="entete"><a class="bouton" href="#/decoder">‹ Produits</a></div><h1>${esc(x.titre)}</h1><p class="reponse">${esc(x.regarder)}</p>
    <dl class="decode">${x.lignes.map(l => `<div><dt>${esc(l.mot)}</dt><dd>${esc(l.sens)}<b>${esc(l.repere)}</b></dd></div>`).join('')}</dl><h2>Détails et sources</h2>${liste(parId(x.fiches))}`;
}
// Vrai ou faux et « Ça va ensemble ? » : le verdict, puis la raison. Contenus dans data/idees.json et data/compatibles.json.
const VERDICTS = { vrai: ['Vrai', 'v-oui'], faux: ['Faux', 'v-non'], depend: ['Ça dépend', 'v-peut'], oui: ['Oui', 'v-oui'], non: ['Non', 'v-non'], condition: ['Sous condition', 'v-peut'] };
const verdict = v => `<span class="verdict ${VERDICTS[v][1]}">${VERDICTS[v][0]}</span>`;
const lienFiche = id => { const f = fiches.find(x => x.id === id); return `<a class="lien-fiche" href="#/fiche/${id}">${esc(f.titre)}</a>`; };
function pageIdees(id) {
  const toutes = idees.flatMap(g => g.idees); if (id && !toutes.some(x => x.id === id)) return introuvable();
  vue.innerHTML = `<h1>Vrai ou faux ?</h1><p class="doux">Ce que disent les clients. Toucher une phrase pour voir la réponse.</p>${idees.map(g => `<h2>${esc(g.nom)}</h2><div class="fiche">${g.idees.map(x => `<details id="idee-${x.id}"${x.id === id ? ' open' : ''}><summary>«&nbsp;${esc(x.dit)}&nbsp;»</summary><div>${verdict(x.verdict)}<p class="grand-texte">${esc(x.reponse)}</p><p>${lienFiche(x.fiche)}</p></div></details>`).join('')}</div>`).join('')}`;
  if (id) document.getElementById('idee-' + id).scrollIntoView();
}
let couple = '';
function pageCompatible() {
  vue.innerHTML = `<h1>Ça va ensemble&nbsp;?</h1><div class="recherche"><input id="co" type="search" autocomplete="off" aria-label="Matière ou pièce" placeholder="Cuivre, silicone, batterie…" value="${esc(couple)}"></div><div id="res" aria-live="polite"></div>`;
  const c = vue.querySelector('#co'), res = vue.querySelector('#res'), plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const maj = () => {
    couple = c.value; const mots = plat(couple).split(/[^a-z0-9]+/).filter(Boolean);
    res.innerHTML = compatibles.map(g => { const l = g.paires.filter(x => { const t = plat(`${x.a} ${x.b} ${g.nom}`); return mots.every(m => t.includes(m)); }); return l.length ? `<h2>${esc(g.nom)}</h2><ul class="couples">${l.map(x => `<li><b>${esc(x.a)} <i>+</i> ${esc(x.b)}</b>${verdict(x.verdict)}<p>${esc(x.pourquoi)}</p>${lienFiche(x.fiche)}</li>`).join('')}</ul>` : ''; }).join('')
      || '<p class="vide">Rien sur ce mélange. Essayer un seul mot, ou lire la notice des deux produits.</p>';
  };
  c.oninput = maj; maj();
}
// Phrases en plusieurs langues, à montrer en grand. Contenu dans data/langues.json.
function pageLangues(id, ph) {
  const l = langues.langues.find(x => x.id === id), p = langues.phrases.find(x => x.id === ph); if ((id && !l) || (ph && !p)) return introuvable();
  if (!l) { vue.innerHTML = `<h1>Autres langues</h1><p class="doux">Choisir la langue du client.</p><ul class="liste choix">${langues.langues.map(x => entree('#/langues/' + x.id, x.nom, x.fr)).join('')}</ul>`; return; }
  const att = `lang="${l.id}" dir="${l.rtl ? 'rtl' : 'ltr'}"`;
  if (!p) { vue.innerHTML = `<div class="entete"><a class="bouton" href="#/langues">‹ Langues</a></div><h1>${esc(l.fr)}</h1>${[...new Set(langues.phrases.map(x => x.groupe))].map(g => `<h2>${esc(g)}</h2><ul class="liste">${langues.phrases.filter(x => x.groupe === g).map(x => entree(`#/langues/${id}/${x.id}`, x.fr)).join('')}</ul>`).join('')}`; return; }
  const bouton = (t, fr) => `<button type="button" class="bouton" aria-pressed="false"><b ${att}>${esc(t)}</b><small>${esc(fr)}</small></button>`;
  vue.innerHTML = `${p.dessins ? MATIERES : ''}<div class="entete"><a class="bouton" href="#/langues/${id}">‹ Phrases</a><button type="button" class="bouton" id="dire" hidden>Écouter</button></div><p class="traduit" ${att}>${esc(p.t[id])}</p><p class="doux">${esc(p.fr)}</p>
    ${p.oui || p.choix ? `<div class="reponses">${p.oui ? bouton(l.oui, 'Oui') + bouton(l.non, 'Non') : p.choix.map(c => bouton(c.t[id], c.fr)).join('')}</div>` : ''}${p.dessins ? `<div class="cartes">${familles.map(f => carte('#/reconnaitre/' + f.id, PIECES[f.image], f.titre)).join('')}</div>` : ''}`;
  const br = [...vue.querySelectorAll('.reponses button')]; br.forEach(b => b.onclick = () => br.forEach(x => x.setAttribute('aria-pressed', x === b && b.getAttribute('aria-pressed') !== 'true')));
  // Lecture à voix haute seulement si le téléphone a une voix installée pour cette langue.
  const dire = vue.querySelector('#dire'), voix = () => speechSynthesis.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(id));
  if ('speechSynthesis' in window) { const maj = () => { dire.hidden = !voix(); }; maj(); speechSynthesis.onvoiceschanged = maj; quitter = () => { speechSynthesis.onvoiceschanged = null; speechSynthesis.cancel(); };
    dire.onclick = () => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(p.t[id]); u.voice = voix(); u.lang = u.voice.lang; u.rate = .9; speechSynthesis.speak(u); }; }
}
function pageOutils() {
  const ouvertes = S.questions().filter(q => !q.faite).length;
  const t = (page, nom, detail) => `<a class="tuile" href="#/${page}">${dessin(DESSINS_OUTILS[page])}<div><b>${nom}</b><span>${detail}</span></div></a>`;
  vue.innerHTML = `<h1>Outils</h1><div class="tuiles">${t('reconnaitre', 'Reconnaître', 'Une pièce, une vis, un culot')}${t('pas', 'Pas à pas', `${guides.length} guides dessinés`)}${t('pannes', 'Trouver la panne', `${pannes.length} pannes, en oui ou non`)}${t('etiquette', 'Lire une étiquette', 'IP44, A2, classe II…')}${t('decoder', 'Décoder', 'Joules, Nm, bars, lumens…')}${t('compatible', 'Ça va ensemble&nbsp;?', 'Matières, vis, batteries…')}${t('idees', 'Vrai ou faux', 'Les idées reçues')}${t('regle', 'Règle', 'Mesurer sur l\'écran')}${t('calculs', 'Calculs', `${Object.keys(CALCULS).length} calculs rapides`)}${t('reperes', 'Repères', 'Tableaux, schémas, comparatifs')}${t('paniers', 'Panier complet', 'Ne rien oublier')}
    ${t('questions', 'Questions', ouvertes ? `${ouvertes} à chercher` : 'Sans réponse, et carnet')}${t('dictionnaire', 'Dictionnaire', 'Le vrai nom des produits')}${t('situations', 'Quoi demander', 'Les bonnes questions')}${t('langues', 'Autres langues', `${langues.langues.length} langues, phrases utiles`)}</div>
    <h2>Aller droit au calcul</h2><ul class="liste double">${Object.entries(CALCULS).map(([c, n]) => entree('#/calculs/' + c, n)).join('')}</ul>`;
}
async function pageCalculs(id) {
  try { calculs ||= await json('data/calculateurs.json'); } catch { return erreurChargement(); }
  if (location.hash.startsWith('#/calculs')) afficherCalculs(vue, calculs, esc, CALCULS[id] ? id : undefined);
}
function pagePlus() {
  const installe = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  vue.innerHTML = `<h1>Plus</h1><h2>Affichage</h2><div class="rangee">${[['', 'Automatique'], ['clair', 'Clair'], ['sombre', 'Sombre']].map(([v, t]) => `<button type="button" class="bouton" data-theme-choix="${v}" aria-pressed="${S.theme() === v}">${t}</button>`).join('')}</div>
    <div class="rangee"><a class="bouton" href="#/questions">Questions et carnet</a><a class="bouton" href="#/nouveautes">Quoi de neuf</a><a class="bouton" href="#/acces">Mes accès</a></div>
    <h2>Mes notes et favoris</h2><p>Notes, questions, carnet et favoris restent sur cet appareil. Les exporter de temps en temps sert de sauvegarde. « Mes accès » n'est jamais exporté.</p>
    <div class="rangee"><button type="button" class="bouton plein" id="exp">Exporter</button><button type="button" class="bouton" id="imp">Importer</button><input type="file" id="fic" accept=".json,application/json" hidden></div><p id="etat" aria-live="polite"></p>
    <h2>Installer sur le téléphone</h2>${installe ? '<p>L\'application est installée.</p>' : `${invite ? '<p><button type="button" class="bouton plein" id="inst">Installer</button></p>' : ''}<p><b>Android (Chrome) :</b> menu ⋮, puis « Ajouter à l'écran d'accueil ».</p><p><b>iPhone (Safari) :</b> bouton Partager, puis « Sur l'écran d'accueil ».</p>`}
    <h2>À propos</h2><p><b>Coco-Brico</b> : aide-mémoire personnel et indépendant, sans lien avec une enseigne. ${fiches.length} fiche${fiches.length > 1 ? 's' : ''}. Les points marqués ${verif} ne sont pas confirmés par une source suffisante.</p>`;
  const etat = vue.querySelector('#etat');
  vue.querySelectorAll('[data-theme-choix]').forEach(b => b.onclick = () => { S.changerTheme(b.dataset.themeChoix); pagePlus(); });
  vue.querySelector('#exp').onclick = async () => {
    const fichier = new File([S.exporter()], `coco-brico-notes-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [fichier] })) {
      try { await navigator.share({ files: [fichier] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(fichier); a.download = fichier.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000); etat.textContent = 'Fichier exporté.';
  };
  const fic = vue.querySelector('#fic'); vue.querySelector('#imp').onclick = () => fic.click();
  fic.onchange = async () => {
    try { const n = S.importer(await fic.files[0].text()); etat.textContent = `Import terminé : ${n} note${n > 1 ? 's' : ''} ajoutée${n > 1 ? 's' : ''} ou complétée${n > 1 ? 's' : ''}.`; }
    catch { etat.textContent = 'Import impossible : choisir un fichier exporté depuis cette application.'; }
    fic.value = '';
  };
  const inst = vue.querySelector('#inst'); if (inst) inst.onclick = async () => { invite.prompt(); await invite.userChoice; invite = null; pagePlus(); };
}

/* ---------- navigation ---------- */
const ONGLETS = { calculs: 'outils', reperes: 'outils', repere: 'outils', paniers: 'outils', panier: 'outils', questions: 'outils', dictionnaire: 'outils', reconnaitre: 'outils', piece: 'outils', pas: 'outils', pannes: 'outils', panne: 'outils', etiquette: 'outils', regle: 'outils', langues: 'outils', decoder: 'outils', idees: 'outils', compatible: 'outils', nouveautes: 'plus', acces: 'plus' };
// Pages qu'un client peut voir : le nom de l'application n'y apparaît pas.
const NEUTRES = ['client', 'pas', 'piece', 'reconnaitre', 'repere', 'langues', 'regle', 'pannes', 'panne', 'etiquette', 'acces', 'decoder', 'idees', 'compatible'];
const chemins = [], positions = new Map(); let ici = null;
function naviguer() {
  // Retour en arrière : la page glisse dans l'autre sens et reprend sa position.
  const cible = location.hash || '#/', premier = ici === null; if (!premier) positions.set(ici, scrollY);
  const retour = chemins.length > 1 && chemins[chemins.length - 2] === cible;
  if (retour) chemins.pop(); else if (cible !== ici) chemins.push(cible); if (chemins.length > 60) chemins.shift(); ici = cible;
  quitter?.(); quitter = null;
  const [page = '', id, suite] = location.hash.replace(/^#\/?/, '').split('/');
  ({ '': accueil, recherche: pageRecherche, rayon: pageRayon, fiche: pageFiche, favoris: pageFavoris, calculs: pageCalculs, plus: pagePlus,
    situations: pageSituations, situation: pageSituation, paniers: pagePaniers, panier: pagePanier, outils: pageOutils, reconnaitre: pageReconnaitre, piece: pagePiece, pas: pagePas,
    client: pageClient, urgence: pageUrgence, reperes: pageReperes, repere: pageRepere, dictionnaire: pageDictionnaire, questions: pageQuestions, nouveautes: pageNouveautes,
    pannes: pagePannes, panne: pagePanne, etiquette: pageEtiquette, langues: pageLangues, decoder: pageDecoder, idees: pageIdees, compatible: pageCompatible, regle: m => pageRegle(vue, esc, reperes.tableaux.find(x => x.id === 'filetages').lignes, m), acces: () => { quitter = pageCoffre(vue, esc); } }[page] || introuvable)(id, suite);
  document.body.classList.toggle('neutre', NEUTRES.includes(page));
  document.querySelectorAll('.barre a,.tete .urgence,.tete .acces-rapide').forEach(a => [page, ONGLETS[page] || page || 'accueil'].includes(a.dataset.nav) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (retour) window.scrollTo(0, positions.get(cible) || 0); else if (!id || !['calculs', 'urgence', 'idees'].includes(page)) window.scrollTo(0, 0);
  if (!premier && !calme()) vue.animate([{ opacity: 0, transform: `translateX(${retour ? -18 : 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 190, easing: 'cubic-bezier(.2,.7,.3,1)' });
}
const finOuverture = () => { const o = document.getElementById('ouverture'); if (o) { o.classList.add('fini'); setTimeout(() => o.remove(), 260); } };
function erreurChargement() { finOuverture(); vue.innerHTML = '<h1>Chargement impossible</h1><p>Vérifier la connexion, puis réessayer.</p><button type="button" class="bouton plein" onclick="location.reload()">Réessayer</button>'; }

/* ---------- clavier (ordinateur) ---------- */
// « / » : chercher. Flèches : passer d'un résultat à l'autre. Échap : quitter le champ.
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  const ou = document.activeElement, saisie = ou?.matches?.('input:not([type=checkbox]),textarea,select'), q = vue.querySelector('#q');
  if (e.key === '/' && !saisie) { e.preventDefault(); if (q) { scrollTo(0, 0); q.focus(); q.select(); } else location.hash = '#/recherche'; return; }
  if (e.key === 'Escape' && saisie) return ou.blur();
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' || (saisie && ou !== q)) return;
  const liens = [...vue.querySelectorAll('.liste a')].filter(a => a.offsetParent), i = liens.indexOf(ou);
  if (ou === q ? e.key === 'ArrowDown' && liens.length : i >= 0) {
    e.preventDefault(); const suite = ou === q ? liens[0] : e.key === 'ArrowDown' ? liens[i + 1] : liens[i - 1] || q; suite?.focus();
  }
});

/* ---------- hors ligne et mises à jour ---------- */
function serviceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const bandeau = () => { document.getElementById('maj').hidden = false; };
  document.getElementById('maj-bouton').onclick = () => location.reload();
  const dejaActif = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'nouvelle-version') bandeau(); });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (dejaActif) bandeau(); });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  let dernier = 0;
  const verifier = () => { if (navigator.onLine && Date.now() - dernier > 60000) { dernier = Date.now(); navigator.serviceWorker.controller?.postMessage('verifier'); } };
  verifier(); document.addEventListener('visibilitychange', () => { if (!document.hidden) verifier(); });
}
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; });

(async () => {
  serviceWorker();
  try {
    const [r, s, q, p, rep, li, nv, ur, pi, et, pa, eq, la, de, id, co] = await Promise.all(['rayons', 'synonymes', 'situations', 'paniers', 'reperes', 'liens', 'nouveautes', 'urgence', 'pieces', 'etapes', 'pannes', 'etiquettes', 'langues', 'decoder', 'idees', 'compatibles'].map(x => json(`data/${x}.json`)));
    situations = q.situations; paniers = p.paniers; reperes = rep; liens = li; nouveautes = nv.nouveautes; urgence = ur; familles = pi.familles; guides = et.guides; pannes = pa.pannes; etiquettes = eq; langues = la; decoder = de.produits; idees = id.groupes; compatibles = co.groupes;
    rayons = r.rayons; avertissements = r.avertissements;
    fiches = (await Promise.all(rayons.map(async x => (await json(`data/${x.id}.json`)).fiches.map(f => ({ ...f, rayon: x.id }))))).flat();
    chercher = creerIndex(fiches, s.groupes, sousCat, s.expressions);
    // Une situation d'urgence reconnue passe avant toutes les fiches.
    chercherUrgence = creerIndex(urgence.cas.map(k => ({ id: k.id, titre: '', nom: k.titre })), [], () => '', Object.fromEntries(urgence.cas.map(k => [k.id, k.mots])));
    // Mêmes règles de recherche pour les tableaux, schémas, calculs, paniers et le dictionnaire.
    const outil = (lien, titre, detail, motsCles, synonymes = []) => ({ id: lien + titre, lien, titre, detail, motsCles, synonymes });
    const outils = [...decoder.map(x => outil('#/decoder/' + x.id, 'Décoder : ' + x.titre, 'Chiffres de l\'emballage', x.lignes.map(l => l.mot))), ...idees.flatMap(g => g.idees.map(x => outil('#/idees/' + x.id, x.dit, 'Vrai ou faux ?', []))), outil('#/compatible', 'Ça va ensemble ?', 'Compatible ou pas', ['compatible', 'compatibilité', 'mélanger']), ...pannes.map(p => outil('#/panne/' + p.id, p.titre, 'Trouver la panne', p.motsCles)), ...etiquettes.entrees.map(x => outil('#/etiquette/' + x.id, x.sigle, 'Étiquette · ' + x.titre, [])), ...guides.map(g => outil('#/pas/' + g.id, g.titre, 'Pas à pas dessiné', [])), ...familles.flatMap(f => [outil('#/reconnaitre/' + f.id, f.titre, 'Reconnaître la pièce', []), ...f.pieces.map(x => ({ ...outil('#/piece/' + x.id, x.nom, 'Pièce · ' + x.signe, [f.titre]), reponse: x.pour }))]), ...reperes.dictionnaire.map(m => outil('#/fiche/' + m.fiche, m.nom, 'Vrai nom · ' + m.sert, [], m.dit)),
      ...reperes.tableaux.map(x => outil('#/repere/' + x.id, x.titre, 'Tableau', x.motsCles)), ...reperes.comparatifs.map(x => outil('#/repere/' + x.id, x.titre, 'Comparatif', x.motsCles)),
      ...reperes.schemas.map(x => outil('#/repere/' + x.id, x.titre, 'Schéma', x.motsCles)), ...Object.entries(CALCULS).map(([c, t]) => outil('#/calculs/' + c, t, 'Calcul', [])),
      ...paniers.map(x => outil('#/panier/' + x.id, x.titre, 'Panier complet', []))];
    chercherOutils = creerIndex(outils, s.groupes, () => '', Object.fromEntries(outils.filter(o => o.synonymes.length).map(o => [o.id, o.synonymes])));
  } catch { return erreurChargement(); }
  history.scrollRestoration = 'manual';
  addEventListener('hashchange', naviguer); naviguer(); finOuverture();
  navigator.storage?.persist?.().catch(() => {});
})();

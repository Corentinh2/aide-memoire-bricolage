import { creerIndex } from './recherche.js';
import * as S from './stockage.js';
import { afficherCalculs } from './calculateurs.js';

const vue = document.getElementById('vue');
// Espace insécable avant ? ! : ; » et entre un nombre et son unité.
const esc = t => String(t ?? '').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/(\d) (?=(?:m[mA²³]?|c?m[²³]?|mm²|k?W|A|V|L|bars?|°C|°f|kg|%)(?![\wÀ-ÿ]))/g, '$1\u00a0').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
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
let situations = [], paniers = [], rayons = [], avertissements = {}, fiches = [], chercher = () => [], calculs = null, requete = '', invite = null;

const rayonDe = f => rayons.find(r => r.id === f.rayon);
const sousCat = f => rayonDe(f).sousCategories.find(s => s.id === f.sousCategorie)?.nom || '';
const parId = ids => ids.map(id => fiches.find(f => f.id === id)).filter(Boolean);
const liste = l => `<ul class="liste">${l.map(f => `<li><a href="#/fiche/${f.id}">${esc(f.titre)}<small>${esc(rayonDe(f).nom)} · ${esc(sousCat(f))}</small></a></li>`).join('')}</ul>`;
const champ = () => `<div class="recherche"><input id="q" type="search" enterkeyhint="search" autocomplete="off" aria-label="Rechercher une fiche" placeholder="Prise, conduit, cheville…" value="${esc(requete)}"></div>`;

/* ---------- pages ---------- */
const compte = id => { const n = fiches.filter(f => f.rayon === id).length; return n ? `${n} fiche${n > 1 ? 's' : ''}` : 'bientôt'; };
function accueil() {
  const rec = parId(S.recents()).slice(0, 4);
  vue.innerHTML = `<section class="hero"><h1>Que cherche le client ?</h1>${champ()}</section><div id="res" aria-live="polite"></div><div id="hors">
    <div class="acces"><a href="#/situations">Quoi demander au client<small>3 questions, la bonne fiche</small></a><a href="#/paniers">Panier complet<small>Ne rien oublier</small></a></div>
    <div class="tuiles">${rayons.map(r => `<a class="tuile" href="#/rayon/${r.id}"><span class="compte">${compte(r.id)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="${DESSINS[r.id] || ''}"/></svg><div><b>${esc(r.nom)}</b><span>${esc(r.detail)}</span></div></a>`).join('')}</div>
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
    const l = chercher(requete);
    res.innerHTML = l.length ? `<h2>${l.length} fiche${l.length > 1 ? 's' : ''}</h2>${liste(l)}` : `<p class="vide">Aucune fiche pour « ${esc(requete)} ». Essayer un autre mot ou passer par un rayon.</p>`;
  };
  q.addEventListener('input', maj); q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); }); maj();
}
function pageRayon(id) {
  const r = rayons.find(x => x.id === id); if (!r) return introuvable();
  const siennes = fiches.filter(f => f.rayon === id);
  vue.innerHTML = `<h1>${esc(r.nom)}</h1>` + (siennes.length ? r.sousCategories.map(s => {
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
  vue.innerHTML = `<article class="fiche"><div class="entete"><a class="bouton" href="#/rayon/${f.rayon}">‹ ${esc(rayonDe(f).nom)}</a>
    <button type="button" class="bouton" id="fav" aria-pressed="${S.estFavori(id)}">Favori</button></div>
    <h1>${esc(f.titre)}</h1>
    <p class="reponse">${esc(f.reponse)} ${f.reponseAVerifier ? verif : ''}${refs(f.reponseSources)}</p>
    ${f.avertissement ? `<p class="alerte" role="note">${esc(avertissements[f.avertissement])}</p>` : ''}
    ${total ? `<p class="verif-total"><span class="verif">${total} point${total > 1 ? 's' : ''} à vérifier dans cette fiche</span></p>` : ''}
    ${bloc('Questions à poser au client', ul(f.questionsClient), true)}
    ${bloc('Solution courante et alternatives', `<p>${el(f.solution.courante)}</p>${f.solution.alternatives?.length ? `<h3>Selon le cas</h3>${ul(f.solution.alternatives)}` : ''}`, true)}
    ${bloc('Normes et obligations', niveau('obligatoire', 'OBLIGATOIRE (loi, règlement)') + niveau('norme', "NORME / RÈGLE DE L'ART") + niveau('conseil', 'CONSEIL'))}
    ${bloc('À ne pas oublier', ul(f.complements))}
    ${bloc('Erreurs et dangers', ul(f.erreurs))}
    ${bloc('Quand renvoyer vers un professionnel', ul(f.professionnel))}
    ${bloc('Questions fréquentes', f.faq.map(x => `<h3>${esc(x.q)}</h3><p>${esc(x.r)} ${x.aVerifier ? verif : ''}${refs(x.sources)}</p>`).join(''))}
    ${bloc('Sources', `<ol class="sources" id="sources">${f.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.editeur)} : ${esc(s.titre)}</a> <span class="doux">(lu le ${date(s.consulteLe)})</span></li>`).join('')}</ol>`)}
    <h2><label for="note">Ma note</label></h2><textarea id="note" placeholder="Enregistrée sur ce téléphone uniquement">${esc(S.note(id))}</textarea><p class="doux" id="etat" aria-live="polite"></p>
    <p class="doux">Fiche vérifiée le ${date(f.verifieLe)}. Informations indicatives : la notice du fabricant et les textes en vigueur priment.</p></article>`;
  vue.querySelector('#fav').onclick = e => e.currentTarget.setAttribute('aria-pressed', S.basculerFavori(id));
  vue.querySelector('#note').oninput = e => { vue.querySelector('#etat').textContent = S.enregistrerNote(id, e.target.value) ? 'Note enregistrée' : 'Enregistrement impossible : stockage plein ou bloqué'; };
  vue.querySelectorAll('.ref').forEach(b => b.onclick = () => {
    const li = vue.querySelectorAll('#sources li')[b.dataset.source - 1]; li.closest('details').open = true;
    li.scrollIntoView({ block: 'center' }); li.querySelector('a').focus({ preventScroll: true });
  });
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
    <h2>Fiches utiles</h2>${liste(parId(p.fiches))}`;
  const cases = [...vue.querySelectorAll('.coches input')];
  const garder = () => S.enregistrerCoches(id, p.groupes.flatMap(g => g.articles).filter((a, i) => cases[i].checked));
  cases.forEach(c => c.onchange = garder);
  vue.querySelector('#vider').onclick = () => { cases.forEach(c => c.checked = false); garder(); };
}
async function pageCalculs() {
  try { calculs ||= await json('data/calculateurs.json'); } catch { return erreurChargement(); }
  if (location.hash.startsWith('#/calculs')) afficherCalculs(vue, calculs, esc);
}
function pagePlus() {
  const installe = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  vue.innerHTML = `<h1>Plus</h1><h2>Affichage</h2><div class="rangee">${[['', 'Automatique'], ['clair', 'Clair'], ['sombre', 'Sombre']].map(([v, t]) => `<button type="button" class="bouton" data-theme-choix="${v}" aria-pressed="${S.theme() === v}">${t}</button>`).join('')}</div>
    <h2>Mes notes et favoris</h2><p>Ils restent sur ce téléphone. Les exporter de temps en temps sert de sauvegarde.</p>
    <div class="rangee"><button type="button" class="bouton plein" id="exp">Exporter</button><button type="button" class="bouton" id="imp">Importer</button><input type="file" id="fic" accept=".json,application/json" hidden></div><p id="etat" aria-live="polite"></p>
    <h2>Installer sur le téléphone</h2>${installe ? '<p>L\'application est installée.</p>' : `${invite ? '<p><button type="button" class="bouton plein" id="inst">Installer</button></p>' : ''}<p><b>Android (Chrome) :</b> menu ⋮, puis « Ajouter à l'écran d'accueil ».</p><p><b>iPhone (Safari) :</b> bouton Partager, puis « Sur l'écran d'accueil ».</p>`}
    <h2>À propos</h2><p>Aide-mémoire personnel et indépendant. ${fiches.length} fiche${fiches.length > 1 ? 's' : ''}. Les points marqués ${verif} ne sont pas confirmés par une source suffisante.</p>`;
  const etat = vue.querySelector('#etat');
  vue.querySelectorAll('[data-theme-choix]').forEach(b => b.onclick = () => { S.changerTheme(b.dataset.themeChoix); pagePlus(); });
  vue.querySelector('#exp').onclick = async () => {
    const fichier = new File([S.exporter()], `aide-memoire-notes-${new Date().toISOString().slice(0, 10)}.json`, { type: 'application/json' });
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
function naviguer() {
  const [page = '', id, suite] = location.hash.replace(/^#\/?/, '').split('/');
  ({ '': accueil, recherche: pageRecherche, rayon: pageRayon, fiche: pageFiche, favoris: pageFavoris, calculs: pageCalculs, plus: pagePlus,
    situations: pageSituations, situation: pageSituation, paniers: pagePaniers, panier: pagePanier }[page] || introuvable)(id, suite);
  document.querySelectorAll('.barre a').forEach(a => a.dataset.nav === (page || 'accueil') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  window.scrollTo(0, 0);
}
function erreurChargement() { vue.innerHTML = '<h1>Chargement impossible</h1><p>Vérifier la connexion, puis réessayer.</p><button type="button" class="bouton plein" onclick="location.reload()">Réessayer</button>'; }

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
    const [r, s, q, p] = await Promise.all(['rayons', 'synonymes', 'situations', 'paniers'].map(x => json(`data/${x}.json`)));
    situations = q.situations; paniers = p.paniers;
    rayons = r.rayons; avertissements = r.avertissements;
    fiches = (await Promise.all(rayons.map(async x => (await json(`data/${x.id}.json`)).fiches.map(f => ({ ...f, rayon: x.id }))))).flat();
    chercher = creerIndex(fiches, s.groupes, sousCat);
  } catch { return erreurChargement(); }
  addEventListener('hashchange', naviguer); naviguer();
  navigator.storage?.persist?.().catch(() => {});
})();

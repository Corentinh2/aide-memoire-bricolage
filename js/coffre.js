// « Mes accès » : deux QR codes chiffrés, gardés seulement sur ce téléphone. Jamais dans l'export, ni dans la recherche, ni sur le site.
// Clé tirée du code (PBKDF2, 600 000 tours), contenu chiffré en AES-GCM. Sans le code, rien n'est lisible ni récupérable.
import { dessinQR } from './qr.js';
const CLE = 'amb:coffre', ESSAIS = 'amb:coffre-essais', TOURS = 600000, MINI = 6;
const b64 = o => btoa(String.fromCharCode(...new Uint8Array(o))), octets = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const lire = c => { try { return JSON.parse(localStorage.getItem(c)); } catch { return null; } };

const deriver = async (code, sel, tours) => crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sel, iterations: tours },
  await crypto.subtle.importKey('raw', new TextEncoder().encode(code.normalize('NFC')), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
async function fermer(cle, sel, contenu) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), d = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, new TextEncoder().encode(JSON.stringify(contenu)));
  localStorage.setItem(CLE, JSON.stringify({ v: 1, tours: TOURS, sel: b64(sel), iv: b64(iv), d: b64(d) }));
}
async function ouvrir(code) {
  const c = lire(CLE), sel = octets(c.sel), cle = await deriver(code, sel, c.tours);
  return { cle, sel, contenu: JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: octets(c.iv) }, cle, octets(c.d)))) };
}

// Renvoie la fonction à appeler en quittant la page : elle efface l'écran et oublie la clé.
export function pageCoffre(vue, esc) {
  let session = null, minuteur = 0, edition = false, choisi = 0, parti = false;
  const $ = s => vue.querySelector(s);
  const veille = () => { clearTimeout(minuteur); if (session) minuteur = setTimeout(verrouiller, 120000); };
  const cache = () => { if (document.hidden && session && !edition) verrouiller(); };
  function verrouiller() { session = null; edition = false; clearTimeout(minuteur); if (!parti) debut(); }
  const oublier = () => { if (confirm('Effacer les deux accès de ce téléphone ? C\'est définitif.')) { localStorage.removeItem(CLE); localStorage.removeItem(ESSAIS); verrouiller(); } };
  const champCode = (id, nom) => `<label class="champ">${nom}<input id="${id}" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></label>`;

  function debut() {
    if (!globalThis.crypto?.subtle) { vue.innerHTML = '<h1>Mes accès</h1><p class="vide">Le chiffrement n\'est pas disponible sur ce navigateur.</p>'; return; }
    const existe = !!lire(CLE);
    vue.innerHTML = existe
      ? `<h1>Mes accès</h1><form id="f">${champCode('code', 'Mon code')}<p><button class="bouton plein" id="ok">Ouvrir</button></p></form><p id="etat" class="doux" aria-live="polite"></p><p><button type="button" class="bouton" id="oublie">Code oublié : tout effacer</button></p>`
      : `<h1>Mes accès</h1><p class="reponse">Deux QR codes, dessinés ici et gardés seulement sur ce téléphone.</p><p>Choisir d'abord un code. Il est impossible de le retrouver : oublié, il faudra tout effacer et recommencer.</p>
        <form id="f">${champCode('code', `Choisir un code (${MINI} caractères au moins)`)}${champCode('code2', 'Le taper une deuxième fois')}<p><button class="bouton plein" id="ok">Créer</button></p></form><p id="etat" class="doux" aria-live="polite"></p><p class="note">Un code long avec des lettres protège bien mieux que 6 chiffres.</p>`;
    if (existe) $('#oublie').onclick = oublier;
    $('#f').onsubmit = async e => {
      e.preventDefault(); const code = $('#code').value, etat = $('#etat'), ok = $('#ok');
      if (!existe) {
        if (code.length < MINI) return etat.textContent = `Le code doit avoir ${MINI} caractères au moins.`;
        if (code !== $('#code2').value) return etat.textContent = 'Les deux codes sont différents.';
      }
      const es = lire(ESSAIS) || { n: 0, fin: 0 }, attente = Math.ceil((es.fin - Date.now()) / 1000);
      if (existe && attente > 0) return etat.textContent = `Trop d'essais. Attendre ${attente} secondes.`;
      ok.disabled = true; etat.textContent = 'Un instant…';
      try {
        let s;
        if (existe) s = await ouvrir(code);
        else { const sel = crypto.getRandomValues(new Uint8Array(16)); s = { sel, cle: await deriver(code, sel, TOURS), contenu: [{ nom: 'Accès 1', texte: '' }, { nom: 'Accès 2', texte: '' }] }; await fermer(s.cle, s.sel, s.contenu); }
        if (parti) return; session = s; localStorage.removeItem(ESSAIS); veille(); s.contenu.some(x => x.texte) ? montrer() : modifier();
      } catch {
        if (parti) return; ok.disabled = false; if (!existe) return etat.textContent = 'Enregistrement impossible : stockage plein ou bloqué.';
        const n = es.n + 1; try { localStorage.setItem(ESSAIS, JSON.stringify({ n, fin: n % 5 ? 0 : Date.now() + 60000 })); } catch { /* stockage plein */ }
        etat.textContent = n % 5 ? 'Code incorrect.' : 'Trop d\'essais. Attendre 60 secondes.'; $('#code').value = ''; $('#code').focus();
      }
    };
  }
  function montrer() {
    edition = false; veille(); const c = session.contenu; if (!c[choisi].texte) choisi = c.findIndex(x => x.texte); if (choisi < 0) { choisi = 0; return modifier(); }
    vue.innerHTML = `<h1>Mes accès</h1><div class="rangee deux">${c.map((x, i) => `<button type="button" class="bouton" data-i="${i}" aria-pressed="${i === choisi}"${x.texte ? '' : ' disabled'}>${esc(x.nom)}</button>`).join('')}</div>
      <div class="qr">${dessinQR(c[choisi].texte)}</div><div class="rangee"><button type="button" class="bouton plein" id="verrou">Verrouiller</button><button type="button" class="bouton" id="modif">Modifier</button></div>
      <p class="doux">Se verrouille seul au bout de 2 minutes, ou en quittant la page. Trop sombre pour le lecteur : monter la luminosité.</p>`;
    vue.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { choisi = +b.dataset.i; montrer(); });
    $('#verrou').onclick = verrouiller; $('#modif').onclick = modifier;
  }
  function modifier() {
    edition = true; veille(); const c = session.contenu;
    vue.innerHTML = `<h1>Modifier mes accès</h1><p class="doux">Taper exactement ce que contient le QR code : majuscules, espaces et tirets comptent.</p><form id="f">${c.map((x, i) => `<h2>QR code ${i + 1}</h2><label class="champ">Nom du bouton<input id="n${i}" maxlength="24" autocomplete="off" value="${esc(x.nom)}"></label>
      <label class="champ">Contenu du QR code<input id="t${i}" maxlength="500" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label>`).join('')}<div class="rangee"><button class="bouton plein">Enregistrer</button><button type="button" class="bouton" id="annule">Annuler</button></div></form><p id="etat" class="doux" aria-live="polite"></p>
      <p><button type="button" class="bouton" id="efface">Tout effacer</button></p>`;
    c.forEach((x, i) => { $('#t' + i).value = x.texte; }); // valeur brute : esc() ajouterait des espaces insécables
    c.forEach((x, i) => { $('#n' + i).value = x.nom; });
    vue.oninput = veille; $('#efface').onclick = oublier; $('#annule').onclick = () => c.some(x => x.texte) ? montrer() : verrouiller();
    $('#f').onsubmit = async e => {
      e.preventDefault(); const neuf = c.map((x, i) => ({ nom: $('#n' + i).value.trim() || `Accès ${i + 1}`, texte: $('#t' + i).value }));
      if (!neuf.some(x => x.texte)) return $('#etat').textContent = 'Remplir au moins un contenu.';
      const s = session; try { await fermer(s.cle, s.sel, neuf); } catch { return $('#etat').textContent = 'Enregistrement impossible : stockage plein ou bloqué.'; }
      if (session !== s) return; s.contenu = neuf; scrollTo(0, 0); montrer();
    };
  }
  document.addEventListener('visibilitychange', cache); debut();
  return () => { parti = true; verrouiller(); vue.oninput = null; vue.innerHTML = ''; document.removeEventListener('visibilitychange', cache); };
}

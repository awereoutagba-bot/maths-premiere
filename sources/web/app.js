{
// ---------- Classes, élève et mémoire (dans ce navigateur seulement) ----------
const PROG = window.PROG, NIVEAUX = window.NIVEAUX, MATIERES = window.MATIERES, VIDEOS = window.VIDEOS || {}, EPREUVES = window.EPREUVES || {};
const SEUIL = 14; // note sur 20 pour valider
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const lireMem = (c, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(c) || '{}') }; } catch { return d; } };
const ecrire = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch {} };
// E : les élèves de cet appareil ; le premier (id '') garde l'ancienne progression de Première
const E = lireMem('excellencia-eleves', { liste: [], actif: -1 });
const eleve = () => E.liste[E.actif];
const garderE = () => ecrire('excellencia-eleves', E);

let C = '', P = null, CH = [], EX = [], S = null; // classe ouverte, ses chapitres, ses examens, sa progression
const VIDE = () => ({ ex: {}, der: 0, cours: null, ouvert: {}, hist: [], vus: {} });
const cle = (c = C) => 'excellencia-maths-' + c + (eleve()?.id ? '-' + eleve().id : '');
const garder = () => ecrire(cle(), S);
// En physique-chimie, on dit « leçon », et la physique et la chimie ont chacune leur numérotation
const court = (n, p = P) => !p.phys ? String(n) : n <= p.phys ? 'P' + n : p.tech && n > p.tech ? 'T' + (n - p.tech) : 'C' + (n - p.phys);
const nomLecon = (n, p = P) => !p.phys ? `chapitre ${n}` : n <= p.phys ? `leçon ${n} de physique` : p.tech && n > p.tech ? `leçon ${n - p.tech} de technologie` : `leçon ${n - p.phys} de chimie`;
const Suite = n => { const t = nomLecon(n); return t[0].toUpperCase() + t.slice(1); };
const du = n => (P.phys ? 'de la ' : 'du ') + nomLecon(n);
const enLigne = (n, p = P) => n >= 1 && n <= p.ch.length && (!p.pret || p.pret.includes(n));
const mot = (p = P) => p.phys ? 'leçon' : 'chapitre';
// Toutes les étapes d'une classe ; celles des leçons en préparation portent « attente »
function parcours(c) {
  const p = PROG[c], L = [], total = p.ch.length, noms = Array.isArray(p.bilans) ? null : p.bilans; let deb = 1, b = 0;
  const met = e => { if (!e.ch.every(n => enLigne(n, p))) e.attente = 1; L.push(e); };
  p.ch.forEach((x, i) => {
    const n = i + 1;
    met({ id: 'examen-' + n, nom: x[0], court: court(n, p), ch: [n], nb: 10 });
    if (noms ? noms[n] : p.bilans.includes(n)) { b++; met({ id: 'bilan-' + b, nom: noms ? noms[n] : `Bilan des chapitres ${deb} à ${n}`, court: 'B' + b, ch: range(deb, n), nb: 20, grand: 1 }); deb = n + 1; }
    if (n === total) met({ id: 'examen-final', nom: 'Examen final, tout le programme', court: 'F', ch: range(1, total), nb: 30, grand: 1 });
  });
  return L;
}
const etapes = c => parcours(c).filter(e => !e.attente);
function ouvrir(c) { C = c; P = PROG[c]; CH = P.ch; EX = etapes(c); S = lireMem(cle(), VIDE()); if (eleve() && eleve().classe !== c) { eleve().classe = c; garderE(); } }
const fichier = () => MATIERES[P.mat].niveau === 'college' ? C : P.phys ? 'physique-chimie-' + C.slice(3) : 'maths-' + C;
const lien = h => `#${C}/${h}`;
const valide = e => (S.ex[e.id]?.note ?? -1) >= SEUIL;
const rang = e => EX.indexOf(e);
const permis = e => rang(e) === 0 || valide(EX[rang(e) - 1]) || valide(e) || S.ouvert[e.id];
const prochain = () => EX.find(e => !valide(e));
const fr = n => String(Math.round(n * 10) / 10).replace('.', ',');
const echap = t => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML.replace(/"/g, '&quot;'); };
const jour = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const minutes = s => s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, '0')}`;
const taille = o => o > 1e6 ? fr(o / 1048576) + ' Mo' : Math.round(o / 1024) + ' Ko';

// ---------- Chargement des chapitres et des questions ----------
window.COURS = {}; window.QUESTIONS = {}; window.VIDEO = {};
const charges = {};
const charger = f => charges[f] ??= new Promise((ok, non) => {
  const s = document.createElement('script');
  s.src = f; s.onload = ok;
  s.onerror = () => { delete charges[f]; s.remove(); non(new Error(f)); };
  document.head.append(s);
});
const deux = n => String(n).padStart(2, '0');
const cours = (n, c = C) => charger(`cours/${c}/chapitre-${deux(n)}.js`).then(() => window.COURS[c + '-' + n]);
const questions = (n, c = C) => charger(`questions/${c}/paquet-${Math.ceil(n / 5)}.js`).then(() => window.QUESTIONS[c + '-' + n]);
const Q = x => window.QUESTIONS[C + '-' + x.n][x.i];

const $ = (s, r = document) => r.querySelector(s);
const M = $('#contenu');
const melange = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Une formule trop large pour l'écran passe à la ligne ; si elle ne peut pas, elle défile
const place = x => { let p = x.parentElement; while (getComputedStyle(p).display === 'inline') p = p.parentElement; const c = getComputedStyle(p); return p.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
const ajuster = (zone = M) => {
  const L = [...zone.querySelectorAll('.nw')].filter(x => x.offsetWidth);
  L.forEach(x => x.classList.remove('coupe', 'defile'));
  const large = L.map(x => [x, place(x)]).filter(([x, w]) => x.offsetWidth > w);
  large.forEach(([x]) => x.classList.add('coupe'));
  large.filter(([x, w]) => [...x.querySelectorAll('.base')].some(b => b.offsetWidth > w)).forEach(([x]) => x.classList.add('defile'));
};
M.addEventListener('toggle', ev => { if (ev.target.open) ajuster(ev.target); }, true);
let largeur = innerWidth;
addEventListener('resize', () => { if (innerWidth !== largeur) { largeur = innerWidth; ajuster(); } });
const titre = t => { document.title = t; };
const panne = () => { M.innerHTML = '<div class="page"><h1>La page n’a pas pu se charger</h1><p>Vérifiez la connexion, puis réessayez.</p><button class="btn" id="encore">Réessayer</button></div>'; $('#encore').onclick = route; };

// ---------- Téléchargements ----------
// Dans l'aperçu Claude, le navigateur passe par une fonction du visualiseur ; ailleurs, un lien ordinaire suffit
const relais = window.claude?.use ? window.claude.use('downloads').catch(() => null) : null;
async function enregistrer(nom, donnees, bouton) {
  const dire = t => { if (!bouton) return; bouton.dataset.t ??= bouton.innerHTML; bouton.textContent = t; setTimeout(() => { bouton.innerHTML = bouton.dataset.t; }, 4000); };
  try {
    const d = relais && await Promise.race([relais, new Promise(r => setTimeout(r, 4000, null))]);
    if (d) {
      dire('Préparation…');
      if (typeof donnees === 'string') {
        const r = await fetch(donnees).catch(() => null);
        if (!r?.ok) { open(donnees, '_blank'); return dire('Fichier ouvert'); }
        donnees = await r.blob();
      }
      await d.save({ filename: nom, data: donnees });
    } else {
      const a = document.createElement('a'), u = typeof donnees === 'string' ? donnees : URL.createObjectURL(donnees);
      a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove();
      if (u !== donnees) setTimeout(() => URL.revokeObjectURL(u), 60000);
    }
    dire('Fichier envoyé');
  } catch (x) { console.error(x); dire('Téléchargement annulé'); }
}
addEventListener('click', ev => {
  const b = ev.target.closest?.('[data-fichier]');
  if (b) { ev.preventDefault(); enregistrer(b.dataset.nom, b.dataset.fichier, b); }
});
const bouton = (fichier, nom, texte, cl = 'btn line') => `<a class="${cl}" href="${fichier}" data-fichier="${fichier}" data-nom="${nom}" download="${nom}">${texte}</a>`;

// ---------- Entrée : le nom, le niveau, la matière, puis la classe ----------
const resume = c => {
  const s = lireMem(cle(c), VIDE()), e = etapes(c), p = PROG[c], k = e.filter(x => (s.ex[x.id]?.note ?? -1) >= SEUIL).length;
  if (p.pret && !p.pret.length) return `${p.ch.length} leçons, en préparation`;
  if (k) return `${k} examen${k > 1 ? 's' : ''} validé${k > 1 ? 's' : ''} sur ${e.length}`;
  return p.pret && p.pret.length < p.ch.length ? `${p.pret.length} leçon${p.pret.length > 1 ? 's' : ''} en ligne sur ${p.ch.length}` : `${p.ch.length} ${mot(p)}s`;
};
// La couleur de la matière : bleu pour les maths, vert pour la physique-chimie (voir style.css)
const couleur = m => !m ? '' : /^maths/.test(m) ? 'maths' : 'pc';
const nomMat = c => MATIERES[PROG[c].mat].nom;
const fil = (...L) => `<nav class="fil" aria-label="Où vous êtes"><ol class="in">${[['#accueil', 'Accueil'], ...L].map(([u, t]) => `<li>${u ? `<a href="${u}">${t}</a>` : `<span aria-current="page">${t}</span>`}</li>`).join('')}</ol></nav>`;
const filClasse = (...L) => { const m = MATIERES[P.mat]; return fil(['#' + m.niveau, NIVEAUX[m.niveau].nom], ['#' + P.mat, m.nom], [L.length ? '#' + C : '', P.nom], ...L); };
// Le compte : un nom et un identifiant, gardés sur cet appareil. Il n'y a pas de mot de passe.
const WA = '22890506547'; // WhatsApp du professeur
const net = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
const codeDe = nom => { let k; do { k = (net(nom).replace(/[^A-Z]/g, '') + 'XXX').slice(0, 3) + '-' + (1000 + Math.floor(Math.random() * 9000)); } while (E.liste.some(x => x.code === k)); return k; };
E.liste.forEach(x => { x.code ??= codeDe(x.nom); }); if (E.liste.length) garderE();
const whatsapp = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const inscription = x => whatsapp(`Bonjour, je m'inscris sur le site Excellencia Education.\nNom : ${x.nom}\nIdentifiant : ${x.code}\nClasse : ${PROG[x.classe]?.nom || ''}${x.ecole ? '\nÉtablissement : ' + x.ecole : ''}`);
let suite = ''; // page demandée avant la connexion

// La sauvegarde : un texte à copier, pour retrouver ses notes sur un autre appareil
function sauvegarde() {
  const x = eleve(), o = { v: 1, nom: x.nom, code: x.code, classe: x.classe, ecole: x.ecole, p: {} };
  for (const c in PROG) { const s = lireMem(cle(c), VIDE()); if (Object.keys(s.ex).length || s.der) o.p[c] = { ex: Object.fromEntries(Object.entries(s.ex).map(([k, r]) => [k, { note: r.note, n: r.n }])), der: s.der, ouvert: s.ouvert, vus: s.vus, hist: (s.hist || []).slice(-60) }; }
  return 'EXC1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o))));
}
function restaurer(t) {
  const m = t.replace(/\s/g, '').match(/EXC1\.([A-Za-z0-9+/=]+)/); if (!m) return null;
  try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0))));
    if (typeof o.nom !== 'string' || typeof o.code !== 'string' || !PROG[o.classe]) return null;
    let i = E.liste.findIndex(x => x.code === o.code);
    const x = { nom: o.nom.slice(0, 40), code: o.code.slice(0, 20), classe: o.classe, ecole: String(o.ecole || '').slice(0, 60) };
    if (i < 0) { E.liste.push({ id: E.liste.length ? Date.now().toString(36) : '', ...x }); i = E.liste.length - 1; } else Object.assign(E.liste[i], x);
    E.actif = i; garderE();
    for (const c in PROG) if (o.p?.[c]) {
      const s = lireMem(cle(c), VIDE()), r = o.p[c];
      for (const k in r.ex || {}) { const n = +r.ex[k].note; if (n >= 0 && n <= 20 && n > (s.ex[k]?.note ?? -1)) s.ex[k] = { note: n, n: +r.ex[k].n || 1 }; }
      s.der ||= +r.der || 0; s.ouvert = { ...r.ouvert, ...s.ouvert }; s.vus = { ...r.vus, ...s.vus };
      if (!(s.hist || []).length) s.hist = (Array.isArray(r.hist) ? r.hist : []).filter(h => h && +h.note >= 0 && +h.note <= 20).map(h => ({ id: String(h.id), note: +h.note, d: +h.d || Date.now() }));
      ecrire(cle(c), s);
    }
    return E.liste[i];
  } catch { return null; }
}

function accueil(vue1) {
  C = ''; titre('Excellencia Education, collège et lycée');
  const moi = eleve(), mode = moi ? 'classe' : vue1 || (E.liste.length ? 'connexion' : 'creer');
  const formes = {
    classe: () => `<h2>Bonjour ${echap(moi.nom)}</h2><p class="idt">Identifiant <b>${echap(moi.code)}</b></p><p class="mot" role="status"></p>
      <fieldset><legend>Où voulez-vous aller ?</legend>${PROG[moi.classe] ? `<button name="c" value="${moi.classe}" class="ici"><b>Continuer</b><small>${nomMat(moi.classe)}, ${PROG[moi.classe].nom}</small></button>` : ''}${Object.keys(NIVEAUX).map(k => `<button name="c" value="${k}"><b>${NIVEAUX[k].nom}</b><small>${NIVEAUX[k].sous}</small></button>`).join('')}</fieldset>
      <div class="autres"><a class="txt" href="#compte">Mon compte</a><button type="button" class="txt" id="sortir">Se déconnecter</button></div>`,
    creer: () => `<h2>Créer mon compte</h2><label for="nom">Votre nom et votre prénom</label><input id="nom" type="text" maxlength="40" autocomplete="name">
      <label for="ecole">Votre établissement (si vous voulez)</label><input id="ecole" type="text" maxlength="60" autocomplete="organization">
      <p class="mot" role="status"></p>
      ${Object.values(NIVEAUX).map(v => `<fieldset class="serre"><legend>${v.nom} : votre classe</legend>${MATIERES[v.matieres[0]].classes.map(c => `<button name="c" value="${c}"><b>${PROG[c].nom}</b></button>`).join('')}</fieldset>`).join('')}
      <div class="autres"><button type="button" class="txt" data-m="connexion">J’ai déjà un identifiant</button></div>`,
    connexion: () => `<h2>Se connecter</h2><label for="nom">Votre nom</label><input id="nom" type="text" maxlength="40" autocomplete="name">
      <label for="code">Votre identifiant</label><input id="code" type="text" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Exemple : AFI-4821">
      <p class="mot" role="status"></p><button class="btn" value="entrer">Se connecter</button>
      <div class="autres"><button type="button" class="txt" data-m="creer">Créer un compte</button><button type="button" class="txt" data-m="autre">Je viens d’un autre appareil</button></div>`,
    autre: () => `<h2>Retrouver mon compte</h2><label for="sauve">Collez ici votre code de sauvegarde</label><textarea id="sauve" rows="4" spellcheck="false"></textarea>
      <p class="aide">Sur l’ancien appareil, ouvrez « Mon compte », puis touchez « Copier mon code de sauvegarde ».</p>
      <p class="mot" role="status"></p><button class="btn" value="entrer">Retrouver mes notes</button>
      <div class="autres"><button type="button" class="txt" data-m="connexion">Se connecter</button><button type="button" class="txt" data-m="creer">Créer un compte</button></div>`,
  };
  M.innerHTML = `<section class="hero porte"><div class="in"><div class="say">
    <h1>Maths, physique et chimie, expliquées pas à pas</h1>
    <p>De la 6ème à la Terminale : un cours expliqué, des exercices corrigés et un examen à chaque étape, avec des vidéos et des épreuves corrigées.</p>
    <img class="grand" src="img/drapeau-togo.svg" alt="" width="220" height="136"></div>
    <form id="porte" autocomplete="off">${formes[mode]()}</form></div></section>
    <section class="band"><div class="in avant"><div class="mot1"><img src="img/auteur.jpg" alt="TAGBA Awèréou" width="560" height="700"><div><h2>Avant-propos</h2>
      <p>Ce site gratuit a été créé par <strong>TAGBA Awèréou</strong> pour les élèves et les enseignants du Togo, à partir des cours de <strong>M. MAGNAN Téyi</strong>, son enseignant de mathématiques au lycée Aouda.</p>
      <p>Lisez l’avant-propos avant de commencer : il explique le projet et comment y participer.</p>
      <div class="row"><a class="btn" href="#a-propos">Lire l’avant-propos</a></div></div></div>
      <div><h2>Soutenir le projet</h2>
      <p>Nous voulons lancer une application. Enseignants, parents, amis : envoyez des ressources, aidez-nous financièrement ou partagez le site.</p>
      <dl class="dons"><div><dt>Mixx by Yas</dt><dd>+228 90 50 65 47</dd></div><div><dt>Flooz</dt><dd>+228 98 05 16 21</dd></div></dl>
      <p>Nous écrire : <a href="tel:+22898051621">+228 98 05 16 21</a><br><a href="mailto:awereoutagba@gmail.com">awereoutagba@gmail.com</a></p>
      <div class="row"><a class="btn line" href="#soutenir">Faire une action</a></div></div></div></section>`;
  const F = $('#porte'), dire = (t, i) => { $('.mot').textContent = t; if (i) $(i).focus(); };
  F.onsubmit = ev => {
    ev.preventDefault();
    const c = ev.submitter?.name === 'c' ? ev.submitter.value : '';
    if (mode === 'classe') { if (c) location.hash = '#' + c; return; }
    if (mode === 'autre') { const x = restaurer($('#sauve').value); if (!x) return dire('Ce code n’est pas complet. Copiez-le de nouveau en entier.', '#sauve'); location.hash = '#compte'; return; }
    const nom = $('#nom').value.trim().replace(/\s+/g, ' ');
    if (!nom) return dire('Écrivez d’abord votre nom.', '#nom');
    if (mode === 'connexion') {
      const code = net($('#code').value).replace(/\s/g, '');
      if (!code) return dire('Écrivez votre identifiant.', '#code');
      const i = E.liste.findIndex(x => net(x.code) === code);
      if (i < 0) return dire('Cet identifiant n’existe pas sur cet appareil. Créez un compte, ou choisissez « Je viens d’un autre appareil ».', '#code');
      if (net(E.liste[i].nom) !== net(nom)) return dire('Le nom et l’identifiant ne vont pas ensemble. Vérifiez les deux.', '#nom');
      E.actif = i; garderE(); return entrer();
    }
    if (!c) return dire('Choisissez maintenant votre classe.');
    E.liste.push({ id: E.liste.length ? Date.now().toString(36) : '', nom, classe: c, ecole: $('#ecole').value.trim(), code: codeDe(nom) }); E.actif = E.liste.length - 1; garderE();
    bienvenue();
  };
  F.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { accueil(b.dataset.m); $('#porte input, #porte textarea').focus(); }; });
  if (moi) $('#sortir').onclick = sortir;
}
const sortir = () => { E.actif = -1; garderE(); suite = ''; if (location.hash === '#accueil') route(); else location.hash = '#accueil'; };
const entrer = () => { const c = eleve()?.classe, h = suite || '#' + (PROG[c] ? MATIERES[PROG[c].mat].niveau : 'lycee'); suite = ''; location.hash = h; };
function bienvenue() {
  const x = eleve();
  menu('accueil');
  $('#porte').innerHTML = `<h2>Bienvenue ${echap(x.nom)}</h2><p class="aide">Votre identifiant est :</p><p class="code">${echap(x.code)}</p>
    <p class="aide">Écrivez-le dans votre cahier. Il vous sera demandé avec votre nom pour vous reconnecter.</p>
    <p class="aide">Prévenez aussi le professeur : WhatsApp s’ouvre avec le message prêt, il ne reste qu’à l’envoyer.</p>
    <div class="row"><a class="btn line" href="${inscription(x)}" target="_blank" rel="noopener">Envoyer mon inscription</a><button type="button" class="btn" id="aller">Commencer</button></div>`;
  $('#aller').onclick = entrer; $('#porte').scrollIntoView({ block: 'nearest' }); $('#aller').focus({ preventScroll: true });
}

// ---------- Mon compte ----------
function compte() {
  const x = eleve(); titre('Mon compte | Excellencia Education');
  const L = Object.keys(PROG).map(c => { const s = lireMem(cle(c), VIDE()), e = etapes(c), f = e.filter(k => s.ex[k.id]); return { c, tot: e.length, f: f.length, ok: f.filter(k => s.ex[k.id].note >= SEUIL).length, moy: f.length ? f.reduce((a, k) => a + s.ex[k.id].note, 0) / f.length : 0, vus: Object.keys(s.vus || {}).length }; }).filter(r => r.f || r.vus || r.c === x.classe);
  const bilan = whatsapp(`Bonjour, voici mes résultats sur le site Excellencia Education.\nNom : ${x.nom}\nIdentifiant : ${x.code}\n` + L.map(r => `${nomMat(r.c)}, ${PROG[r.c].nom} : ${r.ok} examens validés sur ${r.tot}${r.f ? `, moyenne ${fr(r.moy)}/20` : ''}, ${r.vus} vidéos vues`).join('\n'));
  M.innerHTML = `<div class="band head"><div class="in"><div><p>Mon compte</p><h1>${echap(x.nom)}</h1><p style="margin-top:10px">Identifiant : <b>${echap(x.code)}</b>${x.ecole ? `. ${echap(x.ecole)}` : ''}</p></div><button class="btn line" id="sortir">Se déconnecter</button></div></div>
    <div class="page"><h2>Mes résultats</h2><table class="bil2"><thead><tr><th>Matière et classe</th><th>Examens validés</th><th>Moyenne</th><th>Vidéos vues</th></tr></thead><tbody>${L.map(r => `<tr><td><a href="#${r.c}/examens">${nomMat(r.c)}, ${PROG[r.c].nom}</a></td><td>${r.ok} sur ${r.tot}</td><td>${r.f ? fr(r.moy) + '/20' : 'Pas encore'}</td><td>${r.vus}</td></tr>`).join('')}</tbody></table>
    <h2>Prévenir le professeur</h2><p>WhatsApp s’ouvre avec le message prêt. Rien n’est envoyé sans vous.</p><div class="row"><a class="btn" href="${bilan}" target="_blank" rel="noopener">Envoyer mes résultats</a><a class="btn line" href="${inscription(x)}" target="_blank" rel="noopener">Envoyer mon inscription</a></div>
    <h2>Changer d’appareil</h2><p>Votre compte et vos notes sont gardés sur cet appareil. Pour les retrouver sur un autre téléphone, copiez votre code de sauvegarde, envoyez-le-vous, puis collez-le dans « Je viens d’un autre appareil ».</p><div class="row"><button class="btn" id="copier">Copier mon code de sauvegarde</button></div><div id="zone"></div></div>`;
  $('#sortir').onclick = sortir;
  $('#copier').onclick = async ev => {
    const b = ev.currentTarget, t = sauvegarde();
    try { await navigator.clipboard.writeText(t); b.textContent = 'Code copié'; } catch { $('#zone').innerHTML = '<label for="sv">Appuyez longtemps sur le texte pour le copier</label><textarea id="sv" rows="5" readonly></textarea>'; $('#sv').value = t; $('#sv').select(); }
  };
}

// Le niveau ouvre sur ses matières, la matière sur ses classes
const DESSIN = {
  maths: '<svg viewBox="0 0 320 150" aria-hidden="true"><path class="q" d="M0 25H320M0 50H320M0 75H320M0 100H320M0 125H320M40 0V150M80 0V150M120 0V150M160 0V150M200 0V150M240 0V150M280 0V150"/><path class="a" d="M0 125H320M80 150V0"/><path class="l" d="M85 6Q165 248 245 6"/><circle cx="165" cy="127" r="6"/></svg>',
  'maths-college': '<svg viewBox="0 0 320 150" aria-hidden="true"><path class="q" d="M0 25H320M0 50H320M0 75H320M0 100H320M0 125H320M40 0V150M80 0V150M120 0V150M160 0V150M200 0V150M240 0V150M280 0V150"/><path class="l" d="M80 125L240 125L200 25z"/><path class="d" d="M200 25V125M188 125V113H200"/><circle cx="80" cy="125" r="6"/><circle cx="240" cy="125" r="6"/><circle cx="200" cy="25" r="6"/></svg>', get pct() { return this['physique-chimie']; },
  'physique-chimie': '<svg viewBox="0 0 320 150" aria-hidden="true"><path class="q" d="M0 25H320M0 50H320M0 75H320M0 100H320M0 125H320M40 0V150M80 0V150M120 0V150M160 0V150M200 0V150M240 0V150M280 0V150"/><path class="d" d="M20 130Q150 -60 300 118"/><path class="l" d="M103 48L160 14M160 14l-14 2M160 14l-7 12M226 53L268 96M268 96l-4-13M268 96l-13-4"/><circle cx="20" cy="130" r="6"/><circle cx="59" cy="84" r="6"/><circle cx="103" cy="48" r="6"/><circle cx="164" cy="33" r="6"/><circle cx="226" cy="53" r="6"/><circle cx="300" cy="118" r="6"/></svg>',
};
function niveau(k) {
  const v = NIVEAUX[k]; titre(`${v.nom} | Excellencia Education`);
  M.innerHTML = `${fil(['', v.nom])}<div class="band head choix"><div class="in"><div><h1>${v.nom}\u00a0: choisissez votre matière</h1></div></div></div>
    <div class="band"><ul class="mats in">${v.matieres.map(m => `<li data-mat="${couleur(m)}"><a href="#${m}">${DESSIN[m] || ''}<b>${MATIERES[m].nom}</b><span>${MATIERES[m].classes.map(c => PROG[c].nom).join(', ')}</span></a></li>`).join('')}</ul></div>`;
}
function matiere(k) {
  const m = MATIERES[k]; titre(`${m.nom} | ${NIVEAUX[m.niveau].nom}`);
  M.innerHTML = `${fil(['#' + m.niveau, NIVEAUX[m.niveau].nom], ['', m.nom])}<div class="band head choix"><div class="in"><div><h1>${m.nom}\u00a0: choisissez votre classe</h1></div></div></div>
    <div class="band"><ul class="clas in">${m.classes.map(c => `<li><a href="#${c}"><b>${PROG[c].nom}</b><span>${resume(c)}</span></a></li>`).join('')}</ul></div>`;
}

// ---------- Accueil d'une classe ----------
const etat = e => { const r = S.ex[e.id]; if (!r) return ''; return valide(e) ? `<span class="ok">Validé, ${fr(r.note)}/20</span>` : `<span class="ko">${fr(r.note)}/20, à refaire</span>`; };
const aVideo = n => VIDEOS[C + '-' + n];
const ligne = e => e.grand
  ? `<li class="bil"><span class="num" aria-hidden="true">${e.court}</span><div><b>${e.nom}</b><small>${e.nb} questions ${etat(e)}</small></div><div class="go"><a href="${lien(e.id)}">Examen</a></div></li>`
  : `<li><span class="num">${e.court}</span><div><b><a href="${lien('chapitre-' + e.ch[0])}">${e.nom}</a></b><small>${CH[e.ch[0] - 1][1]} ${etat(e)}</small></div><div class="go"><a href="${lien('chapitre-' + e.ch[0])}">Cours</a>${aVideo(e.ch[0]) ? `<a href="${lien('video-' + e.ch[0])}">Vidéo</a>` : ''}<a href="${lien(e.id)}">Examen</a></div></li>`;
const attente = e => `<li class="att${e.grand ? ' bil' : ''}"><span class="num"${e.grand ? ' aria-hidden="true"' : ''}>${e.court}</span><div><b>${e.nom}</b><small>${e.grand ? 'Examen' : CH[e.ch[0] - 1][1]}</small></div><span class="bientot">En préparation</span></li>`;
const liste = L => `<ol class="list">${L.map(e => e.attente ? attente(e) : ligne(e)).join('')}</ol>`;

function classe() {
  titre(`${P.nom} | ${nomMat(C)}`);
  const fini = EX.filter(valide).length, p = prochain(), nv = CH.filter((_, i) => aVideo(i + 1)).length, ne = (EPREUVES[C] || []).length, tout = parcours(C), un = S.der || CH.findIndex((_, i) => enLigne(i + 1)) + 1, prets = CH.filter((_, i) => enLigne(i + 1)).length, coupe = P.phys ? tout.findIndex(e => e.ch[0] > P.phys) : 0;
  M.innerHTML = `${filClasse()}<section class="hero"><div class="in"><div class="say">
    <h1>${P.nom}</h1>
    <p>${eleve() ? `Bonjour ${echap(eleve().nom)}. ` : ''}${fini ? `Vous avez validé ${fini} examen${fini > 1 ? 's' : ''} sur ${EX.length}. Chaque point doré est une étape gagnée.` : !un ? 'Les leçons de cette classe sont en préparation. Voici déjà le programme.' : `${P.phys ? 'Lisez la première leçon' : 'Lisez le premier chapitre'}${aVideo(un) ? ', regardez sa vidéo' : ''}, puis passez l’examen. Chaque examen validé fait avancer votre courbe.`}</p>
    <div class="row">${un ? `<a class="btn gold" href="${lien('chapitre-' + un)}">${S.der ? 'Reprendre' : 'Commencer'} ${P.phys ? 'la' : 'le'} ${nomLecon(un)}</a>` : ''}${p ? `<a class="btn line" href="${lien(p.id)}">Prochain examen</a>` : ''}</div></div>
    <svg id="courbe" role="img" aria-label="Courbe de progression : ${fini} étapes validées sur ${EX.length}"></svg></div></section>
    <section class="band"><div class="in">${un || ne ? `<ul class="parts">
      ${un ? `<li><a href="${lien('cours')}">Lire le cours</a><p>${prets < CH.length ? `${prets} leçon${prets > 1 ? 's' : ''} en ligne sur ${CH.length}` : `${CH.length} ${mot()}s`}, avec exercices corrigés et cas pratiques au Togo.</p></li>` : ''}
      ${nv ? `<li><a href="${lien('videos')}">Regarder les vidéos</a><p>${nv > 1 ? `${nv} cours animés et expliqués` : 'Un cours animé et expliqué'} à voix haute, avec des extraits à garder.</p></li>` : ''}
      ${EX.length ? `<li><a href="${lien('examens')}">Passer les examens</a><p>${EX.length > 1 ? `${EX.length} étapes dans l’ordre, notées` : 'Une première étape, notée'} sur 20, et votre évolution.</p></li>` : ''}
      ${ne ? `<li><a href="${lien('epreuves')}">Télécharger les épreuves</a><p>${ne > 1 ? `${ne} sujets avec leurs corrigés : épreuves type examen, devoirs et compositions.` : 'Un premier sujet, avec son corrigé et sa grille de notation.'}</p></li>` : ''}</ul>` : ''}
      ${coupe > 0 ? `<h2 id="les-chapitres">Physique, ${P.phys} leçons</h2>${liste(tout.slice(0, coupe))}<h2 class="deux">Chimie, ${(P.tech || CH.length) - P.phys} leçons</h2>${liste(P.tech ? tout.slice(coupe).filter(e => e.ch[0] <= P.tech && e.id !== 'examen-final') : tout.slice(coupe))}${P.tech ? `<h2 class="deux">Technologie, ${CH.length - P.tech} leçons</h2>${liste(tout.filter(e => e.ch[0] > P.tech || e.id === 'examen-final'))}` : ''}` : `<h2 id="les-chapitres">Les ${CH.length} chapitres</h2>${liste(tout)}`}</div></section>`;
  vue.observe($('#courbe'));
}

// La courbe : chaque étape est un point, plein quand l'examen est validé
function courbe() {
  const s = $('#courbe'); if (!s) return;
  const w = s.clientWidth, h = s.clientHeight, T = parcours(C), n = T.length, large = w > 520;
  const f = t => .06 + .8 * t ** 1.7 + .035 * Math.sin(t * 11);
  const X = t => 16 + t * (w - 40), Y = t => h - 14 - f(t) * (h - 40);
  const pas = large ? 36 : 28; let g = '';
  for (let x = pas; x < w; x += pas) g += `M${x} 0V${h}`;
  for (let y = h - 14; y > 0; y -= pas) g += `M0 ${y}H${w}`;
  const P = range(0, 80).map(i => X(i / 80).toFixed(1) + ' ' + Y(i / 80).toFixed(1));
  const k = T.findIndex(e => !valide(e)), fait = k < 0 ? n - 1 : Math.max(0, k - 1);
  const Q = range(0, 80).filter(i => i / 80 <= fait / (n - 1)).map(i => P[i]); if (k) Q.push(X(fait / (n - 1)) + ' ' + Y(fait / (n - 1)));
  let o = `<path d="${g}" stroke="#ffffff1c" fill="none"/><path d="M16 0V${h}M0 ${h - 14}H${w}" stroke="#ffffff80" fill="none" stroke-width="1.5"/>
    <path d="M${P.join('L')}L${X(1)} ${h - 14}L${X(0)} ${h - 14}z" fill="#a8dbe9" opacity=".16"/><path d="M${P.join('L')}" stroke="#a8dbe9" stroke-width="3" fill="none"/>`;
  if (k !== 0) o += `<path d="M${Q.join('L')}" stroke="#f2b233" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  T.forEach((e, i) => {
    const t = i / (n - 1), x = X(t), y = Y(t), r = e.grand ? (large ? 15 : 9) : (large ? 12 : 6), ok = valide(e), ici = i === k && !e.attente;
    const st = `fill="${ok ? '#f2b233' : ici ? '#c8141e' : '#17126b'}" stroke="${ok ? '#f2b233' : ici ? '#fff' : '#a8dbe9'}" stroke-width="2.5"`;
    o += e.grand ? `<rect x="${x - r * .8}" y="${y - r * .8}" width="${r * 1.6}" height="${r * 1.6}" rx="3" transform="rotate(45 ${x} ${y})" ${st}/>` : `<circle cx="${x}" cy="${y}" r="${r}" ${st}/>`;
    if (large) o += `<text x="${x}" y="${y + 4.5}" text-anchor="middle" fill="${ok ? '#17126b' : '#fff'}"${P.phys ? ' style="font-size:11px"' : ''}>${e.court}</text>`;
  });
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = o;
}
const vue = new ResizeObserver(() => { courbe(); evolution(); });

// ---------- Chapitre ----------
async function chapitre(n) {
  const [nom, theme] = CH[n - 1], e = EX.find(x => x.id === 'examen-' + n);
  titre(`${nom} | ${P.nom}`);
  M.innerHTML = '<p class="wait">Chargement du cours…</p>';
  const c = await cours(n);
  if (location.hash !== lien('chapitre-' + n)) return;
  S.der = n; garder();
  M.innerHTML = `${filClasse(['', Suite(n)])}<div class="band head"><div class="in"><div><p>${Suite(n)}, ${theme.toLowerCase()}</p><h1>${nom}</h1></div>
    <div class="row"><button class="btn line" id="mode" aria-pressed="false">Exercices seulement</button>${aVideo(n) ? `<a class="btn line" href="${lien('video-' + n)}">Voir la vidéo</a>` : ''}<a class="btn gold" href="${lien(e.id)}">Passer l’examen</a></div></div></div>
    <div class="cols"><details class="toc" open><summary>Dans ${P.phys ? 'cette leçon' : 'ce chapitre'}</summary></details><div>
    <article class="co">${c.html}</article>
    <div class="end"><h2>${P.phys ? 'Leçon terminée' : 'Chapitre terminé'} ?</h2><p>L’examen ${P.phys ? 'de la leçon' : 'du chapitre'} comporte 10 questions. Il faut 14/20 pour le valider. ${etat(e)}</p>
    <div class="row"><a class="btn" href="${lien(e.id)}">Passer l’examen ${du(n)}</a>${enLigne(n + 1) ? `<a class="btn line" href="${lien('chapitre-' + (n + 1))}">${Suite(n + 1)}</a>` : ''}${enLigne(n - 1) ? `<a class="btn line" href="${lien('chapitre-' + (n - 1))}">${Suite(n - 1)}</a>` : ''}</div></div></div></div>`;
  ajuster();
  const toc = $('.toc'), zone = $('.cols');
  if (innerWidth <= 940) toc.open = false;
  const sommaire = seuls => {
    toc.querySelectorAll('button').forEach(b => b.remove());
    zone.querySelectorAll(seuls ? '.co>.exo>h4' : '.co>h3,.co>.exo>h4').forEach(h => {
      const b = document.createElement('button');
      b.textContent = h.tagName === 'H3' ? texte(h) : h.firstElementChild.textContent;
      if (h.tagName === 'H3') b.style.cssText = 'color:var(--ink);font-weight:700'; else if (!seuls) b.style.paddingLeft = '18px';
      b.onclick = () => { if (innerWidth <= 940) toc.open = false; h.scrollIntoView(); };
      toc.append(b);
    });
  };
  sommaire(false);
  $('#mode').onclick = ev => {
    const seuls = zone.classList.toggle('only');
    ev.target.textContent = seuls ? 'Cours complet' : 'Exercices seulement';
    ev.target.setAttribute('aria-pressed', seuls);
    sommaire(seuls);
  };
}
const texte = h => h.textContent.trim();

// ---------- Vidéos ----------
function videos() {
  titre(`Vidéos | ${P.nom}`);
  M.innerHTML = `${filClasse(['', 'Vidéos'])}<div class="band head"><div class="in"><div><h1>Le cours en vidéo</h1><p style="margin-top:10px">Regardez la vidéo avant ou après la lecture ${P.phys ? 'de la leçon' : 'du chapitre'}. Chaque vidéo et ses extraits se téléchargent, pour les revoir sans connexion.</p></div></div></div>
    <div class="band"><ul class="vids in">${CH.map((c, i) => { const v = aVideo(i + 1); return v ? `<li><a href="${lien('video-' + (i + 1))}"><img src="videos/${C}/${deux(i + 1)}.jpg" alt="" loading="lazy" width="640" height="360"><b>${court(i + 1)}. ${c[0]}</b></a><small>${minutes(v.d)}${S.vus?.[i + 1] ? ', <span class="ok">vue</span>' : ''}</small></li>` : ''; }).join('')}</ul></div>`;
}
async function video(n) {
  const v = aVideo(n), nom = CH[n - 1][0], k = `${C}-${n}`, base = `videos/${C}/${deux(n)}`;
  titre(`${nom}, vidéo | ${P.nom}`);
  M.innerHTML = '<p class="wait">Chargement de la vidéo…</p>';
  await charger(`videos/${C}/textes.js`);
  if (location.hash !== lien('video-' + n)) return;
  const t = window.VIDEO[k], base2 = `${fichier()}-${deux(n)}`;
  M.innerHTML = `${filClasse(['#' + C + '/videos', 'Vidéos'], ['', Suite(n)])}<div class="band head"><div class="in"><div><p>Vidéo ${du(n)}, ${minutes(v.d)}</p><h1>${nom}</h1></div><div class="row"><a class="btn line" href="${lien('chapitre-' + n)}">Lire le cours</a><a class="btn gold" href="${lien('examen-' + n)}">Passer l’examen</a></div></div></div>
    <div class="page ecran"><video id="film" controls playsinline preload="metadata" poster="${base}.jpg" src="${base}.mp4"></video>
    <h2>Garder la vidéo</h2><div class="row">${bouton(base + '.mp4', base2 + '.mp4', `Vidéo complète, ${taille(v.o)}`, 'btn')}${v.x.map((x, i) => bouton(`${base}-${i + 1}.mp4`, `${base2}-extrait-${i + 1}.mp4`, `Extrait : ${x[0]}, ${taille(x[1])}`)).join('')}</div>
    <h2>Le texte de la vidéo</h2><p>Touchez une phrase pour aller à ce moment de la vidéo.</p>
    <ol class="texte">${t.map(x => x.h ? `<li class="h">${x.h}</li>` : `<li><button data-t="${x.t}">${x.d}</button></li>`).join('')}</ol>
    <div class="row end">${n < CH.length && aVideo(n + 1) ? `<a class="btn line" href="${lien('video-' + (n + 1))}">Vidéo suivante</a>` : ''}<a class="btn line" href="${lien('videos')}">Toutes les vidéos</a></div></div>`;
  const f = $('#film'), B = [...M.querySelectorAll('.texte button')];
  B.forEach(b => { b.onclick = () => { f.currentTime = +b.dataset.t + .05; f.play(); f.scrollIntoView({ block: 'nearest' }); }; });
  try { const piste = f.addTextTrack('subtitles', 'Français', 'fr'), L = t.filter(x => x.d); L.forEach((x, i) => piste.addCue(new VTTCue(x.t, L[i + 1]?.t ?? v.d, x.d))); piste.mode = 'hidden'; } catch {}
  f.ontimeupdate = () => { let i = B.findIndex(b => +b.dataset.t > f.currentTime); if (i < 0) i = B.length; B.forEach((b, j) => b.classList.toggle('ici', j === i - 1)); if (f.currentTime > v.d * .8 && !S.vus?.[n]) { (S.vus ??= {})[n] = 1; garder(); } };
}

// ---------- Épreuves ----------
const epr = e => `<section class="epr"><div><h3>${e.nom}</h3><p>${e.duree}, sur 20 points. ${e.sur}</p></div><div class="row">${bouton(`epreuves/${C}/${e.id}-sujet.pdf`, `excellencia-${fichier()}-${e.id}-sujet.pdf`, 'Sujet (PDF)', 'btn')}${bouton(`epreuves/${C}/${e.id}-corrige.pdf`, `excellencia-${fichier()}-${e.id}-corrige.pdf`, 'Corrigé (PDF)')}</div></section>`;
function epreuves() {
  titre(`Épreuves | ${P.nom}`);
  const L = EPREUVES[C] || [], B = L.filter(e => !e.t);
  M.innerHTML = `${filClasse(['', 'Épreuves'])}<div class="band head"><div class="in"><div><h1>Épreuves, devoirs et compositions</h1><p style="margin-top:10px">Faites le sujet en temps limité, sur feuille, avant d’ouvrir le corrigé. Chaque épreuve a son propre corrigé.</p></div></div></div>
    <div class="page">${B.length ? `<h2 class="tri">Épreuves Excellencia, ${/premiere/.test(C) ? 'type Bac 1' : /terminale/.test(C) ? 'type Bac 2' : /troisieme/.test(C) ? 'type BEPC' : 'type composition'}</h2><p>${B.length > 1 ? B.length + ' épreuves' : 'Une épreuve'} avec une situation-problème, des questions objectives et un problème, selon l’approche par compétences.</p>${B.map(epr).join('')}` : ''}
    ${[1, 2, 3].filter(t => L.some(e => e.t === t)).map(t => `<h2 class="tri">${t === 1 ? 'Premier' : t === 2 ? 'Deuxième' : 'Troisième'} trimestre</h2>${L.filter(e => e.t === t).map(epr).join('')}`).join('')}</div>`;
}

// ---------- Parcours des examens et évolution ----------
const essais = e => (S.hist || []).filter(h => h.id === e.id);
function evolution() {
  const s = $('#evol'); if (!s) return;
  const L = EX.filter(e => S.ex[e.id]), w = s.clientWidth, h = 260, g = 34, b = 30, pas = Math.min(70, (w - g - 8) / Math.max(L.length, 1)), Y = n => 14 + (h - b - 14) * (1 - n / 20);
  let o = '';
  for (const n of [0, 5, 10, 15, 20]) o += `<path class="g" d="M${g} ${Y(n)}H${w}"/><text x="${g - 8}" y="${Y(n) + 4}" text-anchor="end">${n}</text>`;
  L.forEach((e, i) => {
    const x = g + pas * (i + .5), t = essais(e), best = S.ex[e.id].note, prem = t.length ? t[0].note : best, l = Math.min(26, pas * .6);
    o += `<rect class="${best >= SEUIL ? 'b' : 'r'}" x="${x - l / 2}" y="${Y(best)}" width="${l}" height="${Math.max(2, Y(0) - Y(best))}" rx="3"><title>${e.nom} : ${fr(best)}/20</title></rect>`;
    if (prem < best) o += `<path class="p" d="M${x - l / 2 - 3} ${Y(prem)}h${l + 6}"/>`;
    if (pas > 17 || i % 3 === 0) o += `<text x="${x}" y="${h - 10}" text-anchor="middle">${e.court}</text>`;
  });
  o += `<path class="s" d="M${g} ${Y(SEUIL)}H${w}"/>`;
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = o;
}
function examens() {
  titre(`Examens | ${P.nom}`);
  const p = prochain(), faits = EX.filter(e => S.ex[e.id]), moy = faits.length ? faits.reduce((a, e) => a + S.ex[e.id].note, 0) / faits.length : 0, ok = EX.filter(valide).length;
  M.innerHTML = `${filClasse(['', 'Examens'])}<div class="band head"><div class="in"><div><h1>Vos examens</h1><p style="margin-top:10px">Avec 14/20 ou plus, l’examen est validé et le suivant s’ouvre. Vous pouvez recommencer autant de fois qu’il faut : les questions changent.</p></div>
    ${p ? `<a class="btn gold" href="${lien(p.id)}">${p.grand ? p.nom : 'Examen ' + du(p.ch[0])}</a>` : `<strong>${EX.length ? P.pret && P.pret.length < CH.length ? 'Tous les examens en ligne sont validés. Bravo !' : 'Tout le programme est validé. Bravo !' : 'Les examens sont en préparation.'}</strong>`}</div></div>
    <div class="page"><h2>Votre évolution</h2>
    ${faits.length ? `<p><b>${ok}</b> examen${ok > 1 ? 's' : ''} validé${ok > 1 ? 's' : ''} sur ${EX.length}, moyenne de vos meilleures notes : <b>${fr(moy)}/20</b>.</p><svg id="evol" role="img" aria-label="Meilleure note de chaque examen passé : ${faits.map(e => e.court + ' : ' + fr(S.ex[e.id].note)).join(', ')}"></svg><p class="cle"><i class="b"></i>meilleure note <i class="p"></i>premier essai, s’il était plus bas <i class="s"></i>14/20 pour valider</p>
    <div class="row"><button class="btn" id="bulletin">Télécharger mon relevé de notes</button></div>` : '<p>Passez un premier examen : vos notes s’afficheront ici, et vous verrez votre progression étape après étape.</p>'}
    <h2 style="margin-top:44px">Le parcours</h2><ol class="path">${EX.map(e => {
      const c = valide(e) ? 'done' : e === p ? 'now' : permis(e) ? '' : 'lock', t = essais(e);
      return `<li class="${c} ${e.grand ? 'big' : ''}"><span class="dot"><span>${e.court}</span></span><div><b>${e.nom}</b><small>${e.nb} questions. ${etat(e) || (c === 'lock' ? 'À ouvrir en validant l’examen précédent' : 'Pas encore passé')}${t.length > 1 ? `. Vos essais : ${t.slice(-5).map(h => fr(h.note)).join(', ')}` : ''}</small></div><div class="go"><a href="${lien(e.id)}">${valide(e) ? 'Refaire' : c === 'lock' ? 'Voir' : 'Passer'}</a></div></li>`;
    }).join('')}</ol>
    <p style="margin-top:34px">Les notes sont gardées dans ce navigateur, sur cet appareil. Un autre élève peut utiliser le même appareil avec son propre nom, depuis <a href="#accueil">l’accueil</a>.</p>
    <div id="effacer"><button class="txt">Effacer ma progression en ${P.nom}</button></div></div>`;
  if ($('#evol')) { vue.observe($('#evol')); $('#bulletin').onclick = ev => bulletin(ev.currentTarget); }
  $('#effacer button').onclick = () => {
    $('#effacer').innerHTML = '<div class="warn"><p>Toutes vos notes de cette classe seront perdues.</p><div class="row"><button class="btn" id="oui">Effacer les notes</button><button class="btn line" id="non">Les garder</button></div></div>';
    $('#non').onclick = () => examens();
    $('#oui').onclick = () => { S = VIDE(); garder(); examens(); scrollTo(0, 0); };
    $('#non').focus();
  };
}
// Le relevé de notes est une image, facile à garder ou à envoyer sur un téléphone
async function bulletin(b) {
  await document.fonts.ready;
  const L = EX.filter(e => S.ex[e.id]), W = 1080, H = 470 + L.length * 58, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), T = (t, a, y, f, col, al = 'left') => { x.font = f; x.fillStyle = col; x.textAlign = al; x.fillText(t, a, y); };
  const im = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s; });
  const [logo, drap] = await Promise.all([im('img/logo.svg'), im('img/drapeau-togo.svg')]), mt = 'px Montserrat, sans-serif', ss = 'px "Source Sans 3", sans-serif';
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#17126b'; x.fillRect(0, 0, W, 210);
  if (logo) x.drawImage(logo, 50, 35, 140, 140);
  if (drap) x.drawImage(drap, W - 180, 50, 130, 80);
  T('Relevé de notes', 230, 90, '800 50' + mt, '#fff'); T(`${nomMat(C)}, ${P.nom}`, 230, 140, '400 30' + ss, '#d9d7ff');
  T(eleve()?.nom || 'Élève', 50, 285, '800 42' + mt, '#15122f'); T(jour(Date.now()), W - 50, 285, '400 28' + ss, '#57546f', 'right');
  const moy = L.reduce((a, e) => a + S.ex[e.id].note, 0) / L.length;
  T(`${EX.filter(valide).length} examens validés sur ${EX.length}. Moyenne des meilleures notes : ${fr(moy)}/20`, 50, 335, '400 28' + ss, '#15122f');
  L.forEach((e, i) => {
    const y = 410 + i * 58, ok = valide(e); let nom = e.grand ? e.nom : `${e.court}. ${e.nom}`; x.font = '400 27' + ss; while (x.measureText(nom).width > 540) nom = nom.slice(0, -2) + '…';
    x.fillStyle = '#dcdbe8'; x.fillRect(50, y + 18, W - 100, 1.5); T(nom, 50, y, '400 27' + ss, '#15122f');
    x.fillStyle = '#ecebf5'; x.fillRect(610, y - 18, 290, 16); x.fillStyle = ok ? '#f2b233' : '#c8141e'; x.fillRect(610, y - 18, 290 * S.ex[e.id].note / 20, 16);
    T(fr(S.ex[e.id].note) + '/20', W - 50, y, '700 28' + mt, ok ? '#10693c' : '#c8141e', 'right');
  });
  T('Notes obtenues en entraînement sur le site. Ce relevé n’est pas un document officiel.', 50, H - 26, '400 22' + ss, '#57546f');
  c.toBlob(d => enregistrer(`releve-${fichier()}.png`, d, b), 'image/png');
}

// ---------- Un examen ----------
async function tirer(e) {
  const deja = new Set((S.ex[e.id]?.vu || []).map(String));
  const lots = [];
  for (const n of e.ch) {
    const q = await questions(n);
    const ids = melange(q.map((_, i) => [n, i]));
    lots.push([...ids.filter(x => !deja.has(String(x))), ...ids.filter(x => deja.has(String(x)))]);
  }
  const pris = [];
  for (let t = 0; pris.length < e.nb; t++) for (const l of melange(lots)) if (pris.length < e.nb && l[t]) pris.push(l[t]);
  const liste = e.ch.length > 1 ? pris.sort((a, b) => a[0] - b[0]) : pris;
  return { id: e.id, q: liste.map(([n, i]) => ({ n, i, o: window.QUESTIONS[C + '-' + n][i].o ? melange([0, 1, 2, 3]) : null, r: null })), pb: melange(e.ch)[0], al: Math.random() };
}
const lire = t => {
  t = String(t ?? '').trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(/,/g, '.');
  const m = t.match(/^([+-]?\d*\.?\d+)(?:\/([+-]?\d*\.?\d+))?$/);
  if (!m) return NaN;
  return m[2] ? m[1] / m[2] : +m[1];
};
const juste = x => {
  const q = Q(x);
  return q.o ? x.r === 0 : Math.abs(lire(x.r) - q.n) <= q.t;
};
const repondu = x => x.r !== null && x.r !== '';

async function probleme(d) {
  const t = document.createElement('template');
  t.innerHTML = (await cours(d.pb)).html;
  const L = [...t.content.querySelectorAll('.exo.sit,.exo.rech,.exo.togo,.exo.eval')];
  return L[Math.floor(d.al * L.length)];
}

async function examen(e, force) {
  titre(`${e.grand ? e.nom : 'Examen ' + du(e.ch[0])} | ${P.nom}`);
  const nom = e.grand ? e.nom : `Examen ${du(e.ch[0])}`;
  if (!permis(e)) {
    const av = EX[rang(e) - 1];
    M.innerHTML = `<div class="page"><h1>${nom}</h1><p>Cet examen s’ouvre quand le précédent est validé : ${av.grand ? av.nom : `${nomLecon(av.ch[0])}, ${av.nom}`}.</p>
      <div class="row"><a class="btn" href="${lien(av.id)}">Passer l’examen précédent</a><button class="txt" id="forcer">J’ai déjà étudié ces ${mot()}s en classe : ouvrir quand même</button></div></div>`;
    $('#forcer').onclick = () => { S.ouvert[e.id] = 1; garder(); route(); };
    return;
  }
  M.innerHTML = '<p class="wait">Préparation de l’examen…</p>';
  let d = !force && S.cours?.id === e.id ? S.cours : null;
  if (d) await Promise.all([...new Set(d.q.map(x => x.n))].map(n => questions(n))); else d = await tirer(e);
  const pb = await probleme(d);
  if (location.hash !== lien(e.id)) return;
  S.cours = d; garder();
  M.innerHTML = `${filClasse(['#' + C + '/examens', 'Examens'], ['', e.grand ? e.nom : Suite(e.ch[0])])}<div class="band head"><div class="in"><div><p>${e.grand ? 'Semaine d’intégration' : e.nom}</p><h1>${nom}</h1></div></div></div>
    <form class="page" novalidate><p>${e.nb} questions notées sur 20, sans limite de temps. Prenez une feuille de brouillon. La correction complète s’affiche à la fin.</p>
    ${d.q.map((x, k) => {
      const q = Q(x);
      return `<fieldset class="q" id="q${k}"><legend><b>${k + 1}</b>${q.q}</legend>${q.o
        ? x.o.map(o => `<label><input type="radio" name="r${k}" value="${o}" ${x.r === o ? 'checked' : ''}><span>${q.o[o]}</span></label>`).join('')
        : `<input type="text" id="r${k}" name="r${k}" inputmode="text" autocomplete="off" aria-label="Réponse à la question ${k + 1}" placeholder="Un nombre"><small>Exemples : 12 ; −3 ; 0,5 ; 2/3</small>`}</fieldset>`;
    }).join('')}
    <section class="co"><h3>Problème à rédiger sur feuille</h3><p>Il n’est pas noté par le site. Rédigez-le entièrement ; vous comparerez avec la correction à la fin.</p><div id="pb"></div></section>
    <div class="bar"><span id="cpt"></span><span id="mot" role="status"></span><button class="btn">Terminer et corriger</button></div></form>`;
  const F = $('form'), copie = pb.cloneNode(true); copie.querySelector('details')?.remove(); copie.removeAttribute('id'); $('#pb').append(copie); ajuster();
  d.q.forEach((x, k) => { if (!Q(x).o) F.elements['r' + k].value = x.r ?? ''; });
  const cpt = () => { $('#cpt').textContent = `${d.q.filter(repondu).length} réponse${d.q.filter(repondu).length > 1 ? 's' : ''} sur ${d.q.length}`; };
  cpt();
  F.oninput = ev => { const k = +ev.target.name.slice(1), x = d.q[k]; x.r = x.o ? +ev.target.value : ev.target.value; garder(); cpt(); $('#mot').textContent = ''; sur = false; };
  let sur = false;
  F.onsubmit = ev => {
    ev.preventDefault();
    const vide = d.q.findIndex(x => !repondu(x));
    const faux = d.q.findIndex(x => !x.o && repondu(x) && isNaN(lire(x.r)));
    if (faux >= 0 && !sur) { sur = true; $('#mot').textContent = `La question ${faux + 1} attend un nombre. Touchez encore pour corriger quand même.`; $('#r' + faux).focus(); return; }
    if (vide >= 0 && !sur) { sur = true; $('#mot').textContent = `Il reste des questions sans réponse. Touchez encore pour corriger quand même.`; $('#q' + vide).scrollIntoView(); return; }
    resultat(e, d, pb);
  };
}

function resultat(e, d, pb) {
  const avant = valide(e), bon = d.q.filter(juste).length, note = Math.floor(bon / d.q.length * 200) / 10;
  const r = S.ex[e.id] || { note: 0, n: 0 };
  S.ex[e.id] = { note: Math.max(r.note, note), n: r.n + 1, vu: d.q.map(x => [x.n, x.i]) };
  (S.hist ??= []).push({ id: e.id, note, d: Date.now() }); S.hist = S.hist.slice(-400);
  S.cours = null; garder();
  const ok = note >= SEUIL, suiv = EX[rang(e) + 1];
  const revoir = [...new Set(d.q.filter(x => !juste(x)).map(x => x.n))];
  M.innerHTML = `<div class="page"><h1>${ok ? (suiv || P.pret ? 'Examen validé' : 'Programme terminé, bravo !') : 'Pas encore validé'}</h1>
    <p class="note ${ok ? 'ok' : 'ko'}">${fr(note)}/20</p>
    <p>${bon} bonne${bon > 1 ? 's' : ''} réponse${bon > 1 ? 's' : ''} sur ${d.q.length}. ${ok ? (suiv && !avant ? `L’examen suivant est ouvert : ${suiv.nom}.` : '') : `Il faut ${SEUIL}/20 pour valider.${avant ? ' Votre ancienne validation est conservée.' : ' Relisez la correction, revoyez le cours, puis recommencez : les questions changeront.'}`}</p>
    <div class="row">${ok && suiv ? `<a class="btn" href="${lien(suiv.id)}">${suiv.grand ? suiv.nom : 'Examen ' + du(suiv.ch[0])}</a>` : ''}<button class="btn ${ok ? 'line' : ''}" id="refaire">Refaire l’examen</button><button class="btn line" id="copie">Télécharger ma copie corrigée</button><a class="btn line" href="${lien('examens')}">Tous les examens</a></div>
    ${revoir.length ? `<p>À revoir : ${revoir.map(n => `<a href="${lien('chapitre-' + n)}">${CH[n - 1][0]}</a>`).join(', ')}.</p>` : ''}
    <div id="acopier"><h2 style="margin-top:44px">Correction</h2>
    ${d.q.map((x, k) => {
      const q = Q(x), j = juste(x);
      const div = document.createElement('div'); div.textContent = x.r ?? '';
      const mien = !repondu(x) ? 'aucune' : q.o ? q.o[x.r] : div.innerHTML;
      return `<div class="res"><p><b>${k + 1}.</b> ${q.q}</p><p class="${j ? 'ok' : 'ko'}">${j ? 'Juste' : 'Faux'}</p>${j ? '' : `<p>Votre réponse : ${mien}</p>`}<p>Bonne réponse : <strong>${q.o ? q.o[0] : q.s}</strong></p><p>${q.e}</p></div>`;
    }).join('')}
    <section class="co"><h3>Correction du problème à rédiger</h3><div id="pb"></div></section></div></div>`;
  const c = pb.cloneNode(true); c.removeAttribute('id'); c.querySelector('details').open = true; $('#pb').append(c); ajuster();
  $('#copie').onclick = ev => copie(e, note, ev.currentTarget);
  $('#refaire').onclick = () => { if (S.ouvert[e.id] || permis(e)) examen(e, true).then(() => scrollTo(0, 0)).catch(panne); };
  scrollTo(0, 0); M.focus({ preventScroll: true });
}

// La copie corrigée : une page autonome, lisible sans connexion
async function copie(e, note, b) {
  await charger('katex/copie.js');
  const z = $('#acopier').cloneNode(true); z.querySelectorAll('details').forEach(d => { d.open = true; });
  const nom = e.grand ? e.nom : `Examen ${du(e.ch[0])} : ${e.nom}`;
  const h = `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${nom}</title><style>${window.STYLE_COPIE}
  body{font:17px/1.6 system-ui,sans-serif;max-width:760px;margin:auto;padding:20px;color:#15122f;background:#fff}h1{font-size:26px;margin:0}.n{font-size:44px;font-weight:800;color:${note >= SEUIL ? '#10693c' : '#c8141e'};margin:.2em 0}
  .res{border-top:1px solid #dcdbe8;padding:10px 0}.ok{color:#10693c;font-weight:700}.ko{color:#c8141e;font-weight:700}summary{display:none}.scroll,.dm{overflow-x:auto}table{border-collapse:collapse}td,th{border:1px solid #dcdbe8;padding:5px 9px}
  svg.fig{width:100%;height:auto}svg.fig path,svg.fig circle{fill:none;stroke:#15122f;stroke-width:1.6}svg.fig .g{stroke:#dcdbe8;stroke-width:1}svg.fig .c1{stroke:#2b2aa8}svg.fig .c2{stroke:#c8141e}svg.fig .c3{stroke:#a46c00}svg.fig .d{stroke-dasharray:5 5}svg.fig circle.pt{fill:#15122f}svg.fig text{font-size:14px}</style>
  <p>${nomMat(C)}, ${P.nom}. ${echap(eleve()?.nom || '')}, le ${jour(Date.now())}</p><h1>${nom}</h1><p class="n">${fr(note)}/20</p>${z.innerHTML}</html>`;
  enregistrer(`copie-${fichier()}-${e.id}.html`, new Blob([h], { type: 'text/html' }), b);
}

// ---------- Avant-propos ----------
async function apropos() { 
  titre('Avant-propos | Excellencia Education'); await charger('a-propos.js'); M.innerHTML = window.APROPOS;
  $('#partager').onclick = async ev => {
    const b = ev.currentTarget, url = location.href.split('#')[0], dire = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Partager le site'; }, 4000); };
    try {
      if (navigator.share) await navigator.share({ title: 'Excellencia Education', text: 'Cours, vidéos et examens gratuits de maths et de physique-chimie, de la 6ème à la Terminale.', url });
      else { await navigator.clipboard.writeText(url); dire('Lien copié'); }
    } catch (x) { if (x.name !== 'AbortError') dire('Copiez l’adresse de la page'); }
  };
}

// ---------- Navigation ----------
function menu(h) {
  $('#classe').textContent = C ? `${nomMat(C)}, ${P.nom}` : 'Collège et lycée, Togo';
  const L = C ? [['cours', 'Cours'], CH.some((_, i) => aVideo(i + 1)) && ['videos', 'Vidéos'], EX.length && ['examens', 'Examens'], EPREUVES[C] && ['epreuves', 'Épreuves']].filter(Boolean).map(([k, t]) => [lien(k), t]) : [...Object.keys(NIVEAUX).map(k => ['#' + k, NIVEAUX[k].nom]), ['#a-propos', 'Avant-propos']];
  L.push(eleve() ? ['#compte', 'Compte'] : ['#accueil', 'Connexion']);
  const ici = MATIERES[h]?.niveau || (NIVEAUX[h] && h) || { chapitre: 'cours', cours: 'cours', '': 'cours', video: 'videos', videos: 'videos', epreuves: 'epreuves', examens: 'examens', examen: 'examens', bilan: 'examens', 'a-propos': 'a-propos',  compte: 'compte' }[MATIERES[h] || NIVEAUX[h] ? '' : h === 'soutenir' ? 'a-propos' : h.split('-')[0] === 'a' ? h : h.split('-')[0]];
  $('#nav').innerHTML = L.map(([u, t]) => `<a href="${u}" ${u.endsWith('/' + ici) || u === '#' + ici ? 'aria-current="page"' : ''}>${t}</a>`).join('');
}
let premier = true;
async function route() {
  const brut = decodeURIComponent(location.hash.slice(1));
  if (brut === 'contenu') return M.focus();
  // Anciennes adresses du site de Première
  if (/^(chapitres|examens|chapitre-\d+|examen-\w+|bilan-\d)$/.test(brut)) return location.replace('#premiere/' + (brut === 'chapitres' ? 'cours' : brut));
  const [c, h = ''] = brut.split('/');
  vue.disconnect();
  // Les cours s'ouvrent après la connexion ; la page demandée est gardée
  if ((PROG[c] || c === 'compte') && !eleve()) { suite = location.hash; return location.replace('#accueil'); }
  if (PROG[c]) ouvrir(c); else C = '';
  menu(C ? h : c || 'accueil');
  document.body.dataset.mat = couleur(C ? P.mat : MATIERES[c] ? c : '');
  try {
    if (!C) c === 'a-propos' || c === 'soutenir' ? await apropos() : c === 'compte' ? compte() : NIVEAUX[c] ? niveau(c) : MATIERES[c] ? matiere(c) : accueil();
    else {
      const m = h.match(/^(chapitre|video)-(\d+)$/), e = EX.find(x => x.id === h);
      if (m && enLigne(+m[2]) && (m[1] === 'chapitre' || aVideo(m[2]))) await (m[1] === 'chapitre' ? chapitre : video)(+m[2]);
      else if (e) await examen(e);
      else if (h === 'examens') examens();
      else if (h === 'videos') videos();
      else if (h === 'epreuves') epreuves();
      else { classe(); if (h === 'cours') { $('#les-chapitres').scrollIntoView({ behavior: 'instant' }); premier = false; return; } }
    }
  } catch (x) { console.error(x); panne(); }
  if (c === 'soutenir' && $('#soutenir')) { $('#soutenir').scrollIntoView({ behavior: 'instant' }); premier = false; return; }
  scrollTo({ top: 0, behavior: 'instant' });
  if (!premier) M.focus({ preventScroll: true });
  premier = false;
}
addEventListener('hashchange', route);
route();
}

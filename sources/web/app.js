{
// ---------- Le programme ----------
const CH = [
  ['Équations, inéquations et polynômes', 'Calculs algébriques'],
  ['Systèmes linéaires', 'Calculs algébriques'],
  ['Barycentres et lignes de niveau', 'Géométrie du plan'],
  ['Fonctions et applications', 'Analyse'],
  ['Angles orientés et trigonométrie', 'Trigonométrie'],
  ['Homothéties', 'Applications du plan'],
  ['Isométries', 'Applications du plan'],
  ['Limites et continuité', 'Analyse'],
  ['Dérivation', 'Analyse'],
  ['Étude de fonctions', 'Analyse'],
  ['Suites numériques', 'Analyse'],
  ['Orthogonalité dans l’espace', 'Géométrie de l’espace'],
  ['Séries statistiques doubles', 'Organisation de données'],
  ['Droites et cercles', 'Géométrie du plan'],
  ['Dénombrement et probabilités', 'Organisation de données'],
];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// Un examen par chapitre, et trois bilans aux semaines d'intégration du programme
const EX = [];
CH.forEach((c, i) => {
  const n = i + 1;
  EX.push({ id: 'examen-' + n, nom: c[0], court: String(n), ch: [n], nb: 10 });
  if (n === 6) EX.push({ id: 'bilan-1', nom: 'Bilan des chapitres 1 à 6', court: 'B1', ch: range(1, 6), nb: 20, grand: 1 });
  if (n === 10) EX.push({ id: 'bilan-2', nom: 'Bilan des chapitres 7 à 10', court: 'B2', ch: range(7, 10), nb: 20, grand: 1 });
  if (n === 15) EX.push({ id: 'examen-final', nom: 'Examen final, tout le programme', court: 'F', ch: range(1, 15), nb: 30, grand: 1 });
});
const SEUIL = 14; // note sur 20 pour valider

// ---------- Mémoire de l'élève, dans ce navigateur seulement ----------
const CLE = 'excellencia-maths-premiere';
let S = { ex: {}, lu: {}, der: 0, cours: null, ouvert: {} };
try { S = { ...S, ...JSON.parse(localStorage.getItem(CLE) || '{}') }; } catch {}
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
const valide = e => (S.ex[e.id]?.note ?? -1) >= SEUIL;
const rang = e => EX.indexOf(e);
const permis = e => rang(e) === 0 || valide(EX[rang(e) - 1]) || valide(e) || S.ouvert[e.id];
const prochain = () => EX.find(e => !valide(e));
const fr = n => String(Math.round(n * 10) / 10).replace('.', ',');

// ---------- Chargement des chapitres et des questions ----------
window.COURS = {}; window.QUESTIONS = {};
const charges = {};
const charger = f => charges[f] ??= new Promise((ok, non) => {
  const s = document.createElement('script');
  s.src = f; s.onload = ok;
  s.onerror = () => { delete charges[f]; s.remove(); non(new Error(f)); };
  document.head.append(s);
});
const deux = n => String(n).padStart(2, '0');
const cours = n => charger(`cours/chapitre-${deux(n)}.js`).then(() => window.COURS[n]);
const questions = n => charger(`questions/chapitre-${deux(n)}.js`).then(() => window.QUESTIONS[n]);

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

// ---------- Accueil ----------
const etat = e => { const r = S.ex[e.id]; if (!r) return ''; return valide(e) ? `<span class="ok">Validé, ${fr(r.note)}/20</span>` : `<span class="ko">${fr(r.note)}/20, à refaire</span>`; };
const ligne = e => e.grand
  ? `<li class="bil"><span class="num" aria-hidden="true">${e.court}</span><div><b>${e.nom}</b><small>${e.nb} questions ${etat(e)}</small></div><div class="go"><a href="#${e.id}">Examen</a></div></li>`
  : `<li><span class="num">${e.court}</span><div><b><a href="#chapitre-${e.court}">${e.nom}</a></b><small>${CH[e.court - 1][1]} ${etat(e)}</small></div><div class="go"><a href="#chapitre-${e.court}">Cours</a><a href="#${e.id}">Examen</a></div></li>`;

function accueil() {
  titre('Maths Première C et D');
  const fini = EX.filter(valide).length, p = prochain();
  const suite = S.der ? `<a class="btn gold" href="#chapitre-${S.der}">Reprendre le chapitre ${S.der}</a>` : '<a class="btn gold" href="#chapitre-1">Commencer le chapitre 1</a>';
  M.innerHTML = `<section class="hero"><div class="in"><div class="say">
    <h1>Le cours de maths de Première, chapitre après chapitre</h1>
    <p>Quinze chapitres expliqués, des exercices corrigés pas à pas, et un examen à la fin de chacun. Chaque examen validé fait monter votre courbe, jusqu’à l’examen final.</p>
    <div class="row">${suite}${p ? `<a class="btn line" href="#${p.id}">Prochain examen</a>` : ''}</div>
    <p><strong>${fini}</strong> examen${fini > 1 ? 's' : ''} validé${fini > 1 ? 's' : ''} sur ${EX.length}</p></div>
    <svg id="courbe" role="img" aria-label="Courbe de progression : ${fini} étapes validées sur ${EX.length}"></svg></div></section>
    <section class="band" id="les-chapitres"><div class="in"><h2>Les 15 chapitres</h2><ol class="list">${EX.map(ligne).join('')}</ol></div></section>`;
  vue.observe($('#courbe'));
}

// La courbe : chaque étape est un point, plein quand l'examen est validé
function courbe() {
  const s = $('#courbe'); if (!s) return;
  const w = s.clientWidth, h = s.clientHeight, n = EX.length, large = w > 520;
  const f = t => .06 + .8 * t ** 1.7 + .035 * Math.sin(t * 11);
  const X = t => 16 + t * (w - 40), Y = t => h - 14 - f(t) * (h - 40);
  const pas = large ? 36 : 28; let g = '';
  for (let x = pas; x < w; x += pas) g += `M${x} 0V${h}`;
  for (let y = h - 14; y > 0; y -= pas) g += `M0 ${y}H${w}`;
  const P = range(0, 80).map(i => X(i / 80).toFixed(1) + ' ' + Y(i / 80).toFixed(1));
  const k = EX.findIndex(e => !valide(e)), fait = k < 0 ? n - 1 : Math.max(0, k - 1);
  const Q = range(0, 80).filter(i => i / 80 <= fait / (n - 1)).map(i => P[i]); if (k) Q.push(X(fait / (n - 1)) + ' ' + Y(fait / (n - 1)));
  let o = `<path d="${g}" stroke="#ffffff1c" fill="none"/><path d="M16 0V${h}M0 ${h - 14}H${w}" stroke="#ffffff80" fill="none" stroke-width="1.5"/>
    <path d="M${P.join('L')}L${X(1)} ${h - 14}L${X(0)} ${h - 14}z" fill="#a8dbe9" opacity=".16"/><path d="M${P.join('L')}" stroke="#a8dbe9" stroke-width="3" fill="none"/>`;
  if (k !== 0) o += `<path d="M${Q.join('L')}" stroke="#f2b233" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  EX.forEach((e, i) => {
    const t = i / (n - 1), x = X(t), y = Y(t), r = e.grand ? (large ? 15 : 9) : (large ? 12 : 6), ok = valide(e), ici = i === k;
    const st = `fill="${ok ? '#f2b233' : ici ? '#c8141e' : '#17126b'}" stroke="${ok ? '#f2b233' : ici ? '#fff' : '#a8dbe9'}" stroke-width="2.5"`;
    o += e.grand ? `<rect x="${x - r * .8}" y="${y - r * .8}" width="${r * 1.6}" height="${r * 1.6}" rx="3" transform="rotate(45 ${x} ${y})" ${st}/>` : `<circle cx="${x}" cy="${y}" r="${r}" ${st}/>`;
    if (large) o += `<text x="${x}" y="${y + 4.5}" text-anchor="middle" fill="${ok ? '#17126b' : '#fff'}">${e.court}</text>`;
  });
  s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.innerHTML = o;
}
const vue = new ResizeObserver(courbe);

// ---------- Chapitre ----------
async function chapitre(n) {
  const [nom, theme] = CH[n - 1], e = EX.find(x => x.id === 'examen-' + n);
  titre(`${nom} | Maths Première`);
  M.innerHTML = '<p class="wait">Chargement du chapitre…</p>';
  const c = await cours(n);
  if (location.hash !== '#chapitre-' + n) return;
  S.der = n; garder();
  M.innerHTML = `<div class="band head"><div class="in"><div><p>Chapitre ${n}, ${theme.toLowerCase()}</p><h1>${nom}</h1></div>
    <div class="row"><button class="btn line" id="mode" aria-pressed="false">Exercices seulement</button><a class="btn gold" href="#${e.id}">Passer l’examen</a></div></div></div>
    <div class="cols"><details class="toc" open><summary>Dans ce chapitre</summary></details><div>
    <article class="co">${c.html}</article>
    <div class="end"><h2>Chapitre terminé ?</h2><p>L’examen du chapitre comporte 10 questions. Il faut 14/20 pour le valider. ${etat(e)}</p>
    <div class="row"><a class="btn" href="#${e.id}">Passer l’examen du chapitre ${n}</a>${n < 15 ? `<a class="btn line" href="#chapitre-${n + 1}">Chapitre ${n + 1}</a>` : ''}${n > 1 ? `<a class="btn line" href="#chapitre-${n - 1}">Chapitre ${n - 1}</a>` : ''}</div></div></div></div>`;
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

// ---------- Parcours des examens ----------
function examens() {
  titre('Examens | Maths Première');
  const p = prochain();
  M.innerHTML = `<div class="band head"><div class="in"><div><h1>Vos examens</h1><p style="margin-top:10px">Avec 14/20 ou plus, l’examen est validé et le suivant s’ouvre. Vous pouvez recommencer autant de fois qu’il faut : les questions changent.</p></div>
    ${p ? `<a class="btn gold" href="#${p.id}">${p.grand ? p.nom : 'Examen du chapitre ' + p.court}</a>` : '<strong>Tout le programme est validé. Bravo !</strong>'}</div></div>
    <div class="page"><ol class="path" style="margin-top:0">${EX.map(e => {
      const c = valide(e) ? 'done' : e === p ? 'now' : permis(e) ? '' : 'lock';
      return `<li class="${c} ${e.grand ? 'big' : ''}"><span class="dot"><span>${e.court}</span></span><div><b>${e.nom}</b><small>${e.nb} questions. ${etat(e) || (c === 'lock' ? 'À ouvrir en validant l’examen précédent' : 'Pas encore passé')}</small></div><div class="go"><a href="#${e.id}">${valide(e) ? 'Refaire' : c === 'lock' ? 'Voir' : 'Passer'}</a></div></li>`;
    }).join('')}</ol>
    <p style="margin-top:34px">Les notes sont gardées dans ce navigateur, sur cet appareil. Pour qu’un autre élève utilise l’appareil, il faut effacer la progression.</p>
    <div id="effacer"><button class="txt">Effacer la progression</button></div></div>`;
  $('#effacer button').onclick = () => {
    $('#effacer').innerHTML = '<div class="warn"><p>Toutes les notes de cet appareil seront perdues.</p><div class="row"><button class="btn" id="oui">Effacer les notes</button><button class="btn line" id="non">Les garder</button></div></div>';
    $('#non').onclick = examens;
    $('#oui').onclick = () => { S = { ex: {}, lu: {}, der: 0, cours: null, ouvert: {} }; garder(); examens(); scrollTo(0, 0); };
    $('#non').focus();
  };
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
  return { id: e.id, q: liste.map(([n, i]) => ({ n, i, o: window.QUESTIONS[n][i].o ? melange([0, 1, 2, 3]) : null, r: null })), pb: melange(e.ch)[0], al: Math.random() };
}
const lire = t => {
  t = String(t ?? '').trim().replace(/[−–]/g, '-').replace(/\s/g, '').replace(/,/g, '.');
  const m = t.match(/^([+-]?\d*\.?\d+)(?:\/([+-]?\d*\.?\d+))?$/);
  if (!m) return NaN;
  return m[2] ? m[1] / m[2] : +m[1];
};
const juste = x => {
  const q = window.QUESTIONS[x.n][x.i];
  return q.o ? x.r === 0 : Math.abs(lire(x.r) - q.n) <= q.t;
};
const repondu = x => x.r !== null && x.r !== '';

async function probleme(d) {
  const t = document.createElement('template');
  t.innerHTML = (await cours(d.pb)).html;
  const L = [...t.content.querySelectorAll('.exo.sit,.exo.rech')];
  return L[Math.floor(d.al * L.length)];
}

async function examen(e, force) {
  titre(`${e.grand ? e.nom : 'Examen ' + e.court} | Maths Première`);
  const nom = e.grand ? e.nom : `Examen du chapitre ${e.court}`;
  if (!permis(e)) {
    const av = EX[rang(e) - 1];
    M.innerHTML = `<div class="page"><h1>${nom}</h1><p>Cet examen s’ouvre quand le précédent est validé : ${av.grand ? av.nom : `chapitre ${av.court}, ${av.nom}`}.</p>
      <div class="row"><a class="btn" href="#${av.id}">Passer l’examen précédent</a><button class="txt" id="forcer">J’ai déjà étudié ces chapitres en classe : ouvrir quand même</button></div></div>`;
    $('#forcer').onclick = () => { S.ouvert[e.id] = 1; garder(); route(); };
    return;
  }
  M.innerHTML = '<p class="wait">Préparation de l’examen…</p>';
  let d = !force && S.cours?.id === e.id ? S.cours : null;
  if (d) await Promise.all([...new Set(d.q.map(x => x.n))].map(questions)); else d = await tirer(e);
  const pb = await probleme(d);
  if (location.hash !== '#' + e.id) return;
  S.cours = d; garder();
  M.innerHTML = `<div class="band head"><div class="in"><div><p>${e.grand ? 'Semaine d’intégration' : e.nom}</p><h1>${nom}</h1></div></div></div>
    <form class="page" novalidate><p>${e.nb} questions notées sur 20, sans limite de temps. Prenez une feuille de brouillon. La correction complète s’affiche à la fin.</p>
    ${d.q.map((x, k) => {
      const q = window.QUESTIONS[x.n][x.i];
      return `<fieldset class="q" id="q${k}"><legend><b>${k + 1}</b>${q.q}</legend>${q.o
        ? x.o.map(o => `<label><input type="radio" name="r${k}" value="${o}" ${x.r === o ? 'checked' : ''}><span>${q.o[o]}</span></label>`).join('')
        : `<input type="text" id="r${k}" name="r${k}" inputmode="text" autocomplete="off" aria-label="Réponse à la question ${k + 1}" placeholder="Un nombre"><small>Exemples : 12 ; −3 ; 0,5 ; 2/3</small>`}</fieldset>`;
    }).join('')}
    <section class="co"><h3>Problème à rédiger sur feuille</h3><p>Il n’est pas noté par le site. Rédigez-le entièrement ; vous comparerez avec la correction à la fin.</p><div id="pb"></div></section>
    <div class="bar"><span id="cpt"></span><span id="mot" role="status"></span><button class="btn">Terminer et corriger</button></div></form>`;
  const F = $('form'), copie = pb.cloneNode(true); copie.querySelector('details')?.remove(); copie.removeAttribute('id'); $('#pb').append(copie); ajuster();
  d.q.forEach((x, k) => { if (!window.QUESTIONS[x.n][x.i].o) F.elements['r' + k].value = x.r ?? ''; });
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
  S.cours = null; garder();
  const ok = note >= SEUIL, suiv = EX[rang(e) + 1];
  const revoir = [...new Set(d.q.filter(x => !juste(x)).map(x => x.n))];
  M.innerHTML = `<div class="page"><h1>${ok ? (suiv ? 'Examen validé' : 'Programme terminé, bravo !') : 'Pas encore validé'}</h1>
    <p class="note ${ok ? 'ok' : 'ko'}">${fr(note)}/20</p>
    <p>${bon} bonne${bon > 1 ? 's' : ''} réponse${bon > 1 ? 's' : ''} sur ${d.q.length}. ${ok ? (suiv && !avant ? `L’examen suivant est ouvert : ${suiv.nom}.` : '') : `Il faut ${SEUIL}/20 pour valider.${avant ? ' Votre ancienne validation est conservée.' : ' Relisez la correction, revoyez le cours, puis recommencez : les questions changeront.'}`}</p>
    <div class="row">${ok && suiv ? `<a class="btn" href="#${suiv.id}">${suiv.grand ? suiv.nom : 'Examen du chapitre ' + suiv.court}</a>` : ''}<button class="btn ${ok ? 'line' : ''}" id="refaire">Refaire l’examen</button><a class="btn line" href="#examens">Tous les examens</a></div>
    ${revoir.length ? `<p>À revoir : ${revoir.map(n => `<a href="#chapitre-${n}">${CH[n - 1][0]}</a>`).join(', ')}.</p>` : ''}
    <h2 style="margin-top:44px">Correction</h2>
    ${d.q.map((x, k) => {
      const q = window.QUESTIONS[x.n][x.i], j = juste(x);
      const div = document.createElement('div'); div.textContent = x.r ?? '';
      const mien = !repondu(x) ? 'aucune' : q.o ? q.o[x.r] : div.innerHTML;
      return `<div class="res"><p><b>${k + 1}.</b> ${q.q}</p><p class="${j ? 'ok' : 'ko'}">${j ? 'Juste' : 'Faux'}</p>${j ? '' : `<p>Votre réponse : ${mien}</p>`}<p>Bonne réponse : <strong>${q.o ? q.o[0] : q.s}</strong></p><p>${q.e}</p></div>`;
    }).join('')}
    <section class="co"><h3>Correction du problème à rédiger</h3><div id="pb"></div></section></div>`;
  const c = pb.cloneNode(true); c.removeAttribute('id'); c.querySelector('details').open = true; $('#pb').append(c); ajuster();
  $('#refaire').onclick = () => { if (S.ouvert[e.id] || permis(e)) examen(e, true).then(() => scrollTo(0, 0)).catch(panne); };
  scrollTo(0, 0); M.focus({ preventScroll: true });
}

// ---------- Navigation ----------
let premier = true;
async function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'accueil', m = h.match(/^chapitre-(\d+)$/), e = EX.find(x => x.id === h);
  if (h === 'contenu') return M.focus();
  document.querySelectorAll('.top nav a').forEach(a => {
    const ici = a.hash === '#examens' ? h === 'examens' || !!e : !!m || h === 'chapitres';
    ici ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  vue.disconnect();
  try {
    if (m && CH[m[1] - 1]) await chapitre(+m[1]);
    else if (e) await examen(e);
    else if (h === 'examens') examens();
    else { accueil(); if (h === 'chapitres') { $('#les-chapitres').scrollIntoView({ behavior: 'instant' }); premier = false; return; } }
  } catch (x) { console.error(x); panne(); }
  scrollTo({ top: 0, behavior: 'instant' });
  if (!premier) M.focus({ preventScroll: true });
  premier = false;
}
addEventListener('hashchange', route);
route();
}

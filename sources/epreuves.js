// Devoirs et compositions en PDF : node epreuves.js <dossier du site> <classe,classe>. Nommer les classes : les épreuves déjà en ligne en maths ne viennent pas toutes d'ici.
if(!process.argv[3]){console.log('Nommer la ou les classes');process.exit(1)}
const fs=require('fs'),path=require('path'),L=require('./lib.js'),figs=require('./figs-epreuves.js');
global.window={};require('./web/programme.js');const PROG=window.PROG,nomMat=c=>window.MATIERES[PROG[c].mat].nom,seul=(process.argv[3]||'').split(',').filter(Boolean),out=path.resolve(process.argv[2]||'site'),nm=path.resolve('node_modules')+'/';
const n2=x=>+x.replace(',','.'),fr=x=>String(x).replace('.',','),pts=x=>`${fr(x)} point${x>=2?'s':''}`;
// Coupe une ligne aux numéros de questions (dans l'ordre) et aux lettres a) b) c)
let suiv=1;
function coupe(l){const m=[];l=l.replace(/\$[^$]*\$/g,t=>{m.push(t);return'\u0003'+(m.length-1)+'\u0004'});const r=[];let q,lettre=0;
l.split(/(?<=^| )(?=(?:\d{1,2}\.|[a-g]\)) )/).forEach(x=>{q=x.match(/^(?:(\d{1,2})\.|([a-g])\)) /);const c=q&&q[2]?q[2].charCodeAt(0)-97:-1;
if(q&&q[1]&&+q[1]===suiv){suiv++;lettre=0;r.push(x)}else if(c===lettre||(c>=0&&!r.length)){lettre=c+1;r.push(x)}else if(r.length)r[r.length-1]+=x;else r.push(x)});
return r.map(x=>x.trim().replace(/\u0003(\d+)\u0004/g,(_,i)=>m[i]))}
function corps(src,sujet){let tot=0,h='',buf=[];suiv=1;const vide=()=>{if(buf.length){h+=L.blocks(buf.join('\n'),figs).html;buf=[]}};let brut=0;
for(let l of src.split('\n')){if(/^%(var|signe)/.test(l)){vide();brut=1}if(!l.trim()){brut=0;if(buf.length){buf.push('');vide()}continue}
if(brut||/^[%|]/.test(l)){buf.push(l);continue}
let p='';l=l.replace(/ \[(\d+(?:,\d+)?)\]$/,(_,x)=>{tot+=n2(x);p=`<span class="pt">${x}</span>`;return''});vide();
const T=coupe(l.trim()+' ');for(let j=0;j<T.length-1;j++)if(/^\d{1,2}\.$/.test(T[j])){T[j+1]='<<'+T[j]+'>>'+T[j+1];T.splice(j,1)}T.forEach((x,i)=>{let q0='';x=x.replace(/^<<(.*?)>>/,(_,a)=>{q0=a;return''});const m=x.match(/^(\d{1,2}\.) ?([\s\S]*)$/)||x.match(/^([a-g]\)) ?([\s\S]*)$/);const c=m?(m[1].endsWith(')')?'sq':'qu'):'li';
h+=`<div class="${c}${q0?' un':''}${m&&!m[2]?' vide':''}">${q0?`<b class="q0">${q0}</b>`:''}${m?`<b>${m[1]}</b>`:''}<div>${L.inl(m?m[2]:x)}</div>${i===T.length-1?p:''}</div>`})}
vide();return{h,tot}}
const css=()=>{const c=fs.readFileSync(nm+'katex/dist/katex.min.css','utf8').replace(/url\(fonts\//g,`url(file://${nm}katex/dist/fonts/`);
const f=(a,b,w)=>`@font-face{font-family:"${a}";font-weight:${w};src:url(file://${nm}@fontsource/${b}/files/${b}-latin-${w}-normal.woff2)}`;
return c+f('Montserrat','montserrat',700)+f('Montserrat','montserrat',800)+f('Source Sans 3','source-sans-3',400)+f('Source Sans 3','source-sans-3',700)+fs.readFileSync('web/style.css','utf8').replace(/@font-face\{[^}]*\}/g,'')+fs.readFileSync('fig.css','utf8')+`
html,body{background:#fff!important;margin:0;padding:0}body{font:11.4pt/1.42 "Source Sans 3",sans-serif;color:#1a1a2b}
.tete{display:flex;align-items:center;gap:14px;border-bottom:3px solid #17126b;padding-bottom:9px;margin-bottom:4px}.tete img{height:58px}.tete div{flex:1}.tete b{display:block;font:800 12pt Montserrat;color:#17126b}.tete span{font-size:10pt;color:#4a4a63}.tete .d{text-align:right;flex:none}
.titre{text-align:center;margin:12px 0 4px}.titre h1{font:800 17pt/1.2 Montserrat;color:#17126b;margin:0}.titre p{margin:3px 0;font-size:10.4pt;color:#4a4a63}
.nom{display:flex;gap:24px;border:1px solid #b9b9cc;padding:8px 12px;margin:9px 0;font-size:10.5pt}.nom span{flex:2;border-bottom:1px dotted #777}.nom span:last-child{flex:.7}
h2.ex{font:700 12.4pt/1.25 Montserrat;color:#17126b;margin:17px 0 6px;padding:0 0 3px;border-bottom:1.5px solid #f2b233;display:flex;justify-content:space-between;gap:12px;break-after:avoid}h2.ex small{font:700 10pt "Source Sans 3";color:#c8141e;white-space:nowrap;padding-top:3px}
.li,.qu,.sq{display:flex;align-items:baseline;gap:7px;margin:4px 0;break-inside:avoid}.li>div,.qu>div,.sq>div{flex:1;min-width:0}.sq{margin-left:24px}.qu>b,.sq>b{color:#17126b}.un{margin-left:0}.q0{width:17px}.vide{break-after:avoid}.fin{break-before:avoid}.li{break-after:avoid}span.pt{flex:none;color:#c8141e;font-size:9.4pt;padding-top:2px}
figure{margin:6px auto!important;text-align:center;break-inside:avoid;padding:0!important;border:0!important;background:none!important}figure svg{max-height:250px;width:auto;height:auto}.scroll{overflow:visible!important;margin:6px 0 6px 22px;max-width:calc(100% - 26px);break-inside:avoid}
table.tb{max-width:100%}.fin{margin-top:16px;border-top:1px solid #b9b9cc;padding-top:6px;font-size:9.6pt;color:#4a4a63;text-align:center}`};
(async()=>{const {chromium}=require('playwright'),b=await chromium.launch(),p=await b.newPage(),idx=(()=>{const f=out+'/epreuves/index.js';if(seul.length&&fs.existsSync(f)){const window={};eval(fs.readFileSync(f,'utf8'));return window.EPREUVES}return{}})(),CSS=css(),tmp='/tmp/epr';fs.mkdirSync(tmp,{recursive:true});
const logo='data:image/png;base64,'+fs.readFileSync('web/logo.png','base64');
for(const c in PROG){if(!fs.existsSync(`src/epreuves/${c}.txt`)||(seul.length&&!seul.includes(c)))continue;idx[c]=[];fs.mkdirSync(`${out}/epreuves/${c}`,{recursive:true});
for(const bloc of fs.readFileSync(`src/epreuves/${c}.txt`,'utf8').split(/^@/m).slice(1)){const k=bloc.indexOf('\n'),[id,nom,t,duree,sur]=bloc.slice(0,k).split('|').map(x=>x.trim());
const E=bloc.slice(k+1).split(/^## /m).slice(1).map(x=>{const j=x.indexOf('\n'),[a,z]=x.slice(j+1).split(/^---$/m);return{t:x.slice(0,j),s:corps(a),c:corps(z)}});
const tot=E.reduce((a,e)=>a+e.s.tot,0);if(Math.abs(tot-20)>1e-9)L.errors.push(`${c} ${id} : total ${tot} (${E.map(e=>e.s.tot).join(' + ')})`);
const page=cor=>`<!doctype html><html lang="fr"><meta charset="utf-8"><title>${nom}, ${nomMat(c)}, ${PROG[c].nom}${cor?', corrigé':''}</title><style>${CSS}</style><body><div class="tete"><img src="${logo}" alt=""><div><b>Excellencia Education</b><span>${nomMat(c)}</span></div><div class="d"><b>${PROG[c].nom}</b><span>Durée : ${duree}</span></div></div>
<div class="titre"><h1>${nom}${cor?' : corrigé':''}</h1><p>${sur}</p></div>${cor?'':'<div class="nom"><span>Nom et prénom :</span><span>Date :</span><span>Note :&emsp;&emsp;/ 20</span></div>'}
${E.map(e=>`<h2 class="ex"><span>${L.inl(e.t)}</span><small>${pts(e.s.tot)}</small></h2>${cor?e.c.h:e.s.h}`).join('')}
<div class="fin">${cor?'D’autres méthodes justes sont acceptées.':'La clarté des raisonnements et le soin comptent dans la note. Les points sont écrits à droite de chaque question.'}</div></body></html>`;
for(const cor of[0,1]){const f=`${tmp}/${c}-${id}-${cor}.html`;fs.writeFileSync(f,page(cor));await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);
let mini=99,choix;for(const scale of[1,.96,.92,.88,.85]){const buf=await p.pdf({scale,format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:`<div style="width:100%;font:8pt sans-serif;color:#555;padding:0 15mm;display:flex;justify-content:space-between"><span>Excellencia Education, ${nomMat(c)}, ${PROG[c].nom}, ${nom}${cor?', corrigé':''}</span><span>Page <span class="pageNumber"></span> sur <span class="totalPages"></span></span></div>`,margin:{top:'12mm',bottom:'16mm',left:'15mm',right:'15mm'}}),np=(buf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;if(np<mini){mini=np;choix=buf}}fs.writeFileSync(`${out}/epreuves/${c}/${id}-${cor?'corrige':'sujet'}.pdf`,choix)}
idx[c].push({id,nom,t:+t,duree,sur})}}
await b.close();fs.writeFileSync(out+'/epreuves/index.js','window.EPREUVES = '+JSON.stringify(idx)+';\n');
console.log('épreuves',Object.entries(idx).map(([a,b])=>a+' '+b.length).join(', '),'erreurs',L.errors.length);L.errors.forEach(e=>console.log(e))})();

const katex=require('katex');
const M={'\\R':'\\mathbb{R}','\\N':'\\mathbb{N}','\\Z':'\\mathbb{Z}','\\P':'\\mathscr{P}','\\v':'\\overrightarrow{#1}','\\bary':'\\operatorname{bar}\\{#1\\}','\\oo':'\\left]#1\\,;#2\\right[','\\of':'\\left]#1\\,;#2\\right]','\\fo':'\\left[#1\\,;#2\\right[','\\ff':'\\left[#1\\,;#2\\right]','\\sys':'\\begin{cases}#1\\end{cases}','\\limg':'\\lim\\limits_{\\substack{x\\to #1\\\\x<#1}}','\\limd':'\\lim\\limits_{\\substack{x\\to #1\\\\x>#1}}','\\lm':'\\lim\\limits_{x\\to #1}','\\limp':'\\lim\\limits_{x\\to+\\infty}','\\limm':'\\lim\\limits_{x\\to-\\infty}','\\limn':'\\lim\\limits_{n\\to+\\infty}','\\C':'\\mathbb{C}','\\Q':'\\mathbb{Q}','\\D':'\\mathbb{D}','\\e':'\\mathrm{e}','\\i':'\\mathrm{i}','\\ov':'\\overline{#1}','\\dx':'\\,\\mathrm{d}x','\\dt':'\\,\\mathrm{d}t','\\re':'\\operatorname{Re}','\\im':'\\operatorname{Im}','\\arc':'\\overset{\\frown}{#1}','\\prim':'\\left[#1\\right]_{#2}^{#3}','\\col':'\\begin{pmatrix}#1\\\\#2\\end{pmatrix}','\\colt':'\\begin{pmatrix}#1\\\\#2\\\\#3\\end{pmatrix}','\\para':'\\mathbin{/\\!/}','\\Mes':'\\operatorname{Mes}','\\ang':'\\left(\\overrightarrow{#1}\\,;\\overrightarrow{#2}\\right)','\\id':'\\mathrm{Id}_{\\mathscr{P}}','\\Cov':'\\operatorname{Cov}','\\card':'\\operatorname{Card}','\\cotan':'\\operatorname{cotan}','\\iff':'\\Leftrightarrow','\\imp':'\\Rightarrow','\\f':'\\dfrac{#1}{#2}','\\norm':'\\left\\lVert #1\\right\\rVert'};
exports.errors=[];
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function tex(s,d){s=s.replace(/(\d),(\d)/g,'$1{,}$2').replace(/(\d) (?=\d{3}(\D|$))/g,'$1\\,');try{return katex.renderToString(s,{displayMode:d,macros:{...M},throwOnError:true,strict:false,output:'html'})}catch(e){exports.errors.push(e.message+' :: '+s);return '<b>ERR</b>'}}
function inl(s){const p=[];s=s.replace(/\$\$(.+?)\$\$/g,(_,t)=>{p.push('<span class="dm" tabindex="0">'+tex(t,true)+'</span>');return '\u0001'+(p.length-1)+'\u0002'}).replace(/\$(.+?)\$([.,;:)]?)/g,(_,t,z)=>{p.push(z?`<span class="nw">${tex(t)}${z}</span>`:tex(t));return '\u0001'+(p.length-1)+'\u0002'});
if(s.includes('$'))exports.errors.push('dollar: '+s);
s=esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/ ([;:?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');return s.replace(/\u0001(\d+)\u0002/g,(_,i)=>p[i])}
exports.tex=tex;exports.inl=inl;
const cell=c=>{c=c.trim();if(c===''||c==='.')return'';if(c==='0')return'<i class="z">0</i>';if(/^[+-]$/.test(c))return c==='-'?'−':'+';return tex(c)};
// signe : première ligne = valeurs ; lignes suivantes = signe, valeur, signe... (0, ||, |)
function signe(L){const R=L.map(l=>l.split(' & ').map(x=>x.trim()));const n=R[0].length-1;let h='<div class="scroll" tabindex="0"><table class="st"><tr><th>'+tex(R[0][0])+'</th>';for(let i=0;i<n;i++){h+=`<td class="v">${tex(R[0][i+1])}</td>`;if(i<n-1)h+='<td></td>'}h+='</tr>';
for(const r of R.slice(1)){const c=r.slice(1);if(c.length!==2*n-3)exports.errors.push(`signe ${c.length}≠${2*n-3}: `+r.join(' & '));h+='<tr><th>'+tex(r[0])+'</th><td></td>';c.forEach((x,i)=>{h+=i%2?`<td class="${x==='||'?'dbl':x==='.'?'':'ln'}">${x==='||'||x==='|'?'':cell(x)}</td>`:`<td>${cell(x)}</td>`});h+='<td></td></tr>'}return h+'</table></div>'}
// var : x, puis lignes de signe (préfixe s:), puis ligne v: valeurs h/m/b alternées avec / \ -
function vari(L){let h='';const R=L.map(l=>l.split(' & ').map(x=>x.trim()));const n=R[0].length-1;const S=R.filter((r,i)=>i&&!r[0].startsWith('v:'));h=signe([L[0],...S.map(r=>r.join(' & '))]).replace('</table></div>','').replace('class="st"','class="st vt"');
const V=R.find(r=>r[0].startsWith('v:'));const c=V.slice(1);if(c.length!==2*n-1)exports.errors.push(`var ${c.length}≠${2*n-1}: `+V.join(' & '));
const val=x=>{const m=x.match(/^(.*):([hmb])$/);if(!m){if(x)exports.errors.push('val '+x);return''}return`<span class="${m[2]}">${tex(m[1])}</span>`};
h+='<tr class="vr"><th>'+tex(V[0].slice(2))+'</th>';c.forEach((x,i)=>{if(i%2){h+=`<td class="ar">${x==='.'?'':`<svg viewBox="0 0 60 70" preserveAspectRatio="none" aria-label="${x==='/'?'croissante':x==='\\'?'décroissante':'constante'}" role="img"><path d="${x==='/'?'M2 64L58 6M58 6l-11 3M58 6l-4 11':x==='\\'?'M2 6L58 64M58 64l-11-3M58 64l-4-11':'M2 35H58M58 35l-9-5M58 35l-9 5'}"/></svg>`}</td>`}else if(x.includes('||')){const[a,b]=x.split('||').map(y=>y.trim());h+=`<td class="dbl2"><div>${a?val(a):''}</div><div>${b?val(b):''}</div></td>`}else h+=`<td class="vv">${x==='.'?'':val(x)}</td>`});return h+'</tr></table></div>'}
const NOM={def:'Définition',prop:'Propriété',meth:'Méthode',ex:'Exemple',rem:'Remarque',act:'Activité de découverte',app:'Application',dev:'Devoir de maison',sit:'Situation problème',rech:'Exercice de recherche',role:'Pourquoi ce chapitre ?',togo:'Cas pratique au Togo'};
const EXO=new Set(['act','app','dev','sit','rech','togo']);
function blocks(src,figs){const L=src.split('\n');let i=0,exos=0;
function run(stop){let h='',ul=null;const close=()=>{if(ul){h+=`</${ul}>`;ul=null}};
while(i<L.length){let l=L[i].trimEnd();if(stop&&(l===stop||(l==='---'&&stop==='::')))break;i++;
if(!l.trim()){close();continue}
if(l.startsWith('- ')){if(ul!=='ul'){close();h+='<ul>';ul='ul'}h+='<li>'+inl(l.slice(2))+'</li>';continue}
close();
if(l.startsWith('### ')){h+=`<h4>${inl(l.slice(4))}</h4>`;continue}
if(l.startsWith('## ')){h+=`<h3>${inl(l.slice(3))}</h3>`;continue}
if(l.startsWith('%fig ')){const k=l.slice(5).trim();if(!figs[k])exports.errors.push('fig '+k);h+=`<figure>${figs[k]||''}</figure>`;continue}
if(l==='%signe'||l==='%var'){const t=[];while(i<L.length&&L[i].trim()&&L[i].trim()!=='::')t.push(L[i++].trim());h+=l==='%signe'?signe(t):vari(t);continue}
if(l.startsWith('|=')||l.startsWith('|-')){i--;h+='<div class="scroll" tabindex="0"><table class="tb">';while(i<L.length&&/^\|[=-]/.test(L[i])){const T=L[i][1]==='='?'th':'td';h+='<tr>'+L[i].slice(2).split('&&').map((c,j)=>`<${T}>${inl(c.trim())}</${T}>`).join('')+'</tr>';i++}h+='</table></div>';continue}
const m=l.match(/^::(\w+) ?(.*)$/);if(m){const[,k,t]=m;if(!NOM[k])exports.errors.push('bloc '+k);if(EXO.has(k)){const a=run('::');let b='';if(L[i]==='---'){i++;b=run('::')}else exports.errors.push('sans corrigé: '+k+' '+t);i++;const n=exos++;h+=`<section class="exo ${k}" id="exo-${n}"><h4><span>${NOM[k]}${/^\d/.test(t)?' '+inl(t):''}</span>${t&&!/^\d/.test(t)?' '+inl(t):''}</h4>${a}${b?`<details><summary>Voir la correction</summary><div class="sol">${b}</div></details>`:''}</section>`}else{const a=run('::');i++;h+=`<div class="bx ${k}"><h4>${t?(k==='def'||k==='prop'||k==='meth'||k==='ex'||k==='rem'?`<span>${NOM[k]}</span> ${inl(t)}`:inl(t)):`<span>${NOM[k]}</span>`}</h4>${a}</div>`}continue}
if(l==='::'){exports.errors.push(':: orphelin ligne '+i);continue}
if(l.startsWith('$$')&&l.endsWith('$$')&&!l.slice(2,-2).includes('$$')){h+='<div class="eq scroll" tabindex="0">'+tex(l.slice(2,-2),true)+'</div>';continue}
h+=`<p>${inl(l)}</p>`}close();return h}
const parts=[];let cur=null;const out=run();return{html:out,exos}}
function quiz(src){const Q=[];let q;for(const l of src.split('\n')){if(!l.trim())continue;const t=l.slice(2).trim();if(l[0]==='?'){q={q:inl(t),o:[]};Q.push(q)}else if(l[0]==='='){q.o.unshift(inl(t))}else if(l[0]==='-')q.o.push(inl(t));else if(l[0]==='#'){delete q.o;const[a,b]=t.split('~');q.n=a.split('/').reduce((x,y,i)=>i?x/y:+y,0);q.s=a.trim().replace('.',',').replace('-','−');q.t=b?+b:0.001}else if(l[0]==='!')q.e=inl(t);else exports.errors.push('quiz '+l)}
Q.forEach(q=>{if(!q.e)exports.errors.push('sans explication '+q.q.slice(0,80));if(q.o&&(q.o.length!==4||new Set(q.o).size!==4))exports.errors.push('options '+q.o.length+' '+q.q.replace(/<[^>]+>/g,'').slice(0,80))});return Q}
exports.blocks=blocks;exports.quiz=quiz;
// ---------- figures ----------
exports.F=function({x,y,u=30,uy,grid=0,ax=0,alt='',items,num=ax,step=1,stepy=1}){uy=uy||u;const X=a=>+((a-x[0])*u).toFixed(1),Y=b=>+((y[1]-b)*uy).toFixed(1),W=X(x[1]),H=Y(y[0]);let s='';
if(grid){for(let a=Math.ceil(x[0]/step)*step;a<=x[1]+1e-9;a+=step)s+=`<path class="g" d="M${X(a)} 0V${H}"/>`;for(let b=Math.ceil(y[0]/stepy)*stepy;b<=y[1]+1e-9;b+=stepy)s+=`<path class="g" d="M0 ${Y(b)}H${W}"/>`}
if(ax){const x0=Math.max(x[0],0),y0=Math.max(y[0],0);s+=`<path class="ax" d="M0 ${Y(y0)}H${W}M${X(x0)} ${H}V0"/>`;if(num){const e=Math.max(1,Math.ceil(26/(step*u))),ey=Math.max(1,Math.ceil(20/(stepy*uy)));for(let a=Math.ceil(x[0]/step),k;(k=a*step)<x[1]-.01;a++)if(a&&a%e===0&&k>x[0]+.2*step)s+=`<text class="n" x="${X(k)}" y="${Y(y0)+14}" text-anchor="middle">${String(+k.toFixed(2)).replace('-','−').replace('.',',')}</text>`;for(let b=Math.ceil(y[0]/stepy),k;(k=b*stepy)<y[1]-.01;b++)if(b&&b%ey===0&&k>y[0]+.2*stepy)s+=`<text class="n" x="${X(x0)-5}" y="${Y(k)+4}" text-anchor="end">${String(+k.toFixed(2)).replace('-','−').replace('.',',')}</text>`}}
const id='c'+(exports._id=(exports._id||0)+1);s+=`<clipPath id="${id}"><path d="M0 0H${W}V${H}H0z"/></clipPath>`;
for(const[t,...a]of items){
if(t==='f'){const[fn,p,q,c='k']=a;let d='',on=0;const N=Math.max(60,Math.round((q-p)*u/3));for(let i=0;i<=N;i++){const z=p+(q-p)*i/N,v=fn(z);if(!isFinite(v)||v>y[1]+8*(y[1]-y[0])||v<y[0]-8*(y[1]-y[0])){on=0;continue}d+=(on?'L':'M')+X(z)+' '+Y(v);on=1}s+=`<path clip-path="url(#${id})" class="${c}" d="${d}"/>`}
if(t==='s'){const[p,q,r,v,c='k']=a;s+=`<path clip-path="url(#${id})" class="${c}" d="M${X(p)} ${Y(q)}L${X(r)} ${Y(v)}"/>`}
if(t==='v'){const[p,q,r,v,c='k']=a,A=Math.atan2(Y(v)-Y(q),X(r)-X(p)),h=9;s+=`<path class="${c}" d="M${X(p)} ${Y(q)}L${X(r)} ${Y(v)}M${X(r)} ${Y(v)}l${(-h*Math.cos(A-.45)).toFixed(1)} ${(-h*Math.sin(A-.45)).toFixed(1)}M${X(r)} ${Y(v)}l${(-h*Math.cos(A+.45)).toFixed(1)} ${(-h*Math.sin(A+.45)).toFixed(1)}"/>`}
if(t==='poly'){const[P,c='k']=a;s+=`<path clip-path="url(#${id})" class="${c}" d="M${P.map(p=>X(p[0])+' '+Y(p[1])).join('L')}z"/>`}
if(t==='c'){const[p,q,r,c='k']=a;s+=`<circle clip-path="url(#${id})" class="${c}" cx="${X(p)}" cy="${Y(q)}" r="${r*u}"/>`}
if(t==='arc'){const[p,q,r,b,e,c='k']=a;const T=z=>X(p+r*Math.cos(z))+' '+Y(q+r*Math.sin(z));s+=`<path class="${c}" d="M${T(b)}A${r*u} ${r*u} 0 ${e-b>Math.PI?1:0} 0 ${T(e)}"/>`}
if(t==='p'){const[p,q,l='',dx=7,dy=-7,c='']=a;s+=`<circle class="pt ${c}" cx="${X(p)}" cy="${Y(q)}" r="3.6"/>`;if(l)s+=`<text x="${X(p)+dx}" y="${Y(q)+dy}"${dx<0?' text-anchor="end"':dx===0?' text-anchor="middle"':''}>${l}</text>`}
if(t==='t'){const[p,q,l,c='',an='middle']=a;s+=`<text class="${c}" x="${X(p)}" y="${Y(q)}" text-anchor="${an}">${l}</text>`}}
return`<svg class="fig" viewBox="-14 -12 ${W+28} ${H+26}" style="max-width:${Math.round(W+28)}px" role="img" aria-label="${alt}">${s}</svg>`};

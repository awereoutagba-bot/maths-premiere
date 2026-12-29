// Formules de chimie organique dessinées (partagé entre les classes)
const S='₀₁₂₃₄₅₆₇₈₉',sub=s=>s.replace(/([A-Za-z)])(\d+)/g,(_,a,d)=>a+[...d].map(x=>S[x]).join(''));
// largeur approchée d'un groupe en pixels (Source Sans 3 gras, 15 px)
const lw=s=>[...s].reduce((w,c)=>w+(S.includes(c)?5.8:c==='l'||c==='i'?4.2:c==='r'?5.6:/[A-Z]/.test(c)?9.6:c===' '?3.5:c==='('||c===')'?5:8.2),0);
const svg=(x0,y0,x1,y1,s,alt)=>`<svg class="fig" viewBox="${x0-10} ${y0-8} ${x1-x0+20} ${y1-y0+16}" style="max-width:${Math.round(x1-x0+20)}px;min-width:0" role="img" aria-label="${alt}">${s}</svg>`;
const T=(x,y,t,c='',an='start')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c}" text-anchor="${an}" style="font-size:15px">${t}</text>`,
 N=(x,y,t,c='n',an='middle')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c}" text-anchor="${an}" style="font-size:12px">${t}</text>`,
 B=(a,b,c,d,o=1,k='k')=>{const h=Math.hypot(c-a,d-b),u=-(d-b)/h,v=(c-a)/h;return(o===1?[0]:o===2?[-2.4,2.4]:[-4,0,4]).map(e=>`<path class="${k}" d="M${(a+u*e).toFixed(1)} ${(b+v*e).toFixed(1)}L${(c+u*e).toFixed(1)} ${(d+v*e).toFixed(1)}"/>`).join('')};
// Chaîne : 'CH3 CH[b:CH3] CH2 CH3' ; liaisons ' ' simple, '=' double, '#' triple ; h: au-dessus, b: au-dessous, '.' prolonge
// o.num : numéros au-dessus ; o.num2 : numéros au-dessous ; o.cl : classe des ramifications ; o.main : classe de la chaîne
function chaine(txt,o={}){const tk=txt.match(/[ =#]|[^ =#[\]]+(\[[^\]]*\])?/g);let x=0,s='',ord=1,i=0,y0=-12,y1=5,x1=0,pr=null;const L=o.l||24,cl=o.cl===undefined?'c2':o.cl;
for(const t of tk){if(/^[ =#]$/.test(t)){ord=t===' '?1:t==='='?2:3;continue}
const m=t.match(/^([^[]+)(?:\[(.*)\])?$/),g=sub(m[1]),w=lw(g);if(pr!=null){s+=B(pr+2,-5,pr+L-3,-5,ord);x=pr+L}
s+=T(x,0,g,o.main||'');const cx=x+4.6;
for(const r of(m[2]||'').split(';').filter(Boolean)){const[p,q]=r.split(':'),d=p==='h'?-1:1;let y=-5;q.split('.').forEach((z,j)=>{const dbl=z[0]==='=';if(dbl)z=z.slice(1);s+=B(cx,y+d*9,cx,y+d*24,dbl?2:1);y+=d*33;s+=T(cx-4.6,y+5,sub(z),cl);x1=Math.max(x1,cx+lw(sub(z)))});y0=Math.min(y0,y-7);y1=Math.max(y1,y+9)}
const n=(o.num||[])[i],n2=(o.num2||[])[i];if(n){const hh=/h:/.test(m[2]||'');s+=N(hh?x-6:cx,hh?-13:-17,n,'c1');y0=Math.min(y0,-28)}if(n2){const bb=/b:/.test(m[2]||'');s+=N(bb?x-6:cx,bb?14:17,n2,'c3');y1=Math.max(y1,20)}
pr=x+w;x1=Math.max(x1,pr);i++}
return svg(o.num?-6:0,y0,x1,y1,s,o.alt||'Formule semi-développée '+txt.replace(/\[|\]|[hb]:/g,' '))}
// Cycle de n côtés : sub {sommet: groupe}, sommet 1 en haut, sens des aiguilles ; o.g : groupes CH2 écrits ; o.dbl : liaisons doubles [i]
function cycle(n,su={},o={}){const R=o.R||(o.g?46:32),P=[...Array(n)].map((_,i)=>{const a=-Math.PI/2+(o.rot||0)+i*2*Math.PI/n;return[R*Math.cos(a),R*Math.sin(a),a]});let s='',b=[-R,-R,R,R];const ext=(x,y)=>{b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)]};
P.forEach((p,i)=>{const q=P[(i+1)%n],h=o.g?13:0,d=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/d,(q[1]-p[1])/d];const hz=o.g&&Math.abs(u[1])<.2,e1=hz?(u[0]>0?lw(sub(o.g[i]))-2:9):h,e2=hz?(u[0]>0?9:lw(sub(o.g[(i+1)%n]))-2):h;s+=B(p[0]+u[0]*e1,p[1]+u[1]*e1,q[0]-u[0]*e2,q[1]-u[1]*e2);if((o.dbl||[]).includes(i+1)){const k=.82;s+=`<path class="k" d="M${(p[0]*k+(q[0]-p[0])*.06).toFixed(1)} ${(p[1]*k+(q[1]-p[1])*.06).toFixed(1)}L${(q[0]*k-(q[0]-p[0])*.06).toFixed(1)} ${(q[1]*k-(q[1]-p[1])*.06).toFixed(1)}"/>`}});
if(o.rond)s+=`<circle class="k" cx="0" cy="0" r="${R*.58}"/>`;
P.forEach((p,i)=>{if(o.g){const g=sub(o.g[i]);s+=T(p[0]-4.6,p[1]+5,g);ext(p[0]+lw(g),p[1]+9);ext(p[0]-8,p[1]-9)}
const z=su[i+1];if(z){const g=sub(z),c=Math.cos(p[2]),e=Math.sin(p[2]),r0=o.g?14:0,l=o.g?34:24,X=p[0]+c*l,Y=p[1]+e*l;s+=B(p[0]+c*r0,p[1]+e*r0,X,Y);const an=c>.3?'start':c<-.3?'end':'start',xx=an==='start'?(c>.3?X+3:X-4.6):X-3,yy=c>.3||c<-.3?Y+5+e*4:e<0?Y-3:Y+14;s+=T(xx,yy,g,'c2',an);an==='end'?ext(xx-lw(g),yy-12):ext(xx+lw(g),yy-12);ext(xx,yy+4)}
if(o.num){const k=o.g?(R-20)/R:.6;s+=N(p[0]*k,p[1]*k+4,o.num[i],'c1')}});
return svg(b[0],b[1],b[2],b[3],s,o.alt||'Formule d’un cycle à '+n+' atomes de carbone')}
// Rangée de formules légendées
const rang=(...a)=>'<div class="duo">'+a.map(([s,t])=>`<div>${s}<p class="cap">${t}</p></div>`).join('')+'</div>';
// Noyaux accolés : liste de centres en pas de réseau hexagonal
function noyaux(C,alt){const R=28,P=C.map(([a,b])=>[(a+b/2)*R*Math.sqrt(3),-b*R*1.5]);let s='';for(const[x,y]of P){s+=`<path class="k" d="M${[...Array(6)].map((_,i)=>{const t=Math.PI/6+i*Math.PI/3;return(x+R*Math.cos(t)).toFixed(1)+' '+(y+R*Math.sin(t)).toFixed(1)}).join('L')}z"/><circle class="k" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R*.56}"/>`}
const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return svg(Math.min(...X)-R,Math.min(...Y)-R,Math.max(...X)+R,Math.max(...Y)+R,s,alt)}
// Réaction : formules dessinées, textes ('+ 3 H₂'), flèche {f:'Pt'} ou {f:'',r:1} (réversible), légende sous une formule [svg,'nom']
// Tout est aligné sur la chaîne principale ; la réaction passe à la ligne sur un petit écran
function reac(...a){const fw=z=>Math.round(Math.max(56,lw(z.f)*.8+16)),asc=g=>-g.match(/viewBox="\S+ (\S+)/)[1]-(/aria-label="Formule semi/.test(g)?5:0);
const it=a.map(z=>{if(z.f!==undefined){const w=fw(z);return{w:w+20,g:svg(0,-18,w,z.b?18:8,N(w/2,-7,z.f)+(z.b?N(w/2,16,z.b):'')+(z.r?`<path class="k" d="M0 -2H${w}l-8 -4M${w} 3H0l8 4"/>`:`<path class="k" d="M0 0H${w}M${w-8} -4L${w} 0L${w-8} 4"/>`),'donne')}}
if(typeof z==='string'&&!z.startsWith('<svg'))return{t:z};const[g,l]=Array.isArray(z)?z:[z],w=+g.match(/max-width:(\d+)px/)[1];return{g,l,w:Math.max(w,l?Math.round(l.length*7.4):0)}});
const A=Math.max(12,...it.filter(z=>z.g).map(z=>asc(z.g)));
return '<div class="scroll" tabindex="0"><div style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:safe center;gap:4px 10px;padding-bottom:6px">'+((H)=>it.length>2&&it[it.length-1].t?H.slice(0,-2).join('')+`<div style="flex:none;display:flex;align-items:flex-start;gap:10px">${H.slice(-2).join('')}</div>`:H.join(''))(it.map(z=>z.t?`<b style="flex:none;white-space:nowrap;line-height:24px;padding-top:${A-12}px">${z.t}</b>`:`<div style="flex:none;width:${z.w}px;padding-top:${Math.round(A-asc(z.g))}px">${z.g.replace('max-width','margin:0 auto;max-width')}${z.l?`<p class="cap" style="white-space:nowrap;margin-top:0">${z.l}</p>`:''}</div>`))+'</div></div>'}
module.exports={noyaux,reac,sub,chaine,cycle,rang,svg,T,N,B,lw};

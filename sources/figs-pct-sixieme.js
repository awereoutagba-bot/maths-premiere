const {F}=require('./lib.js');
const G={},{sin,cos,PI:π}=Math;
const duo=(...a)=>'<div class="duo">'+a.map(([s,t])=>`<div>${s}<p class="cap">${t}</p></div>`).join('')+'</div>';
const verre=[['s',0,0,0,3,'k'],['s',0,0,2.4,0,'k'],['s',2.4,0,2.4,3,'k']];
G.solides=duo([F({x:[-.3,2.7],y:[-.3,3.2],u:50,alt:'Un caillou posé au fond d’un verre garde sa forme',items:[...verre,['poly',[[.55,.02],[1.5,.02],[1.8,.5],[1.45,1],[.8,.95],[.4,.5]],'a c1']]}),'Solide compact : il garde sa forme'],
[F({x:[-.3,2.7],y:[-.3,3.2],u:50,alt:'De la farine s’étale et prend la forme du fond du verre',items:[...verre,['poly',[[.03,.02],[2.37,.02],[2.37,.85],[1.2,1.25],[.03,.85]],'a c1'],...[[.4,.4],[.9,.7],[1.4,.35],[1.9,.6],[1.2,.95],[.6,.75],[2.1,.3],[1.1,.25]].map(p=>['c',...p,.03,'th'])]}),'Solide divisé : il prend la forme du verre']);
// Verre penché d'un angle t autour de son coin, rempli jusqu'à la hauteur h (surface horizontale)
const tourne=(P,t)=>P.map(([x,y])=>[x*cos(t)-y*sin(t),x*sin(t)+y*cos(t)]);
const eau=(t,h)=>{const V=tourne([[0,0],[2,0],[2,3],[0,3]],t);let o=[];for(let i=0;i<4;i++){const a=V[i],b=V[(i+1)%4],A=a[1]<=h,B=b[1]<=h;if(A)o.push(a);if(A!==B){const k=(h-a[1])/(b[1]-a[1]);o.push([a[0]+k*(b[0]-a[0]),h])}}return o};
const recip=(t,h,mode,alt)=>{const V=tourne([[0,3],[0,0],[2,0],[2,3]],t),E=eau(t,h).filter(p=>Math.abs(p[1]-h)<1e-6).sort((a,b)=>a[0]-b[0]);
return F({x:[-1.9,2.7],y:[-.35,3.6],u:44,alt,items:[...(mode?[['poly',eau(t,h),'a c1'],['s',...E[0],...E[1],'c2 fat']]:[]),...[0,1,2].map(i=>['s',...V[i],...V[i+1],'k']),['s',-1.8,-.05,2.6,-.05,'th'],...(mode===1?[]:[['p',...E[0],'']])]})};
G.surface=duo([recip(0,1.7,1,'Verre droit, surface de l’eau horizontale'),'Verre droit'],[recip(.45,1.6,1,'Verre penché, surface de l’eau toujours horizontale'),'Verre penché : la surface (en rouge) reste horizontale']);
const ex=m=>duo([recip(0,1.2,m,'Récipient droit'),'Récipient 1'],[recip(.35,1.5,m,'Récipient un peu penché'),'Récipient 2'],[recip(.65,1.4,m,'Récipient très penché'),'Récipient 3']);
G.surfex=ex(0);G.surfexc=ex(2);
const ser=(p,alt,f)=>F({x:[-.8,6.4],y:[-.6,2],u:40,alt,items:[['poly',[[0,.02],[p,.02],[p,1.18],[0,1.18]],'a c1'],['s',0,0,4,0,'k'],['s',0,1.2,4,1.2,'k'],['s',0,0,0,.42,'k'],['s',0,.78,0,1.2,'k'],['s',-.45,.42,0,.42,'k'],['s',-.45,.78,0,.78,'k'],['s',-.5,.3,-.5,.9,'c3 fat'],['s',p,.03,p,1.17,'k fat'],['s',p,.6,p+2,.6,'k'],['s',p+2,.2,p+2,1,'k'],['t',p/2,.5,'air','c1'],...f]});
G.seringue=duo([ser(3.4,'Seringue bouchée, piston au départ',[]),'Départ : l’air occupe sa place'],[ser(1.8,'On pousse le piston, l’air occupe moins de place',[['v',5.4,.6,4.1,.6,'c2 fat'],['t',4.9,1.35,'on pousse','c2']]),'On pousse : l’air est compressible'],[ser(3.4,'On lâche le piston, il revient',[['v',1.9,1.6,3.3,1.6,'c2 fat'],['t',4.3,1.52,'il revient','c2']]),'On lâche : l’air est élastique']);
// Arc avec pointe de flèche
const arc=(x1,x2,y0,h)=>{const f=x=>y0+h*(1-((2*x-x1-x2)/(x2-x1))**2),a=Math.min(x1,x2),b=Math.max(x1,x2),z=x2-(x2-x1)*.09;return[['f',f,a,b,h>0?'c1':'c2'],['v',z,f(z),x2,y0,h>0?'c1':'c2']]};
const bte=(x,t)=>[['poly',[[x-1.05,1.5],[x+1.05,1.5],[x+1.05,2.5],[x-1.05,2.5]],'a c1'],['t',x,1.9,t]];
const et=(L,alt)=>`<div class="scroll large" tabindex="0">${F({x:[-.2,10.8],y:[-.2,4.2],u:56,alt,items:[...bte(1.1,'Solide'),...bte(5.3,'Liquide'),...bte(9.5,'Gaz'),...arc(1.4,4.9,2.6,.8),...arc(5.7,9.2,2.6,.8),...arc(4.9,1.4,1.4,-.8),...arc(9.2,5.7,1.4,-.8),['t',3.15,3.6,L[0],'c1'],['t',7.45,3.6,L[1],'c1'],['t',3.15,.2,L[2],'c2'],['t',7.45,.2,L[3],'c2']]})}</div>`;
G.etats=et(['fusion','vaporisation','solidification','liquéfaction (condensation)'],'Schéma des changements d’état entre solide, liquide et gaz');
G.etatsex=et(['1','2','3','4'],'Schéma des changements d’état avec les numéros 1 à 4');
const bul=(x,y,r)=>['c',x,y,r,'c1'];
G.evapeb=duo([F({x:[-.3,2.9],y:[-1.2,4],u:46,alt:'Gobelet : le niveau de l’eau a baissé sous le trait',items:[...verre,['poly',[[.03,.02],[2.37,.02],[2.37,1.4],[.03,1.4]],'a c1'],['s',0,2.3,2.4,2.3,'d'],['t',1.2,2.45,'niveau de départ','n'],['v',.7,1.55,.7,2.1,'c2'],['v',1.7,1.55,1.7,2.1,'c2'],['t',1.2,-.6,'pas de bulles']]}),'Évaporation'],
[F({x:[-.6,3],y:[-1.2,4],u:46,alt:'Marmite sur le feu : l’eau bout avec des bulles',items:[...verre,['poly',[[.03,.02],[2.37,.02],[2.37,1.8],[.03,1.8]],'a c1'],bul(.5,.4,.1),bul(1,.9,.14),bul(1.6,.5,.12),bul(1.9,1.2,.16),bul(.7,1.4,.16),bul(1.35,1.45,.12),['v',.7,2,.7,3.2,'c2'],['v',1.7,2,1.7,3.2,'c2'],['t',1.2,3.5,'vapeur d’eau','c2'],...[.4,1.2,2].map(x=>['poly',[[x-.2,-.75],[x+.2,-.75],[x,-.15]],'c3'])]}),'Ébullition']);
const nuage=(x,y)=>[['poly',Array.from({length:60},(_,i)=>{const a=i*π/30,r=1+.09*cos(7*a);return[x+1.25*r*cos(a),y+.5*r*sin(a)]}),'a c1']];
G.cycle=`<div class="scroll large" tabindex="0">${F({x:[-.2,11.4],y:[-.7,6.4],u:54,alt:'Cycle de l’eau : évaporation de la mer, condensation en nuages, pluie, retour vers la mer',items:[
['c',1,5.6,.42,'c3'],...Array.from({length:8},(_,i)=>{const a=i*π/4;return['s',1+.58*cos(a),5.6+.58*sin(a),1+.8*cos(a),5.6+.8*sin(a),'c3']}),['t',2.35,5.5,'soleil','c3'],
['poly',[[0,-.5],[4.6,-.5],[4.6,.6],[0,.6]],'a c1'],['t',2.2,-.05,'mer et rivières','c1'],
['poly',[[4.6,-.5],[11.2,-.5],[11.2,1.7],[9.6,1.9],[7,1.1],[4.6,.6]],'k'],['t',8.6,.2,'terre'],
['v',1.4,.9,1.4,3.6,'c2'],['v',2.2,.9,2.2,3.6,'c2'],['t',2.45,2.2,'1. évaporation','c2','start'],
...nuage(4.4,4.7),...nuage(8.9,4.7),['t',4.4,5.6,'3. condensation : nuages'],['v',5.9,4.7,7.4,4.7,'k'],['t',6.65,4.95,'vent','n'],['t',.4,4,'2. montée de la vapeur','c2','start'],
...[8.1,8.6,9.1,9.6].map(x=>['s',x,3.9,x-.25,2.4,'c1']),['t',9.95,3.1,'4. pluie','c1','start'],
['v',7.4,1.5,5,.85,'c1'],['t',6,1.75,'5. retour','c1']]})}</div>`;
// Électricité : éléments dessinés sur un fil horizontal ou vertical
const S=(k,...P)=>P.slice(1).map((q,i)=>['s',...P[i],...q,k]);
const lampe=(x,y,n,c='k')=>[['c',x,y,.34,c],['s',x-.24,y-.24,x+.24,y+.24,c],['s',x-.24,y+.24,x+.24,y-.24,c],...(n?[['t',x,y+.55,n,c]]:[])];
const pile=(x,y,n)=>[['s',x-.14,y-.5,x-.14,y+.5,'c1'],['s',x+.14,y-.26,x+.14,y+.26,'c1 fat'],['t',x-.35,y+.55,'−','c1'],['t',x+.35,y+.55,'+','c1'],...(n?[['t',x,y-.95,n,'c1']]:[])];
const inter=(x,y,ferme)=>[['p',x-.35,y,''],['p',x+.35,y,''],['s',x-.35,y,...(ferme?[x+.35,y]:[x+.25,y+.45]),'k fat']];
const cir=(alt,items,x=[-.6,6.6],y=[-1.2,4.2],u=48)=>F({x,y,u,alt,items});
G.symboles=cir('Symboles de la pile, de la lampe, de l’interrupteur et du fil',[...S('k',[0,2],[1.1,2]),...pile(1.25,2),...S('k',[1.4,2],[2.5,2]),['t',1.25,.6,'pile'],...S('k',[3.2,2],[3.86,2]),...lampe(4.2,2),...S('k',[4.54,2],[5.2,2]),['t',4.2,.6,'lampe'],...S('k',[6,2],[6.65,2]),...inter(7,2),...S('k',[7.35,2],[8,2]),['t',7,.6,'interrupteur'],...S('k',[8.8,2],[10.6,2]),['t',9.7,.6,'fil']],[-.3,11],[0,3.4],44);
const simple=(alt,ferme)=>cir(alt,[...S('k',[0,0],[0,3],[2.66,3]),...lampe(3,3,'lampe'),...S('k',[3.34,3],[6,3],[6,0],[4.35,0]),...inter(4,0,ferme),...S('k',[3.65,0],[2.14,0]),...pile(2,0,'pile'),...S('k',[1.86,0],[0,0])]);
G.circ=duo([simple('Interrupteur ouvert : la lampe est éteinte',false),'Ouvert : le courant ne passe pas'],[simple('Interrupteur fermé : la lampe brille',true),'Fermé : la lampe brille']);
const deux=(t,a,b)=>cir(t,[...S('k',[0,0],[0,3],[1.56,3]),...lampe(1.9,3,a),...S('k',[2.24,3],[3.76,3]),...lampe(4.1,3,b),...S('k',[4.44,3],[6,3],[6,0],[3.14,0]),...pile(3,0),...S('k',[2.86,0],[0,0])]);
const der=cir('Deux lampes en dérivation aux bornes de la pile',[...S('k',[0,0],[0,3.4],[2.66,3.4]),...lampe(3,3.4,'L1'),...S('k',[3.34,3.4],[6,3.4],[6,0],[3.14,0]),...pile(3,0),...S('k',[2.86,0],[0,0]),...S('k',[0,1.7],[2.66,1.7]),...lampe(3,1.7,'L2'),...S('k',[3.34,1.7],[6,1.7]),['p',0,1.7,''],['p',6,1.7,'']],[-.6,6.6],[-1.2,4.4]);

G.serder=duo([deux('Deux lampes l’une à la suite de l’autre','L1','L2'),'Circuit A : série'],[der,'Circuit B : dérivation']);
G.deriv=der.replace(/viewBox="([^"]*)" style="max-width:(\d+)px"/,(m,v,w)=>`viewBox="${v}" style="max-width:${Math.round(w*1.3)}px;width:100%"`);
G.serie=deux('Deux lampes en série, une seule boucle','L1','L2').replace(/viewBox="([^"]*)" style="max-width:(\d+)px"/,(m,v,w)=>`viewBox="${v}" style="max-width:${Math.round(w*1.3)}px;width:100%"`);
G.ccircuit=cir('La lampe L1 est court-circuitée par un fil : elle s’éteint',[...S('k',[0,0],[0,3],[1.56,3]),...lampe(1.9,3,null,'th'),['t',1.9,2.4,'L1 éteinte','c2'],...S('c2 fat',[1,3],[1,4],[2.8,4],[2.8,3]),['t',1.9,4.25,'fil ajouté','c2'],['p',1,3,''],['p',2.8,3,''],...S('k',[2.24,3],[3.76,3]),...lampe(4.1,3,'L2'),...S('k',[4.44,3],[6,3],[6,0],[3.14,0]),...pile(3,0),...S('k',[2.86,0],[0,0])],[-.6,6.6],[-1.2,4.8]);
G.test=cir('Montage pour tester un objet placé entre les points A et B',[...S('k',[0,0],[0,3],[2.66,3]),...lampe(3,3,'lampe témoin'),...S('k',[3.34,3],[6,3],[6,0],[5,0]),['p',5,0,'B',0,18,'hot'],['p',3.6,0,'A',0,18,'hot'],['poly',[[3.6,-.14],[5,-.14],[5,.14],[3.6,.14]],'a c2'],['t',4.3,.35,'objet testé','c2'],...S('k',[3.6,0],[2.14,0]),...pile(2,0),...S('k',[1.86,0],[0,0])]);
const enser=(n)=>cir(n,[...S('k',[0,1],[1,1]),...pile(1.15,1,'1,5 V'),...S('k',[1.3,1],[2.7,1]),...pile(2.85,1,'1,5 V'),...S('k',[3,1],[4,1]),['p',0,1,''],['p',4,1,''],['t',2,2.1,'3 V','c2']],[-.3,4.3],[-.3,2.5]);
G.piles=duo([enser('Deux piles en série : le + de l’une relié au − de l’autre'),'En série : 1,5 V + 1,5 V = 3 V']);
// Éprouvette graduée de 0 à 100 mL, niveau v
const epr=(v,alt,solide)=>{const h=x=>x/100*3;return F({x:[-1.2,2.4],y:[-.5,4.2],u:46,alt,items:[['poly',[[0,0],[1,0],[1,h(v)],[0,h(v)]],'a c1'],...(solide?[['poly',[[.2,.05],[.75,.05],[.85,.4],[.45,.6],[.15,.35]],'a c3']]:[]),...S('k',[0,3.5],[0,0],[1,0],[1,3.5]),...Array.from({length:11},(_,i)=>['s',1,h(i*10),i%5?.82:.7,h(i*10),'th']),...[0,50,100].map(x=>['t',-.15,h(x)-.08,String(x),'n','end']),['t',.5,3.75,'mL','n'],['s',-.05,h(v),1.5,h(v),'d'],['t',1.6,h(v)-.08,v+' mL','c2','start']]})};
G.eprouv=epr(60,'Éprouvette graduée contenant 60 mL d’eau');
G.deplace=duo([epr(50,'Éprouvette avec 50 mL d’eau avant de plonger le caillou'),'Avant : V1 = 50 mL'],[epr(70,'Le caillou plongé fait monter l’eau à 70 mL',true),'Après : V2 = 70 mL']);
const balance=cir('Balance Roberval en équilibre : l’objet d’un côté, les masses marquées de l’autre',[...S('k fat',[1,2],[5,2]),['poly',[[2.6,0],[3.4,0],[3,2]],'a c1'],...S('k',[.3,2.4],[1.7,2.4]),...S('k',[4.3,2.4],[5.7,2.4]),...S('k',[1,2],[1,2.4]),...S('k',[5,2],[5,2.4]),['poly',[[.6,2.45],[1.4,2.45],[1.4,3.1],[.6,3.1]],'a c3'],['t',1,3.3,'objet'],['poly',[[4.5,2.45],[5,2.45],[5,3],[4.5,3]],'a c2'],['poly',[[5.1,2.45],[5.45,2.45],[5.45,2.8],[5.1,2.8]],'a c2'],['t',5,3.3,'masses marquées']],[-.2,6.2],[-.3,3.8]);
G.balance=balance;
const th=(t,n)=>{const h=x=>.6+(x+10)/120*3;return F({x:[-1.4,1.8],y:[-.4,4.2],u:40,alt:'Thermomètre indiquant '+t+' °C',items:[['poly',[[-.08,.3],[.08,.3],[.08,h(t)],[-.08,h(t)]],'a c2'],['s',-.08,.4,-.08,h(t),'c2 fat'],...S('k',[-.14,.4],[-.14,3.8],[.14,3.8],[.14,.4]),['c',0,.25,.24,'c2'],['p',0,.25,'','','','hot'],...[0,37,100].flatMap(x=>[['s',.14,h(x),.4,h(x),'th'],['t',.5,h(x)-.08,x+' °C','n','start']]),['t',0,3.95,n,'n']]})};
G.thermo=th(37,'corps humain : 37 °C');
// Combustion
const flamme=(x,y,k)=>['poly',[[x,y+.8],[x+.2,y+.35],[x+.12,y+.05],[x-.12,y+.05],[x-.2,y+.35]],'a '+k];
const bocal=[...S('k',[0,0],[0,3],[.3,3.4],[2.3,3.4],[2.6,3],[2.6,0]),['s',-.6,0,3.2,0,'th']];
const bougie=(f)=>[['poly',[[1.1,0],[1.5,0],[1.5,1.3],[1.1,1.3]],'a c1'],['s',1.3,1.3,1.3,1.45,'k'],...(f?[flamme(1.3,1.45,'c3')]:[])];
const bt=(f,alt,extra=[])=>F({x:[-.8,3.4],y:[-.4,3.8],u:46,alt,items:[...bougie(f),...bocal,...extra]});
G.bougie=duo([bt(true,'Bougie allumée sous un bocal'),'La flamme brûle'],[bt(false,'La bougie s’est éteinte sous le bocal',[['t',1.3,2.3,'plus de dioxygène','c2']]),'La flamme s’éteint']);
const bec=(liq,k,alt,t)=>F({x:[-.3,2.9],y:[-.4,3.4],u:44,alt,items:[['poly',[[.03,.02],[2.37,.02],[2.37,1.3],[.03,1.3]],'a '+k],...verre,...liq,['t',1.2,.5,t,'n']]});
G.chaux=duo([bec([],'c1','Eau de chaux limpide','limpide'),'Avant : eau de chaux limpide'],[bec([...[[.3,.3],[.8,1],[1.5,.25],[2,.9],[1.1,1.1],[.5,.8],[1.8,.4]].map(p=>['c',...p,.05,'th'])],'c3','Eau de chaux troublée','troublée'),'Après : elle se trouble (dioxyde de carbone)']);
G.permang=duo([bec([],'c2','Solution violette de permanganate de potassium','violet'),'Avant : solution violette'],[bec([],'c1','Solution décolorée','incolore'),'Après : elle se décolore (dioxyde de soufre)']);
G.trifeu=F({x:[-1.6,7.6],y:[-.8,4.6],u:52,alt:'Triangle du feu : combustible, comburant et source de chaleur',items:[['poly',[[1,0],[5,0],[3,3.4]],'a c2'],flamme(3,.9,'c3'),['t',3,3.75,'source de chaleur','c2'],['t',1,-.5,'combustible','c1'],['t',5,-.5,'comburant (dioxygène)','c1']]});
G.permang=G.permang.replace('class="a c2"','class="a c2" style="fill:#c9a6e8;stroke:#6a1b9a"');
module.exports=G;

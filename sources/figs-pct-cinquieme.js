const {F}=require('./lib.js'),S6=require('./figs-pct-sixieme.js');
const G={deplace:S6.deplace,seringue:S6.seringue,eprouv:S6.eprouv,chaux:S6.chaux};
const S=(k,...P)=>P.slice(1).map((q,i)=>['s',...P[i],...q,k]);
const lampe=(x,y,n)=>[['c',x,y,.34,'k'],['s',x-.24,y-.24,x+.24,y+.24,'k'],['s',x-.24,y+.24,x+.24,y-.24,'k'],...(n?[['t',x,y+.55,n,'k']]:[])];
const pile=(x,y)=>[['s',x-.14,y-.5,x-.14,y+.5,'c1'],['s',x+.14,y-.26,x+.14,y+.26,'c1 fat'],['t',x-.35,y+.55,'−','c1'],['t',x+.35,y+.55,'+','c1']];
const app=(x,y,l)=>[['c',x,y,.36,'c2'],['t',x,y-.1,l,'c2']];
const cir=(alt,items,x=[-.7,7],y=[-1.2,4.4],u=56)=>F({x,y,u,alt,items});
// circuit avec ampèremètre en série
G.ampere=cir('Ampèremètre branché en série avec la lampe : le courant sort de la borne + et revient à la borne −',[...S('k',[0,0],[0,3],[1.64,3]),...app(2,3,'A'),...S('k',[2.36,3],[3.86,3]),...lampe(4.2,3,'L'),...S('k',[4.54,3],[6,3],[6,0],[3.14,0]),...pile(3,0),...S('k',[2.86,0],[0,0]),['v',4,0,5.2,0,'c2 fat'],['t',4.8,.3,'I','c2'],['v',6,2.1,6,.9,'c2 fat']]);
// voltmètre en dérivation aux bornes de la lampe
G.volt=cir('Voltmètre branché en dérivation aux bornes de la lampe',[...S('k',[0,0],[0,2],[2.66,2]),...lampe(3,2),['t',3,1.35,'lampe','n'],...S('k',[3.34,2],[6,2],[6,0],[3.14,0]),...pile(3,0),...S('k',[2.86,0],[0,0]),...S('c2',[1.8,2],[1.8,3.6],[2.64,3.6]),...app(3,3.6,'V'),...S('c2',[3.36,3.6],[4.2,3.6],[4.2,2]),['p',1.8,2,''],['p',4.2,2,'']]);
G.serie=cir('Circuit série : ampèremètre et deux lampes dans la même boucle',[...S('k',[0,0],[0,3],[1.06,3]),...lampe(1.4,3,'L1'),...S('k',[1.74,3],[2.64,3]),...app(3,3,'A'),...S('k',[3.36,3],[4.26,3]),...lampe(4.6,3,'L2'),...S('k',[4.94,3],[6,3],[6,0],[3.14,0]),...pile(3,0),...S('k',[2.86,0],[0,0]),['t',3,2.2,'I est le même partout','c2']]);
G.deriv=cir('Circuit avec dérivation : le courant I se partage en I1 et I2',[...S('k',[0,0],[0,3.4],[2.66,3.4]),...lampe(3,3.4,'L1'),...S('k',[3.34,3.4],[6,3.4],[6,0],[3.14,0]),...pile(3,0),...S('k',[2.86,0],[0,0]),...S('k',[0,1.7],[2.66,1.7]),...lampe(3,1.7,'L2'),...S('k',[3.34,1.7],[6,1.7]),['p',0,1.7,''],['p',6,1.7,''],['v',4,0,5.2,0,'c2 fat'],['t',4.6,.3,'I','c2'],['v',4,3.4,5.2,3.4,'c2 fat'],['t',4.6,3.7,'I1','c2'],['v',4,1.7,5.2,1.7,'c2 fat'],['t',4.6,2,'I2','c2']]);
// masse volumique
const verre=[...S('k',[0,3],[0,0],[2.4,0],[2.4,3])];
G.air=F({x:[-.6,8.4],y:[-.9,3.6],u:44,alt:'Un ballon gonflé pèse 2,5 g de plus avant qu’on en retire un litre d’air : il reste 1,3 g sur les 2,5 g',items:[['c',1.4,1.8,1.1,'c1'],['t',1.4,1.7,'ballon','n'],['t',1.4,-.3,'avant : 2,5 g','c1'],['v',3,1.8,4.6,1.8,'c2 fat'],['t',3.8,2.2,'−1 L d’air','c2'],['c',6,1.6,.8,'c1'],['t',6,1.5,'ballon','n'],['t',6,-.3,'après : 1,3 g','c1']]});
G.manometre=F({x:[-1,5],y:[-.6,4.6],u:44,alt:'Manomètre à eau en U relié à une seringue : le niveau monte d’un côté quand on pousse le piston',items:[['poly',[[.02,.02],[2.18,.02],[2.18,2.9],[1.82,2.9],[1.82,.38],[.38,.38],[.38,1.7],[.02,1.7]],'a c1'],...S('k',[0,3.8],[0,0],[2.2,0],[2.2,3.8]),...S('k',[.4,3.8],[.4,.4],[1.8,.4],[1.8,3.8]),['s',-.4,1.7,2.6,1.7,'d'],['s',-.4,2.9,2.6,2.9,'d'],['v',3,1.7,3,2.9,'c2'],['v',3,2.9,3,1.7,'c2'],['t',3.2,2.2,'h','c2','start'],['t',.2,4.1,'gaz','c2'],['t',2,4.1,'air','n']]});
// molécules : boules
const at=(x,y,r,l,k)=>[['c',x,y,r,k],['t',x,y-.1,l,k]];
G.molecules=F({x:[-.6,8.8],y:[-.7,2],u:76,alt:'Modèles des molécules de dihydrogène, d’eau et de dioxyde de carbone',items:[...at(.3,1,.35,'H','c1'),...at(.95,1,.35,'H','c1'),['t',.6,-.3,'H₂','n'],...at(3.6,1.15,.5,'O','c2'),...at(3,.65,.35,'H','c1'),...at(4.2,.65,.35,'H','c1'),['t',3.6,-.3,'H₂O','n'],...at(6.6,1,.42,'O','c2'),...at(7.35,1,.45,'C','k'),...at(8.1,1,.42,'O','c2'),['t',7.35,-.3,'CO₂','n']]});


// filtre artisanal : bouteille renversée
const couche=(y1,y2,k,n)=>[['poly',[[.6,y1],[3.4,y1],[3.4,y2],[.6,y2]],k],['t',3.7,(y1+y2)/2-.1,n,'k','start']];
G.filtre=F({x:[-.2,7.4],y:[-2.2,5.4],u:50,alt:'Filtre artisanal dans une bouteille renversée : de haut en bas graviers, sable, charbon de bois pilé, coton et papier filtre',items:[...couche(3.2,4,'a c2','graviers'),...couche(2.4,3.2,'a c3','sable'),...couche(1.6,2.4,'a c1','charbon pilé'),...couche(.9,1.6,'a c2','coton et papier'),...S('k',[.6,4.6],[.6,.9],[1.7,0],[1.7,-.4]),...S('k',[3.4,4.6],[3.4,.9],[2.3,0],[2.3,-.4]),['t',2,4.8,'eau sale','c2'],...S('k',[.9,-.8],[.9,-2],[3.1,-2],[3.1,-.8]),['t',2,-1.6,'eau claire','c1']]});
G.bilame=F({x:[-.4,8.4],y:[-1,2.6],u:50,alt:'Bilame : deux lames soudées, droites à froid, courbées à chaud car le cuivre se dilate plus que l’acier',items:[...S('c2 fat',[0,1.2],[3,1.2]),...S('k fat',[0,1],[3,1]),['t',1.5,1.45,'cuivre','c2'],['t',1.5,.5,'acier','k'],['t',1.5,-.6,'à froid : droit','n'],...S('c2 fat',[4.8,1.2],[5.8,1.22],[6.8,1.0],[7.7,.55]),...S('k fat',[4.8,1],[5.8,1.02],[6.75,.82],[7.6,.38]),['t',6.3,1.6,'le cuivre s’allonge plus','c2'],['t',6.2,-.6,'à chaud : courbé','c2']]});
// va-et-vient : pile, deux inverseurs, lampe
const va=(haut1,haut2)=>[...S('k',[0,0],[0,2],[1,2]),['p',1,2,''],['p',2.2,2.7,''],['p',2.2,1.3,''],['s',1,2,2.2,haut1?2.7:1.3,'c2 fat'],...S('k',[2.2,2.7],[4.8,2.7]),...S('k',[2.2,1.3],[4.8,1.3]),['p',4.8,2.7,''],['p',4.8,1.3,''],['p',6,2,''],['s',6,2,4.8,haut2?2.7:1.3,'c2 fat'],...S('k',[6,2],[7,2],[7,0],[5.34,0]),...lampe(5,0),...S('k',[4.66,0],[2.14,0]),...pile(2,0),...S('k',[1.86,0],[0,0]),['t',1.6,3.2,'A','c2'],['t',5.4,3.2,'B','c2']];
G.vaet=F({x:[-.6,7.6],y:[-1,3.8],u:50,alt:'Va-et-vient : deux interrupteurs A et B reliés par deux fils, en position de circuit fermé, la lampe est allumée',items:va(true,true)});
G.vaetoff=F({x:[-.6,7.6],y:[-1,3.8],u:50,alt:'Va-et-vient : les deux interrupteurs ne sont pas sur le même fil, le circuit est ouvert, la lampe est éteinte',items:va(true,false)});
module.exports=G;

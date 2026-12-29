// lit les scripts @video -> plan.json (sections, étapes) + phrases.json. node videos/parse.js
// Une étape : ce qu'on voit || ce qu'on dit || pause en secondes (facultative). %fig figure fixe, %anim figure animée.
const fs=require('fs'),cr=require('crypto'),R=__dirname+'/../';global.window={};require(R+'web/programme.js');const P=window.PROG,deux=n=>String(n).padStart(2,'0');
const plan=[],ph={};const id=t=>{const k=cr.createHash('md5').update(t).digest('hex').slice(0,12);ph[k]=t;return k};
for(const c in P)P[c].ch.forEach((ch,i)=>{const p=P[c],n=i+1;if(p.pret&&!p.pret.includes(n))return;const s=fs.readFileSync(`${R}src/${c}/${deux(n)}.md`,'utf8').split(/^@video\s*$/m)[1];if(!s)return console.log('sans vidéo',c,n);
const S=[];for(const l of s.split('\n')){if(!l.trim())continue;let m;if(m=l.match(/^#(\*?) (.*)$/)){S.push({t:m[2],x:!!m[1],e:[]});continue}const k=l.split(' || ');if(k.length<2||k.length>3)console.log('ligne',c,n,l);S.at(-1).e.push({m:k[0],d:k[1],k:id(k[1]),...(k[2]?{p:+k[2]}:{})})}
const phy=p.phys&&n<=p.phys,te=p.tech&&n>p.tech,cl=p.phys?`${te?'Technologie':phy?'Physique':'Chimie'}, ${p.nom}`:p.nom,num=p.phys?`leçon ${te?n-p.tech:phy?n:n-p.phys}`:`chapitre ${n}`,intro=`${cl.replace('CD','C D')}. ${num[0].toUpperCase()+num.slice(1)} : ${ch[0]}.`;plan.push({c,n,cl,num,mat:te?'technologie':p.phys?'physique-chimie':'mathématiques',nom:ch[0],ik:id(intro),id:intro,S})});
fs.writeFileSync(__dirname+'/plan.json',JSON.stringify(plan));fs.writeFileSync(__dirname+'/phrases.json',JSON.stringify(ph));console.log(plan.length,'vidéos',Object.keys(ph).length,'phrases');

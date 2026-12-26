// lit les scripts @video -> plan.json (sections, étapes) + phrases.json
const fs=require('fs'),cr=require('crypto');global.window={};require('/root/m2/web/programme.js');const P=window.PROG,deux=n=>String(n).padStart(2,'0');
const cls={seconde:'Seconde CD',premiere:'Première D',terminale:'Terminale D'};const plan=[],ph={};
const id=t=>{const k=cr.createHash('md5').update(t).digest('hex').slice(0,12);ph[k]=t;return k};
for(const c in P)P[c].ch.forEach((ch,i)=>{const s=fs.readFileSync(`/root/m2/src/${c}/${deux(i+1)}.md`,'utf8').split(/^@video\s*$/m)[1];if(!s)return console.log('sans vidéo',c,i+1);
const S=[];for(const l of s.split('\n')){if(!l.trim())continue;let m;if(m=l.match(/^#(\*?) (.*)$/)){S.push({t:m[2],x:!!m[1],e:[]});continue}const k=l.split(' || ');if(k.length!==2)console.log('ligne',c,i+1,l);S.at(-1).e.push({m:k[0],d:k[1],k:id(k[1])})}
const intro=`${cls[c].replace('CD','C D')}. Chapitre ${i+1} : ${ch[0]}.`;plan.push({c,n:i+1,cl:cls[c],nom:ch[0],ik:id(intro),id:intro,S})});
fs.writeFileSync('plan.json',JSON.stringify(plan));fs.writeFileSync('phrases.json',JSON.stringify(ph));console.log(plan.length,'vidéos',Object.keys(ph).length,'phrases',Object.values(ph).join('').length,'caractères');

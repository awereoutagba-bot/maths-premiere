// Construit le site : node build.js [dossier]
const fs=require('fs'),path=require('path'),L=require('./lib.js'),out=path.resolve(process.argv[2]||'site');
global.window={};require('./web/programme.js');const PROG=window.PROG;
for(const d of['fonts','katex/fonts','img'])fs.mkdirSync(out+'/'+d,{recursive:true});
const js=o=>JSON.stringify(o,null,0).replace(/<\/script/g,'<\\/script'),deux=n=>String(n).padStart(2,'0');
let tot=0;const pret={};
for(const c in PROG){pret[c]=[];if(PROG[c].pret&&!PROG[c].pret.length)continue;const figs=require(`./figs-${c}.js`);
for(const d of['cours','questions'])fs.mkdirSync(`${out}/${d}/${c}`,{recursive:true});
const paquets={};
PROG[c].ch.forEach((_,i)=>{const n=i+1;if(PROG[c].pret&&!PROG[c].pret.includes(n))return;const f=`src/${c}/${deux(n)}.md`;if(!fs.existsSync(f)){console.log('manque',f);return}
const e0=L.errors.length,[a,q]=fs.readFileSync(f,'utf8').split(/^@quiz\s*$/m),b=L.blocks(a,figs),z=L.quiz((q||'').split(/^@video\s*$/m)[0]);
if(z.length<10)L.errors.push('questions '+z.length);
if(!/class="exo (sit|rech|togo|eval)"/.test(b.html))L.errors.push('pas de problème à rédiger');if(!b.html.includes('bx role'))L.errors.push('sans importance');if(!b.html.includes('exo togo'))L.errors.push('sans cas togo');
for(let j=e0;j<L.errors.length;j++)L.errors[j]=c+' '+n+' : '+L.errors[j];
tot+=z.length;pret[c].push(n);
fs.writeFileSync(`${out}/cours/${c}/chapitre-${deux(n)}.js`,`window.COURS['${c}-${n}'] = ${js({html:b.html})};\n`);
(paquets[Math.ceil(n/5)]??=[]).push(`window.QUESTIONS['${c}-${n}'] = [\n${z.map(js).join(',\n')}\n];\n`)});
// questions regroupées par 5 leçons (l'aperçu est limité à 512 fichiers)
for(const k in paquets)fs.writeFileSync(`${out}/questions/${c}/paquet-${k}.js`,paquets[k].join(''))}
// textes des vidéos : un fichier par classe, fait avec les NN.js écrits par video.js (NN.js n'est pas publié)
if(fs.existsSync(out+'/videos'))for(const c of fs.readdirSync(out+'/videos')){const d=`${out}/videos/${c}`;if(!fs.statSync(d).isDirectory())continue;const T=fs.readdirSync(d).filter(f=>/^\d+\.js$/.test(f)).sort();if(T.length)fs.writeFileSync(d+'/textes.js',T.map(f=>fs.readFileSync(`${d}/${f}`,'utf8')).join(''))}
for(const f of['index.html','style.css','app.js','programme.js','a-propos.js','README.md','.nojekyll'])if(fs.existsSync('web/'+f))fs.copyFileSync('web/'+f,out+'/'+f);
const nm='node_modules/';for(const w of[700,800])fs.copyFileSync(`${nm}@fontsource/montserrat/files/montserrat-latin-${w}-normal.woff2`,`${out}/fonts/montserrat-latin-${w}-normal.woff2`);
for(const w of[400,700])fs.copyFileSync(`${nm}@fontsource/source-sans-3/files/source-sans-3-latin-${w}-normal.woff2`,`${out}/fonts/source-sans-3-latin-${w}-normal.woff2`);
let c=fs.readFileSync(nm+'katex/dist/katex.min.css','utf8').replace(/,url\([^)]*\.(woff|ttf)\) format\("[a-z]+"\)/g,'');fs.writeFileSync(out+'/katex/katex.min.css',c);
for(const f of fs.readdirSync(nm+'katex/dist/fonts'))if(f.endsWith('.woff2'))fs.copyFileSync(nm+'katex/dist/fonts/'+f,out+'/katex/fonts/'+f);
for(const f of fs.readdirSync('web'))if(/\.(png|svg|jpg)$/.test(f))fs.copyFileSync('web/'+f,out+'/img/'+f);
// Style autonome pour la copie d'examen à télécharger : polices de formules incluses
const garde=/KaTeX_(Main-(Regular|Bold)|Math-Italic|Size[1-4]-Regular|AMS-Regular|Script-Regular|Caligraphic-Regular)/;
const autonome=c.replace(/@font-face\{[^}]*?url\(fonts\/([^)]+)\)[^}]*\}/g,(m,f)=>garde.test(f)?m.replace(`fonts/${f}`,'data:font/woff2;base64,'+fs.readFileSync(nm+'katex/dist/fonts/'+f,'base64')):'');
fs.writeFileSync(out+'/katex/copie.js','window.STYLE_COPIE = '+JSON.stringify(autonome)+';\n');
console.log('chapitres',Object.entries(pret).map(([a,b])=>a+' '+b.length).join(', '),'questions',tot,'erreurs',L.errors.length);L.errors.slice(0,80).forEach(e=>console.log(e))

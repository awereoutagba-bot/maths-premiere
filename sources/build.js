const fs=require('fs'),L=require('./lib.js'),figs=require('./figs.js'),out=process.argv[2]||'..';
for(const d of['','cours','questions','fonts','katex/fonts','img'])fs.mkdirSync(out+'/'+d,{recursive:true});
let tot=0;for(const f of fs.readdirSync('src').sort()){const n=parseInt(f),s=fs.readFileSync('src/'+f,'utf8'),[a,q]=s.split(/^@quiz\s*$/m);const b=L.blocks(a,figs),z=L.quiz(q);tot+=z.length;
const js=o=>JSON.stringify(o,null,0).replace(/<\/script/g,'<\\/script');const N=String(n).padStart(2,'0');
fs.writeFileSync(`${out}/cours/chapitre-${N}.js`,`window.COURS[${n}] = ${js({html:b.html})};\n`);
fs.writeFileSync(`${out}/questions/chapitre-${N}.js`,`window.QUESTIONS[${n}] = [\n${z.map(js).join(',\n')}\n];\n`)}
for(const f of['index.html','style.css','app.js','README.md'])fs.copyFileSync('web/'+f,out+'/'+f);
const nm='node_modules/';for(const w of[700,800])fs.copyFileSync(`${nm}@fontsource/montserrat/files/montserrat-latin-${w}-normal.woff2`,`${out}/fonts/montserrat-latin-${w}-normal.woff2`);
for(const w of[400,700])fs.copyFileSync(`${nm}@fontsource/source-sans-3/files/source-sans-3-latin-${w}-normal.woff2`,`${out}/fonts/source-sans-3-latin-${w}-normal.woff2`);
let c=fs.readFileSync(nm+'katex/dist/katex.min.css','utf8').replace(/,url\([^)]*\.(woff|ttf)\) format\("[a-z]+"\)/g,'');fs.writeFileSync(out+'/katex/katex.min.css',c);
for(const f of fs.readdirSync(nm+'katex/dist/fonts'))if(f.endsWith('.woff2'))fs.copyFileSync(nm+'katex/dist/fonts/'+f,out+'/katex/fonts/'+f);
fs.copyFileSync('web/logo.png',out+'/img/logo.png');
console.log('questions',tot,'erreurs',L.errors.length);L.errors.forEach(e=>console.log(e))

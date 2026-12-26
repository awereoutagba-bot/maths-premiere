// Vidéos du cours : node video.js [dossier du site] [classe-numéro ...]. Demande plan.json et les voix (wav/).
const fs=require('fs'),path=require('path'),{execFileSync:X}=require('child_process'),L=require('./lib.js'),VP=process.env.VP||'/root/vp',out=path.resolve(process.argv[2]),only=process.argv.slice(3),IMG=process.env.IMG;
const nm=path.resolve('node_modules')+'/',SR=24000,FPS=10,deux=n=>String(n).padStart(2,'0');
const kc=fs.readFileSync(nm+'katex/dist/katex.min.css','utf8').replace(/url\(fonts\//g,`url(file://${nm}katex/dist/fonts/`),ff=(a,b,w)=>`@font-face{font-family:"${a}";font-weight:${w};src:url(file://${nm}@fontsource/${b}/files/${b}-latin-${w}-normal.woff2)}`;
const uri=f=>`data:image/${f.endsWith('svg')?'svg+xml':'png'};base64,`+fs.readFileSync('web/'+f,'base64'),logo=uri('logo.png'),drap=uri('drapeau-togo.svg');
const CSS=kc+ff('Montserrat','montserrat',700)+ff('Montserrat','montserrat',800)+ff('Source Sans 3','source-sans-3',400)+ff('Source Sans 3','source-sans-3',700)+fs.readFileSync('fig.css','utf8')+`
:root{--ink:#1b1b33;--line:#dcdcea;--mut:#77778f;--c1:#241f9e;--c2:#c8141e;--c3:#b57a00;--fill:#241f9e22}*{box-sizing:border-box}
body{margin:0;width:1280px;height:720px;overflow:hidden;background:#fff;color:#1b1b33;font:400 34px/1.35 "Source Sans 3"}
.h{height:58px;background:#17126b;color:#fff;display:flex;align-items:center;gap:14px;padding:0 36px;font:700 19px Montserrat}.h img{height:40px}.h span{flex:1}.h i{font-style:normal;color:#f2b233}
.bar{position:absolute;left:0;top:58px;height:6px;background:#f2b233}.fond{position:absolute;left:0;right:0;top:58px;height:6px;background:#e8e8f2}
h1{font:800 38px/1.2 Montserrat;color:#17126b;margin:0;padding:30px 48px 0;letter-spacing:-.4px}
.z{position:absolute;left:48px;right:48px;top:166px;bottom:148px;display:flex;gap:36px;align-items:center}.g{flex:1;min-width:0;align-self:center;display:grid;gap:18px}.fg{flex:1.15;align-self:stretch;display:flex;align-items:center;justify-content:center;min-width:0}
.fg svg.fig{width:100%;height:100%;max-width:100%!important}.fg .duo{display:flex;gap:16px;width:100%;height:100%}.fg .duo>div{flex:1;display:flex;flex-direction:column;min-width:0}.fg .duo svg{flex:1;min-height:0}.cap{font-size:20px;text-align:center;margin:4px 0}
.e{padding:14px 22px;border-left:6px solid #c9c9de;font-size:1em;color:#4b4b66}.e.on{border-color:#f2b233;background:#f6f6fc;color:#1b1b33}.serre{gap:8px}.serre .e{padding:5px 22px}.off{visibility:hidden}.e .katex{white-space:nowrap}.nw{white-space:nowrap}.dm{display:block}
.st{position:absolute;left:0;right:0;bottom:0;height:128px;background:#f1f1f8;border-top:1px solid #dcdcea;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 70px;font-size:25px;line-height:1.3;color:#2b2b45}
.t0{position:absolute;inset:0;background:#17126b;color:#fff;padding:84px 90px}.t0 img.l{height:120px}.t0 p{font:700 27px Montserrat;color:#f2b233;margin:62px 0 14px}.t0 h2{font:800 62px/1.12 Montserrat;margin:0;max-width:1020px;letter-spacing:-1px}.t0 small{position:absolute;left:90px;bottom:64px;font-size:26px;display:flex;gap:16px;align-items:center}.t0 small img{height:32px}`;
const P=JSON.parse(fs.readFileSync(VP+'/plan.json')),wav=k=>{const b=fs.readFileSync(`${VP}/wav/${k}.wav`);let o=12;while(b.toString('latin1',o,o+4)!=='data')o+=8+b.readUInt32LE(o+4);return b.subarray(o+8,o+8+b.readUInt32LE(o+4))},sil=s=>Buffer.alloc(Math.round(s*SR)*2);
const T='/tmp/vid';fs.mkdirSync(T,{recursive:true});
const code=(frames,audio,mp4)=>{const id=path.basename(mp4,'.mp4')+process.pid,l=`${T}/${id}.txt`,pcm=`${T}/${id}.pcm`;fs.writeFileSync(l,frames.map(f=>`file '${f.f}'\nduration ${f.s.toFixed(3)}\n`).join('')+`file '${frames.at(-1).f}'\n`);fs.writeFileSync(pcm,Buffer.concat(audio));const d=audio.reduce((a,b)=>a+b.length,0)/2/SR;
X('ffmpeg',['-y','-v','error','-f','concat','-safe','0','-i',l,'-f','s16le','-ar',SR,'-ac','1','-i',pcm,'-vf',`fps=${FPS},format=yuv420p`,'-c:v','libx264','-preset','medium','-tune','stillimage','-crf','25','-g',FPS*8,'-c:a','aac','-b:a','64k','-ar','44100','-af','loudnorm=I=-17:TP=-2:LRA=9','-t',d.toFixed(3),'-movflags','+faststart',mp4]);fs.unlinkSync(pcm);return d};
(async()=>{const {chromium}=require('playwright'),b=await chromium.launch(),pg=await b.newPage({viewport:{width:1280,height:720}});
for(const v of P){const key=v.c+'-'+v.n;if(only.length&&!only.includes(key))continue;const D=`${out}/videos/${v.c}`,N=deux(v.n),meta=`${T}/${key}.json`;if(!IMG&&fs.existsSync(meta)&&fs.existsSync(`${D}/${N}.mp4`))continue;if(!IMG&&[v.ik,...v.S.flatMap(s=>s.e.map(e=>e.k))].some(k=>!fs.existsSync(`${VP}/wav/${k}.wav`))){console.log(key,'voix pas prête');continue}fs.mkdirSync(D,{recursive:true});
const figs=require(`./figs-${v.c}.js`),nb=v.S.reduce((a,s)=>a+s.e.length,0);let fait=0;const F=[],A=[],tr=[],ext=[];let t=0;
const ap=s=>s.replace(/'/g,'’');for(const s of v.S){s.t=ap(s.t);for(const e of s.e){e.d=ap(e.d);e.m=e.m.replace(/\$[^$]*\$|'/g,x=>x==="'"?'’':x)}}
const nom=ap(v.nom).replace(/\bR$/,'ℝ');
const shot=async(h,f,q)=>{fs.writeFileSync(`${T}/${key}.html`,`<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${h}</body>`);await pg.goto(`file://${T}/${key}.html`);await pg.evaluate(async()=>{await document.fonts.ready;const g=document.querySelector('.g'),z=document.querySelector('.z');if(g){let s=36;const bad=()=>g.scrollHeight>z.clientHeight+1||[...g.querySelectorAll('.e')].some(e=>e.scrollWidth>e.clientWidth+1);g.style.fontSize=s+'px';while(s>29&&bad())g.style.fontSize=--s+'px';if(bad()){g.classList.add('serre');s=36;while(s>19&&bad())g.style.fontSize=--s+'px'}if(bad())console.log('DEBORDE')}const st=document.querySelector('.st span');if(st){let s=25;while(s>18&&st.offsetHeight>112)st.parentNode.style.fontSize=--s+'px'}});await pg.screenshot({path:f,...q})};
pg.removeAllListeners('console');pg.on('console',m=>console.log(key,m.text()));
const t0=`<div class="t0"><img class="l" src="${logo}"><p>${v.cl}, chapitre ${v.n}</p><h2>${nom}</h2><small><img src="${drap}">Excellencia Education, mathématiques</small></div>`;
const f0=`${T}/${key}-0.png`;await shot(t0,f0);await pg.setViewportSize({width:1280,height:720});await shot(t0,`${D}/${N}.jpg`,{type:'jpeg',quality:78});
const add=(f,a,s,Fr,Au)=>{Fr.push({f,s:a.length/2/SR+s});Au.push(a,sil(s))};
if(!IMG){const a=wav(v.ik);add(f0,a,.7,F,A);tr.push({h:'Introduction'},{t:0,d:v.id.replace(/\bC D\b/,'CD')});t=F[0].s}
for(let i=0;i<v.S.length;i++){const s=v.S[i],fr=[],au=[];if(!IMG)tr.push({h:s.t});const isF=s.e.map(e=>e.m.startsWith('%fig '));
for(let j=0;j<s.e.length;j++){let cur=-1;isF.forEach((x,k)=>{if(x&&k<=j)cur=k});if(cur<0)cur=isF.indexOf(true);const fk=cur>=0?s.e[cur].m.slice(5).trim():null;if(fk&&!figs[fk])console.log(key,'figure absente',fk);
const it=s.e.map((e,k)=>isF[k]?'':`<div class="e ${k===j?'on':''} ${k>j?'off':''}">${L.inl(e.m)}</div>`).join('');fait++;
const f=`${T}/${key}-${i+1}-${j+1}.png`;
await shot(`<div class="h"><img src="${logo}"><span>${v.cl}, chapitre ${v.n} : ${nom}</span><i>Excellencia Education</i></div><div class="fond"></div><div class="bar" style="width:${(100*fait/nb).toFixed(1)}%"></div><h1>${L.inl(s.t)}</h1><div class="z">${it?`<div class="g">${it}</div>`:''}${fk?`<div class="fg ${isF[j]||cur<j?'':'off'}">${figs[fk]}</div>`:''}</div><div class="st"><span>${s.e[j].d.replace(/ ([:;?!»])/g,'\u00a0$1')}</span></div>`,f);
if(!IMG){const a=wav(s.e[j].k);const p=j===s.e.length-1?1:.6;add(f,a,p,fr,au);tr.push({t:+t.toFixed(1),d:s.e[j].d});t+=fr.at(-1).s}}
if(!IMG){F.push(...fr);A.push(...au);if(s.x){const m=`${D}/${N}-${ext.length+1}.mp4`;code(fr,au,m);ext.push([s.t.replace(/\$/g,''),fs.statSync(m).size])}}}
if(IMG)continue;const d=code(F,A,`${D}/${N}.mp4`);fs.writeFileSync(`${D}/${N}.js`,`window.VIDEO['${key}'] = ${JSON.stringify(tr)};\n`);
fs.writeFileSync(meta,JSON.stringify({d:Math.round(d),o:fs.statSync(`${D}/${N}.mp4`).size,x:ext}));console.log(key,Math.round(d)+' s',L.errors.length)}
await b.close();const all={};for(const v of P){const m=`${T}/${v.c}-${v.n}.json`;if(fs.existsSync(m))all[v.c+'-'+v.n]=JSON.parse(fs.readFileSync(m))}
if(!IMG){fs.mkdirSync(out+'/videos',{recursive:true});fs.writeFileSync(out+'/videos/index.js','window.VIDEOS = '+JSON.stringify(all)+';\n')}console.log('vidéos',Object.keys(all).length,L.errors)})();

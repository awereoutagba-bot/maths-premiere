const fs=require('fs');global.window={};require('/tmp/w/repo/videos/index.js');const V=window.VIDEOS;let n=0;
for(const k in V){const m=k.match(/^(.*)-(\d+)$/),b=`/tmp/w/repo/videos/${m[1]}/${m[2].padStart(2,'0')}`;V[k].o=fs.statSync(b+'.mp4').size;n++;V[k].x.forEach((x,i)=>{x[1]=fs.statSync(`${b}-${i+1}.mp4`).size;n++})}
fs.writeFileSync('/tmp/w/repo/videos/index.js','window.VIDEOS = '+JSON.stringify(V)+';\n');console.log(n)

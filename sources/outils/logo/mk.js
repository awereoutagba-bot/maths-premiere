const {chromium}=require('playwright'),fs=require('fs');const R='/tmp/w/repo/img/';const N='#17126b';
const sv=(f,w)=>fs.readFileSync(R+f,'utf8').replace(/width="400" height="400"/,`width="${w}" height="${w}"`);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),p=await b.newPage();
const s=async(o,w,h,bg,x,y,f,z,sc=1)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:sc}),q=await c.newPage();await q.setContent(`<body style="margin:0;background:${bg}"><div style="position:absolute;left:${x}px;top:${y}px">${sv(f,z)}</div>`);await q.screenshot({path:o});await c.close()};
await s('/tmp/w/p-tete.png',44,44,N,1,1,'logo-clair.svg',42);
await s('/tmp/w/p-titre.png',128,124,N,2,2,'logo-clair.svg',120);
await s('/tmp/w/p-pdf.png',272,296,'#fff',4,16,'logo.svg',264,3);
await s('/tmp/w/repo/img/logo.png',512,512,'#fff',6,6,'logo.svg',500);
await b.close()})()

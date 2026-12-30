const fs=require('fs');const N='#17126b',G='#f2b233',W='#fff';
const star=(x,y,r,f)=>{let p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;p.push((x+q*Math.cos(a)).toFixed(1)+','+(y+q*Math.sin(a)).toFixed(1))}return `<polygon points="${p}" fill="${f}"/>`};
// c = main colour, p = paper colour (background)
const A=(c,p)=>{return `<circle cx="200" cy="200" r="184" fill="${p}" stroke="${c}" stroke-width="14"/>
<path d="M112 262C112 214 150 198 200 198s88 16 88 64z" fill="${c}"/>
<path d="M148 128v26a52 54 0 0 0 104 0v-26z" fill="${c}" stroke="${p}" stroke-width="8"/>
<path d="M200 44L320 92 200 140 80 92z" fill="${c}" stroke="${p}" stroke-width="7" stroke-linejoin="round"/>
<path d="M200 92L300 100V150" fill="none" stroke="${G}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M293 148h14l5 30h-24z" fill="${G}"/>
<path d="M200 246C170 226 128 221 86 228V310C128 304 170 312 200 336 230 312 272 304 314 310V228C272 221 230 226 200 246z" fill="${c}" stroke="${p}" stroke-width="8" stroke-linejoin="round"/>
<path d="M200 250V330" stroke="${p}" stroke-width="5"/>
<path d="M170 312L142 340" stroke="${G}" stroke-width="13" stroke-linecap="round"/><circle cx="200" cy="284" r="38" fill="${p}" stroke="${G}" stroke-width="8"/>${star(200,286,27,G)}`};
const B=(c,p)=>{const book=(y,w)=>`<path d="M96 ${y}H${w}a8 8 0 0 1 0 14h-6v34h6a8 8 0 0 1 0 14H96z" fill="${c}"/><path d="M150 ${y+14}H${w-12}v34H150z" fill="${p}"/><path d="M150 ${y+25}H${w-12}M150 ${y+37}H${w-12}" stroke="${c}" stroke-width="3"/>`;
return `<path d="M124 146H96a24 24 0 0 0-24 24V346a24 24 0 0 0 24 24h28z" fill="${c}"/>${book(146,300)}${book(227,262)}${book(308,322)}
<path d="M128 84V128H264V84z" fill="${G}"/><path d="M196 18L334 70 196 122 58 70z" fill="${G}" stroke="${p}" stroke-width="6" stroke-linejoin="round"/>
<path d="M196 70L330 78V150" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M322 148h16l6 38h-28z" fill="${c}"/>`};
const C=(c,p)=>`<path d="M200 262C160 230 100 222 34 232V352C100 342 160 350 200 382 240 350 300 342 366 352V232C300 222 240 230 200 262z" fill="${c}"/>
<path d="M200 268V376" stroke="${p}" stroke-width="7"/>
<path d="M66 262c36-2 74 4 106 22M66 294c36-2 74 4 106 22M334 262c-36-2-74 4-106 22M334 294c-36-2-74 4-106 22" fill="none" stroke="${p}" stroke-width="7" stroke-linecap="round"/>
<path d="M62 196C130 200 210 186 262 104" fill="none" stroke="${G}" stroke-width="20" stroke-linecap="round"/>
<circle cx="62" cy="196" r="15" fill="${c}"/><circle cx="172" cy="178" r="15" fill="${c}"/>${star(296,62,52,G)}`;
const svg=(f,c,p,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="${s}" height="${s}">${f(c,p)}</svg>`;
const names={a:A,b:B,c:C};const{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:640,height:760},deviceScaleFactor:2});
for(const k in names){const f=names[k];fs.writeFileSync(`live/embleme-${k}.svg`,svg(f,N,W,400));
fs.writeFileSync(`live/embleme-${k}-clair.svg`,svg(f,W,N,400));
fs.writeFileSync('live/b.html',`<meta charset=utf-8><style>@font-face{font-family:M;src:url(fonts/montserrat-latin-800-normal.woff2)}@font-face{font-family:S;src:url(fonts/source-sans-3-latin-400-normal.woff2)}
body{margin:0;background:#fff;font-family:M;color:${N};text-align:center}.t{padding:36px 0 30px}.t b{display:block;font-size:50px;letter-spacing:1px;margin-top:18px;line-height:1}.t i{font-style:normal;display:block;font-size:29px;letter-spacing:15px;margin:12px 0 0 15px;color:${N}}
.h{background:${N};color:#fff;display:flex;gap:20px;align-items:center;padding:22px 30px;text-align:left;font-size:27px;line-height:1.15}.h small{display:block;font:20px S;color:#d9d7ff}
.f{display:flex;gap:34px;align-items:center;justify-content:center;padding:24px;font:18px S;color:#57546f}</style><div class=t>${svg(f,N,W,320)}<b>EXCELLENCIA</b><i>EDUCATION</i></div><div class=h>${svg(f,W,N,84)}<div>Excellencia Education<small>Collège et lycée, Togo</small></div></div><div class=f>En petit : ${svg(f,N,W,64)}${svg(f,N,W,40)}${svg(f,N,W,24)}</div>`);
await p.goto('http://127.0.0.1:8123/b.html?'+k);await p.waitForTimeout(400);await p.screenshot({path:`logos/logo-${k}.png`,fullPage:true})}
await b.close()})()

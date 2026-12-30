# Remonte un tutoriel avec les nouvelles images du site, en gardant la voix de l'ancienne vidéo
import json,subprocess,sys,os,glob,textwrap,tempfile
import numpy as np
from PIL import Image,ImageDraw,ImageFont
T='/root/w/tuto';FPS=12;W,H=720,1280
num,nom,t1,t2=sys.argv[1:5];S=json.load(open(f'{T}/plan{num}.json'));old=f'/mnt/project-files/video-tutoriel/{nom}.mp4'
G=json.load(open(f'/tmp/w/tuto/{nom}.mp4.json'));M=[]
for k,n in G:
    if M and abs(M[-1][0]-k)<=2:M[-1][1]+=n
    else:M.append([k,n])
assert M[0][0]==0 and M[-1][0]==0 and len(M)==len(S)+2,(len(M),len(S))
N=[n for _,n in M]
F=lambda n,b=False:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'%('-Bold' if b else ''),n)
BLEU=(23,18,107);OR=(242,178,51)
L0=Image.open('/tmp/w/embl-1200.png').convert('RGB');logo=L0.resize((72,72),Image.LANCZOS)
SW,SH=600,985;SX,SY=60,100
def fond(titre,texte,i):
    c=Image.new('RGB',(W,H),BLEU);d=ImageDraw.Draw(c);c.paste(logo,(20,12))
    d.text((104,22),'Excellencia Education',font=F(22,True),fill=OR);d.text((104,54),titre,font=F(24,True),fill='white')
    d.rectangle([0,95,int(W*(i+1)/len(S)),98],fill=OR);taille=27;L=textwrap.wrap(texte,44)
    if len(L)>5:taille=23;L=textwrap.wrap(texte,52)
    y=1100+(170-len(L)*(taille+8))//2
    for l in L:d.text((W/2,y),l,font=F(taille),fill='white',anchor='ma');y+=taille+8
    return c
def ecran(c,im,ring=None,t=0):
    im=im.resize((SW,SH),Image.LANCZOS)
    if ring:
        x,y=ring[0]*SW/390,ring[1]*SH/640;o=Image.new('RGBA',(SW,SH));d=ImageDraw.Draw(o);r=34+8*np.sin(t*7)
        d.ellipse([x-r,y-r,x+r,y+r],fill=(242,178,51,90),outline=(200,20,30,255),width=6);im=Image.alpha_composite(im.convert('RGBA'),o).convert('RGB')
    out=c.copy();out.paste(im,(SX,SY));return out
def carte():
    c=Image.new('RGB',(W,H),BLEU);d=ImageDraw.Draw(c);c.paste(L0.resize((300,300),Image.LANCZOS),(210,240))
    for txt,y,f,col in ((t1,620,F(44,True),'white'),(t2,690,F(44,True),OR),('awereoutagba-bot.github.io/maths-premiere',840,F(27),'white'),('Excellencia Education',1100,F(30,True),OR)):d.text((W/2,y),txt,font=f,fill=col,anchor='ma')
    return c
img=f'/tmp/w/tuto/{nom}.mp4';enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',old,'-map','0:v','-map','1:a','-c:a','copy','-c:v','libx264','-preset','medium','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',img],stdin=subprocess.PIPE)
def pousser(im,nb):
    b=im.tobytes()
    for _ in range(nb):enc.stdin.write(b)
pousser(carte(),N[0])
for i,s in enumerate(S):
    fr=s['frames'];nt=N[i+1];D=nt/FPS;fixe=sum(f.get('dur') or 0 for f in fr);libres=[f for f in fr if not f.get('dur')]
    part=(D-fixe)/len(libres) if libres else 0
    if part<.6 and libres:print('serré',i,s['titre'],round(part,2));part=max(part,.6)
    durs=np.array([f.get('dur') or part for f in fr]);durs*=D/durs.sum();b=[0]+[round(x*FPS) for x in np.cumsum(durs)];b[-1]=nt
    base=fond(s['titre'],s['texte'],i)
    for j,f in enumerate(fr):
        n=b[j+1]-b[j]
        if n<=0:continue
        if 'pdf' in f:
            d=tempfile.mkdtemp();subprocess.run(['pdftoppm','-r','110','-png',f['pdf'],d+'/p'],check=True);P=[Image.open(p).convert('RGB') for p in sorted(glob.glob(d+'/p*.png'))]
            for q in range(n):
                pg=P[min(len(P)-1,q*len(P)//n)];v=Image.new('RGB',(SW,SH),'white');v.paste(pg.resize((SW,int(pg.height*SW/pg.width)),Image.LANCZOS),(0,0));o=base.copy();o.paste(v,(SX,SY));pousser(o,1)
            continue
        im=Image.open(f['png']).convert('RGB')
        if 'video' in f:
            x,y,w,h=f['video'];d=tempfile.mkdtemp();src=f.get('source','/tmp/w/out/premiere/01.mp4')
            subprocess.run(['ffmpeg','-v','error','-ss','12','-t',str(n/FPS+1),'-i',src,'-vf',f'fps={FPS},scale={int(w*2)}:{int(h*2)}',d+'/%05d.png'],check=True);V=sorted(glob.glob(d+'/*.png'))
            for q in range(n):z=im.copy();z.paste(Image.open(V[min(q,len(V)-1)]).convert('RGB'),(int(x*2),int(y*2)));pousser(ecran(base,z),1)
        elif f.get('ring'):
            for q in range(n):pousser(ecran(base,im,f['ring'],q/FPS),1)
        else:pousser(ecran(base,im),n)
pousser(carte(),N[-1]);enc.stdin.close();enc.wait();print(nom,sum(N))

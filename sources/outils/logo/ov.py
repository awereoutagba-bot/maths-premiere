import json,subprocess,os,sys
from concurrent.futures import ThreadPoolExecutor
R=json.load(open('/tmp/w/scan.json'))
def go(a):
    v,r=a;o='/tmp/w/out/'+v.split('/videos/')[1];os.makedirs(os.path.dirname(o),exist_ok=True)
    if os.path.exists(o):return
    # bornes des passages « titre » (fond bleu) et « contenu »
    T=[];n=0
    for k,c in r:
        if not k:T.append(f'between(n,{n},{n+c-1})')
        n+=c
    e='+'.join(T) or '0'
    fc=f"[0:v][1:v]overlay=33:7:enable='not({e})'[a];[a][2:v]overlay=82:82:enable='{e}',format=yuv420p[v]"
    p=subprocess.run(['ffmpeg','-v','error','-y','-threads','1','-i',v,'-i','/tmp/w/p-tete.png','-i','/tmp/w/p-titre.png','-filter_complex',fc,'-map','[v]','-map','0:a','-c:a','copy','-c:v','libx264','-threads','1','-preset','faster','-tune','stillimage','-crf','24','-g','120','-fps_mode','passthrough','-movflags','+faststart',o+'.tmp.mp4'],capture_output=True,text=True)
    if p.returncode:print('ERR',v,p.stderr[-300:],flush=True)
    else:os.rename(o+'.tmp.mp4',o)
L=[x for x in R.items() if len(sys.argv)<2 or any(s in x[0] for s in sys.argv[1:])]
with ThreadPoolExecutor(4) as e:list(e.map(go,L))
print('fini',len(L),flush=True)

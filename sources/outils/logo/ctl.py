import subprocess,glob,json,os
from concurrent.futures import ThreadPoolExecutor
def pb(f):
    r=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_type,nb_frames,duration','-of','json',f],capture_output=True,text=True).stdout)['streams'];return sorted((s['codec_type'],s['nb_frames']) for s in r)
def c(f):
    o='/tmp/w/out/'+f.split('/videos/')[1]
    return None if os.path.exists(o) and pb(f)==pb(o) else (f,pb(f),os.path.exists(o) and pb(o))
L=glob.glob('/tmp/w/repo/videos/*/*.mp4')
with ThreadPoolExecutor(8) as e:R=[x for x in e.map(c,L) if x]
print(len(L),'écarts',R[:5],len(R));print(sum(map(os.path.getsize,L))>>20,sum(map(os.path.getsize,glob.glob('/tmp/w/out/*/*.mp4')))>>20,'Mo')

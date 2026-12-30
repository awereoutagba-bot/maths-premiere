import subprocess,glob,json,itertools
from concurrent.futures import ThreadPoolExecutor
def f(v):
    d=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',v,'-vf','crop=2:2:1200:140,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    s=[d[i]>128 for i in range(0,len(d),4)];return v,[(int(k),len(list(g))) for k,g in itertools.groupby(s)]
with ThreadPoolExecutor(4) as e:R=dict(e.map(f,sorted(glob.glob('/tmp/w/repo/videos/*/*.mp4'))))
json.dump(R,open('/tmp/w/scan.json','w'))
from collections import Counter
print(Counter(tuple(k for k,_ in r) for r in R.values()),Counter(r[0][1] for r in R.values() if r[0][0]==0).most_common(5));print([ (v,r) for v,r in R.items() if len(r)>2][:5])
print(sum(sum(n for _,n in r) for r in R.values())/15/3600,'h')

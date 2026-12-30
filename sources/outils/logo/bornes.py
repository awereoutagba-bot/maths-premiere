import subprocess,itertools,json,glob
for v in sorted(glob.glob('/mnt/project-files/video-tutoriel/*.mp4')):
    d=subprocess.run(['ffmpeg','-v','error','-i',v,'-vf','crop=720:2:0:96,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout
    z=720*2*3;W=[]
    for i in range(0,len(d),z):
        r=d[i:i+720*3];W.append(sum(1 for x in range(720) if r[3*x]>150 and r[3*x+2]<120))
    G=[(k,len(list(g))) for k,g in itertools.groupby(W)];print(v,len(W),G);json.dump(G,open('/tmp/w/tuto/'+v.split('/')[-1]+'.json','w'))

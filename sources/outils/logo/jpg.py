import glob
from PIL import Image
P=Image.open('/tmp/w/p-titre.png').convert('RGB');n=0;tot=[0,0];import os
for f in glob.glob('/tmp/w/repo/videos/*/*.jpg'):
    i=Image.open(f).convert('RGB');s=i.size;assert s==(1280,720),(f,s)
    tot[0]+=os.path.getsize(f);i.paste(P,(82,82));i.save(f,quality=82,optimize=True);tot[1]+=os.path.getsize(f);n+=1
print(n,tot)

import glob,zlib,sys
from pypdf import PdfReader,PdfWriter
from pypdf.generic import *
from PIL import Image
im=Image.open('/tmp/w/p-pdf.png').convert('RGB');raw=zlib.compress(im.tobytes(),9);n=0
for f in sorted(glob.glob('/tmp/w/repo/epreuves/**/*.pdf',recursive=True)):
    w=PdfWriter(clone_from=f);k=0;pages=len(w.pages)
    for o in w._objects:
        o=o.get_object() if o is not None else None
        if isinstance(o,StreamObject) and o.get('/Subtype')=='/Image' and (o['/Width'],o['/Height'])==(272,296):
            for x in ('/SMask','/Mask','/DecodeParms','/Decode'):
                if x in o:del o[x]
            o._data=raw;o[NameObject('/Filter')]=NameObject('/FlateDecode');o[NameObject('/ColorSpace')]=NameObject('/DeviceRGB');o[NameObject('/BitsPerComponent')]=NumberObject(8)
            o[NameObject('/Width')]=NumberObject(im.width);o[NameObject('/Height')]=NumberObject(im.height);k+=1
    if k!=1:print('??',f,k)
    w.write(f);n+=1;assert len(PdfReader(f).pages)==pages
print(n)

import glob,io,zlib
from pypdf import PdfReader,PdfWriter
from pypdf.generic import *
from PIL import Image
im=Image.open('/tmp/w/p-pdf.png').convert('RGB').crop((9,45,807,843));import pdfplumber
for f in sorted(glob.glob('/tmp/w/repo/epreuves/premiere/bac-*-corrige.pdf')):
    with pdfplumber.open(f) as d:
        p=d.pages[0];H=float(p.height);w=[x for x in p.extract_words() if 'CORRIG' in x['text']][0]
        hl=[r for r in p.rects+p.lines if r['width']>250 and abs(r['top']-w['top'])<70];top=min(r['top'] for r in hl if r['top']<w['top'] and r['top']>w['top']-15);bot=min(r['top'] for r in hl if r['top']>w['top']);x0=min(r['x0'] for r in hl)
    h=bot-top;s=h-5
    W=PdfWriter(clone_from=f);pg=W.pages[0]
    o=StreamObject();o._data=zlib.compress(im.tobytes(),9)
    for k,v in dict(Type='/XObject',Subtype='/Image',ColorSpace='/DeviceRGB',Filter='/FlateDecode').items():o[NameObject('/'+k)]=NameObject(v)
    for k,v in dict(Width=im.width,Height=im.height,BitsPerComponent=8).items():o[NameObject('/'+k)]=NumberObject(v)
    r=W._add_object(o);res=pg['/Resources'].get_object()
    if '/XObject' not in res:res[NameObject('/XObject')]=DictionaryObject()
    res['/XObject'].get_object()[NameObject('/ExcLogo')]=r
    a=StreamObject();a._data=b'q\n';b=StreamObject();b._data=f'\nQ\nq {s:.2f} 0 0 {s:.2f} {x0+15:.2f} {H-bot+2.5:.2f} cm /ExcLogo Do Q\n'.encode()
    c=pg['/Contents'];L=list(c.get_object()) if isinstance(c.get_object(),ArrayObject) else [pg.raw_get('/Contents')]
    pg[NameObject('/Contents')]=ArrayObject([W._add_object(a)]+L+[W._add_object(b)]);W.write(f);print(f[-14:-12],round(h),round(x0),end='; ')

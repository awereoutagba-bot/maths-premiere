# Lit les phrases (phrases.json) avec la voix ff_siwis ; ne refait que ce qui a changé. python3 tts.py [--liste]
import json,os,re,sys,soundfile as sf,time
from kokoro_onnx import Kokoro
D=os.path.dirname(os.path.abspath(__file__));V=os.environ.get('VOIX','voix')
ph=json.load(open(D+'/phrases.json'));
if '--classe' in sys.argv: # seulement les vidéos d'une classe
    c=sys.argv[sys.argv.index('--classe')+1];G={k for v in json.load(open(D+'/plan.json')) if v['c']==c for k in [v['ik']]+[e['k'] for s in v['S'] for e in s['e']]};ph={k:x for k,x in ph.items() if k in G}
os.makedirs(D+'/wav',exist_ok=True)
# « plus » se dit « plusse » dans une addition, mais pas dans « plus grand » ou « ne… plus »
COMP=r"(?:fines|grande?s?|gros|haute?s?|lourde?|petite?s?|proches?|près|rapides?|souvent|sûre|utile|économique|court|ou|il|elle|en|de|du|vite|importante?s?|simple|longue?s?|en plus)\b"
def texte(s):
    s=re.sub(r"\b([Pp])lus\b(?! "+COMP+")",r"\1lusse",s)
    s=re.sub(r"\b(non|marche) plusse",r"\1 plus",s)
    return re.sub(r"\bn'a plusse","n'a plus",s)
MOTS=[(r'\(en\)njˈuːtənz?\(fr\)','njutˈɔn'),(r'\(en\)θˈeətə\(fr\)','tetˈa'),('z wˈat',' wˈat'),(r'\(en\)lˈɒɡəɹˌɪθmz?\(fr\)','loɡaʁˈitm'),(r'\(en\)pˈaɪθɐɡˌɔː\(fr\)','pitaɡˈɔʁ'),(r'\(en\)ˌaɹɪθmeɪtˈiːk\(fr\)','aʁitmetˈik'),('azɛ̃pt','asɛ̃pt'),('aditj','adisj'),('talˈɛ','talˈɛs'),('ʃˈasl','ʃˈal'),('milizɡ','milisəɡ'),('kʁamˈe','kʁamˈɛʁ'),('ølˈe','ølˈɛʁ')]
def sons(k,s):
    p=k.tokenizer.phonemize(texte(s),'fr-fr')
    for a,b in MOTS:p=re.sub(a,b,p)
    if '(' in p:print('mot lu en anglais :',s,p)
    return p
if __name__=='__main__':
    k=Kokoro(V+'/k32.onnx',V+'/v.bin');M=D+'/sons.json';vu=json.load(open(M)) if os.path.exists(M) else {}
    P={c:sons(k,s) for c,s in ph.items()};A=[c for c in ph if vu.get(c)!=P[c] or not os.path.exists(f'{D}/wav/{c}.wav')]
    if '--ancien' in sys.argv: # première fois : ce que l'ancienne version disait déjà bien
        A=[c for c in ph if P[c]!=k.tokenizer.phonemize(ph[c],'fr-fr')];vu={c:P[c] for c in ph if c not in A}
    print(len(A),'phrases à lire',flush=True);json.dump(A,open(D+'/refaites.json','w'))
    if '--liste' in sys.argv:
        for c in A:print(ph[c],'|',P[c])
        sys.exit()
    t=time.time()
    for n,c in enumerate(A):
        f=f'{D}/wav/{c}.wav';s,r=k.create(P[c],voice='ff_siwis',speed=float(os.environ.get('VITESSE',.95)),lang='fr-fr',is_phonemes=True);sf.write(f+'.tmp.wav',s,r);os.rename(f+'.tmp.wav',f);vu[c]=P[c]
        if n%20==0:json.dump(vu,open(M,'w'));print(n,len(A),round(time.time()-t),flush=True)
    json.dump(vu,open(M,'w'));print('FINI')

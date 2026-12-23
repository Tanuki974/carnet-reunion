# Prépare la carte hors-ligne : Plan IGN (Licence Ouverte 2.0), zooms 9 à 15, en WebP, dans quelques gros fichiers.
import io,os,json,math,time,sys,requests
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
U="https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&FORMAT=image/png&TILEMATRIXSET=PM&TILEMATRIX=%d&TILEROW=%d&TILECOL=%d"
S=requests.Session();S.mount('https://',requests.adapters.HTTPAdapter(pool_maxsize=12))
def xy(z,la,ln):
    n=2**z;return int((ln+180)/360*n),int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
a=xy(13,-20.86,55.21);b=xy(13,-21.40,55.84);T=[]
for z in range(9,16):
    f=2.0**(z-13)
    T+=[(z,x,y) for x in range(int(a[0]*f),math.ceil((b[0]+1)*f)) for y in range(int(a[1]*f),math.ceil((b[1]+1)*f))]
fin=time.time()+float(sys.argv[1])
def one(t):
    p='tuiles/%d-%d-%d.webp'%t
    if os.path.exists(p):return 1
    for _ in range(5):
        if time.time()>fin:return 0
        try:r=S.get(U%(t[0],t[2],t[1]),timeout=8)
        except requests.RequestException:continue
        if r.status_code==200 and r.headers['content-type'].startswith('image'):
            o=io.BytesIO();Image.open(io.BytesIO(r.content)).convert('RGB').save(o,'WEBP',quality=60)
            open(p+'.tmp','wb').write(o.getvalue());os.replace(p+'.tmp',p);return 1
        time.sleep(1)
    return 0
with ThreadPoolExecutor(12) as e:n=sum(e.map(one,T))
print(n,'/',len(T))
if n<len(T):sys.exit()
D=sys.argv[2];os.makedirs(D,exist_ok=True);idx={};vus={};lots=[bytearray()]
for t in T:
    d=open('tuiles/%d-%d-%d.webp'%t,'rb').read();k='%d/%d/%d'%t
    if d not in vus:
        if len(lots[-1])+len(d)>4_000_000:lots.append(bytearray())
        vus[d]=[len(lots)-1,len(lots[-1]),len(d)];lots[-1]+=d
    idx[k]=vus[d]
for i,l in enumerate(lots):open(f'{D}/ile-{i}.bin','wb').write(l)
json.dump({'zoomMax':15,'lots':[len(l) for l in lots],'tuiles':idx},open(D+'/ile.json','w'),separators=(',',':'))
print('Mo',sum(map(len,lots))/1e6,len(lots),'lots, uniques',len(vus),'index Ko',os.path.getsize(D+'/ile.json')//1000)

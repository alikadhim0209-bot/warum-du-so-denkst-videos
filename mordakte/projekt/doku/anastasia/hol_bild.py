# python3 -I anastasia/hol_bild.py <commons.json> : holt die Bilder aus fotos_wunsch.json, deren Adresse schon bekannt ist, nach anastasia/roh/w_<name>.jpg. Bei 429 wird gewartet.
import json,sys,os,time,urllib.request,urllib.error,urllib.parse
B=os.path.dirname(os.path.abspath(__file__));D=json.load(open(sys.argv[1]));I={x['t']:x for L in D.values() for x in L};W=json.load(open(B+'/fotos_wunsch.json'))['fotos'];o=B+'/roh/wunsch.json';J=json.load(open(o)) if os.path.exists(o) else {}
def orig(u):
    # Vorschau-Adresse -> Originaldatei auf upload.wikimedia.org
    t=urllib.parse.urlsplit(u).path
    if '/thumb/' in t:t=t.replace('/thumb/','/').rsplit('/',1)[0]
    return 'https://upload.wikimedia.org'+t
for v in W:
    f=f"{B}/roh/w_{v['name']}.jpg";x=I.get(v['datei'])
    if not x:print('unbekannt',v['datei']);continue
    J[v['datei']]=x
    if os.path.exists(f):continue
    for n in range(20):
        try:b=urllib.request.urlopen(urllib.request.Request(orig(x['url']),headers={'User-Agent':'documentary-image-fetch/1.0'}),timeout=40).read();open(f,'wb').write(b);print(v['name'],len(b),x.get('LicenseShortName'),flush=True);break
        except urllib.error.HTTPError as e:
            if e.code!=429:print(v['name'],e.code);break
            w=int(e.headers.get('retry-after') or 20)+5;print('429, warte',w,flush=True);time.sleep(w)
    time.sleep(6)
json.dump(J,open(o,'w'),ensure_ascii=False,indent=1);print('FERTIG')

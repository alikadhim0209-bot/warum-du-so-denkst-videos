# python3 -I anastasia/hol_klein.py <commons.json> : holt fehlende Bilder als Vorschau (höchstens 1920 px) von thumb.wikimedia.org, eins nach dem anderen; hört bei langer Sperre auf
import json,sys,os,time,urllib.request,urllib.error,urllib.parse
B=os.path.dirname(os.path.abspath(__file__));I={x['t']:x for L in json.load(open(sys.argv[1])).values() for x in L};n429=0
for v in json.load(open(B+'/fotos_wunsch.json'))['fotos']:
    f=f"{B}/roh/w_{v['name']}.jpg";x=I.get(v['datei'])
    if os.path.exists(f) or not x:continue
    p=urllib.parse.urlsplit(x['url']).path
    if '/thumb/' in p:p=p.replace('/thumb/','/').rsplit('/',1)[0]
    w=next((w for w in(1920,1280,960,500,330,250) if w<x['w']),0);a,nm=p.rsplit('/',1);h=a.split('/commons/')[1]
    u=f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{h}/{nm}/{w}px-{nm}"
    try:b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'documentary-image-fetch/1.0'}),timeout=40).read();open(f,'wb').write(b);print(v['name'],w,'von',x['w'],len(b),flush=True)
    except urllib.error.HTTPError as e:
        print(v['name'],e.code,e.headers.get('retry-after'),flush=True)
        if e.code==429:
            r=int(e.headers.get('retry-after') or 60)
            if r>120 or n429>3:print('ABBRUCH');break
            n429+=1;time.sleep(r+5)
    time.sleep(3)
print('FERTIG')

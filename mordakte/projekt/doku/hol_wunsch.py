# python3 -I hol_wunsch.py <film>... : laedt die Bilder aus fotos_wunsch.json von Wikimedia Commons nach <film>/roh/w_<nr>.jpg, langsam, wartet bei 429 so lange wie verlangt
import json,urllib.request,urllib.parse,urllib.error,time,sys,os,re
U={'User-Agent':'documentary-image-fetch/1.0'}
def get(u):
    for n in range(12):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=U),timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code!=429 or n==11:raise
            w=max(60,int(e.headers.get('retry-after') or 60))+15;print('429, warte',w,flush=True);time.sleep(w)
for d in sys.argv[1:]:
    L=json.load(open(d+'/fotos_wunsch.json'))['fotos'];o=f'{d}/roh/wunsch.json';I=json.load(open(o)) if os.path.exists(o) else {}
    for a in range(0,len(L),20):
        T=['File:'+v['datei'].replace('_',' ') for v in L[a:a+20]]
        j=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',titles='|'.join(T),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=1920,iiextmetadatafilter='LicenseShortName|Artist|DateTimeOriginal|ImageDescription'))))
        nm={n['to']:n['from'] for n in j['query'].get('normalized',[])}
        for p in j['query']['pages'].values():
            if 'imageinfo' not in p:print(d,'fehlt',p['title']);continue
            i=p['imageinfo'][0];m={k:re.sub('<[^>]*>','',str(v['value'])).strip()[:300] for k,v in i.get('extmetadata',{}).items()}
            I[p['title'][5:]]=dict(url=i.get('thumburl') or i['url'],w=i['width'],h=i['height'],**m)
        time.sleep(20)
    json.dump(I,open(o,'w'),ensure_ascii=False,indent=1)
    for v in L:
        f=f"{d}/roh/w_{v.get('nr') or v.get('name')}.jpg";x=I.get(v['datei'].replace('_',' '))
        if os.path.exists(f) or not x:continue
        try:b=get(x['url'])
        except urllib.error.HTTPError as e:
            print(d,f,e.code,flush=True)
            if e.code==429:print('429 -> Pause, Abbruch');sys.exit(1)
            continue
        open(f,'wb').write(b);print(f,len(b),x.get('LicenseShortName'),flush=True);time.sleep(8)
print('FERTIG')

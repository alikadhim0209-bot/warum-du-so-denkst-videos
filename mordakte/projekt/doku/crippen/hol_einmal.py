# python3 -I crippen/hol_einmal.py (im Ordner doku) : EIN Versuch, fehlende Bilder und Filme von Wikimedia Commons nach crippen/roh/ zu laden. Bei 429 sofort Schluss, nächster Versuch frühestens nach einer halben Stunde.
import json,urllib.request,urllib.parse,urllib.error,time,sys,os,re
O='crippen/roh/';os.makedirs(O,exist_ok=True)
W={'belle.jpg':['Belle-Elmore LCCN2014685158.jpg',0],'beide.jpg':['Dr. Crippen and Ethel Leneve on trial.jpg',0],'laurentic.jpg':['Laurentic, hq.jpg',0],'zeitung30.pdf':['Victoria Daily Times (1910-07-30) (IA victoriadailytimes19100730).pdf',0]}
def get(u):
    try:return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'documentary-image-fetch/1.0'}),timeout=60).read()
    except urllib.error.HTTPError as e:
        print('HTTP',e.code,'retry-after',e.headers.get('retry-after'),flush=True);sys.exit(3 if e.code==429 else 1)
# Zuerst die Originale direkt (Adresse = MD5 des Dateinamens, so legt Commons sie ab), ganz zum Schluss EINE Abfrage für Lizenz und Urheber (infos.json)
import hashlib
ECHT={'Edison2.jpg':'Thomas Edison, 1888.jpg'}
for z,(n,g) in W.items():
    if os.path.exists(O+z):continue
    m=ECHT.get(n,n).replace(' ','_');h=hashlib.md5(m.encode()).hexdigest();b=get(f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/'+urllib.parse.quote(m));open(O+z,'wb').write(b);print(z,len(b),flush=True);time.sleep(22)
f=O+'infos.json'
if not os.path.exists(f):
    j=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',titles='|'.join('File:'+v[0] for v in W.values()),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=1920,redirects=1))))
    I={'seiten':{},'um':{n['to']:n['from'] for n in j['query'].get('redirects',[])+j['query'].get('normalized',[])}}
    for p in j['query']['pages'].values():
        if 'imageinfo' not in p:print('fehlt',p['title']);continue
        i=p['imageinfo'][0];I['seiten'][p['title'][5:]]=dict(url=i['url'],thumb=i.get('thumburl'),w=i['width'],h=i['height'],seite=i['descriptionurl'],meta={k:re.sub('<[^>]*>','',str(v['value'])).strip()[:500] for k,v in i.get('extmetadata',{}).items() if k in('LicenseShortName','Artist','DateTimeOriginal','ImageDescription','Credit','UsageTerms','LicenseUrl')})
    json.dump(I,open(f,'w'),ensure_ascii=False,indent=1);time.sleep(22)
print('FERTIG')

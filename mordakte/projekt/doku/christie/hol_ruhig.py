# python3 -I christie/hol_ruhig.py : ein ruhiger Durchgang für christie und diesel. Lizenzdaten von Commons, Bilder höchstens 1920 px breit, 20 s Abstand, beim ersten Fehler ist Schluss. Vorhandenes wird übersprungen.
# ANGEHALTEN 2.1.2027, 13:11 UTC: thumb.wikimedia.org nicht benutzen, bis Ali entschieden hat.
import sys;sys.exit('angehalten, wartet auf Alis Entscheidung')
import json,re,urllib.request,urllib.parse,urllib.error,time,sys,os
U={'User-Agent':'documentary-image-fetch/1.0'}
L=[('diesel',v['name'],v['datei']) for v in json.load(open('diesel/fotos_wunsch.json'))['fotos'] if v['name']!='schiff1']
L=[('christie',k,d) for k,d in [('newlands','Newlands Corner, Surrey - pan SE.jpg'),('silentpool','Silent Pool, near Shere - geograph.org.uk - 108322.jpg'),('doyle','Sir A. Conan Doyle LCCN2014715846.jpg'),('hotel','The Old Swan Hotel, Harrogate - geograph.org.uk - 1197866.jpg'),('wagen','1926 Morris Bullnose Cowley RW6677.jpg')]]+L
def get(u):
    assert urllib.parse.urlparse(u).hostname in('commons.wikimedia.org','thumb.wikimedia.org'),u
    try:return urllib.request.urlopen(urllib.request.Request(u,headers=U),timeout=120).read()
    except urllib.error.HTTPError as e:print('ENDE',e.code,'retry-after',e.headers.get('retry-after'),time.strftime('%H:%M:%S'),u);sys.exit(1)
    except Exception as e:print('ENDE',e,time.strftime('%H:%M:%S'),u);sys.exit(1)
os.makedirs('christie/roh',exist_ok=True);o='christie/roh/alle.json';I=json.load(open(o)) if os.path.exists(o) else {}
if not I:
    j=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',titles='|'.join('File:'+d for _,_,d in L),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=1920,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|Credit|DateTimeOriginal|ImageDescription|UsageTerms|Permission'))))
    for p in j['query']['pages'].values():
        if 'imageinfo' not in p:print('fehlt',p['title']);continue
        i=p['imageinfo'][0];I[p['title'][5:]]=dict(url=i['url'],klein=i.get('thumburl') or i['url'],seite=i['descriptionurl'],w=i['width'],h=i['height'],**{k:re.sub('<[^>]*>','',str(v['value'])).strip()[:400] for k,v in i.get('extmetadata',{}).items()})
    json.dump(I,open(o,'w'),ensure_ascii=False,indent=1)
    for k,v in I.items():print(k,'|',v.get('LicenseShortName'),'|',v.get('Artist'),'|',v['w'],v['h'],'|',v.get('DateTimeOriginal'),'|',v.get('ImageDescription','')[:160].replace('\n',' '),'|',v['klein'].split('/')[2],flush=True)
def vorschau(x): # Standardgröße vom freigegebenen Vorschau-Server, nie das Original von upload.wikimedia.org
    a,nm=urllib.parse.urlsplit(x['url']).path.rsplit('/',1);w=next(w for w in(1920,1280,960,500) if w<x['w'])
    return f"https://thumb.wikimedia.org/wikipedia/commons/thumb/{a.split('/commons/')[1]}/{nm}/{w}px-{nm}"
for film,n,d in L:
    os.makedirs(film+'/roh',exist_ok=True);f=f"{film}/roh/{n}.jpg";x=I.get(d)
    if not x or os.path.exists(f):continue
    time.sleep(20);b=get(vorschau(x));open(f,'wb').write(b);print(f,len(b),time.strftime('%H:%M:%S'),flush=True)
print('FERTIG')

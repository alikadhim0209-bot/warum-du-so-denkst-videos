# python3 -I christie/hol_ruhig.py : ein ruhiger Durchgang für christie, crippen, diesel. Nur commons.wikimedia.org (Lizenz) und upload.wikimedia.org (Original), 25 s Abstand, beim ersten Fehler ist Schluss.
import json,re,urllib.request,urllib.parse,urllib.error,time,sys,os
U={'User-Agent':'documentary-image-fetch/1.0'}
L=[('crippen','belle','Belle-Elmore LCCN2014685158.jpg')]+[('christie',k,d) for k,d in [('newlands','Newlands Corner, Surrey - pan SE.jpg'),('silentpool','Silent Pool, near Shere - geograph.org.uk - 108322.jpg'),('doyle','Sir A. Conan Doyle LCCN2014715846.jpg'),('hotel','The Old Swan Hotel, Harrogate - geograph.org.uk - 1197866.jpg'),('wagen','1926 Morris Bullnose Cowley RW6677.jpg')]]
L+=[('crippen','beide','Dr. Crippen and Ethel Leneve on trial.jpg'),('crippen','laurentic','Laurentic, hq.jpg'),('crippen','zeitung30','Victoria Daily Times (1910-07-30) (IA victoriadailytimes19100730).pdf')]
L+=[('diesel',v['name'],v['datei']) for v in json.load(open('diesel/fotos_wunsch.json'))['fotos']]
def get(u):
    assert urllib.parse.urlparse(u).hostname in('commons.wikimedia.org','upload.wikimedia.org'),u
    try:return urllib.request.urlopen(urllib.request.Request(u,headers=U),timeout=120).read()
    except urllib.error.HTTPError as e:print('ENDE',e.code,'retry-after',e.headers.get('retry-after'),time.strftime('%H:%M:%S'),u);sys.exit(1)
    except Exception as e:print('ENDE',e,time.strftime('%H:%M:%S'),u);sys.exit(1)
o='christie/roh/alle.json';I=json.load(open(o)) if os.path.exists(o) else {}
if not I:
    j=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',titles='|'.join('File:'+d for _,_,d in L),prop='imageinfo',iiprop='url|size|extmetadata',iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|Credit|DateTimeOriginal|ImageDescription|UsageTerms'))))
    for p in j['query']['pages'].values():
        if 'imageinfo' not in p:print('fehlt',p['title']);continue
        i=p['imageinfo'][0];I[p['title'][5:]]=dict(url=i['url'],seite=i['descriptionurl'],w=i['width'],h=i['height'],mb=round(i['size']/1e6,1),**{k:re.sub('<[^>]*>','',str(v['value'])).strip()[:400] for k,v in i.get('extmetadata',{}).items()})
    json.dump(I,open(o,'w'),ensure_ascii=False,indent=1)
    for k,v in I.items():print(k,'|',v.get('LicenseShortName'),'|',v.get('Artist'),'|',v['w'],v['h'],v['mb'],'MB |',v.get('DateTimeOriginal'),'|',v.get('ImageDescription','')[:120].replace('\n',' '))
for film,n,d in L:
    os.makedirs(film+'/roh',exist_ok=True);f=f"{film}/roh/{n}{os.path.splitext(d)[1]}";x=I.get(d)
    if not x or os.path.exists(f):continue
    time.sleep(25);b=get(x['url'].split('?')[0]);open(f,'wb').write(b);print(f,len(b),time.strftime('%H:%M:%S'),flush=True)
print('FERTIG')

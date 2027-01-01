# python3 -I christie/hol_einmal.py : genau EIN Versuch. Beim ersten 429 ist Schluss, gewartet wird nicht. Nur zu :00 und :30 starten.
import json,re,urllib.request,urllib.parse,urllib.error,time,sys,os
U={'User-Agent':'documentary-image-fetch/1.0'};L=json.load(open('christie/fotos_wunsch.json'))['fotos'];o='christie/roh/wunsch.json';I=json.load(open(o)) if os.path.exists(o) else {}
def get(u):
    try:return urllib.request.urlopen(urllib.request.Request(u,headers=U),timeout=60).read()
    except urllib.error.HTTPError as e:print('ENDE',e.code,'retry-after',e.headers.get('retry-after'),time.strftime('%H:%M'));sys.exit(1)
if not all(v['datei'] in I for v in L):
    j=json.loads(get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',titles='|'.join('File:'+v['datei'] for v in L),prop='imageinfo',iiprop='url|size|extmetadata',iiurlwidth=1920,iiextmetadatafilter='LicenseShortName|LicenseUrl|Artist|DateTimeOriginal|ImageDescription|Credit'))))
    for p in j['query']['pages'].values():
        if 'imageinfo' not in p:print('fehlt',p['title']);continue
        i=p['imageinfo'][0];I[p['title'][5:]]=dict(url=i.get('thumburl') or i['url'],seite=i['descriptionurl'],w=i['width'],h=i['height'],**{k:re.sub('<[^>]*>','',str(v['value'])).strip()[:400] for k,v in i.get('extmetadata',{}).items()})
    json.dump(I,open(o,'w'),ensure_ascii=False,indent=1)
    for k,v in I.items():print(k,'|',v.get('LicenseShortName'),'|',v.get('Artist'),'|',v['w'],v['h'],'|',v.get('DateTimeOriginal'),'|',v.get('ImageDescription','')[:150])
for v in L:
    f=f"christie/roh/{v['name']}.jpg";x=I.get(v['datei'])
    if x and not os.path.exists(f) and not x['url'].startswith('https://upload.wikimedia.org/'):print('übersprungen, Host hier gesperrt:',f);continue
    if x and not os.path.exists(f):time.sleep(8);b=get(x['url']);open(f,'wb').write(b);print(f,len(b))
print('FERTIG')

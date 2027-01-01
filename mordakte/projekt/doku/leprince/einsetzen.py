# python3 -I leprince/einsetzen.py (im Ordner doku): macht aus leprince/roh/ die Bilder, die der Film braucht, und schreibt quellen.json. Nichts wird geladen.
import subprocess,os,json,glob,re
R='leprince/roh/';B='leprince/bilder/';info=json.load(open(R+'infos.json'));um={b[5:]:a[5:] for a,b in info['um'].items()}
def angaben(n):return info['seiten'].get(n) or info['seiten'].get(um.get(n,'')) or {}
Q=[]
def quelle(datei,n):
    a=angaben(n);m=a.get('meta',{})
    Q.append(dict(datei=datei,url=a.get('seite',''),urheber=m.get('Artist','?'),lizenz=m.get('LicenseShortName','?'),kurz='Wikimedia Commons'))
F=json.load(open(B+'film.json'))
for name,roh,titel,br in(('garten','garten.webm','Roundhay Garden Scene (1888).webm',1200),('bruecke','bruecke.ogv','LePrince 1888 TrafficCrossingLeedsBridge.ogv',1200)):
    if not os.path.exists(R+roh):print('fehlt noch',roh);continue
    for x in glob.glob(f'{B}film_{name}_*.jpg'):os.remove(x)
    fr=subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=avg_frame_rate','-of','csv=p=0',R+roh],capture_output=True,text=True,check=True).stdout.strip().strip(',')
    z,n=(re.split('/',fr)+['1'])[:2];fps=min(30,float(z)/float(n or 1)) or 24
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',R+roh,'-vf',f'fps={fps:.3f},scale={br}:-2:flags=lanczos','-frames:v','100','-start_number','0','-q:v','3',f'{B}film_{name}_%02d.jpg'],check=True)
    F[name]={'n':len(glob.glob(f'{B}film_{name}_*.jpg')),'fps':round(fps,3)};quelle(f'film_{name}_NN.jpg',titel);print(name,F[name])
json.dump(F,open(B+'film.json','w'))
for ziel,wahl in(('leprince',(('leprince.webp','Louis Le Prince circa 1889.webp'),('leprince2.jpg','Louis Le Prince.jpg'))),('edison',(('edison.jpg','Edison2.jpg'),)),('dijon',(('dijon.jpg','R1 2 - DIJON - Gare de Dijon-Ville, inaugurée le 1er juin 1851 en présence du Prince Louis Napoléon, Président de la République.JPG'),)),('seine',(('seine.jpg','Notre Dame, and St. Michael bridge, Paris, France, ca. 1890-1900.jpg'),))):
    for roh,titel in wahl:
        if os.path.exists(R+roh):
            subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',R+roh,'-vf',"scale='min(2400,iw)':'min(2400,ih)':force_original_aspect_ratio=decrease",'-frames:v','1','-q:v','2',f'{B}{ziel}.jpg'],check=True);quelle(ziel+'.jpg',titel);print(ziel,'aus',roh);break
    else:print('fehlt noch',ziel)
if Q:json.dump(Q,open(B+'quellen.json','w'),ensure_ascii=False,indent=1)

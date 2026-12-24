"""Bilder für KATALOG_KLEIDUNG.md: python3 katalog_kleidung.py [tafel …]  (ohne Angabe alle; nutzt schau2.mjs und test_kleidung.html)"""
import sys,os,subprocess,json,re,tempfile
from PIL import Image,ImageDraw,ImageFont
HIER=os.path.dirname(os.path.abspath(__file__)); ENG=os.path.dirname(HIER); ZIEL=os.path.join(os.path.dirname(ENG),'katalog','kleidung'); os.makedirs(ZIEL,exist_ok=True)
js=open(ENG+'/outfits.js').read(); OUT=re.findall(r"^ ([a-z0-9_]+):\{r:",js,re.M); SCH=sorted({x[:-2] for x in json.load(open(ENG+'/daten/kleidung/liste.json'))}); GESCHL={}
for x in json.load(open(ENG+'/daten/kleidung/liste.json')): GESCHL.setdefault(x[:-2],set()).add(x[-1])
FRAU=set('bluse kleid rock kostuem abendkleid kabine dame1904 dame1919 ddr_kittel ddr_mini labor pflege sommer strickjacke sport forscher winter regen polo schlafanzug wandern schule'.split())
HAARM=['kurz','seitenscheitel'];O=lambda **k:json.dumps(k,ensure_ascii=False)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
def tafel(name,karten,b,h,sp):
    """karten: [(Beschriftung, JS-Ausdruck)]"""
    d=tempfile.mkdtemp(prefix='kat_',dir=os.environ.get('KATTMP')); aus=[]
    for i in range(0,len(karten),24): aus.append(subprocess.run(['node','schau2.mjs','test_kleidung.html',f'{b}x{h}',d]+[f'{i+j:03d}=>{e}' for j,(_,e) in enumerate(karten[i:i+24])],cwd=ENG,capture_output=True,text=True).stdout)
    fe=[z for a in aus for z in a.splitlines() if 'FEHLER' in z]; print(name,len(karten),'Bilder',fe[:5])
    z=(len(karten)+sp-1)//sp; B=Image.new('RGB',(sp*b,z*(h+26)),'#1f2933'); D=ImageDraw.Draw(B)
    for i,(t,_) in enumerate(karten):
        x,y=i%sp*b,i//sp*(h+26); p=f'{d}/{i:03d}.jpg'
        if os.path.exists(p): B.paste(Image.open(p),(x,y))
        D.text((x+b/2,y+h+13),t,font=F,fill='#eef2f5',anchor='mm')
    B.save(f'{ZIEL}/{name}.jpg',quality=86)
def outfits():
    K=[]
    for n in OUT:
        fr=n in FRAU; o=dict(outfit=n); o.update(dict(frau=True) if fr else {}); 
        if n in('schule',): o['alter']=11
        K.append((n+(' (Frau)' if fr else ''),f"zeig({O(**o)},'{'gehen' if len(K)%3==1 else 'stehen'}',{[18,-20,28][len(K)%3]},{{hoch:.94,weit:2.08}})"))
    for i in range(0,len(K),20): tafel(f'outfits_{i//20+1}',K[i:i+20],270,520,10)
def haltung():
    P=['stehen','gehen','rennen','sitzen','hoch','vor']; tafel('haltung',[(f'{n} {p}',f"zeig({O(outfit=n,frau=n in FRAU)},'{p}',30,{{hoch:{.8 if p=='sitzen' else 1.0},weit:{1.75 if p=='sitzen' else 2.25}}})") for n in('anzug','parka','kleid','bauarbeiter','jogger','labor') for p in P],270,440,6)
def koerper():
    V=[('Mann',{}),('schlank',dict(gewicht=-1)),('kräftig',dict(gewicht=1,bauch=1)),('muskulös',dict(muskel=1)),('Frau',dict(frau=True)),('Frau, schlank',dict(frau=True,gewicht=-1)),('Frau, kräftig',dict(frau=True,gewicht=1)),('Kind, 9',dict(alter=9)),('alt, 80',dict(alter=80))]
    tafel('koerper',[(t,f"zeig({O(outfit=n,**v)},'gehen',25,{{hoch:.94,weit:2.08}})") for n in('hemd','hoodie','anzug') for t,v in V],250,480,9)
FARBE={'jeans':'#2f4f7c','latzhose':'#2d5f96','warnweste':'#d8f020','laborkittel':'#f4f5f6','hemd':'#a9c4e2','sakko':'#34435f','mantel':'#a5712c'}; PAL=['#c8553d','#3f6f8f','#7a8b4f','#d9a441','#8a5a83','#4f7f72','#b98a5a','#5b6fa8']
def einzelteile():
    ko=set('sneaker halbschuh stiefel schnuerstiefel gummistiefel sandalen badelatschen ballerinas'.split()); bw=set('krawatte fliege halstuch schal uhr handschuhe arbeitshandschuhe rucksack guertel hosentraeger'.split()); K=[]
    for n in SCH:
        if n in ko or n in bw: continue
        fr='m' not in GESCHL[n]; unten=re.search('jeans|hose|shorts|leggings|rock$|strumpf|socken|kniestr',n) and n not in('latzhose','gehrock'); lang=n in('mantel','parka','laborkittel','kleid','abendkleid','kittelschuerze','latzhose','gehrock','langrock'); r=dict(hoch=.55,weit=1.25) if unten else dict(hoch=.88,weit=1.6) if lang else dict(hoch=1.18,weit=.95)
        t=[dict(schnitt=n,farbe=FARBE.get(n,PAL[len(K)%8]))]; K.append((n,f"zeig({O(teile=t,frau=fr,haar='kurz' if not fr else 'bob')},'stehen',22,{json.dumps(r)})"))
    for i in range(0,len(K),24): tafel(f'einzelteile_{i//24+1}',K[i:i+24],290,360,8)
def schuhe():
    K=[]
    for n in ['sneaker','halbschuh','stiefel','schnuerstiefel','gummistiefel','sandalen','badelatschen','ballerinas']:
        fr=n=='ballerinas'; K.append((n,f"zeig({O(teile=[n],frau=fr)},'stehen',38,{{hoch:.13,weit:.44}})"))
    K.append(('barfuss',f"zeig({O(outfit='baden')},'stehen',38,{{hoch:.13,weit:.44}})")); K.append(('Farben: sneaker',f"zeig({O(teile=[dict(schnitt='sneaker',farbe='#c8372d',farbe_z='#f3f1ea')])},'stehen',38,{{hoch:.13,weit:.44}})")); tafel('schuhe',K,400,330,5)
def zubehoer():
    k='{hoch:1.66,weit:.5}'; H=['bauhelm','cap','muetze','hut','strohhut','zylinder','melone','schiebermuetze','matrosenmuetze','schirmmuetze','schiffchen','barett']; B=['rund','eckig','pilot','katze','horn','halbrand','sonnenbrille','schutzbrille']
    K=[(h,f"zeig({O(outfit='hemd',hut=h,frau=h in('strohhut','schiffchen','barett'))},'stehen',28,{k})") for h in H]+[(b,f"zeig({O(outfit='rolli',brille=b,frau=b in('katze','rund'))},'stehen',18,{{hoch:1.63,weit:.36}})") for b in B]
    K+=[('kopfhoerer',f"zeig({O(outfit='jogger',kopfhoerer=True)},'stehen',40,{k})")]
    for n,kw,g,r in [('krawatte',{},15,'{hoch:1.32,weit:.6}'),('fliege',{},15,'{hoch:1.4,weit:.45}'),('halstuch',dict(frau=True),15,'{hoch:1.4,weit:.45}'),('schal',{},20,'{hoch:1.3,weit:.75}'),('rucksack',{},150,'{hoch:1.2,weit:.85}')]: K.append((n,f"zeig({O(outfit='hemd',zusatz=[n],**kw)},'stehen',{g},{r})"))
    K+=[('uhr',f"zeig({O(outfit='tshirt' if 'tshirt' in OUT else 'alltag',zusatz=['uhr'])},'stehen',75,{{hoch:.93,weit:.4}})"),('handschuhe',f"zeig({O(outfit='winter')},'stehen',60,{{hoch:.88,weit:.4}})"),('arbeitshandschuhe',f"zeig({O(outfit='kanalarbeiter')},'stehen',60,{{hoch:.88,weit:.4}})"),('hosentraeger',f"zeig({O(outfit='arbeiter1904')},'stehen',20,{{hoch:1.2,weit:.8}})"),('guertel',f"zeig({O(outfit='marineoffizier1945')},'stehen',15,{{hoch:1.03,weit:.36}})")]
    tafel('zubehoer',K,290,300,8)
def stoffe():
    q=open(ENG+'/kleidung.js').read(); n=re.findall(r"(\w+):\[",re.search(r'const GEWEBE=\{(.*?)\};',q).group(1)); m=re.findall(r"(\w+):\d",re.search(r'const MUSTER=\{(.*?)\};',q).group(1)); K=[('Gewebe '+g,f"zeig({O(teile=[dict(schnitt='tshirt',farbe='#6f86a6',gewebe=g)])},'stehen',10,{{hoch:1.28,weit:.26}})") for g in n]+[('Muster '+g,f"zeig({O(teile=[dict(schnitt='tshirt',farbe='#e9e4d8',muster=g,farbe2='#2f4f7c')])},'stehen',10,{{hoch:1.22,weit:.5}})") for g in m]; tafel('stoffe',K,290,290,8)
for n in sys.argv[1:] or ['outfits','haltung','koerper','einzelteile','schuhe','zubehoer','stoffe']: globals()[n]()

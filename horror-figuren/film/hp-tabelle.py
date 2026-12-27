# Logik-Tabelle: python3 film/hp-tabelle.py <plan.json> <stand.txt> > pruefung/halbpapa-logik.md
import json, re, sys
p = json.load(open(sys.argv[1])); st = open(sys.argv[2]).read().split('\n'); E = {}
for z in open('film/einst-halbpapa.txt'):
    if '|' in z and z[0] != '#': q = z.rstrip('\n').split('|'); E[q[0]] = q
W = {'emil': 'Emil', 'papa': 'Papa', 'kopieL': 'halber Papa', 'kopieR': 'halber Papa', 'halbemilL': 'halber Emil', 'halbemilR': 'halber Emil', 'halbL': 'halber Emil', 'halbR': 'halber Emil'}
O = dict(schnitt='Haus im Schnitt', zimmer='Emils Zimmer', flur='Flur oben', garten='Garten', strasse='Straße', platz='Wendeplatz', kabine='Fahrerkabine')
SI = {'kabine'}
def halt(k): return 'steht' if k > 1.32 else 'gebeugt oder kniet' if k > 1.0 else 'sitzt oder hockt' if k > .5 else 'liegt oder kauert'
F = {5:'Halber Papa zeigte die falsche Hälfte. Behoben',17:'Emil stand woanders als am Ende von 16. Behoben',18:'Emil war plötzlich weg. Behoben: er geht sichtbar',29:'Handy sprang in die andere Hand. Behoben: er wechselt sichtbar',30:'Handy fehlte beim Abschließen. Behoben: linke Hand',31:'Rechte Gesichtshälfte war zu sehen. Behoben: liegt im Dunkeln',33:'Emil rückte weg. Behoben: bleibt an der Tür',36:'Haltung passte nicht zu 35. Behoben: kniet',39:'Satz „Es lächelt“, aber nur Rücken im Bild. Behoben',34:'Kopf war am Anfang abgeschnitten. Behoben',40:'Handy lag allein da, Emil lief aus dem Bild. Behoben: unter der Hand, Weg bis ans Bett',49:'Emil lag plötzlich. Behoben: legt sich sichtbar hin',50:'Handy war weg. Behoben: liegt neben der Hand',55:'Papa stand plötzlich. Behoben: steht sichtbar auf',65:'Standort. Behoben',69:'Handy verschwand. Behoben: legt es auf den Tisch',73:'Handy tauchte auf. Behoben: nimmt es vom Tisch',76:'Weg zum Fenster fehlte. Behoben, Handy kommt in die Tasche',98:'Abstand zum Lkw sprang. Behoben',100:'Emil lief durch das Auto. Behoben: läuft daran vorbei',101:'Papas Handy verschwand. Behoben: steckt es ein',105:'Emil sprang in die Mitte. Behoben: rutscht hinüber',110:'Hand steckte im Bauch. Behoben',113:'Handy tauchte auf. Behoben: aus der Tasche',116:'wie 110. Behoben',118:'Falsche Hälfte. Behoben',119:'Kamera sah die heile Seite. Behoben',121:'Emil sprang zurück. Behoben: rutscht',125:'Sitzplatz sprang. Behoben. Schatten lag auf der Wand. Behoben',129:'Weg zur Tür fehlte. Behoben, Hand erst am Knie, dann am Knopf',130:'Rückweg fehlte. Behoben',133:'Emil saß am Vortag mit im Lkw. Behoben: Papa allein',158:'Handy in der anderen Hand als in 155, dazwischen zwei Bilder an anderem Ort',146:'Asche sah aus wie Konfetti. Behoben: feine Flocken',148:'wie 146. Behoben, bleibt als Haufen liegen',153:'Handy lag schon in der Hand. Behoben: klingelt in der Tasche',156:'Schlüssel fehlte im Schloss. Behoben: steckt',161:'Schattenkante stand neben dem Kopf. Behoben: gehört jetzt zur Figur, bis 170'}
D = lambda n: 'Tür zu, Fenster zu' if n < 30 else 'Tür abgeschlossen, Schlüssel steckt, Fenster zu' if n < 77 else 'Tür abgeschlossen, Fenster offen' if n < 95 else 'Tür abgeschlossen, Fenster zu'
print('''# Halbpapa: Logik-Durchgang, alle 174 Einstellungen (Regel 54)

Kleidung gleich in jeder Einstellung, auch im Dunkeln: Emil Schlafanzug rot-weiß gestreift, barfuß. Papa und der halbe Papa blauer Overall mit hellen Streifen, Brille, Schnurrbart.
„→“ heißt: so endet die Einstellung. Grundlage sind gemessene Standorte am ersten und letzten Bild jeder Einstellung.
Ab Nummer 94 (Schwarz) ist „Emil“ die Kopie: er atmet nicht sichtbar, nur Papa haucht.

| Nr. | Ort | Wer, Haltung | Handy | Tür, Fenster, Scheibe | Fund |
|---|---|---|---|---|---|''')
for b in p['bilder']:
    n = b['nr']; Z = [z for z in st if z.startswith(f"{n} {b['name']} ")]; H = '–'; w = []
    for z in Z:
        if ' HANDY ' in z:
            H = z.split(' HANDY ')[1].strip().replace('gruenes', 'grünes').replace('->', '→')
            for a, c in W.items(): H = re.sub(rf'\b{a}\b', c, H)
            continue
        q = z.split(' '); r = [float(x) for x in re.findall(r'Kopf (-?[\d.]+)', z)]; wer = W.get(q[3], q[3])
        if b['ort'] in SI and q[3] in ('emil',) or (b['ort'] == 'kabine' and q[3] == 'papa' and n > 129): h = 'sitzt'
        elif b['ort'] in ('kabine', 'platz') and q[3] == 'emil' and .7 < r[0] < 1: h = 'sitzt'
        else:
            h = halt(r[0])
            if len(r) > 1 and halt(r[1]) != h: h += ' → ' + halt(r[1])
        if ' -> ' in z and '→' not in h: h += ', bewegt sich'
        if q[3] == 'emil' and (95 <= n <= 101 or n == 164): h = 'rennt' if n != 101 else 'rennt zur Tür'
        t = f'{wer} {h}'
        if t not in w: w.append(t)
        else: w[w.index(t)] = t.replace('halber Papa', 'zwei halbe Papas')
    o = b['ort']; d = D(n) if o in ('zimmer', 'schnitt', 'flur') else ('Fenster offen' if n < 159 else 'Fenster nur als Bild im Kopf offen') if o == 'garten' else (('Fahrertür offen, wird zugezogen' if n in (100, 101, 102, 103) else 'Fahrertür geht auf und zu' if n == 130 else 'Türen zu') + ', Scheibe ' + ('gesprungen' if 126 <= n != 133 else 'heil')) if o in ('kabine', 'platz') else '–'
    print(f"| {n} | {O.get(o, o)} | {'; '.join(w) or 'niemand im Bild'} | {H} | {d} | {F.get(n, 'passt')} |")

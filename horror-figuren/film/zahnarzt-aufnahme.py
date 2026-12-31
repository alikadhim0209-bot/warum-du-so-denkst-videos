"""Aufnahmeliste -> buecher/zahnarzt-aufnahme.md und .json. Ein Stueck = zusammenhaengende Zeilen einer Rolle. Erzeugt nichts. Aufruf: python3 film/zahnarzt-aufnahme.py"""
import json, os, sys
sys.dont_write_bytecode = True
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../bau/zahnarzt-buch')
from daten import S
JONAS, ARZT, TEL = ('Paul - Friendly but Confident', '95KdOEhYVFqJAU4IIlRK'), ('Lucian – Velvet Voice', 'UHf453EvLVOvTUulToi3'), ('Irene wise and confident', '6BJSwM3QRbAChpMT6OLF')
R = {'Jonas (erzählt)': ('erz', JONAS), 'Jonas': ('jonas', JONAS), 'Der Arzt': ('arzt', ARZT), 'Dr. Ilmrath (Telefon)': ('tel', TEL), 'Das Ding': ('ding', ARZT)}
Z = []; n = z = teil = 0
for s in S:
    if s[0] == 'T': teil = s[1]
    if s[0] != 'B': continue
    n += 1
    for rolle, regie, t in s[1]['zeilen']: z += 1; Z.append(dict(k=f'Z{z}', bild=n, teil=teil, rolle=R[rolle][0], v=R[rolle][1], t=(f'[{regie}] ' if regie else '') + t, roh=t))
TON = {i + 1: q[1]['ton'] for i, q in enumerate([q for q in S if q[0] == 'B'])}
def wo(muster):   # Bildnummern aus der Tonspalte des Buchs, nicht geschaetzt
    import re
    L = [i for i, t in TON.items() if re.search(muster, t)]; assert L, muster; o = []
    for i in L:
        if o and o[-1][1] == i - 1: o[-1][1] = i
        else: o.append([i, i])
    return ', '.join(str(a) if a == b else f'{a} bis {b}' if b > a + 1 else f'{a}, {b}' for a, b in o)
ZAHL = set('eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig dreißig'.split())
zahl = lambda t: all(w in ZAHL or w.endswith('undzwanzig') or w.endswith('unddreißig') for w in t.lower().replace('.', '').split())
ST = []
def stueck(name, rolle, L):
    if L: ST.append(dict(datei='zahnarzt-' + name, rolle=rolle, stimme=L[0]['v'][0], voice_id=L[0]['v'][1], zeilen=[q['k'] for q in L], text='\n\n'.join(q['t'] for q in L), zeichen=sum(len(q['t']) for q in L) + 2 * (len(L) - 1), L=L))
W = lambda r, te=0: [q for q in Z if q['rolle'] == r and (not te or q['teil'] == te)]
zaehlt = [q for q in W('jonas') if zahl(q['roh']) and q['teil'] == 3]
stueck('arzt-korrektur', 'korrektur', [q for q in W('arzt') if zahl(q['roh']) and q['bild'] > 2])
stueck('jonas-zaehlt', 'zaehlt', zaehlt)
stueck('erz', 'erz', W('erz'))
for te in (1, 2, 3): stueck(f'jonas-{te}', 'jonas', [q for q in W('jonas', te) if q not in zaehlt])
for te in (1, 2, 3): stueck(f'arzt-{te}', 'arzt', [q for q in W('arzt', te) if not (zahl(q['roh']) and q['bild'] > 2)])
stueck('ding', 'ding', W('ding')); stueck('telefon', 'tel', W('tel'))
SAMMLUNG = [('Regen am Fenster', 'regen_fenster', wo('Regen')), ('Wanduhr', 'wanduhr', wo('[Uu]hr')), ('Lampe summt', 'neonroehre', wo('Lampe summt')), ('Lampenschalter', 'lichtschalter_2, _4', wo('[Ss]chalter')), ('Schlüssel, Bund', 'schluessel_dreht, schluesselbund_1 bis _4', wo('Schlüssel|Bund')), ('Klinke', 'klinke_ruettelt, klinke_1 bis _4', wo('Klinke')), ('Schläge gegen Glas', 'faust_tuer_1 bis _4', wo('gegen Glas')), ('Papier', 'papier', wo('Papier')), ('Stoff', 'stoff', wo('Stoff')), ('Stuhl', 'stuhl_1 bis _4', wo('Stuhl |Stühle|Stuhl,')), ('Handy', 'handy_vibriert, telefon_klingelt', wo('Klingelton')), ('Tropfen', 'wassertropfen_1, _2', wo('[Tt]ropf')), ('Atem Mann', 'atem_mann', wo('[Aa]tem|atmen')), ('Herzschlag, Herzrasen', 'herzschlag_handy, herzrasen_handy', wo('Herz')), ('Körper fällt', 'koerper_faellt_1, _2, _4', wo('Körper')), ('Flur, leer', 'klinikflur_1 bis _4', '22, 97'), ('Schrecksekunden', 'schreck_schlag, schrei_verzerrt, geigen_reissen, knochen_brechen', wo('SCHRECK')), ('Spannung', 'spannung_steigt, drone_dunkel, schlag_tief', wo('[Tt]iefer|Riser|Geigen steigen'))]
G = [('zahn_klack', 'Bild ' + wo('[Kk]lack'), 1, 'One single dry hard click of a tooth hitting a tooth, extremely close, as if inside the listener\'s own skull, bone conduction, very short, no reverb, no music, no voices'),
     ('zaehne_schnappen', 'Bild ' + wo('schnappen'), 1.2, 'Jaws full of teeth snapping shut once, brutal hard bite, wet and bony, extremely loud and close, sharp attack, no music, no voices'),
     ('zahn_naehmaschine', 'Bild ' + wo('Nähmaschine'), 3, 'Teeth chattering faster and faster like a sewing machine, dry and mechanical, very close, stops abruptly, no music, no voices'),
     ('kiefer_haut', 'Bild ' + wo('Kiefer|Haut|knochen'), 3, 'Jaw joint cracking twice, then tight wet skin stretching slowly from the inside, disgusting, very close, no music, no voices'),
     ('stuhl_motor', 'Bild ' + wo('motor'), 2.5, 'Electric dental chair motor whining up suddenly and very loud, then a hard metal clunk at the end stop, close, no music, no voices'),
     ('ablage_scheppert', 'Bild ' + wo('scheppert|Blecheimer'), 2.5, 'Steel instrument tray and a metal bucket crashing onto a hard floor, instruments scattering, small room, sharp attack, no music, no voices'),
     ('aquarium', 'Bild ' + wo('[Aa]quarium|Blubbern'), 8, 'Quiet aquarium filter bubbling steadily in an empty waiting room at night, close, calm loop, no music, no voices'),
     ('gummischuhe', 'Bild ' + wo('[Gg]ummi(schuhe|sohle)|Sohlen'), 5, 'Slow footsteps in rubber clogs on wet linoleum in an empty hallway, soft squeak on every step, a key ring swinging, no music, no voices')]
ges = sum(q['zeichen'] for q in ST); B = H + '/../buecher/zahnarzt-aufnahme'
json.dump(dict(modell='eleven_v4', stuecke=[{k: v for k, v in q.items() if k != 'L'} for q in ST], geraeusche=[dict(datei=a, bild=b, sekunden=c, text=d) for a, b, c, d in G], sammlung=[dict(was=a, name=b, bild=c) for a, b, c in SAMMLUNG]), open(B + '.json', 'w'), ensure_ascii=False, indent=1)
WIE = {'erz': 'Jonas erzählt, nah und ruhig, kurz nach der Nacht. Kein Märchenton, keine Trailerstimme.', 'jonas': 'Dieselbe Stimme im Moment: erst höflich, dann wach, dann Angst.', 'zaehlt': 'Das Zählen: leer, freundlich, ohne Gefühl, gleichmäßig wie eine Uhr. Zwischen zwei Zahlen eine kleine Pause zum Schneiden. Das ist die wichtigste Aufnahme des Films.', 'arzt': 'Weich, leise, höflich, erschöpft. Nie böse, nie laut.', 'korrektur': 'Nur beim Verbessern: scharf und blitzschnell, er kann nicht anders. Bild 23, 77 und 89.', 'ding': 'Dieselbe Stimme wie der Arzt, langsam und leer. Wird in der Mischung viel tiefer und nasser gelegt.', 'tel': 'Sachlich, ruhig. Bekommt Telefonklang.'}
o = [f"""# Aufnahmeliste `zahnarzt`

**Noch nichts aufgenommen, nichts erzeugt, keine Credits ausgegeben. Erst nach der ausdrücklichen Freigabe.** Maschinenlesbar in `zahnarzt-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, noch nicht angehört)
Keine davon steht in `besetzung.json`, keine ist für `plakat` vorgesehen.

| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Jonas, Erzählung und Zählen | **{JONAS[0]}** | `{JONAS[1]}` | jung, warm, spontan, klingt wie ein echter Mensch und nicht wie ein Sprecher | Jakob `1DwTnatVV6DjV1wDcwUd` (klarer, gut für Spannung) |
| Der falsche Zahnarzt, das Ding | **{ARZT[0]}** | `{ARZT[1]}` | mittleres Alter, weich, eher tief, kann Figuren und feine Wechsel | Timothy Twilight `fNQuGwgi0iD0nacRyExh` (noch sanfter) |
| Dr. Ilmrath am Telefon | **{TEL[0]}** | `{TEL[1]}` | ältere Frau, ruhig, klare Autorität | Kathy Calm `9VojQrRhoFFUbqyNRsxF` |

Zuerst die kostenlosen Hörproben anhören. Paul spricht laut Beschreibung eher schnell: Klingt das Zählen gehetzt, Jakob nehmen.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `zahnarzt`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen. Zusammen rund **{ges} Zeichen** Sprache.
1. **Korrektur** zuerst, dann **Zählen**. Klingt eins davon nicht echt: **anhalten und melden**.
2. Die übrigen {len(ST) - 2} Sprechstücke in dieser Reihenfolge. Die Leerzeilen zwischen den Zeilen lassen, dort wird geschnitten.
3. Die {len(G)} Geräusche. Alles andere kommt aus der Sammlung. Die Schreie am Ende kommen ebenfalls aus der Sammlung.
4. Sofort herunterladen und sichern, Wort für Wort gegen das Buch prüfen, Lautzeiten messen, `film/stimme/zahnarzt.json` schreiben. Schnitt, Lippen und Untertitel richten sich danach. Teile danach neu messen, nichts strecken.

## 1. Sprache"""]
for q in ST:
    o.append(f"\n### `{q['datei']}` · {q['stimme']} · {len(q['zeilen'])} Zeilen, {q['zeichen']} Zeichen\n{WIE[q['rolle']]}\n\n| Zeile | Bild | Text |\n|---|---|---|")
    o += [f"| {x['k']} | {x['bild']} | {x['t']} |" for x in q['L']]
o.append('\n## 2. Neue Geräusche (`eleven_text_to_sound_v3`, je einmal)\n| Datei | Wo | s | Eingabe |\n|---|---|---|---|')
o += [f'| `{a}` | {b} | {c} | `{d}` |' for a, b, c, d in G]
o.append('\n## 3. Aus der Sammlung, kostet nichts\nVor der Mischung nachsehen, ob jede Datei wirklich da ist.\n\n| Was | Name | Bild |\n|---|---|---|')
o += [f'| {a} | `{b}` | {c} |' for a, b, c in SAMMLUNG]
open(B + '.md', 'w').write('\n'.join(o) + '\n')
k = sorted(int(x[1:]) for q in ST for x in q['zeilen']); assert k == list(range(1, z + 1)), 'Zeile fehlt oder doppelt'
print(len(ST), 'Stuecke', ges, 'Zeichen', z, 'Zeilen, alle genau einmal'); [print(q['datei'], q['zeilen']) for q in ST]

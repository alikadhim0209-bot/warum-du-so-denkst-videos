"""Aufnahmeliste -> buecher/dolmetscherin-aufnahme.md und .json. Ein Stueck = zusammenhaengende Zeilen einer Rolle. Erzeugt nichts. Aufruf: python3 film/dolmetscherin-aufnahme.py"""
import json, os, re, sys
sys.dont_write_bytecode = True
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../bau/dolmetscherin-buch')
from daten import S
SAMIRA, REUTER, MARTIN = ('Annabell - Clear, warm female', 'NgJT2MH21QwkYX8nxGmP'), ('Helmut - Distinctive and Authentic', '5KvpaGteYkNayiswuX2h'), ('Finn - Friendly Conversational Voice', '1J0wWp4zPQIvsK7Xwh34')
R = {'Samira (erzählt)': ('erz', SAMIRA), 'Samira': ('samira', SAMIRA), 'Reuter': ('reuter', REUTER), 'Martin': ('martin', MARTIN)}
Z = []; n = z = teil = 0
B = [s for s in S if s[0] in 'TB']
for s in B:
    if s[0] == 'T': teil = s[1][0] if isinstance(s[1], (tuple, list)) else s[1]; continue
    n += 1
    for rolle, regie, t in s[1]['zeilen']:
        z += 1; regie = regie.strip('[] ')
        Z.append(dict(k=f'Z{z}', bild=n, teil=teil, rolle=R[rolle][0], v=R[rolle][1], t=(f'[{regie}] ' if regie else '') + t, roh=t))
ST = []
def stueck(name, rolle, L):
    if L: ST.append(dict(datei='dolmetscherin-' + name, rolle=rolle, stimme=L[0]['v'][0], voice_id=L[0]['v'][1], zeilen=[q['k'] for q in L], text='\n\n'.join(q['t'] for q in L), zeichen=sum(len(q['t']) for q in L) + 2 * (len(L) - 1), L=L))
W = lambda *r: [q for q in Z if q['rolle'] in r]
kam = [q for q in W('samira') if q['bild'] in (11, 67) or q['bild'] >= 91]
laut = [q for q in Z if q['bild'] in (53,) or (q['rolle'] == 'martin' and q['bild'] in (64, 81))]
stueck('kamera', 'kamera', kam)
stueck('martin-schreit', 'laut', [q for q in laut if q['rolle'] == 'martin'])
stueck('erz', 'erz', W('erz'))
for te in (1, 2, 3): stueck(f'samira-{te}', 'samira', [q for q in W('samira') if q['teil'] == te and q not in kam])
for te in (1, 2, 3): stueck(f'reuter-{te}', 'reuter', [q for q in W('reuter') if q['teil'] == te])
stueck('martin', 'martin', [q for q in W('martin') if q not in laut])
assert sorted(int(k[1:]) for q in ST for k in q['zeilen']) == list(range(1, z + 1)), 'Zeile fehlt oder doppelt'
# Geraeusche: dieselbe Liste wie im Buch, nur einmal gepflegt
buch = open(H + '/../buecher/dolmetscherin-einstellungen.md').read(); i = buch.index('### Vorhanden'); SAMMLUNG = [[c.strip() for c in l.strip('|').split('|')] for l in buch[i:buch.index('### Fehlt', i)].split('\n') if l.startswith('| ') and not l.startswith('| Wofür')]
ges = sum(q['zeichen'] for q in ST); assert ges <= 3600, ges
A = H + '/../buecher/dolmetscherin-aufnahme'
json.dump(dict(modell='eleven_v4', stuecke=[{k: v for k, v in q.items() if k != 'L'} for q in ST], geraeusche=[], sammlung=[dict(was=a, name=b) for a, b in SAMMLUNG]), open(A + '.json', 'w'), ensure_ascii=False, indent=1)
WIE = {'kamera': 'Samira redet direkt mit uns: nah, müde, trocken, in den letzten Zeilen echte Panik. Der Satz mit „neben mir“ in Bild 67 wird **nicht** betont. Das ist die wichtigste Aufnahme des Films.',
       'laut': 'Martin schreit und fleht. Bild 53 klingt später wie vom Aufnahmegerät, der Mensch muss trotzdem zu hören sein.',
       'erz': 'Samira erzählt, nah und ruhig. Kein Märchenton, keine Trailerstimme.', 'samira': 'Dieselbe Stimme im Raum. Beim Mitlesen etwas gleichmäßiger, sonst ganz normal.',
       'reuter': 'Tief, knapp, müde. Ab Bild 63 echte Angst. Bild 56 bekommt Sprechanlagen-Klang, Bild 53 Aufnahme-Klang.', 'martin': 'Weich, heiser, erschöpft. Ein ganz normaler, netter Mensch.'}
o = [f"""# Aufnahmeliste `dolmetscherin`

**Noch nichts aufgenommen, nichts erzeugt, keine Credits ausgegeben. Erst nach der ausdrücklichen Freigabe.** Maschinenlesbar in `dolmetscherin-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, noch nicht angehört)
Alle sechs Stimmen in der Tabelle kommen auf keinem der hier geladenen Film-Branches und nicht in `besetzung.json` vor.

| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Samira, auch Erzählung | **{SAMIRA[0]}** | `{SAMIRA[1]}` | jung, klar, warm, ruhig, setzt gute Pausen | Clara West `p3PXBllUMbQE3CpehWbA` (reifer, wie im Dokumentarfilm) |
| Reuter | **{REUTER[0]}** | `{REUTER[1]}` | tief, rau, ehrlich, unverwechselbar | Alexander `A4Yn8VXRxdefW577r0SK` (jünger, glatter) |
| Martin | **{MARTIN[0]}** | `{MARTIN[1]}` | warm, natürlich, klingt wie ein echter Mensch | Benni `phYFnUf42IOdIU4OIa1X` (lockerer) |

Zuerst die kostenlosen Hörproben anhören. **Helmut** ist als „alt“ eingeordnet: Klingt er älter als Mitte 50, Alexander nehmen. **Annabell** muss auch schreien können, das zeigt erst Stück 1.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `dolmetscherin`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen. Zusammen **{ges} Zeichen** Sprache, Grenze 3600.
1. **Samira in die Kamera** zuerst, dann **Martin schreit**. Klingt eins davon nicht echt: **anhalten und melden**.
2. Die übrigen {len(ST) - 2} Stücke in dieser Reihenfolge. Die Leerzeilen zwischen den Zeilen lassen, dort wird geschnitten.
3. Geräusche: **keine neuen**, alles kommt aus der Sammlung.
4. Sofort herunterladen und sichern, Wort für Wort gegen das Buch prüfen, Lautzeiten messen, `film/stimme/dolmetscherin.json` schreiben. Klangdateien nie ins öffentliche Repo. Schnitt, Lippen und Untertitel richten sich danach. Teile danach neu messen, nichts strecken.

**Nicht aufnehmen:** die stummen Lippensätze und den Satz aus Bild 97. Den sagt niemand, er steht nur unten.

**Die fremde Stimme** wird aus den fertigen Aufnahmen von Martin (später Reuter) gebaut: rückwärts, tiefer, gedämpft, dazu leises Flüstern. Sie darf nach keiner echten Sprache klingen. Vor dem Mischen eine Probe von 5 Sekunden an den Horror-Chat.

## 1. Sprache"""]
for q in ST:
    o.append(f"\n### `{q['datei']}` · {q['stimme']} · {len(q['zeilen'])} Zeilen, {q['zeichen']} Zeichen\n{WIE[q['rolle']]}\n\n| Zeile | Bild | Text |\n|---|---|---|"); o += [f"| {x['k']} | {x['bild']} | {x['t']} |" for x in q['L']]
o.append('\n## 2. Geräusche aus der Sammlung, kostet nichts\nVor der Mischung nachsehen, ob jede Datei wirklich da ist. In welchem Bild was klingt, steht im Buch in der Tonspalte.\n\n| Wofür | Name |\n|---|---|'); o += [f'| {a} | {b} |' for a, b in SAMMLUNG]
open(A + '.md', 'w').write('\n'.join(o) + '\n'); print(len(ST), 'Stuecke', z, 'Zeilen', ges, 'Zeichen', len(SAMMLUNG), 'Geraeusche'); [print(q['datei'], len(q['zeilen']), q['zeichen']) for q in ST]

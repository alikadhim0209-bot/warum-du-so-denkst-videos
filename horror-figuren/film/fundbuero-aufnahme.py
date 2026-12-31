"""Aufnahmeliste -> buecher/fundbuero-aufnahme.md und .json. Eine Datei je Stueck, Stueck = zusammenhaengende Zeilen einer Rolle. Aufruf: python3 film/fundbuero-aufnahme.py"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from fundbuero_daten import S
NELE, FREMD, RUTH = ('Louisa v2', '1iF3vHdwHKuVKSPDK23Z'), ('Thomas Schendel', 'Fghah4fztZORbiKfIGAs'), ('Ramona - Calm & Soothing Voice', 'yUy9CCX9brt8aPVvIWy3')
R = {'Erzählstimme': ('erz', NELE), 'Nele': ('nele', NELE), 'Der Fremde': ('fremder', FREMD), 'Ruth': ('ruth', RUTH), 'Der Fremde (mit Neles Stimme)': ('fremder-nele', NELE)}
Z = []; n = z = teil = 0
for s in S:
    if s[0] == 'TEIL': teil = s[1]
    if s[0] != 'B': continue
    n += 1
    for rolle, t in s[3]: z += 1; Z.append(dict(k=f'Z{z}', bild=n, teil=teil, rolle=R[rolle][0], v=R[rolle][1], t=t))
ST = []   # je Rolle und Teil ein Stueck; die Erzaehlstimme und Neles geliehene Stimme ganz am Stueck
for r in ['erz', 'nele', 'fremder', 'ruth', 'fremder-nele']:
    for te in ([0] if r in ('erz', 'fremder-nele') else [1, 2, 3]):
        L = [q for q in Z if q['rolle'] == r and (te == 0 or q['teil'] == te)]
        if L: ST.append(dict(datei=f"fundbuero-{r}{'-' + str(te) if te else ''}", rolle=r, stimme=L[0]['v'][0], voice_id=L[0]['v'][1], zeilen=[q['k'] for q in L], text='\n\n'.join(q['t'] for q in L), zeichen=sum(len(q['t']) for q in L) + 2 * (len(L) - 1), L=L))
G = [('uhr_einzeln', 'Bild 7, 34, 73, 102', .8, 'Single split-flap station clock digit flipping over once, dry plastic flap clack with a tiny metal hinge click, very close, dry room, no music, no voices'),
     ('uhr_ratternd', 'Bild 34', 2, 'Old railway split-flap display changing four digits one after the other, fast rattling plastic flaps, last flap lands with a clear clack, close, slight tiled hall echo, no music, no voices'),
     ('ring_rollt', 'Bild 101', 3.5, 'Small thin silver ring dropped on a stone tile floor from waist height, one bright ping, three quick smaller bounces, then rolls away on its edge with a fine thin ringing and tips over against leather with a soft tick, extremely quiet room, very close, no music, no voices'),
     ('zettel_laut', 'Bild 88, 96, 105, 106', 4, 'Hundreds of small dry stiff paper tags rustling at once like a swarm of insects, starting suddenly, moving around the listener, brittle and sharp, no wind, no music, no voices'),
     ('zettel_atem', 'ganzer Film, leise', 6, 'Very quiet slow breathing made only of dry paper tags rustling, in and out, inside a heavy coat, very close, no voice, no wind, no music')]
SCHREI = '[screams in terror] Aaaaaaah! Neeeeein!'
ges = sum(q['zeichen'] for q in ST) + len(SCHREI)
json.dump(dict(modell='eleven_v4', stuecke=[{k: v for k, v in q.items() if k != 'L'} for q in ST], schrei=dict(datei='fundbuero-schrei', voice_id=NELE[1], text=SCHREI, bild=106), geraeusche=[dict(datei=a, bild=b, sekunden=c, text=d) for a, b, c, d in G]), open(H + '/../buecher/fundbuero-aufnahme.json', 'w'), ensure_ascii=False, indent=1)
o = [f"""# Aufnahmeliste `fundbuero`

**Noch nichts aufgenommen, nichts erzeugt. Erst nach der Freigabe.** Alles steht genauso maschinenlesbar in `fundbuero-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, nicht angehört)
| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Nele, Erzählstimme, der Fremde mit Neles Stimme, Schrei | **{NELE[0]}** | `{NELE[1]}` | erwachsen, warm, gefühlvoll, Standarddeutsch. Eine Stimme für alles, das ist der letzte Kniff des Films | Leonie `uvysWDLbKpA4XvpD3GI6` |
| Der Fremde | **{FREMD[0]}** | `{FREMD[1]}` | tief, von streng bis beruhigend, wirkt höflich und gefährlich | Alexander `kkJxCnlRCckmfFvzDW5Q` |
| Ruth (nur am Telefon) | **{RUTH[0]}** | `{RUTH[1]}` | erfahrene Schauspielerin, ruhig, hörbar älter als Nele | Leonie `uvysWDLbKpA4XvpD3GI6`, falls sie nicht schon Nele spricht |

Vor der Aufnahme die drei kostenlosen Hörproben anhören. Passt Louisa nicht für Angst und Schrei, zuerst dort tauschen.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `fundbuero`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen, eine je Satz. Zusammen rund **{ges} Zeichen** Sprache.
1. Schrei zuerst: Klingt er nicht echt oder nicht nach Nele, **anhalten und melden**, bevor der Rest aufgenommen wird.
2. Die {len(ST)} Sprechstücke unten, in dieser Reihenfolge. Leerzeile zwischen den Zeilen lassen, dort wird später geschnitten.
3. Die 5 Geräusche.
4. Alles sofort herunterladen und sichern, dann mit eigener Spracherkennung Wort für Wort gegen das Buch prüfen, Lautzeiten messen und `film/stimme/fundbuero.json` schreiben. Der Film richtet sich danach von selbst.

## 1. Schrei
**`fundbuero-schrei`** · {NELE[0]} · Bild 106, 3 bis 4 s · `{SCHREI}`
Beginnt ohne Anlauf, reißt am Ende ab. Er darf nicht nach Film klingen, sondern nach Nele.

## 2. Sprache"""]
for q in ST:
    o.append(f"\n### `{q['datei']}` · {q['stimme']} · {len(q['zeilen'])} Zeilen, {q['zeichen']} Zeichen\n" + {'erz': 'Ruhig, freundlich, fast heiter. Spricht über Nele wie über eine Fremde.', 'fremder-nele': 'Dieselbe Stimme wie Nele, aber zu glatt und zu ruhig. Kein Atem davor.', 'ruth': 'Müde und nah. Der Telefonklang kommt erst in der Mischung dazu, sauber aufnehmen.', 'nele': 'Natürlich, erst freundlich, dann ängstlich, in Teil 3 fest.', 'fremder': 'Immer höflich, nie laut, nie eilig. Die Stimme ist schon ein wenig abgenutzt.'}[q['rolle']] + '\n\n| Zeile | Bild | Text |\n|---|---|---|')
    o += [f"| {x['k']} | {x['bild']} | {x['t']} |" for x in q['L']]
o.append('\n## 3. Geräusche (`eleven_text_to_sound_v3`, je einmal)\n| Datei | Wo | s | Eingabe |\n|---|---|---|---|')
o += [f'| `{a}` | {b} | {c} | `{d}` |' for a, b, c, d in G]
open(H + '/../buecher/fundbuero-aufnahme.md', 'w').write('\n'.join(o) + '\n'); print(len(ST), 'Stuecke', ges, 'Zeichen', [(q['datei'], q['zeichen']) for q in ST], sum(len(q['zeilen']) for q in ST), 'Zeilen')

"""Aufnahmeliste -> buecher/plakat-aufnahme.md und .json. Ein Stueck = zusammenhaengende Zeilen einer Rolle. Erzeugt nichts. Aufruf: python3 film/plakat-aufnahme.py"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from plakat_daten import S
LEA, FRAU, FAHRER = ('Emily - Natural & Likable', 'I592VybgtSQDGgm2P1db'), ('Nadine Narrative – Warm & Expressive', 'mlDV16PgT63p9bCPQh7X'), ('Achim – Deep, Expressive German Narrator', '1AE3v0DPQUkbdMdUf6T8')
R = {'Lea (erzählt)': ('erz', LEA), 'Lea': ('lea', LEA), 'Die Frau': ('frau', FRAU), 'Der Fahrer': ('fahrer', FAHRER), 'Die zwei (mit Leas Stimme)': ('zwei', LEA)}
Z = []; n = z = teil = 0
for s in S:
    if s[0] == 'TEIL': teil = s[1]
    if s[0] != 'B': continue
    n += 1
    for rolle, t in s[4]: z += 1; Z.append(dict(k=f'Z{z}', bild=n, teil=teil, rolle=R[rolle][0], v=R[rolle][1], t=t))
SCHREI, LACH = 'Z97', 'Z57'   # eigene Stuecke, damit Laune und Lautstaerke nicht auf andere Zeilen ueberspringen
ST = []
for r in ['erz', 'lea', 'frau', 'fahrer', 'zwei']:
    for te in ([0] if r in ('erz', 'zwei') else [1, 2, 3]):
        L = [q for q in Z if q['rolle'] == r and (te == 0 or q['teil'] == te) and q['k'] not in (SCHREI, LACH)]
        if L: ST.append(dict(datei=f"plakat-{r}{'-' + str(te) if te else ''}", rolle=r, stimme=L[0]['v'][0], voice_id=L[0]['v'][1], zeilen=[q['k'] for q in L], text='\n\n'.join(q['t'] for q in L), zeichen=sum(len(q['t']) for q in L) + 2*(len(L) - 1), L=L))
EXTRA = [('plakat-schrei', LEA, 'Bild 98, Zeile Z97', '1,5 bis 2 s', '[screams at the top of her lungs, desperate] Maaaaaamaaaa!', 'Beginnt ohne Anlauf, volle Kraft vom ersten Laut an. Licht und Schrei kommen im selben Moment. Wird in der Mischung doppelt gelegt, eine Spur minimal versetzt und tiefer. Die Länge des letzten Bildes richtet sich nach diesem Schrei.'),
         ('plakat-lachen', LEA, 'Bild 50 (Zeile Z57), 59 und 74', '4 bis 5 s', '[forced short laugh] Haha.\n\n[laughs brightly, girlish, short] Hahaha!\n\n[laughs hard, faster and faster, breathless] Hahahahaha!', 'Drei Lacher hintereinander, dazwischen Pause. 1: gezwungen und kurz, Bild 50. 2: hell und echt, kommt in Bild 59 zweimal genau gleich aus dem Wald, erst links, dann rechts. 3: Bild 74, doppelt gelegt, bricht genau zugleich ab.')]
SAMMLUNG = [('Atem, Schnuppern', 'atem_frau', '1, 26, 32, 54, 57, 61, 65, 77, 85, 88, 89, 91, 96'), ('Herzschlag, Herzrasen', 'herzschlag', '8, 23 bis 25, 34, 46, 48, 53, 56, 57, 61, 68, 79, 86, 93, 94, 96'), ('Schritte auf Kies', 'schritt_kies_1 bis _4', '11, 24, 25, 54, 61, 66, 68, 80, 84'), ('Schritte im Treppenhaus', 'schritt_stein_1 bis _4', '90'), ('Autotür', 'autotuer_1 bis _4', '28, 37, 53'), ('Gurt', 'gurt_1 bis _4', '29, 32, 37, 52'), ('Motor', 'motor_start_1 bis _4, auto_innen', '13 bis 16'), ('Verriegelung', 'riegel_1 bis _4', '34, viermal'), ('Wind, Wald', 'wind', '19, 45, 66, 69'), ('Trafo der Lampe', 'neonroehre', '2, 10, 81'), ('Uhr im Auto', 'wanduhr', '31, 49'), ('Papier', 'papier', '21, 42, 43, 62'), ('Anzeige, Zeitschalter', 'lichtschalter_2, _4', '11, 75, 90, 91, 95'), ('Klinke, Tür', 'klinke_1 bis _4, tuer_knarrt', '35, 97'), ('Tropfen', 'wassertropfen_1, _2', '3, 21, 33, 92'), ('Stoff', 'stoff', '83, 85'), ('Schrecksekunden', 'schreck_schlag, schrei_verzerrt, geigen_reissen, knochen_brechen', '1, 13, 22, 35, 60, 67, 85, 98'), ('Spannung', 'spannung_steigt, drone_dunkel, schlag_tief', '6, 33, 34, 39, 41, 44, 64, 71, 75')]
G = [('kleister_nass', 'Bild 5, 9, 10, 22, 38, 47, 73, 83, 86', 3, 'Thick wet wallpaper paste slowly pulling apart in long sticky strings, then a wet smack, extremely close, dry room, no music, no voices'),
     ('kleister_klatscher', 'Bild 1, 35', 1.2, 'One heavy wet slap of a paste-soaked paper sheet hitting a wooden board right next to the ear, sharp attack, short sticky tail, no music, no voices'),
     ('buerste_eimer', 'Bild 4, 6, 7, 12, 15', 3, 'Wide paste brush stirring thick glue in a metal bucket, dripping, then two slow wet strokes across rough wood, close, quiet night, no music, no voices'),
     ('papier_reisst_nass', 'Bild 17, 18', 3, 'Damp layered poster paper being peeled and torn off a wooden wall in three separate slow rips, each one deeper, close, no music, no voices'),
     ('hupe_reifen', 'Bild 13', 2.5, 'Old station wagon car horn blasting once suddenly and very loud, tires skidding on gravel right after it, night forest, no music, no voices'),
     ('laub_schritte', 'Bild 54, 56, 58, 61', 5, 'Slow heavy footsteps in deep dry autumn leaves in a silent forest at night, two people, one step at a time, no music, no voices'),
     ('bus_haelt', 'Bild 79, 84, 87, 88', 8, 'City bus arriving on a quiet country road at night, brakes squeal softly, air brake hiss, pneumatic folding door opens, closes, bus drives away into the distance, no music, no voices'),
     ('haut_knochen', 'Bild 39, 67, 72, 76, 77, 83', 4, 'Close cracking of neck vertebrae twice, then tight wet skin stretching and a jaw joint popping, dry and disgusting, very close, no music, no voices')]
ges = sum(q['zeichen'] for q in ST) + sum(len(x[4]) for x in EXTRA)
json.dump(dict(modell='eleven_v4', extra=[dict(datei=a, stimme=v[0], voice_id=v[1], wo=w, dauer=d, text=t) for a, v, w, d, t, _ in EXTRA], stuecke=[{k: v for k, v in q.items() if k != 'L'} for q in ST], geraeusche=[dict(datei=a, bild=b, sekunden=c, text=d) for a, b, c, d in G], sammlung=[dict(was=a, name=b, bild=c) for a, b, c in SAMMLUNG]), open(H + '/../buecher/plakat-aufnahme.json', 'w'), ensure_ascii=False, indent=1)
WIE = {'erz': 'Lea erzählt, nah und ruhig, kurz nach der Nacht. Kein Märchenton, keine Trailerstimme.', 'lea': 'Dieselbe Stimme wie im Erzählen, aber im Moment: erst verwirrt, dann ängstlich, ab Bild 65 wach und fest.', 'frau': 'Mütterlich, weich, zu nah. Nie böse, nie laut, außer beim Rufen in 55 und 56.', 'fahrer': 'Freundlich, tief, geduldig. In Teil 1 muss man ihm glauben.', 'zwei': 'Leas Stimme, etwas heller und kindlicher. Wird in der Mischung doppelt gelegt. In Bild 82 kommt die erste Zeile von links, die zweite von rechts.'}
o = [f"""# Aufnahmeliste `plakat`

**Noch nichts aufgenommen, nichts erzeugt, keine Credits ausgegeben. Erst nach der ausdrücklichen Freigabe.** Maschinenlesbar in `plakat-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, noch nicht angehört)
Keine davon spricht im Fundbüro (Louisa v2, Thomas Schendel, Ramona), und keine steht in `besetzung.json`.

| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Lea, Erzählung, die zwei mit Leas Stimme, Lachen, Schrei | **{LEA[0]}** | `{LEA[1]}` | junge Frau, natürlich wie im Gespräch, feine Gefühle. Eine Stimme für alles, sonst stimmt die Verwandlung nicht | Emily E. `jT8mmBPqq9y1EwCWYWKS` (gefühlvoller, falls der Schrei nicht trägt) |
| Die Frau | **{FRAU[0]}** | `{FRAU[1]}` | mittleres Alter, warm, ausdrucksstark, kann mütterlich klingen | Selara `f4CMmiqpUwTRQGKON03I` |
| Der Fahrer | **{FAHRER[0]}** | `{FAHRER[1]}` | reif, tief, beruhigend, trotzdem ausdrucksstark | Simon Sanftmuth `zB5CEofFjQtvMGt3j7o7` |

Zuerst die kostenlosen Hörproben anhören. Klingen Frau und Lea zu ähnlich, die Frau tauschen.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `plakat`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen. Zusammen rund **{ges} Zeichen** Sprache.
1. **Schrei** zuerst, dann **Lachen**. Klingt eins davon nicht echt oder nicht nach Lea: **anhalten und melden**.
2. Die {len(ST)} Sprechstücke in dieser Reihenfolge. Die Leerzeilen zwischen den Zeilen lassen, dort wird geschnitten.
3. Die {len(G)} Geräusche. Alles andere kommt aus der Sammlung.
4. Sofort herunterladen und sichern, Wort für Wort gegen das Buch prüfen, Lautzeiten messen, `film/stimme/plakat.json` schreiben. Schnitt, Lippen und Untertitel richten sich danach. Teil 3 danach neu messen, nichts strecken.

## 1. Schrei und Lachen"""]
for a, v, w, d, t, wie in EXTRA: o.append(f'\n### `{a}` · {v[0]} · {w}, {d}\n```\n{t}\n```\n{wie}')
o.append('\n## 2. Sprache')
for q in ST:
    o.append(f"\n### `{q['datei']}` · {q['stimme']} · {len(q['zeilen'])} Zeilen, {q['zeichen']} Zeichen\n{WIE[q['rolle']]}\n\n| Zeile | Bild | Text |\n|---|---|---|")
    o += [f"| {x['k']} | {x['bild']} | {x['t']} |" for x in q['L']]
o.append('\n## 3. Neue Geräusche (`eleven_text_to_sound_v3`, je einmal)\n| Datei | Wo | s | Eingabe |\n|---|---|---|---|')
o += [f'| `{a}` | {b} | {c} | `{d}` |' for a, b, c, d in G]
o.append('\n## 4. Aus der Sammlung, kostet nichts\nVor der Mischung nachsehen, ob jede Datei wirklich da ist.\n\n| Was | Name | Bild |\n|---|---|---|')
o += [f'| {a} | `{b}` | {c} |' for a, b, c in SAMMLUNG]
open(H + '/../buecher/plakat-aufnahme.md', 'w').write('\n'.join(o) + '\n')
k = sorted(int(x[1:]) for q in ST for x in q['zeilen']) + [97, 57]; assert sorted(k) == list(range(1, z + 1)), 'Zeile fehlt'
print(len(ST), 'Stuecke', ges, 'Zeichen', z, 'Zeilen, alle genau einmal')

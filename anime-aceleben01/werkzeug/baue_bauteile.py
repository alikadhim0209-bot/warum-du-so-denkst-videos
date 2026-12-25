#!/usr/bin/env python3
"""Schreibt BAUTEILE.md: die Berichte der Bau-Helfer (Aufruf, Optionen, Masse, Abweichungen, Offenes) je Paket.
Aufruf: python3 werkzeug/baue_bauteile.py <journal.jsonl> [<journal2.jsonl> ...]   (aus anime-aceleben01/)"""
import json, sys, pathlib
pakete = {}
for pfad in sys.argv[1:]:
    for z in open(pfad, encoding='utf8'):
        try: d = json.loads(z)
        except Exception: continue
        r = d.get('result')
        if d.get('type') != 'result' or not isinstance(r, dict) or 'paket' not in r: continue
        pakete[r['paket']] = r          # spaetere Fassung (nach Nachbesserung) gewinnt
kurz = lambda p: p.replace('/home/user/warum-du-so-denkst-videos/', '')
aus = ['# aceleben01 – Bauteile (aus den Berichten der Bau-Helfer)', '',
       'Wird von `werkzeug/baue_bauteile.py` neu geschrieben. Nicht von Hand ändern.',
       'Fehlt hier ein Paket, ist es noch im Bau: dann den Kopf der Datei selbst lesen.', '',
       'Fertig: ' + ', '.join(sorted(pakete)), '']
def liste(titel, v):
    if not v: return
    aus.append(f'**{titel}:**'); aus.append('')
    if isinstance(v, str): aus.append(v)
    else:
        for x in v: aus.append('- ' + (x if isinstance(x, str) else json.dumps(x, ensure_ascii=False)))
    aus.append('')
for name in sorted(pakete):
    r = pakete[name]
    aus += [f'## {name}', '', r.get('zusammenfassung', ''), '']
    liste('Dateien', [kurz(x) for x in r.get('dateien', [])])
    if r.get('aufruf'): aus += ['**Aufruf:**', '', '```js', r['aufruf'], '```', '']
    liste('Optionen', r.get('optionen'))
    liste('Maße und Anker', r.get('masse_anker'))
    liste('Bilder', [kurz(x) if isinstance(x, str) else x for x in r.get('bilder', [])])
    liste('Abweichungen vom Plan', r.get('abweichungen'))
    liste('Offen', r.get('offen'))
pathlib.Path('BAUTEILE.md').write_text('\n'.join(aus) + '\n', encoding='utf8')
print(len(pakete), 'Pakete:', ', '.join(sorted(pakete)))

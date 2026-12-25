#!/usr/bin/env python3
"""Prueft eine Roh-Aufnahme: ton/roh/<id>.json gegen sitzungen_teil*.json und <id>.mp3.
Aufruf: python3 werkzeug/pruefe_roh.py <id> [<id> ...]   (aus anime-aceleben01/)"""
import json, sys, subprocess, glob, os
basis = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ton', 'roh')
sitz = {}
for f in glob.glob(os.path.join(basis, 'sitzungen_teil*.json')):
    for a in json.load(open(f, encoding='utf8'))['aufnahmen']:
        sitz[a['id']] = a
ok = True
for i in sys.argv[1:]:
    fehler = []
    a = sitz.get(i)
    if not a:
        print(i, 'FEHLER: nicht in sitzungen'); ok = False; continue
    try:
        d = json.load(open(os.path.join(basis, i + '.json'), encoding='utf8'))
    except Exception as e:
        print(i, 'FEHLER: json', e); ok = False; continue
    w = d.get('words', [])
    if ' '.join(x['text'] for x in w) != ' '.join(a['sende_text'].split()):
        fehler.append('Woerter passen nicht zum Sendetext')
    letzte = -1
    for x in w:
        if not (isinstance(x['start'], (int, float)) and isinstance(x['end'], (int, float))): fehler.append('Zeit keine Zahl: %r' % x); break
        if x['end'] < x['start'] or x['start'] < letzte - 0.25: fehler.append('Zeit nicht aufsteigend bei %r' % x); break
        letzte = x['start']
    mp3 = os.path.join(basis, i + '.mp3')
    try:
        dauer = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3]).decode())
        if w and not (-0.6 < dauer - w[-1]['end'] < 1.5): fehler.append('Dauer %.2f passt nicht zum letzten Wortende %.2f' % (dauer, w[-1]['end']))
        if abs(dauer - float(d.get('duration_secs', dauer))) > 0.2: fehler.append('duration_secs passt nicht zur Datei')
    except Exception as e:
        fehler.append('mp3 fehlt oder kaputt: %s' % e)
    if d.get('session_id') != a['session_id']: fehler.append('session_id falsch')
    print(i, 'OK' if not fehler else 'FEHLER: ' + '; '.join(fehler))
    ok = ok and not fehler
sys.exit(0 if ok else 1)

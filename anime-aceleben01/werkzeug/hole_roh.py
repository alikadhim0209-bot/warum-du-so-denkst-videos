#!/usr/bin/env python3
"""Legt neue ElevenLabs-Aufnahmen in ton/roh ab. Liest gespeicherte Status-Antworten (creative_get_flow_run_status).
Aufruf: python3 werkzeug/hole_roh.py <antwort.json> [...]   Schreibt <id>.mp3, <id>.json, sitzungen_teil2.json, sitzungen_teil3.json."""
import json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); ROH = os.path.join(W, 'ton', 'roh')
IPA = {'/speɪd/': 'Spade', '/eɪs/': 'Ace', '/ˈdʒɪnbe/': 'Jinbe', '/ˈʁɔdʒɐ/': 'Roger', '/tiːtʃ/': 'Teach', '/θɛtʃ/': 'Thatch', '/daʊ̯n/': 'Down'}
auf = {a['text']: a for a in json.load(open(os.path.join(W, 'werkzeug', 'aufnahmen.json'), encoding='utf8'))}
teil = {2: [], 3: []}; laden = []
for f in sys.argv[1:]:
    d = json.load(open(f, encoding='utf8')); link = {g['generation_id']: g['fallback_download_url'] for g in d['generation_links']}
    for m in d['media']:
        g = m['generation_id']; sid = re.search(r'content_generation/([^/]+)/', m['url']).group(1)
        klar = m['prompt']
        for a, b in IPA.items(): klar = klar.replace(a, b)
        a = auf[klar]; n = int(a['id'][:2]); w = [{'text': x['text'], 'start': x['start'], 'end': x['end']} for x in m['words']]
        v = m['voice']; json.dump({'id': a['id'], 'session_id': sid, 'generation_id': g, 'voice_id': v['voice_id'], 'voice_name': v['name'].strip(), 'model_id': m['model_id'],
                   'duration_secs': m['duration_secs'], 'words': w}, open(os.path.join(ROH, a['id'] + '.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        teil[2 if n <= 19 else 3].append({'id': a['id'], 'sprecher': a['sprecher'], 'voice_id': v['voice_id'], 'voice_name': v['name'].strip(), 'modell': m['model_id'],
                   'flow_id': d['flow_id'], 'session_id': sid, 'skript_text': a['text'], 'sende_text': m['prompt']})
        laden.append((link[g], os.path.join(ROH, a['id'] + '.mp3')))
def hol(x):
    with urllib.request.urlopen(x[0], timeout=60) as r: b = r.read()
    open(x[1], 'wb').write(b); return len(b)
print(sum(ThreadPoolExecutor(6).map(hol, laden)), 'Bytes,', len(laden), 'Dateien')
for t, l in teil.items():
    l.sort(key=lambda x: x['id']); json.dump({'flow_id': l[0]['flow_id'], 'aufnahmen': l}, open(os.path.join(ROH, f'sitzungen_teil{t}.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(t, len(l), ' '.join(x['id'] for x in l))

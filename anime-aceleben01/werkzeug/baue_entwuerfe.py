#!/usr/bin/env python3
"""Baut aus upload_paket.md die vier Metricool-Entwürfe (Ungeplant): python3 werkzeug/baue_entwuerfe.py <urls.json> <ordner>
urls.json: { "1": video, "2": video, "3": video, "lang": video, "bild_quer": thumbnail, "bild_hoch": thumbnail }
Die Tage sind nur Platzhalter, der Entwurf erscheint nicht von selbst. „[ab TT.MM.]“ wird zu „bald“, solange kein Termin feststeht."""
import json, re, sys, os
P = open('upload_paket.md', encoding='utf-8').read()
def teil(a, b): return P[P.index(a):P.index(b)]
def bloecke(s): return [x.strip() for x in re.findall(r'```\n(.*?)\n```', s, re.S)]
def bald(s): return s.replace('auf YouTube bei @Ani.verse_22 [ab TT.MM.]', 'bald auf YouTube bei @Ani.verse_22')
U = json.load(open(sys.argv[1])); aus = sys.argv[2]; os.makedirs(aus, exist_ok=True)
Z = {s['nr']: s['start'] for s in json.load(open('../anime_tusche_plus/code/film/aceleben01/daten/zeiten.json'))['saetze']}
uhr = lambda t: f'{int(t) // 60}:{int(t) % 60:02d}'
TAGS = {'1': ['One Piece', 'Ace', 'Portgas D Ace', 'Ruffy', 'Sabo', 'Garp', 'Anime', 'One Piece deutsch'],
        '2': ['One Piece', 'Ace', 'Feuerfaust Ace', 'Whitebeard', 'Jinbe', 'Anime', 'One Piece deutsch'],
        '3': ['One Piece', 'Ace', 'Feuerfaust Ace', 'Ruffy', 'Whitebeard', 'Anime', 'One Piece deutsch']}
GEMEINSAM = {'draft': True, 'autoPublish': True, 'shortener': False}
yt = lambda titel, art, tags: {'title': titel, 'type': art, 'privacy': 'public', 'tags': tags, 'category': 'FILM_ANIMATION', 'madeForKids': False, 'isAiGeneratedContent': True}
def schreibe(name, d, zeit):
    d['publicationDate'] = {'dateTime': zeit, 'timezone': 'Europe/Berlin'}
    assert '[' not in d['text'] and len(d.get('youtubeData', {}).get('title', '')) <= 100, name
    json.dump(d, open(f'{aus}/{name}.json', 'w'), ensure_ascii=False, indent=1); print(name, zeit, '|', d.get('youtubeData', {}).get('title'), '\n' + d['text'], '\n---')
G = {'1': ('### 2.1', '### 2.2'), '2': ('### 2.2', '### 2.3'), '3': ('### 2.3', '\n## 3. Langes')}
for i, (n, (a, b)) in enumerate(G.items()):
    tt, tk, yt_titel, yt_text, yk, ig, ik = bloecke(teil(a, b))
    zeit = f'2026-12-28T{(10, 16, 22)[i]}:00:00'
    frage = tt.split('\n')[1]
    schreibe(f'teil{n}_youtube', {**GEMEINSAM, 'text': bald(yt_text), 'firstCommentText': yk, 'media': [U[n]], 'providers': [{'network': 'youtube'}], 'youtubeData': yt(yt_titel, 'short', TAGS[n])}, zeit)
    schreibe(f'teil{n}_tiktok_instagram', {**GEMEINSAM, 'text': bald(tt), 'firstCommentText': tk, 'media': [U[n]], 'providers': [{'network': 'tiktok'}, {'network': 'instagram'}],
             'tiktokData': {'title': frage, 'isAigc': True}, 'instagramData': {'type': 'REEL', 'isAiGenerated': True}}, zeit)
L = teil('### 3.2', '## 4. Thumbnail'); yt_text, tt, komm, tags = bloecke(L)
for nr in (13, 29, 45, 60, 76, 89, 102, 117): yt_text = yt_text.replace('[Zeit]', uhr(Z[nr]), 1)
schreibe('lang_youtube', {**GEMEINSAM, 'text': yt_text, 'firstCommentText': komm, 'media': [U['lang']], 'videoThumbnailUrl': U['bild_quer'], 'providers': [{'network': 'youtube'}],
         'youtubeData': yt('Was passiert, wenn du als Sohn des Piratenkönigs geboren wirst? | Aces ganzes Leben', 'video', [x.strip() for x in tags.split(',')])}, '2026-12-29T17:00:00')
schreibe('lang_tiktok', {**GEMEINSAM, 'text': tt, 'firstCommentText': komm, 'media': [U['lang']], 'videoThumbnailUrl': U['bild_hoch'], 'providers': [{'network': 'tiktok'}],
         'tiktokData': {'title': tt.split('\n')[1], 'isAigc': True}}, '2026-12-29T17:00:00')

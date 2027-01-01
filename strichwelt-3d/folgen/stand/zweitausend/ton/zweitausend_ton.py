"""Baut src/zweitausend.ton.json: jedes Geraeusch haengt an einem Wort, der Einsatz des Klangs wird gemessen und abgezogen."""
import json, re, os, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from sammlung import klang
SR = 48000; W = json.load(open(f'{H}/../src/zweitausend.zeit.json'))['woerter']
z = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); K = [z(w['w']) for w in W]
def ort(satz, nr=1):
    P = [z(s) for s in satz.split()]; n = 0
    for i in range(len(K)):
        if K[i:i + len(P)] == P:
            n += 1
            if n == nr: return i
    raise SystemExit('fehlt: ' + satz)
L = []
def g(satz, ab, name, laut, dauer, a=0, ende=False, auf='einsatz', nr=1, **k):
    i = ort(satz, nr); o = {'a': a} if a else {}
    if ende: i += len(satz.split()) - 1
    x = klang(name, dauer=dauer, seed=len(L), **o); x = np.abs(x if x.ndim == 1 else x.mean(1)); e = np.array([x[j:j + 480].max() for j in range(0, len(x), 480)]); v = {'einsatz': (e > .25 * e.max()).argmax() / 100, 'spitze': e.argmax() / 100, 'start': 0}[auf]
    E = dict(wort=W[i]['w'].strip('„“”,.?!:'), nr=K[:i + 1].count(K[i]), versatz=round(ab - v, 3), name=name, laut=laut, dauer=dauer)
    if ende: E['ende'] = True
    if o: E['optionen'] = o
    E.update(k); L.append(E)
def bett(satz, name, laut, bis, ab=0, ein=.3, aus=.5, nr=1, teil=None, **k):
    """Bett vom Wort bis zum Anfang der Wortfolge bis (oder 'ende'), in Stuecken von hoechstens teil Sekunden"""
    i = ort(satz, nr); t0 = W[i]['t'] + ab; t1 = 73.2 if bis == 'ende' else W[ort(bis)]['t']; d = t1 - t0 + .3
    if not teil or d <= teil: return g(satz, ab, name, laut, round(d, 2), auf='start', nr=nr, ein=ein, aus=aus, **k)
    t = t0
    while t < t1 - .05: # jedes Stueck haengt am letzten Wort davor
        q = max(j for j in range(len(W)) if W[j]['t'] <= t + 1e-6 or j == 0); e = min(teil, t1 + .3 - t); L.append(dict(wort=W[q]['w'].strip('„“”,.?!:'), nr=K[:q + 1].count(K[q]), versatz=round(t - W[q]['t'], 3), name=name, laut=laut, dauer=round(e, 2), ein=ein, aus=aus, **k)); t += teil - .5
# ---- Ort und Musik ----
L.append(dict(von=0, bis='ende', name='raum-regen_draussen', laut=-29))
bett('Ich', 'raum-trafo_brummen', -33, 'Nachts zählt', teil=5.5)
bett('Ich', 'musik-schleich', -23, 'Auf dem Bildschirm')
bett('Auf dem Bildschirm', 'musik-verspielt_1', -25, 'Oder Da quietscht', aus=.25)
bett('Die Putzfrau schaut', 'musik-schleich', -25, 'Nachts zählt')
bett('Nachts zählt', 'musik-spannung_1', -21, 'Hinter dir ist', aus=.3)
bett('Der Mann ist kreidebleich', 'musik-spannung_2', -25, 'Jetzt schauen dich')
bett('Jetzt schauen dich', 'musik-schleich', -22, 'ende', aus=.1)
# ---- 1 bis 3: gesehen, Faecher, zwanzig ----
g('Ich', .02, 'effekt-wucht', -6, 1.5)
g('hab’s gesehen', 0, 'alltag-schein', -9, .4)
g('Der Mann hinter dir', -.15, 'alltag-schritte_teppich', -11, 1.2, a=.1)
g('Und er zeigt auf', -.12, 'effekt-whoosh_sanft', -13, .9, a=.2)
g('deine Hände', .0, 'effekt-plopp', -9, .45)
g('Da drin stecken', .1, 'alltag-scheine_zaehlen', -6, 1.5)
g('zweitausend Euro', .25, 'effekt-ding', -9, 1.5)
g('Du wolltest zwanzig', .35, 'alltag-kasse_piep', -9, .7)
# ---- 4 bis 7: er wartet, grinst, teilt ----
g('Was machst du jetzt', .0, 'alltag-uhr_tickt', -7, 2.9, ende=True, auf='start', aus=.2)
for i, d in enumerate([.3, .52, .74, 1.3, 1.52]): g('machst du jetzt', d, 'alltag-holz_klopf', -9 + (i % 2), .2, ende=True)
g('Du sagst nichts', .15, 'alltag-schritte_teppich', -10, 1.1, a=.1)
g('Er grinst', .15, 'mensch-lachen_leise_mann', -9, 1.1)
g('Halbe-halbe', .15, 'alltag-scheine_zaehlen', -8, 1.1)
g('Tausend für dich', .0, 'effekt-plopp', -10, .45)
g('tausend für mich', .05, 'alltag-geldstapel', -9, .18)
g('Dann war ich', .1, 'alltag-stoff_jacke', -10, .8)
g('nie hier', .1, 'effekt-plopp_2', -10, .4)
# ---- 8 bis 9: Bildschirm, leerer Raum ----
g('Auf dem Bildschirm', .05, 'effekt-summen', -16, 1.6)
g('Auszahlung zwanzig', .0, 'alltag-taste_klick', -8, .3)
g('zwanzig Euro', .0, 'alltag-kasse_piep', -10, .7)
g('Das merkt doch', .1, 'effekt-whoosh_sanft', -14, 1.0, a=.2)
g('doch keiner', .2, 'alltag-wassertropfen', -12, .8)
g('Oder Da', -.12, 'alltag-taste_klick', -7, .3)
# ---- 10 bis 15: die Putzfrau ----
g('Da quietscht ein', -.1, 'alltag-rad_quietscht_2', -6, 2.2, a=.5)
g('Eimer', .55, 'alltag-eimer_abstellen', -8, .95, a=.45)
g('schaut dich an', .0, 'mensch-frau_hm', -11, .55)
g('schon mal einer', .0, 'alltag-tropfen_blecheimer', -13, .9)
g('so viel Glück', .3, 'effekt-ding', -14, 1.0)
g('hat er gemacht', .1, 'alltag-schein', -9, .4)
g('fragst du', .05, 'mensch-schlucken', -7, .4)
g('riesigen Fernseher', -.2, 'effekt-whoosh_sanft', -9, .8, a=.25)
g('Fernseher gekauft', .0, 'alltag-stoff_ruck' if os.path.exists('/home/user/claude-ai/zentrale/sounds/alltag-stoff_ruck.mp3') else 'alltag-stoff_jacke_2', -9, .6)
g('Sie wringt den', .1, 'alltag-stoff_auswringen', -6, .66)
g('Lappen aus', .2, 'alltag-tropfen_blecheimer', -8, 2.0)
g('Ganz langsam', .0, 'alltag-stoff_auswringen', -5, .66)
g('langsam Und dann', .2, 'alltag-wassertropfen', -9, .9)
g('kam der Brief', .0, 'alltag-papier_leicht', -6, .8)
g('Brief Nachts', .2, 'alltag-papierkugel', -7, .44)
# ---- 16: die Bank zaehlt nach ----
g('Nachts zählt', .0, 'effekt-dunkles_grollen', -15, 4.5, ein=.2, aus=1)
g('zählt die Bank', -.1, 'effekt-alarmglocke', -16, .9, aus=.3)
g('zählt die Bank', .0, 'alltag-scheine_zaehlen', -10, 2.25)
t0, t1 = W[ort('zählt die Bank')]['t'], W[ort('Jeden Schein')]['t'] + .5
g('Das Geld gehört', .0, 'alltag-scheine_zaehlen', -11, 1.8)
for s, d in [('nämlich nach', .3), ('dir nicht', .1), ('darf es zurückholen', .0), ('Jeden Schein', .0)]: g(s, d, 'alltag-melder_piep', -12, .35)
g('Sie darf es', -.1, 'alltag-schein', -8, .4)
g('es zurückholen', .1, 'alltag-schein', -8, .4)
g('Jeden Schein', .45, 'reel-klang_anstieg_am', -11, 1.9, a=1.0, auf='start', aus=.05)
# ---- 17 bis 19: die Wendung ----
g('Hinter dir ist', .1, 'mensch-herzschlag_laut', -10, 2.3, auf='start', aus=.2)
g('plötzlich ganz', -.3, 'alltag-schritte_teppich', -13, 1.3, a=.1)
g('Der Mann ist kreidebleich', .0, 'reel-bass_einschlag', -4, 1.9)
g('ist kreidebleich', .1, 'effekt-gasp', -11, .9, a=.5)
g('kreidebleich', .35, 'effekt-plopp_2', -11, .4)
g('Der Fernseher murmelt', -.05, 'alltag-papier_leicht', -7, .8)
g('murmelt er war', .1, 'mensch-schlucken', -6, .4)
g('war im Angebot', .0, 'alltag-bus_tuer', -11, 1.3)
g('Angebot Jetzt', .3, 'alltag-schritte_teppich', -11, 1.0, a=.1)
# ---- 20: A oder B ----
g('Jetzt schauen dich', .1, 'alltag-rad_quietscht_1', -9, 1.2, a=1.1)
g('beide an', .15, 'alltag-eimer_abstellen', -11, .95, a=.45)
g('A einstecken', -.05, 'alltag-holz_klopf', -5, .3)
g('A einstecken', .0, 'effekt-plopp', -9, .45)
g('Brief warten', .1, 'alltag-papier_leicht', -11, .7)
g('B zur Bank', -.05, 'alltag-holz_klopf', -5, .3)
g('B zur Bank', .0, 'effekt-plopp', -9, .45)
g('alles wieder hergeben', .1, 'alltag-schein', -9, .4)
g('wieder hergeben', .0, 'alltag-plattform_schiene', -14, 2.2, auf='start', aus=.3)
g('Was machst du', .0, 'alltag-uhr_tickt', -6, 1.9, nr=2, auf='start')
g('Was machst du', 1.0, 'effekt-wucht', -10, .9, nr=2, aus=.3)
json.dump(L, open(f'{H}/../src/zweitausend.ton.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'Klaenge')

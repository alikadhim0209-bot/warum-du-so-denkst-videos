"""Ton der Folge marathon: schreibt ../src/marathon.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Aufruf in arbeit/marathon/ton: python3 marathon_ton.py
Zusaetzliche ElevenLabs-Klaenge liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, re, runpy, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0, H); import sammlung as SA
F = os.path.relpath(H + '/zusatz', SA.O) + '/'
NEU = '''moep1 alltag-altes_auto_hupe 1.06 1.45|moep2 alltag-altes_auto_hupe 2.6 3.05|durchbruch alltag-maisfeld_durchbruch .76 2.6|alle_husten alltag-viele_husten .05 3.5|startschuss alltag-startpistole 0 1.2
oldie alltag-oldtimer_start 0 3.6|knurr alltag-bauch_knurren 0 1.3|darm effekt-blubbern_darm 0 3.8|hahn alltag-hahn 0 2.8|huhn alltag-huhn_gackert 0 3|fiept alltag-hund_fiept 0 1.4|schere alltag-schere 0 1.4|laub alltag-laub_rascheln 0 .8
mais alltag-mais_rascheln 0 2|maisb alltag-mais_brechen 0 3.8|biss alltag-karotte_knackt 0 .7|flasche alltag-flaeschchen 0 .7|einschenk alltag-einschenken 0 2.3|muenzh effekt-muenze_hell 0 .9|rasselm alltag-muenzen_rasseln 0 1.4|wuerfel alltag-wuerfel_rutscht 0 .7
tauben alltag-tauben_auf 0 1.5|stiefel alltag-stiefel 0 7.8|sprint effekt-sprint_erde 0 4.8|trommel effekt-trommel 0 2.4|radlos alltag-rad_rollt_allein 0 4.5|gitter effekt-gitter 0 1.6|wucht effekt-wucht 0 2.4|anstieg effekt-anstieg 0 4|gaehn mensch-gaehnen_mann 0 2.1
husten mensch-husten_mann 0 1.1|husten2 mensch-husten_mann_2 0 1.4|hustenk mensch-husten_kurz 0 .4|hicks mensch-hickser 0 .6|kraft mensch-held_kraft 0 1.4|held mensch-held_atem 0 2.9|lachtief mensch-mann_lacht_tief 0 2.8|dorflacht mensch-dorf_lacht 0 2.8|dorfschreck mensch-dorf_erschrickt 0 1.8
stoehnt mensch-menge_stoehnt 0 2.4|tuscheln mensch-tuscheln 0 2.8|jubel mensch-jubel 0 5.5|jubelm mensch-jubel_mann 0 1.4|jubelf mensch-jubel_frau 0 1.3|familie mensch-familie_jubelt 0 3.8|applausm mensch-applaus_menge 0 3|schnarch mensch-schnarchen_zelt 0 3.9|mhm mensch-mann_mhm 0 .6
tusch musik-blaskapelle_tusch 0 2.9|fanfare musik-fanfare 0 2|tuba musik-tuba 0 1.9|bumm reel-bumm_witz 0 1.4|bass reel-bass_einschlag .45 2.5|klangauf reel-klang_anstieg_am 0 3.8|klopf alltag-holz_klopf 0 .4|sanft effekt-whoosh_sanft 0 1.8|motoraus effekt-motor_aus .2 2.6
abwind alltag-waesche_flattert 0 1.4|kistez effekt-holzkiste_zerfaellt 0 3|schlurfg alltag-schritte_gras 0 1.2|maschine raum-schiffsdampfmaschine .1 7.8|stadion raum-stadion_jubel .2 14.6|meer raum-meer_moewen .2 29|murmel raum-menge_murmelt .2 9|nacht raum-grillen_nacht .2 19.5
m_keck musik-froehlich_ukulele 0 29.5|m_frech musik-verspielt_2 0 29.5|m_frech1 musik-verspielt_1 0 29.5|m_marsch musik-marsch 0 27.5|m_schleich musik-schleich 0 27.5|m_spannung musik-spannung_2 0 29.5|m_triumph musik-segeln_triumph 0 29.5
m_kapelle musik-kapelle 0 14.8|m_warm musik-warm_1 0 29.5|m_energie musik-spiel_energie 0 29.5|m_tanz musik-tanz 0 9.8|m_warm2 musik-warm_2 1.8 29.8'''
for z in re.split(r'[|\n]', NEU): n, f, a, b = z.split(); SA.T[n] = [(F + f, float(a), float(b))]
Z = json.load(open('../src/marathon.zeit.json')); E = Z['dauer']; L = []
r = lambda x: re.sub(r'[^a-z0-9äöüß]', '', x.lower()); W = [(x['t'], r(x['w'])) for x in Z['woerter']]
def w(s, n=1):
    q = [r(x) for x in s.split()]; T = [W[i][0] for i in range(len(W) - len(q) + 1) if [x[1] for x in W[i:i + len(q)]] == q]
    if len(T) < n: raise SystemExit(f'"{s}" Nr. {n} kommt im Text nicht vor')
    return T[n - 1]
def k(name, laut, t, d=None, art=None, h=None, **o):
    e = {'name': name, 'laut': laut, 't': round(max(0, t), 3)}; op = {}
    if d: e['dauer'] = round(d, 3)
    if art: op['art'] = art
    if h: op['hoehe'] = h
    if op: e['optionen'] = op
    e.update(o); L.append(e)
def b(name, von, bis, laut, art=None, **o):
    e = {'name': name, 'von': round(von, 3), 'bis': round(bis, 3), 'laut': laut}
    if art: e['optionen'] = {'art': art}
    e.update(o); L.append(e)
def m(name, von, bis, laut, ein=.5, aus=.9, **o):
    """Musik: laenger als die Aufnahme -> Stuecke mit Ueberblendung"""
    a, b_, _ = SA.T[name][0][1:] + (0,); lang = b_ - a; t = von
    while t < bis - .3:
        e = min(bis, t + lang); letzt = e >= bis - .3; k(name, laut, t, d=e - t, ein=ein if t == von else 1.2, aus=aus if letzt else 1.2, **o); t = e if letzt else e - 1.2

def laufen(t, n, laut=-10, d=.33, art=None, **o):
    for i in range(n): k('schritte', laut, t + i * d, art=art, seed=i, **o)
def hupe(t, laut=-5, **o): k('moep1', laut, t, **o); k('moep2', laut, t + .36, **o)
def bell(t, n=2, laut=-5, d=.45, **o):
    for i in range(n): k('hund', laut - i % 2, t + i * d, seed=i, h=.95 if i % 2 else 1.08, **o)
SA.BETT.update({'stadion', 'meer', 'murmel', 'nacht', 'maschine', 'radlos'})
s2 = w('Zweiunddreißig'); s3 = w('Das ist Felix'); s4 = w('Nur die Reise'); scf = w('Und dann winkt'); s5 = w('In Amerika trifft'); s6 = w('Was würdest'); hau = w('Nach Hause'); s7 = w('Er kommt an'); s8 = w('Peng'); s9 = w('Und Wasser'); s10 = w('Ganz vorn')
s11 = w('Und jetzt winkt'); s12 = w('Ein anderer', 2); s13 = w('Und Felix Der'); s14 = w('Dann riecht'); s15 = w('Sein Bauch'); sz = w('schläft ein'); s16 = w('Zur selben'); s17 = w('Er läuft ins'); s18 = w('Da ruft'); still = w('Es wird'); s19 = w('Da hinten'); s20 = w('Tom sieht'); s21 = w('Und so')
s22 = w('Und unter'); s23 = w('Und jetzt rennt'); s24 = w('Felix kommt'); s25 = w('Kein Kranz'); s26 = w('Und Fred'); jahr = w('Ein Jahr'); gew = w('wird Vierter'); vie = w('Vierter Von') + .12
# Betten je Ort
b('vogelzwitschern', 0, s2, -21); b('murmel', s2, w('Einer wird'), -16, ein=.1); b('vogelzwitschern', w('Einer wird'), s3, -20, seed=2); b('vogelzwitschern', s3, scf, -19, seed=3); b('meer', scf - .2, s5, -14, ein=.3); b('raumton', s5, s6, -18); b('murmel', s5, s6, -24, seed=1); b('regen', s6, w('Felix läuft'), -17); b('wind', s6, s7, -20)
b('stadion', s7, s8, -21); b('murmel', s7, s8, -18, seed=2); b('wind', s8 + 2, s9, -20, seed=2); b('grillen', s9, s10, -22); b('vogelzwitschern', s10, s13, -20, seed=4); b('murmel', s13, w('Und rennt weiter'), -20, seed=3); b('vogelzwitschern', s14, s15, -18, seed=5); b('grillen', s15, s16, -21, ein=1); b('nacht', sz, s16, -13, ein=.8, aus=.15)
b('wind', w('Kaputt'), s17, -19, seed=3); b('stadion', s17, still - .05, -14, ein=.25, aus=.06); b('wind', still + .1, s19, -25, seed=4); b('murmel', w('War doch'), s19, -24, ein=1.5, seed=4); b('wind', s19, s20, -20, seed=5); b('murmel', s20, s21, -19, seed=5); b('stadion', s21, s22, -15, seed=1, ein=.1)
b('nacht', s22, s23, -18, seed=1); b('vogelzwitschern', s22, s23, -21, seed=6); b('wind', s23, s24, -19, seed=6); b('stadion', s24, w('nach einem') - .1, -19, seed=2); b('stadion', vie + .3, s26, -11, seed=3, ein=.05); b('murmel', s26, jahr, -23, seed=6); b('stadion', jahr, E, -19, seed=4)
# Motor des alten Wagens
b('motor', .05, w('In Straßenschuhen') + .1, -11, 'alt', ein=.05); b('motor', w('In Straßenschuhen') + .1, w('Und gerade') - .2, -17, 'alt', seed=1); b('motor', w('Und gerade') - .2, s2, -10, 'alt', seed=2); b('motor', w('Autos und') - .5, w('Man hört') + .3, -12, 'alt', seed=3, aus=.6); b('motor', w('steigt er in') - .6, s12, -12, 'alt', seed=4); b('motor', s16, w('Peng Kaputt') - .05, -11, 'alt', ein=.1, aus=.04, seed=5); b('motor', w('einen Marathon Diesmal') - .2, E - .3, -19, 'alt', ein=.6, seed=6)
# Musik je Kapitel; bei "schlaeft ein" bricht sie ab
m('m_energie', .1, w('Einer trinkt') - .1, -19, ein=.05, aus=.15); m('m_frech', w('Und einer legt') - .1, s3 - .1, -20, aus=.3); m('m_keck', s3, s5 - .1, -19, ein=.2, aus=.25); m('m_schleich', s5, w('hat Felix') + .1, -18, ein=.2, aus=.06); m('m_warm2', w('sind es noch') - .5, s7 - .1, -20, ein=.8, aus=.3)
m('m_marsch', s7, w('Alle tragen') + 1.6, -19, ein=.15, aus=.2); m('m_schleich', w('Ein Werfer') - .2, w('Ratsch') - .05, -20, aus=.1, seed=1); m('m_spannung', s8 + .15, w('Man sieht'), -18, ein=.1, aus=.5); m('m_schleich', w('Der Chef'), s10 - .1, -20, seed=2); m('m_frech1', s10, w('Krämpfe') - .05, -19, ein=.2, aus=.1); m('m_keck', s11 - .2, s12 - .1, -17, ein=.15, aus=.2, seed=1)
m('m_energie', w('Hunde Sie') - .1, w('Nur leider') - .05, -17, ein=.05, aus=.08, seed=1); m('m_tanz', w('Aber beste'), s14 - .1, -18, ein=.15, aus=.2); m('m_frech', w('Äpfel'), s15 - .1, -19, ein=.1, aus=.15, seed=1); m('m_warm', s15 + 2.9, sz + .1, -18, ein=.6, aus=.05)
m('m_frech1', s16, w('Peng Kaputt') - .1, -19, ein=.2, aus=.03, seed=1); m('m_schleich', w('Gut ausgeruht'), s17 - .1, -19, ein=.3, aus=.3, seed=3); m('m_kapelle', s17 + .2, still - .1, -15, ein=.2, aus=.03); m('m_spannung', s19, s21 - .1, -20, ein=.6, aus=.15, seed=1); m('m_kapelle', s21 + 1.0, s22 - .1, -20, ein=.5, aus=.5, seed=1)
m('m_warm', s22 + .6, w('noch ein Rennen') - .05, -20, ein=.8, aus=.08, seed=1); m('m_triumph', s23 - .1, w('Ohne Training'), -16, ein=.1, aus=.4); m('m_triumph', vie + .35, w('rate mal') - .1, -17, ein=.1, aus=.4, seed=1); m('m_marsch', w('Schultern') - .5, s26 - .05, -17, ein=.3, aus=.1, seed=1); m('m_schleich', s26, jahr - .1, -20, ein=.2, aus=.1, seed=4); m('m_keck', jahr, E - .1, -18, ein=.2, aus=.25, seed=2)
# 1
hupe(.12, -3); laufen(.3, 9, -11, .35); k('wusch', -7, 3.68); laufen(3.8, 6, -7, .33); k('abwind', -9, w('abgeschnittener')); k('knurr', -1, w('leerem Bauch') + .05); hupe(w('Und gerade') + .3, -4); k('reifenquietschen', -13, w('überholt'), d=.6); k('lachtief', -11, w('anderer Läufer'), d=1.1); hupe(w('Im Auto') + .2, -3)
# 2
k('wucht', -4, s2, d=1.2); k('hammer', -2, s2 + .02); k('sprint', -7, s2 + .1, d=2.0); k('sprint', -10, s2 + .3, d=1.9, h=.85); k('stoehnt', -9, w('kommen nie'), d=1.4); bell(w('von Hunden') - .1, 3, -3, .4); k('wusch', -7, w('Einer trinkt') - .1); k('einschenk', -9, w('Einer trinkt'), d=.8); k('hicks', -2, w('Wasser Und') + .35); k('sanft', -9, w('Und einer legt')); k('schnarch', -3, w('im Rennen schlafen') + .3, d=1.9); k('muenzh', -10, w('wirklich passiert'), h=1.2); k('kamerablitz', -3, w('passiert Das') + .05); k('kameraverschluss', -5, w('passiert Das'))
# 3
k('klingeln', -7, s3 + .1); k('huhn', -8, w('ist Briefträger'), d=1.5); k('papier', -7, w('Briefträger auf')); laufen(w('Und er rennt'), 5, -8, .3, 'stein')
for i, x in enumerate(['Zur Post', 'von der Post', 'um die Post']): k('wusch', -4, w(x) + .25, h=1 + .1 * i)
laufen(w('Zur Post'), 10, -8, .29, 'stein'); k('tauben', -5, w('Zur Post') + .5); k('huhn', -5, w('herum Da') - .2, d=1); k('papier', -5, w('hört er') + .1, art='zeitung', d=.8); k('ding', -7, w('einen Marathon Bei') + .1); k('fanfare', -7, w('Bei Olympia') + .1, d=1.6)
# 4
k('bumm', -7, w('teuer Also')); k('wusch', -6, w('Also rennt')); laufen(w('Also rennt'), 8, -9, .3, 'stein'); ZZ = [w('sammelt Geld') + .45, w('sammelt Geld') + .95, w('Münze für') + .05, w('Münze für') + .5, w('Münze für') + .95]
[k('muenzh', -3 - i % 2, x, h=1 + .05 * i) for i, x in enumerate(ZZ) if x < scf - .1]; k('rasselm', -9, w('für Münze') + .3, d=.9); k('dampf', -4, scf + .1, d=1.4); k('tuba', -7, scf + .2, h=.55, d=1.5); k('familie', -8, w('ganze Stadt'), d=2.2); b('maschine', scf, s5, -18)
# 5
k('tuer_auf', -7, s5); k('klingeln', -10, s5 + .2); k('wuerfel', 0, w('Würfeln') + .05); k('lachtief', -7, w('ein Spiel'), d=1.2); k('wuerfel', -2, w('ein Spiel') + .5, h=1.1); k('stoppuhr', -9, w('Fünf Minuten'), d=.8); k('rasselm', -5, w('hat Felix') - .1, d=.8); k('bumm', -3, w('nichts mehr') + .15); k('muenzh', -6, w('Cent Und') + .05, h=.8); k('seufzer', -7, w('Cent Und') + .4); k('wusch', -5, w('Und bis zum')); k('sanft', -9, w('tausend Kilometer')); k('wind', -13, w('tausend Kilometer'), d=1.1)
# 6
k('donner', -11, s6 + .1, d=1.8); k('tropfen', -8, w('du tun') + .2); k('tropfen', -10, w('du tun') + .9); k('abwind', -11, hau + .3); laufen(w('Felix läuft'), 4, -7, .32); k('kraft', -9, w('Felix läuft') + .2); k('bremsen', -9, w('ein Wagen') + .2); k('knarzen', -7, w('ein Wagen') + .4); k('laub', -4, w('steigt er auf') + .25); k('knurr', 0, w('knurrendem Bauch') + .1)
# 7
k('reifenquietschen', -11, s7, d=.5); laufen(s7 + .1, 5, -7, .3); k('stoppuhr', -7, w('letzter Minute'), d=.9); k('held', -9, w('letzter Minute') + .5, d=1.2); k('abwind', -9, w('Alle tragen')); k('wusch', -7, w('Felix trägt')); k('rascheln', -7, w('lange Hose')); [k('klopf', -4, w('schwere Schuhe') + .15 + .3 * i, h=.7) for i in range(2)]; [k('klopf', -2, w('Ein Werfer') + .1 + .35 * i, h=.45) for i in range(3)]
k('schere', -4, w('eine Schere') + .1, d=.6); k('metall', -9, w('eine Schere') + .3, h=1.3); k('schere', 1, w('Ratsch'), d=.45); k('klebeband', -4, w('Ratsch') + .03, d=.4); k('klatsch2', -7, w('Ratsch') + .42) if 'klatsch2' in SA.T else k('plopp', -7, w('Ratsch') + .42); k('schere', 1, w('ratsch kurze'), d=.45, seed=1); k('klebeband', -4, w('ratsch kurze') + .03, d=.4, seed=1); k('tada', -8, w('Kurze Hose') + .1, d=1)
# 8, 9
k('einschlag', 0, s8, vorn=1); k('startschuss', 2, s8, vorn=1); k('wucht', -4, s8, d=1.4); k('tauben', -7, s8 + .15); k('sprint', -5, s8 + .45, d=3); k('sprint', -8, s8 + .6, d=3, h=.85); k('dampf', -11, w('heiß') - .2, d=1); k('stoehnt', -11, w('Grad heiß'), d=1.4); hupe(w('fahren Autos') + .2, -6); k('wind', -7, w('wirbeln Staub'), d=1.6)
k('alle_husten', -4, w('Man hört') - .2, d=2.8, aus=.6)
for i, (n, x, l) in enumerate([('husten', .45, -4)]): k(n, l, w('Man hört') + x, h=1 + .08 * (i - 1))
k('tropfen', -5, s9 + .55); k('tropfen', -8, s9 + 1.1); k('boing', -11, w('nirgends')); k('mhm', -8, w('Chef vom')); k('malen', -7, w('nämlich testen'), d=1); k('schluck', -5, w('was Durst')) if 'schluck' in SA.T else k('tropfen', -7, w('was Durst')); k('lachtief', -9, w('Kein Witz') - .1, d=1.1)
# 10, 11
laufen(s10, 9, -8, .33); k('dorfschreck', -14, w('hat er Krämpfe')); k('knarzen', -5, w('er Krämpfe') + .25, h=1.3); k('boing', -6, w('er Krämpfe') + .4); k('reifenquietschen', -13, w('bleibt stehen'), d=.4); k('klick', -6, w('Fred überlegt') + .3); k('ding', -6, w('überlegt Und') + .35); k('bremsen', -7, w('Und dann steigt')); k('tuer_zu', -3, w('ein Auto Und') + .25, art='auto'); k('bumm', -6, w('ein Auto Und') + .45)
hupe(s11 + .3, -4); k('lachtief', -10, w('winkt er'), d=1.2); k('wusch', -6, w('den anderen vorbei')); k('wusch', -7, w('vorbei wie'), h=1.1); k('tusch', -6, w('ein König') + .1, d=1.3); laufen(w('Die rennen'), 4, -5, .22); k('stoehnt', -12, w('Die rennen'), d=.9); k('seufzer', -5, w('Er sitzt') + .1)
# 12
laufen(s12, 7, -9, .3); k('luftholen', -7, w('zwei Probleme')); k('zaehne', -2, w('Mit Zähnen') + .1) if 'zaehne' in SA.T else k('schnappen', -2, w('Mit Zähnen') + .2); bell(w('Hunde Sie'), 3, 0, .38); k('schreck', -6, w('Hunde Sie') + .2); k('durchbruch', -2, w('durch ein'), d=1.7); k('maisb', -7, w('Maisfeld So') + .4, d=2.2); bell(w('schnell rennt'), 3, -6, .5, fern=.2); k('sprint', -6, w('So schnell'), d=2.2); k('reifenquietschen', -8, w('Nur leider'), d=.5); k('bumm', -3, w('falsche Richtung') + .1); k('knarzen', -8, w('Richtung Und') + .2); bell(w('Richtung Und') + .2, 1, -10, fern=.4)
# 13
k('wusch', -7, s13); k('knurr', -1, w('nichts gegessen') + .2); k('darm', -10, w('zwei Tagen'), d=1.4); k('jubelm', -6, w('beste Laune') + .2); laufen(w('Er bleibt'), 3, -9, .3); k('dorflacht', -7, w('mit den Zuschauern'), d=1.6); k('plopp', -3, w('zwei Pfirsiche') + .05); k('plopp', -4, w('zwei Pfirsiche') + .4, h=1.15); k('dorfschreck', -11, w('Pfirsiche Und'), d=.9); laufen(w('Und rennt weiter'), 4, -6, .24); k('biss', -7, w('weiter Dann') + .1)
# 14, 15
k('luftholen', -3, w('riecht er')); k('luftholen', -4, w('riecht er') + .5, seed=1); k('glitzer', -7, w('Äpfel')); k('laub', -7, w('ganzer Garten')); k('biss', 0, w('isst einen') + .1); k('kauen', -8, w('isst einen') + .45, d=.5)
for i in range(5): k('biss', -2 - i % 2, w('isst fünf') + .05 + .2 * i, h=1 + .05 * i)
k('plopp', -7, w('letzten waren')); k('glibber', -8, w('mehr ganz'), d=.6); k('boing', -9, w('ganz frisch') + .25, h=.8); k('darm', 0, s15 + .15, d=1.5); k('motor', -8, w('klingt jetzt'), d=1.6, art='lkw', aus=.3); k('dampf', -6, w('alter Bus') + .3, d=.9); k('hupe', -11, w('alter Bus') + .6, h=.5, d=.5); k('ding', -12, w('noch kein'), h=.8); k('laub', -5, w('Er legt')); k('rascheln', -7, w('den Baum')); k('gaehn', -6, w('den Baum') + .2, d=1.3); k('schnarch', -2, sz + .35, d=2.4); k('sprint', -10, sz + .8, d=1.9, aus=.3); k('wind', -14, sz + .7, d=2)
# 16
peng = w('Peng Kaputt'); k('wusch', -6, s16); k('knarzen', -5, w('ein Geräusch')); k('kette', -7, w('ein Geräusch') + .2, d=.7); k('einschlag', 1, peng, vorn=1); k('metall', -2, peng + .03); k('dampf', -5, peng + .15, d=1.4); b('radlos', peng + .15, peng + 1.9, -6, aus=.5); k('kistez', -10, peng + .1, d=1); k('klatsch', -5, w('Kaputt')) if 'klatsch' in SA.T else k('aufprall', -5, w('Kaputt') + .1, art='blech'); k('motoraus', -8, w('Kaputt') + .2, d=1.4)
k('tropfen', -10, w('steht Fred')); k('knarzen', -9, w('Gut ausgeruht') + .2); [k('boing', -11, w('ein paar Kilometer') + .5 * i, h=1.1) for i in range(2)]; k('ding', -7, w('dem Ziel') + .2); k('mhm', -5, w('Na ja')); k('lachtief', -11, w('denkt er'), d=.8); laufen(w('den Rest'), 5, -7, .3)
# 17, 18: Jubel, Kapelle, dann Stille
k('jubel', -6, w('ins Stadion') + .1, d=4, aus=1); laufen(s17, 8, -10, .33); k('trommel', -8, w('Als Erster'), d=1); k('familie', -5, w('springen auf'), d=2.6); k('tusch', -2, w('Die Musik') + .1, d=1.8); k('applausm', -6, w('Die Tochter'), d=2.8); k('laub', -8, w('den Kranz')); k('glitzer', -9, w('den Kranz') + .1)
k('aufprall', -4, s18 + .05, art='dumpf'); k('dorfschreck', -1, w('Auto gefahren') + .35, d=1.5); k('tuba', -3, still + .15, h=.8, d=1.2); k('muenzh', -12, still + .7, h=.7); k('husten', -11, w('schaut nach links') + .5, fern=.5); k('knarzen', -11, w('schaut nach rechts') + .1); k('tropfen', -9, w('nach rechts') + .5); k('lachtief', -7, w('nur Spaß') + .3, d=.7); k('bumm', -5, w('sagt er Aber') + .1); k('hustenk', -12, w('wer gewinnt'), fern=.4)
# 19, 20 (ernst, leise)
k('wusch', -8, s19); [k('schlurf', -8, w('kommt Tom') + .55 * i, seed=i) for i in range(4)]; k('held', -9, w('In Schlangenlinien'), d=1.6); k('tropfen', -7, w('Wasser geben')); k('seufzer', -9, w('Helfer nicht')); k('abstellen', -6, w('rohes Ei') + .1); k('einschenk', -9, w('Und Schnaps') + .1, d=.7); k('flasche', -5, w('eine Medizin') + .1); k('herz', -6, w('die heute'), d=2.4); k('dorfschreck', -5, w('bekannt ist') + .4, d=1.3)
k('klangauf', -12, s20, d=1.8); k('glitzer', -10, w('ein Ziel')); k('plopp', -7, w('keins ist') + .2); k('schlurf', -9, w('hinlegen')); k('knurr', -8, w('will essen') + .2); k('kraft', -8, w('halten ihn')); [k('abwind', -9, w('seine Beine') + .5 * i, d=.45, h=1.2) for i in range(4)]
# 21
k('abwind', -6, w('so gewinnt')); k('jubel', -5, w('gewinnt er', 1) + .2, d=4.5, aus=1.2); k('applausm', -6, w('langsamste Sieger'), d=2.8); k('fanfare', -7, w('je gab'), d=1.3); k('klopf', -8, w('so fertig') + .2); k('metall', -8, w('Pokal nicht'), h=1.5); k('aufatmen', -8, w('abholen kann') + .3)
# 22, 23
k('schnarch', -5, s22 + .05, d=1.4); k('plopp', -5, w('ein Auge') + .1, h=1.3); k('gaehn', 0, w('Felix gähnt') + .1, d=1.7); k('knarzen', -6, w('streckt sich')); k('laub', -7, w('streckt sich') + .3); k('mhm', -7, w('Ach ja')); k('klick', -8, w('Ach ja') + .3); k('schreck', -1, w('noch ein Rennen') + .45); k('wusch', -2, s23 - .05); k('sprint', -3, s23 + .1, d=4.6); laufen(w('In Straßenschuhen', 2), 5, -5, .24)
for i, (x, n) in enumerate([('einem der hustet', 'husten'), ('einem der sitzt', 'seufzer')]): k('wusch', -4, w('Vorbei an', i + 1) + .35, h=1 + .08 * i, pan=.4); k(n, -3, w(x) + .45, pan=.4)
k('wusch', -4, w('Vorbei an', 3) + .7, h=1.2, pan=.4); bell(w('einem der immer'), 5, -5, .42); k('sprint', -6, w('sitzt Vorbei'), d=4)
# 24: Anstieg, fast still, dann der Schlag
k('jubel', -9, w('ins Stadion Ohne'), d=1.8, aus=.6); laufen(s24, 6, -7, .3); k('knurr', -6, w('mit Bauchweh') + .2); k('klangauf', -6, vie - 2.5, d=2.0, aus=.1); k('herz', -6, w('nach einem'), d=1.7); k('luftholen', -8, vie - .5, d=.45)
k('einschlag', 0, vie + .32, vorn=1); k('wucht', -2, vie + .32); k('bass', -7, vie + .32); k('jubel', 0, vie + .35, d=5.2, aus=1.6); k('familie', -4, vie + .45, d=3.6); k('tusch', -5, vie + .5, d=2); k('applausm', -5, w('Von zweiunddreißig'), d=2.8)
# 25
k('boing', -11, w('Kein Kranz') + .2); k('klick', -7, w('Keine Medaille') + .2); k('tuscheln', -11, w('rate mal'), d=1.3); k('trommel', -6, w('wen die'), d=1.6); k('kraft', -3, w('die Schultern') - .1); k('jubel', -2, w('Schultern heben') + .1, d=2.2, aus=.4, seed=1); k('fiept', -7, w('heben Und')); W0 = w('wen die') + .5; wl = (w('heben Und') - .02 - W0) / 3; [(k('wusch', -4, W0 + wl * i, h=1 + .08 * i), k('jubelf', -6, W0 + wl * (i + .25), h=1 + .05 * i), k('abwind', -8, W0 + wl * (i + .85), d=.3)) for i in range(3)]; bell(w('heben Und') - .1, 2, -7, .4)
# 26
k('klopf', -5, s26 + .15, h=.6); k('gitter', -6, w('Der wurde')); k('hammer', 0, w('gesperrt') + .05); k('hammer', -2, w('gesperrt') + .35); k('bumm', -5, w('gesperrt') + .6); k('wusch', -6, jahr); laufen(w('gewann er wieder'), 6, -9, .3); k('tuer_auf', -4, jahr + 1.2); k('boing', -9, w('wieder einen') + .3); k('tuer_zu', -5, w('Diesmal ganz') + .15, art='auto'); k('jubel', -7, w('einen Marathon Diesmal') + .1, d=2.6, aus=.8); k('applausm', -9, w('Diesmal ganz'), d=1.8); k('mhm', -10, w('zu Fuß') + .1); k('ding', -5, w('Ehrenwort') + .2, h=1.2); hupe(E - .85, -4)
fehlt = sorted({e['name'] for e in L if e['name'] not in SA.T and not any(x.startswith(e['name'] + ':') for x in SA.T)})
if fehlt: raise SystemExit(f'Klaenge fehlen: {fehlt}')
json.dump(L, open('../src/marathon.ton.json', 'w'), ensure_ascii=False, indent=0); T = sorted(e['t'] for e in L if 't' in e and not e['name'].startswith('m_')); lu = [(round(a, 1), round(b_ - a, 1)) for a, b_ in zip(T, T[1:]) if b_ - a > 2.6]
print(len(L), 'Klaenge, Luecken ueber 2,6 s:', lu)
sys.argv = ['mischen.py', 'marathon', '--sprache', 'de', '--bild']; runpy.run_path('mischen.py', run_name='__main__'); M = 'marathon.de.mix.wav'
def miss(f): x = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; g = lambda s: float(x.split(s)[-1].split()[0]); return g('I:'), g('Peak:')
for d in (-1.8, -2.2, -2.6, -3.0, -3.5):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', M, '-af', f'aresample=192000,alimiter=limit={10 ** (d / 20):.4f}:attack=3:release=60:level=disabled,aresample=48000', '-c:a', 'pcm_s24le', 'tmp_z.wav'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_z.wav', '-c:a', 'aac', '-b:a', '224k', 'tmp_z.m4a'], check=True); i, p = miss('tmp_z.m4a')
    if p <= -1.0: break
os.replace('tmp_z.wav', M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')

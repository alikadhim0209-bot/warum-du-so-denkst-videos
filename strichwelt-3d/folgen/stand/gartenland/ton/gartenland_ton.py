"""Ton der Folge gartenland: schreibt ../src/gartenland.ton.json aus den Wortzeiten, mischt und begrenzt (auch der AAC-Ton hoechstens -1 dBTP).
Statt "neue_folge.sh gartenland ton" in arbeit/gartenland/ton: python3 gartenland_ton.py
Zusaetzliche ElevenLabs-Klaenge liegen in zusatz/ (aus Claude-AI zentrale/sounds, Namen im KAMERAPLAN). Der Ordner kommt NICHT ins Repo."""
import json, os, re, runpy, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0, H); import sammlung as SA
F = os.path.relpath(H + '/zusatz', SA.O) + '/'
NEU = '''miau alltag-katze_maunzt 0 1|miau2 alltag-katze_miaut 0 1|schnurr alltag-schnurren 0 3.2|briefschlitz alltag-briefschlitz .2 1.6|massband alltag-massband 0 .7|telefon alltag-telefon_alt 0 2|glimmt alltag-feuer_glimmt .05 5.9|birne alltag-knopf_gross .4 .8
laub alltag-laub_rascheln 0 .8|pinsel alltag-pinsel_wand .2 2|koffer alltag-viele_koffer_rollen .2 2.8|flattern alltag-waesche_flattert 0 1.4|scheine alltag-scheine_zaehlen 0 1.2|brutzeln alltag-ofen_heiss .1 4.7|troete alltag-partytroete 0 1.6|prost alltag-prost 0 1.5
fradklingel alltag-fahrradklingel 0 1.2|hebel alltag-hebelschalter 0 .8|flummi alltag-flummi_hopp 0 .2|klopf alltag-holz_klopf 0 .4|klatsch alltag-handtuch_klatsch 0 .9|feuer effekt-feuer_gross .2 29|stoss effekt-feuerstoss .3 1.9|strahl effekt-wasserstrahl .1 5.8
kick effekt-kick 0 .8|schnarch effekt-snore .1 3.6|flugzeug effekt-ueberflug 0 3.4|wucht effekt-wucht 0 2.4|anstieg effekt-anstieg 0 4|holzkiste effekt-holzkiste_zerfaellt 0 3|winde effekt-haspel_knarrt .2 2.8|stoffauf effekt-fallschirm_auf 0 1.2|sanft effekt-whoosh_sanft 0 1.8
hieb effekt-hieb_schwer 0 1|axt effekt-axt_schlag_baum 0 1|gitter effekt-gitter 0 1.6|motoraus effekt-motor_aus .2 2.6|applausm mensch-applaus_menge 0 3|jubel mensch-jubel 0 5.5|kinderjubel mensch-kinder_jubeln_los 0 2.5|dorfschreck mensch-dorf_erschrickt 0 1.8|dorflacht mensch-dorf_lacht 0 2.8
tuscheln mensch-tuscheln 0 2.8|stoehnt mensch-menge_stoehnt 0 2.4|husten mensch-husten_mann 0 1.1|kraft mensch-held_kraft 0 1.4|mhm mensch-mann_mhm 0 .6|tusch musik-blaskapelle_tusch 0 2.9|fanfare musik-fanfare 0 2|bass reel-bass_einschlag .45 2.5|bumm reel-bumm_witz 0 1.4
meer raum-meer_moewen .2 29|party raum-party .2 24|muell raum-muellauto_leerlauf .2 11.5|m_keck musik-froehlich_ukulele 0 29.5|m_frech musik-verspielt_2 0 29.5|m_marsch musik-marsch 0 27.5|m_schleich musik-schleich 0 27.5|m_spannung musik-spannung_2 0 29.5
m_triumph musik-segeln_triumph 0 29.5|m_kapelle musik-kapelle 0 14.8|m_warm musik-warm_1 0 29.5'''
for z in re.split(r'[|\n]', NEU): n, f, a, b = z.split(); SA.T[n] = [(F + f, float(a), float(b))]
SA.T['m_traurig'] = [('musik-traurig_1', 0, 29.5)]; SA.T['m_warm2'] = [('musik-warm_2', 1.8, 29.8)]
SA.BETT.update({'feuer', 'glimmt', 'meer', 'party', 'muell', 'brutzeln', 'strahl'})
Z = json.load(open('../src/gartenland.zeit.json')); E = Z['dauer']; L = []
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
def zu(t, laut=-3, **o): k('hebel', laut - 5, t - .32, **o); k('holzkl', laut, t, **o); k('metall', laut - 7, t + .02, h=.8, **o)  # Schranke faellt: Hebel, Holz, Blech
def stempeln(t, laut=-2, **o): k('stempel', laut, t, **o); k('klopf', laut - 7, t + .01, **o)
def laufen(t, n, laut=-9, d=.27, art=None, **o):
    for i in range(n): k('schritte', laut, t + i * d, art=art, seed=i, **o)
SA.T['holzkl'] = [('alltag-holzklotz', 0, .9)]
ge, bf, mo = w('Gestern war'), w('Bis ein Brief'), w('Und morgen'); amt = w('Der Brief ist'); reg = w('Regeln sind'); nacht = w('In der Nacht'); am = w('Am Morgen steht'); willk = w('Willkommen in')
g7 = w('Geht das'); s33 = w('Das haben'); erst = w('Erstens Land'); t8 = w('Drittens eine'); vb = w('Aber Fred'); eng = w('Vor England'); na = w('Na und'); t10 = w('Zurück nach'); t12 = w('Am Mittag'); t13 = w('Die Hecke ist'); t14 = w('Das sieht')
mor = w('Am nächsten Morgen'); t15 = w('Fred baut'); ab = w('Am Abend blinken'); t16 = w('Dann landet'); t17 = w('Bis Mittwoch'); t18 = w('Und dann wird'); t19 = w('Am Abend sitzt'); t20 = w('Es riecht'); hos = w('brennt Freds Hose'); sch = w('Dann der Schuppen'); t21 = w('Die Feuerwehr rast')
t22 = w('Da sieht'); ren = w('rennt er los'); br = w('bricht seine') + .05; dur = w('Schranke durch') + .5; t23 = w('Eine Schranke nach'); splat = w('Teig geflogen') + .12; t24 = w('Am Morgen raucht'); t25 = w('Die Zäune'); t26 = w('Fast Denn')
# Betten je Ort
b('vogelzwitschern', 0, mo, -20); b('gemurmel', mo, amt, -17); b('vogelzwitschern', amt, nacht, -20, seed=2); b('grillen', nacht, am, -16); b('vogelzwitschern', am, eng, -20, seed=3); b('meer', eng, na, -13, ein=.2); b('vogelzwitschern', na, t12, -20, seed=4)
b('gemurmel', t12, t13, -14); b('vogelzwitschern', t12, ab, -21, seed=5); b('grillen', ab, t16, -17, seed=2); b('vogelzwitschern', t16, t18, -20, seed=6); b('wind', t18, t19, -19); b('grillen', t18, t20, -18, seed=3); b('glimmt', t19, hos, -19); b('grillen', t20, ren, -21, seed=4)
b('feuer', sch, t21, -9, ein=.3); b('feuer', t21, t22, -19, seed=2); b('feuer', t22, ren, -15, seed=3); b('feuer', t23, splat, -15, seed=4, aus=.15); b('vogelzwitschern', t24, E, -18, seed=7); b('party', w('Die Fahnen'), t26, -15, ein=2, aus=1.2); b('party', t26, E, -25, seed=2)
# Musik je Kapitel
m('m_frech', .2, ge - .1, -19, aus=.25); m('m_warm2', ge, bf - .1, -20, ein=.2, aus=.15); m('m_spannung', mo - .1, amt - .05, -19, ein=.3, aus=.3); m('m_schleich', amt, w('fragt er') + .2, -20, aus=.3); m('m_keck', am, g7 + .2, -18, ein=.15, aus=.2, )
m('m_frech', w('Für ein Land'), vb - .2, -21, seed=1); m('m_triumph', eng, na - .05, -19, ein=.25, aus=.12); m('m_keck', t10, w('Und Herr Stempel') - .05, -20, aus=.1); m('m_schleich', w('Der steht hinten'), t14 - .1, -20); m('m_spannung', t14, mor - .1, -21)
m('m_marsch', mor, t16 - .1, -19, ein=.2); m('m_marsch', t16, t18 - .2, -20, aus=1.5, seed=1); m('m_traurig', t18 + .6, t20 - .2, -17, ein=1.5, aus=1.6); m('m_spannung', hos, w('stehen Schranke') - .05, -17, ein=.2, aus=.25)
m('m_triumph', t23 + .05, splat - .1, -16, ein=.1, aus=.15); m('m_warm2', t24, t25 - .1, -18, ein=1); m('m_kapelle', w('Die Fahnen'), t26 - .15, -17, ein=.4, aus=.12); m('m_schleich', w('steht Herr') - .2, w('Bei mir zu Hause') + .9, -21, aus=.5)
# 1 Haken
zu(.46, 0); k('wucht', -8, .46, d=.8); k('klingeln', -9, .6); k('luftholen', -9, .5, d=.6); k('sanft', -8, w('hier ist') - .2); zu(w('Mit Grenze') + .05, -4); k('fanfare', -8, w('König und') - .05, d=1.1); k('miau', -2, w('strengen Katze') + .35)
k('schritte', -6, 1.45, art='stein'); k('schritte', -7, 1.75, art='stein', seed=1); k('klopf', -6, 2.5); k('glitzer', -11, w('eigenes Land')); k('rascheln', -8, .95 + 4.2)
# 2
k('wusch', -7, ge); k('tropfen', -9, ge + .9); k('tropfen', -11, ge + 1.7, seed=1); k('briefschlitz', -4, bf + .2, d=1.1); k('papier', -5, w('Brief kam') + .5); k('wusch', -6, mo); k('hupe', -11, w('Stadt Schlange'), fern=.5)
k('sirene', -7, w('die Feuerwehr kommt') - .1); k('bremsen', -5, w('nicht durch')); k('wusch', -6, w('und Freds Hose')); k('stoss', -4, w('Hose brennt') - .05); k('schreck', -4, w('Hose brennt') + .45)
# 3, 4
k('papier', -6, amt + .1); stempeln(w('Amt Freds') + .05, -5); k('massband', -2, w('drei Zentimeter') - .15); k('laub', -6, w('Zentimeter zu')); k('klick', -7, w('zu hoch')); k('stein', -7, w('falsche Richtung') - .25, d=.7); k('boing', -9, w('Richtung Regeln') + .3)
k('papier', -8, reg + .3, art='zeitung', d=.8); k('klick', -8, w('nun mal') + .2); k('seufzer', -9, w('nun mal') + .45); k('klick', -3, w('einem anderen') + .36); k('birne', -5, w('einem anderen') + .36); k('glitzer', -10, w('einem anderen') + .5)
k('klopf', -7, w('sagt Herr') + .1); k('papier', -9, w('diesem Land gilt')); k('rascheln', -10, w('Da hebt') + .6); k('mhm', -10, w('fragt er') + .2)
# 5
for i, x in enumerate([.3, .85, 1.4, 1.95, 2.3]): k('hammer', -4 - (i % 2) * 2, nacht + x, seed=i, fern=.25)
k('miau2', -7, w('Hämmern') + .3); z0 = w('ein Zaun')
for i in range(6): k('klopf', -5, z0 - 1.0 + i * .2, h=1 + .07 * i)
k('plopp', -4, w('eine Schranke') - .3); zu(w('eine Schranke') + .5, -3); k('stoffauf', -5, w('und eine Fahne') + .3); k('flattern', -8, w('Fahne Darauf') + .5); k('tusch', -9, w('eine Bratwurst') + .1, d=2)
# 6
k('sanft', -6, willk + .2); k('papier', -8, willk + .9, art='zeitung', d=.9); k('massband', -6, w('Quadratmeter')); k('mhm', -7, w('ein Mann und') + .1); k('miau', -5, w('Katze Hauptstadt') + .1); k('knarzen', -5, w('der Gartenschuppen')); k('klopf', -7, w('Gartenschuppen') + .5)
# 7, 8
k('wusch', -5, g7 + .3); k('holzkl', 0, g7 + .57); k('wucht', -9, g7 + .57, d=1); k('schreck', -8, g7 + .6); [k('plopp', -6, g7 + .74 + .2 * i, h=1 + .1 * i) for i in range(4)]; k('schnarch', -8, w('Staaten 1933') + .05, d=.9); k('papier', -7, s33, art='zeitung', d=.8); k('malen', -7, w('wirklich aufgeschrieben'), d=1.4); stempeln(w('aufgeschrieben'), -2)
k('ding', -6, w('Hat er')); k('pinsel', -9, w('Hat er') - .05, d=.5); k('klick', -8, w('Zweitens ein')); k('ding', -7, w('die Katze', 1) + .15, h=.9); k('miau2', -7, w('die Katze') + .5)
k('wusch', -6, t8); k('glitzer', -7, w('die Krone') + .1); k('ding', -6, w('die Krone') + .25, h=1.1); k('tusch', -9, w('auf Und viertens') + .1, d=1.0); k('sanft', -9, w('mit dir'))
k('abstellen', -5, w('schwierig') - .4); k('metall', -4, w('schwierig') + .1); k('telefon', -11, w('schwierig') + .25, d=.45)
# 9
k('sanft', -5, vb + .5); k('wucht', -12, eng + .2, d=1.6); k('platschen', -8, w('alte Plattform')); k('stuhl', -9, w('im Meer')); k('hupe', -12, w('sagt eine'), h=.6, fern=.5); k('flattern', -9, w('unser Land')); k('jubel', -13, w('Land Anerkannt'), d=1.2); k('papier', -8, w('bis heute'))
k('wusch', -5, na); k('dampf', -8, w('und bügelt') + .2, d=1.4); k('rascheln', -8, w('seine Fahne'))
# 10
k('wusch', -6, t10); laufen(w('Der Postbote will') - .1, 5, -10, .28, 'stein'); k('abstellen', -4, w('Paket bringen') + .1); k('klopf', -4, w('Pass fragt') - .05); k('rascheln', -6, w('keinen dabei') - .3); k('rascheln', -8, w('keinen dabei') + .25, seed=1)
k('malen', -4, w('malt Fred'), d=1.5); k('papier', -6, w('Macht zwei')); k('muenze', -2, w('zwei Euro')); k('muenze', -4, w('zwei Euro') + .25, seed=1); k('kasse', -5, w('zwei Euro') + .5, d=1)
# 11
k('kinderjubel', -8, w('Die Kinder'), d=2); [stempeln(w('Jeder will') + .15 + .42 * i, -3 - i % 2) for i in range(4)]; e0 = w('Einer reist')
for i in range(7): k('wusch', -8, e0 + .25 + .42 * i, h=1 + .04 * i, pan=-.5 if i % 2 else .5); k('klick', -7, e0 + .25 + .42 * i)
k('fradklingel', -6, w('Mit dem Roller')); k('kinderlachen', -9, w('Roller') + .1, d=1.0)
# 12
k('sanft', -6, t12 + .2); k('stoehnt', -11, w('die Schlange bis'), d=2); k('hupe', -13, w('Supermarkt Fred'), fern=.5); k('papier', -6, w('Visa Bratwurst')); stempeln(w('Visa Bratwurst') + .15, -5); k('dampf', -12, w('Bratwurst und'), d=.7); k('muenzen', -5, w('und königliche')); k('malen', -6, w('königliche Autogramme') + .1, d=.9); k('bumm', -4, w('Stempel Der') + .15); k('husten', -6, w('hinten an')); k('massband', -4, w('seinem Zollstock')); k('klopf', -6, w('Zollstock Die') + .25)
# 13
k('klopf', -5, t13 + .1); k('boing', -11, w('Nicht bei uns') - .1); k('massband', -5, w('zwei Meter') - .1); k('laub', -6, w('Meter hoch')); k('wusch', -7, w('Ihre Hose')); k('boing', -7, w('zu kurz') + .1); stempeln(w('Fünf Euro') - .05, -3); k('kasse', -3, w('Euro Das'), d=1.5)
k('mhm', -9, w('sagt der König') + .1); k('klopf', -7, w('In Fredonien müssen')); k('rascheln', -9, w('Ihre Hose') - .6)
# 14, 15
k('laub', -4, t14 + .15); k('laub', -7, t14 + .75, seed=1); k('bumm', -7, w('Udo Und Udo') + .2); k('knirschen', -7, w('was er nicht')); k('rascheln', -9, w('eines nicht')); k('mhm', -10, w('dass Fred') - .2, h=.85); k('wusch', -6, mor)
for i in range(5): k('klopf', -5, mor + .9 + i * .3, h=.9 + .05 * i)
zu(w('ein Land Udonien') + .1, -4); k('tusch', -7, w('Udonien Mit') + .05, d=1.6); k('stoffauf', -4, w('größeren Fahne')); k('flattern', -6, w('Fahne Fred'))
k('winde', -5, t15, d=1.9); k('flattern', -8, w('höhere Fahne') + .2); k('winde', -4, w('Udo baut'), d=1.8, h=.85); k('knarzen', -6, w('höhere Am') + .2); k('schreck', -7, w('höhere Am') + .55); k('klick', -7, w('oben rote')); k('klick', -8, w('oben rote') + .4); k('flugzeug', -2, w('rote Lichter') - .6); k('wusch', -3, w('für die') - .1); k('flattern', -7, w('für die') + .1)
# 16
k('kick', -2, t16 + .45); k('wusch', -6, t16 + .9); k('flummi', -3, w('in Udonien Den') + .35); k('klatsch', -5, w('Den bekommst') + .1); k('mhm', -10, w('zurück ruft') + .5); k('brutzeln', -14, w('Gegen deinen'), d=1.3); k('hammer', -3, w('mit Zoll')); k('hammer', -4, w('mit Zoll') + .28); k('glibber', -9, w('Gartenschläuche'), art='druck', d=.7); zu(w('sperrt die') + .2, -1); k('hupe', -4, w('Freds Auto') + .1); k('miau', -4, w('im Ausland') + .2); k('bumm', -9, w('Ausland Bis') + .25)
# 17
k('sanft', -5, t17 + .1); [k('holzkl', -6, t17 + .9 + .34 * i, h=.9 + .05 * i, pan=(-1) ** i * .5) for i in range(5)]; k('fanfare', -11, w('Gisonien Peterland'), d=1); k('fanfare', -11, w('Peterland das'), d=.9, h=1.12); k('tusch', -9, w('Bäckerei Wer'), d=1.3); k('rascheln', -9, w('Wer Brötchen') + .2); [stempeln(w('vier Stempel') - .1 + .24 * i, -2) for i in range(4)]
# 18: ruhig
k('motoraus', -10, w('Die Müllabfuhr') - .1, d=2.2, fern=.3); b('muell', w('Die Müllabfuhr') - .6, w('viele Grenzen'), -13, ein=.5, aus=1); k('rascheln', -11, w('zu viele')); k('bremsen', -11, w('Der Pizzabote')); k('hupe', -13, w('dreht um') + .2, h=1.4, fern=.3); laufen(w('Freds Tochter') - .1, 3, -12, .34, 'stein'); k('papier', -8, w('ihr Visum')); k('stempel', -11, w('abgelaufen') + .55); k('seufzer', -8, w('abgelaufen') + .6)
# 19
k('sanft', -13, t19 + .2); k('stuhl', -9, w('Ein Thron') + .1); k('papier', -12, w('Krone eine Katze')); k('schnurr', -9, w('eine Katze Er'), d=1.3); b('brutzeln', w('Er grillt') - .1, w('weil niemand') + .6, -11); k('funkgeraet', -16, w('niemand da'), d=.3); k('schnarch', -6, w('schläft er') + .3, d=1.1)
# 20
k('zischen', -9, t20 - .12, d=.3); k('wusch', -12, t20, h=1.5); k('zischen', -7, t20 + .74, d=.5); k('dampf', -12, t20 + .9, d=1); k('schnarch', -9, t20 + .95, d=.7); k('miau2', -2, w('Die Katze riecht') + .1); k('wusch', -6, w('es zuerst')); k('klatsch', -2, w('zuerst Dann') + .05); k('schreck', -1, w('zuerst Dann') + .35); k('stoss', -4, hos); k('wusch', -6, hos + .6)
k('platschen', 1, w('Freds Hose Dann') + 1.0); k('zischen', -3, w('Freds Hose Dann') + 1.1, d=1.5); k('stoss', 0, sch + .25); k('wucht', -5, sch + .25, d=1.6); k('dorfschreck', -9, w('ganze Hauptstadt') + .2, fern=.3); k('knarzen', -6, w('Hauptstadt Die') + .5)
# 21
for i, x in enumerate([.1, 1.0]): k('sirene', -7 + 2 * i, t21 + x, fern=.5 - .3 * i)
k('motor', -9, t21 + .2, d=2.5, art='lkw', aus=.3); k('reifenquietschen', -2, w('bleibt stehen') - .2, d=1.0); k('bremsen', -2, w('stehen Schranke') + .1); k('holzkl', -5, w('Schranke Dahinter')); k('holzkl', -5, w('noch eine Dahinter'), h=.85); k('stuhl', -14, w('Dahinter Udo'), d=.4); stempeln(w('Stempelkissen') + .4, -5); k('tropfen', -8, w('bitte Da') + .3)
# 22: fast still, Anstieg, Stille, Bruch in drei Schichten, eingefrorene Zeit
k('herz', -7, w('Er schaut auf seinen') - .2, d=3.3, h=.9); k('klick', -11, w('Stempel Er schaut') + .1); k('luftholen', -8, w('Flammen Und') + .05, d=.7); laufen(ren - .05, 4, -4, .22, 'stein'); k('anstieg', -5, br - 1.3, d=1.22, aus=.02)
k('holzbruch', 4, br, vorn=1); k('axt', 2, br, vorn=1); k('wucht', 0, br, vorn=1); k('holzkiste', -2, br + .05, d=2.2, h=.8); k('bass', -5, br); k('glitzer', -13, br + .4, d=1.0, h=.7); k('wind', -16, br + .3, d=1.2)
k('kraft', -3, dur - .15); k('holzkiste', -3, dur, d=1.6); k('klopf', -5, dur + .3); k('klopf', -7, dur + .5, h=1.2)
# 23
for i in range(6): o = t23 + .06 + .4 * i; pa = .5 if i % 2 else -.5; k('hebel', -8, o, h=1 + .05 * i, pan=pa); k('wusch', -4, o + .05, h=.9 + .07 * i, pan=pa); k('holzkl', -4, o + .24, h=.85 + .07 * i, pan=pa)
k('sirene', -8, t23 + 2.1, d=.9, fern=.15); k('motor', -7, t23 + 2.0, d=1.0, art='lkw', aus=.3)
[k('eimer', -7 - i % 2, t23 + 3.05 + .37 * i, h=1 + .06 * (i % 3)) for i in range(4)]; k('platschen', -3, w('Eimer Peterland') + .15); k('glibber', -7, w('bringt den'), art='druck', d=.6); b('strahl', w('den Gartenschlauch') - .1, splat, -9, ein=.15, aus=.2); k('zischen', -7, w('Gartenschlauch Und') + .6, d=1.2); laufen(w('Und aus dem'), 5, -7, .25, 'stein')
k('kraft', -4, splat - 1.5); k('wusch', -2, splat - 1.02); k('sturzpfeifen', -6, splat - .9, d=.85); k('platschen', 3, splat, art='kuchen', vorn=1); k('glibber', 1, splat + .02, vorn=1); k('wucht', -3, splat); k('zischen', -2, splat + .1, d=1.6); k('jubel', -7, splat + .35, d=1.5, aus=.5)
# 24
k('miau', -9, w('der Schuppen Fred') + .1); k('husten', -7, w('steht im')); k('knarzen', -8, w('hält Udo') + .1); k('metall', -7, w('Den Grill')); k('abstellen', -4, w('Grill Udo') + .3); k('aufatmen', -8, w('Grill Udo') + .35); k('klatsch', -6, w('den Fußball') + .1); k('flummi', -7, w('Fußball Das') + .2); k('papier', -6, w('Das war der') + .2); stempeln(w('Friedensvertrag') + .05, -2); k('schnurr', -9, w('der Welt'), d=1.0); k('applaus', -12, w('der Welt') + .1, d=1)
# 25
for i in range(6): k('klopf', -6, t25 + .3 + .24 * i, h=.9 + .07 * i, pan=-.6 + .24 * i)
k('holzkl', -5, w('zu Tischen')); k('stoffauf', -6, w('Die Fahnen') + .3); k('flattern', -7, w('zu Tischdecken')); k('prost', -7, w('Und die Straße') + .2); k('kinderlachen', -8, w('zum ersten Mal'), d=1.6); k('troete', -7, w('Straßenfest') + .1); k('applausm', -9, w('Straßenfest') + .4, d=2.2); k('dorflacht', -11, w('Ohne einen') + .2, d=1.6)
# 26
k('klick', -6, t26); k('bumm', -5, t26 + .1); k('koffer', -7, w('Denn plötzlich') - .1, d=1.5); k('abstellen', -4, w('Mit Koffer') + .3); k('tuscheln', -17, w('Er schaut nach links'), d=2.0); k('klick', -10, w('nach links')); k('klick', -10, w('nach rechts')); k('miau2', -6, w('Zimmer frei') + .75); k('schritte', -6, w('steht Herr'), art='stein'); k('rascheln', -9, w('dann flüstert')); k('luftholen', -11, w('Ist in Fredonien') - .45, d=.4)
k('knarzen', -6, w('ist die Hecke') + .2); k('klick', -9, E - 1.75); zu(E - 1.0, -1); k('miau', -3, E - .62, d=.5)
fehlt = sorted({e['name'] for e in L if e['name'] not in SA.T and not any(x.startswith(e['name'] + ':') for x in SA.T)})
if fehlt: raise SystemExit(f'Klaenge fehlen: {fehlt}')
json.dump(L, open('../src/gartenland.ton.json', 'w'), ensure_ascii=False, indent=0); T = sorted(e['t'] for e in L if 't' in e and not e['name'].startswith('m_')); lu = [(round(a, 1), round(b_ - a, 1)) for a, b_ in zip(T, T[1:]) if b_ - a > 2.6]
print(len(L), 'Klaenge, Luecken ueber 2,6 s:', lu)
sys.argv = ['mischen.py', 'gartenland', '--sprache', 'de', '--bild']; runpy.run_path('mischen.py', run_name='__main__'); M = 'gartenland.de.mix.wav'
def miss(f): x = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr; g = lambda s: float(x.split(s)[-1].split()[0]); return g('I:'), g('Peak:')
for d in (-1.8, -2.2, -2.6, -3.0, -3.5):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', M, '-af', f'aresample=192000,alimiter=limit={10 ** (d / 20):.4f}:attack=3:release=60:level=disabled,aresample=48000', '-c:a', 'pcm_s24le', 'tmp_z.wav'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_z.wav', '-c:a', 'aac', '-b:a', '224k', 'tmp_z.m4a'], check=True); i, p = miss('tmp_z.m4a')
    if p <= -1.0: break
os.replace('tmp_z.wav', M); os.remove('tmp_z.m4a'); print(f'nach AAC: {i:.1f} LUFS, Spitze {p:.1f} dBTP')

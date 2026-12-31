"""Klaenge NUR aus ElevenLabs-Aufnahmen (Regel 6, Punkt 17). Ersetzt die selbst berechneten Klaenge aus geraeusche.py.
klang(name, dauer, seed, **optionen) wie dort. Fehlt ein Klang: erst in zentrale/sounds (Claude-AI) nachsehen, sonst bei ElevenLabs machen,
nach ton/sounds/ legen, in T eintragen und dem Buero melden. T: name[:art] -> Liste von (Datei, Anfang, Ende); mehrere = Varianten."""
import os, subprocess
import numpy as np
from scipy.signal import resample_poly
from geraeusche import SR, N, pegel
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sounds')
if not os.path.isdir(O): O = os.path.normpath(os.path.join(O, '..', '..', '..', '..', 'ton', 'sounds'))
S = 'alltag-schritte_gras'
T = {
 # Folge dach: Autohupe der Taube, Leiter klappert, Stufe aus Metall, Mann zieht mit aller Kraft (nur der tiefe Anfang), Diele, Treppenschritte, Herz, Kreide, Fluegel, Flaschen klirren, zwei Studenten jubeln
 # Schleife: 'anfang' beginnt genau dort im Stueck (8,14 s), wo 'schluss' aufhoert; so laeuft die Musik beim Neustart ohne Sprung weiter
 'hupe:auto': [('neu-autohupe_kurz', 0, .2)], 'leiter': [('neu-leiter_klappert', .23, .72)], 'schritte:metall': [('neu-schuh_metallstufe', 0, .3)], 'aechzen': [('mensch-held_kraft', .1, .62)], 'knarzen:diele': [('alltag-diele_knarrt', 0, .3), ('alltag-diele_knarrt', .63, .95)],
 'schritte:treppe': [('horror-schritte_treppe', 3.03, 3.55), ('horror-schritte_treppe', 6.1, 6.62), ('horror-schritte_treppe', 6.76, 7.28), ('horror-schritte_treppe', 3.64, 4.16), ('horror-schritte_treppe', 10.95, 11.47), ('horror-schritte_treppe', 4.87, 5.4)],
 'herz:laut': [('mensch-herzschlag_laut', .17, 4.0)], 'malen:kreide': [('horror-klassentreffen_kreide_schreibt', 1.38, 1.66), ('horror-klassentreffen_kreide_schreibt', 1.94, 2.22), ('horror-klassentreffen_kreide_schreibt', 6.0, 6.28)],
 'flattern:taube': [('alltag-gefieder', .05, 1.2)], 'glas:klirrt': [('horror-weinglas_1', .62, 1.2)], 'jubel:studenten': [('neu-jubel_zwei_maenner', 0, 1.3)],
 # Folge jucken: Kratzen aus kurzen Stuecken Stoff und Wolle, Naht reisst, Bus faehrt an, Stuhl rollt, Bustuer schiebt
 'kratzen': [('alltag-stoff_wolle', .68, .95), ('alltag-stoff_jacke_2', .36, .66), ('alltag-stoff_wolle', .95, 1.2), ('alltag-stoff_jacke_3', .5, .8), ('alltag-stoff_wolle', 1.46, 1.72), ('alltag-stoff_jacke_2', .62, .9), ('alltag-stoff_wolle', 1.72, 1.96), ('alltag-stoff_jacke_3', .18, .45)],
 'wolle': [('alltag-stoff_wolle', .05, 1.0), ('alltag-stoff_wolle', 1.2, 2.5)], 'naht': [('alltag-naht_reissen', 0, .6)], 'bus_an': [('neu-bus_faehrt_an', 0, 4.4)], 'rollt': [('alltag-stuhl_rollt', 0, 1.65)], 'tuer:bus': [('neu-waggontuer_schiebt', 0, 1.4)],
 'klangteppich:anfang': [('musik-verspielt_1', 8.14, 29.5)], 'klangteppich:schluss': [('musik-verspielt_1', 5.159, 8.14)],
 # Folge kippt: Tuer knallt, Trommel, Buecherstapel faellt, einzelner Klavierton, sanfter Wusch, Pling der Triangel (heller Ding), Musik in mehreren Einstiegen
 'tuer_zu:knallt': [('horror-tuer_knallt', .43, 1.3)], 'trommel': [('effekt-trommel', 0, 1.3)], 'buecher': [('horror-klassentreffen_buch_faellt', 1.62, 2.2)], 'klavier:ton': [('horror-klavier_ton', .04, 2.6)], 'wusch:sanft': [('effekt-whoosh_sanft', .15, 1.6)], 'triangel': [('effekt-ding', 0, 1.7)],
 'klangteppich:verspielt': [('musik-verspielt_1', 0, 29.5), ('musik-verspielt_1', 8, 29.5), ('musik-verspielt_1', 16, 29.5)],
 # Folge bruecke: Koerper schlaegt auf, Pinsel, Schnarchen, zustimmendes Mhm, ruhiges Wasser, Trommelwirbel mit Stopp, Freunde lachen, Schritte auf Stein
 'aufprall:koerper': [('horror-koerper_faellt_1', .29, .78), ('horror-koerper_faellt_2', .29, .78), ('horror-koerper_faellt_4', .14, .7)], 'malen:pinsel': [('neu-pinsel_tupft_fell', 0, .95)], 'schnarchen': [('effekt-snore', .85, 2.6)], 'mhm': [('neu-mann_mhm', 0, .55)],
 'bugwelle': [('neu-bugwelle_ruhig', 1.2, 7.9)], 'trommelwirbel': [('neu-trommelwirbel_stopp', 1.1, 2.45)], 'lachen:brueder': [('mensch-brueder_lachen', .08, 1.3)],
 'schritte:hart': [('horror-schritt_stein_1', 0, .42), ('horror-schritt_stein_2', .44, .9), ('horror-schritt_stein_3', 0, .42), ('horror-schritt_stein_4', 0, .42)],
 # Folge zahnarzt: komisches leises Surren, Pinsel ans Glas, rutschende Sohlen, Trippeln, Stoff flattert, Zug am Gurt, Plumps, Hopser, Klaps, Schuhe fallen, Stuhl lehnt, Praxisflur, Ukulele
 'surren': [('effekt-summen', .8, 4.0)], 'surren:hell': [('neu-faden_sirren', 0, 4.0)], 'pinsel_glas': [('neu-pinsel_glas', 0, .4)], 'rutschen': [('neu-socken_rutschen', 0, .42)], 'trippeln': [('neu-trippeln_matte', .05, 2.5)], 'flattern': [('neu-waesche_flattert', 0, 1.1)],
 'seilzug': [('neu-seil_ziehen', .2, 2.9)], 'plumps': [('neu-mehlsack_plumps', .28, .6)], 'hopser': [('effekt-hop', .34, .95)], 'klaps': [('neu-klaps_stoff', 0, .3)], 'schuhe_fallen': [('neu-stiefel_fallen', .22, .72)], 'stuhl:lehnt': [('alltag-stuhl_lehnt', .15, .7)],
 'raumton:flur': [('alltag-amb_flur', .3, 12.7)], 'klangteppich:froehlich': [('musik-froehlich_ukulele', 0, 29.6), ('musik-froehlich_ukulele', 8, 29.6), ('musik-froehlich_ukulele', 16, 29.6)],
 'klebeband': [('alltag-klebeband', 0, .4)], 'knarzen': [('effekt-creak', .15, .95)], 'glitzer': [('effekt-glitzer', .05, 1.9)], 'menge_erschrickt': [('mensch-klasse_erschrickt', .28, 1.5)], 'schluchzen': [('mensch-mann_schluchzer', .04, .42), ('mensch-schluchzen_mann', 1.85, 2.5), ('mensch-schluchzen_mann', .85, 1.35)], 'holzklotz': [('alltag-holzklotz', .52, .85)], 'klangteppich:traurig': [('musik-traurig_1', 0, 28)],
 'schritte': [(S, 2.09, 2.42), (S, 4.01, 4.36), (S, 4.71, 5.06), (S, 6.13, 6.48), (S, 7.05, 7.4)],
 'plopp': [('effekt-plopp', .1, .48), ('effekt-plopp_2', .2, .48)], 'wusch': [('effekt-swish', .2, 1), ('effekt-whoosh2', .3, 1.3)],
 'klick': [('alltag-taste_klick', 0, .3), ('alltag-klick_trocken', .15, .31)], 'boing': [('effekt-boing', .12, 1)], 'tada': [('effekt-tada', 0, 1.76)],
 'klingeln': [('effekt-bell', .05, .66)], 'applaus': [('effekt-applause', .06, 3)], 'hupe': [('effekt-honk', .06, .5)], 'stempel': [('effekt-stempel', 0, .48)],
 'motor:lkw': [('effekt-engine', 0, 10)], 'motor:alt': [('effekt-engine', 2, 10)], 'motor:sport': [('alltag-sportwagen_kommt', .9, 4)], 'bremsen': [('effekt-luftbremse', 0, 1.48)],
 'aufprall:dumpf': [('effekt-thud', .67, 1.6)], 'aufprall:blech': [('effekt-crash', 3.2, 4.6)], 'papier': [('alltag-papier_leicht', .22, .88), ('alltag-papier_schieben', 0, .8)],
 'sturzpfeifen': [('effekt-sturzpfeifen', .01, .8)], 'reifenquietschen': [('effekt-skid', .36, 1.9)], 'tuer_zu:auto': [('alltag-autotuer_zu', 0, 1)], 'sirene': [('effekt-sirene_kurz', .27, 1.76)],
 'dampf': [('effekt-hiss', 0, 2)], 'tropfen': [('effekt-drip', .3, 1), ('alltag-wassertropfen', .89, 1.6)], 'kasse': [('effekt-kasse', .07, 2)], 'stoppuhr': [('alltag-uhr_tickt', 0, 4)],
 'holzbruch': [('effekt-crack', .62, 1.6)], 'donner': [('eigene-donnerschlag', .27, 2.48)], 'kuss': [('mensch-kuss', .3, .6)], 'kirchenglocke': [('effekt-kirchenglocke', .05, 4)], 'klangteppich': [('musik-warmer_klang', 0, 6)],
 'vogelzwitschern': [('raum-voegel_garten', 0, 20)], 'grillen': [('raum-grillen_nacht', 0, 20)], 'gemurmel': [('raum-menge_murmelt', 0, 10)], 'wind': [('effekt-wind', .5, 19.5)], 'raumton': [('effekt-wind', .5, 19.5)],
 'stadtbett': [('alltag-amb_altstadt', .2, 12.7)], 'regen': [('raum-regen_draussen', 0, 19.5)],
 'zischen': [('effekt-hiss', 0, 2.6)], 'platschen': [('effekt-splash', .15, 1.3), ('effekt-wasser_platsch', .3, 1.3)], 'platschen:kuchen': [('effekt-splat', 0, .5)], 'glasbruch': [('alltag-tasse_laut', 0, .5)], 'kette': [('effekt-kette', .15, .85)],
 'klavier': [('musik-warm_1', 0, .9), ('musik-warm_1', 4, 4.9)], 'klavierkrach': [('effekt-crash', 3.2, 4.6)], 'tuer_auf': [('alltag-tuer_auf', 0, .62)], 'hund': [('effekt-bark', .05, .4)], 'funkgeraet': [('effekt-funken', .3, 1)],
 'wasserstrahl': [('raum-regen_offen', .5, 7.5)], 'wischer': [('effekt-squeak', 0, .45)], 'tuerklingel': [('alltag-tuerklingel', 0, 1.7)], 'motorstart': [('alltag-sportwagen_kommt', .5, 2.5)], 'hammer': [('effekt-holz_treffer', 0, .35)],
 'vorbeifahrt': [('alltag-auto_vorbei', 2.6, 4.6)], 'autobahnbett': [('alltag-auto_faehrt', 0, 11.9)], 'fahrgeraeusch': [('alltag-auto_faehrt', 0, 11.9)], 'motor:pkw': [('alltag-auto_faehrt', 1, 11)], 'kameraverschluss': [('alltag-kamera_klick', 0, .4)], 'kamerablitz': [('effekt-shutter', 0, .3)], # fleck
 'stadtbett:einkauf': [('raum-einkaufsstrasse', 0, 24.5)], 'stadtbett:cafe': [('alltag-amb_cafe', 0, 12.9)], 'kauen': [('effekt-munch', .43, 1.7)], 'schritte:stein': [('alltag-schritte_stein', .65, 1.0), ('alltag-schritte_stein', 1.3, 1.65), ('alltag-schritte_stein_2', .75, 1.1), ('alltag-schritte_stein_2', 1.45, 1.8), ('alltag-schritte_stein', 1.95, 2.3)],
 'papier:zeitung': [('effekt-paper', .05, 1.6)], 'schreck': [('mensch-erschrecken_mann', 0, .5)], 'aufatmen': [('mensch-aufatmen_mann', 0, .88)], 'rascheln': [('alltag-stoff_jacke', .05, 1.07)], 'ding': [('effekt-ding', 0, 1.4)], 'gemurmel:nah': [('mensch-klasse_murmelt', .9, 3.9)],
 'kichern': [('mensch-lachen_leise_frau', 0, 1.14)], 'schnappen': [('monster-zaehne_schnappen', 0, .2)], 'schirm': [('effekt-flap', .74, 1.75)], 'schalter': [('alltag-knopf_gross', .44, .75)], 'klangteppich:spannung': [('musik-spannung_1', 0, 29.5)],
 'abstellen': [('alltag-ablegen_weich', 0, .18)], 'vibriert': [('alltag-handy_vibriert', 0, 1)], 'herz': [('mensch-herzrasen', 0, 3.35)], 'hubschrauber': [('effekt-hubschrauber', 6, 19.5)], 'stuhl': [('alltag-stuhl_knarrt', 0, 1.05)],
 'malen': [('alltag-stift_schreibt', .1, 2.4), ('alltag-filzstift', .05, 1.6)], 'muenze': [('alltag-muenze', 0, .2), ('effekt-muenze_hell', 0, .5)], 'muenzen': [('alltag-muenzen_rasseln', .28, 1.1)], 'muenzwurf': [('alltag-geldstapel', 0, .17)], 'kinderlachen': [('mensch-kinder_lachen', .75, 2.6)], # pudding
 'lachen:mann': [('effekt-laugh', .3, 1.55), ('mensch-mann_lacht_tief', .5, 2.0), ('mensch-lachen_leise_mann_2', 0, 1.45)], 'lachen:oma': [('mensch-lachen_leise_oma', 0, 1.5)], 'glibber': [('alltag-teig_klatscht', .42, 1.0), ('effekt-schlamm_loest', 0, .85), ('effekt-fluessig_schwappt', .55, 1.25)],
 'glibber:giessen': [('effekt-fluessig_gurgelt', .3, 2.6)], 'glibber:druck': [('alltag-schlauchboot_quetscht', .3, 2.9)], 'eimer': [('alltag-eimer_abstellen', .5, 1.0)], 'einschlag': [('effekt-einschlag', .13, 2.3)], 'einschlag:tief': [('alltag-treffer_tief', 0, 1.5)], 'metall': [('effekt-metal', .18, .65)],
 'rad_rollt': [('alltag-rad_rollt_allein', .9, 5)], 'stein': [('alltag-stein_knirscht', .4, 2.6)], 'stein:hart': [('effekt-teig_hart', .12, .5)], 'stein:bricht': [('effekt-steinboden_bricht', .65, 1.4)], 'schlurf': [('effekt-sip', .3, 1.6)], 'seufzer': [('alltag-seufzer_mann', 0, 1.35)], 'luftholen': [('effekt-gasp', .5, 2.2)],
 'oma_hm': [('mensch-frau_hm', 0, .65)], 'oma_schreck': [('mensch-einatmen_schreck_frau', 0, .5)], 'lecken': [('alltag-hund_leckt', .3, 1.2)], 'emobil': [('alltag-auto_klein', .2, 2.3)], 'loeffel': [('alltag-loeffel_ab', .28, .7)], 'knirschen': [('effekt-kiefer_krachen', .05, .45)],
 'klangteppich:treibend': [('musik-spiel_energie', 0, 29.8)], 'klangteppich:ruhig': [('musik-warm_2', 1.8, 29.8)]}
BETT = {'vogelzwitschern', 'grillen', 'gemurmel', 'wind', 'raumton', 'stadtbett', 'regen', 'autobahnbett', 'fahrgeraeusch', 'bugwelle'}; FEST = {'schnappen', 'schalter', 'abstellen', 'schreck', 'schritte', 'stempel', 'plopp', 'klick', 'boing', 'klingeln', 'hammer', 'hund', 'wischer', 'kamerablitz', 'kameraverschluss'}; _D = {}
def datei(f):
    if f not in _D:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{O}/{f}.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; _D[f] = np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)
    return _D[f]
def rand(x, ein, aus):
    x = x.copy(); a, b = min(len(x), N(ein)), min(len(x), N(aus)); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= (np.cos(np.linspace(0, np.pi / 2, b)) ** 2)[:, None]; return x
def klang(name, dauer=None, seed=0, **o):
    n = name.lower(); v = T.get(f"{n}:{o.get('art')}") or T.get(n)
    if not v: raise KeyError(f'Klang "{name}" {o} fehlt in der ElevenLabs-Sammlung: in zentrale/sounds suchen oder bei ElevenLabs machen und in ton/sammlung.py eintragen')
    f, a, b = v[seed % len(v)]; x = datei(f)[N(a):N(b)]
    if n in BETT or (dauer and n in ('motor', 'stoppuhr', 'malen') and dauer > len(x) / SR):
        d = dauer or len(x) / SR; k = N(.8 if n in BETT else .03); r = np.sin(np.linspace(0, np.pi / 2, k))[:, None]; aus = np.roll(x, 0) if n not in BETT else x[N((seed * 2.7) % max(.1, len(x) / SR - 4)):]
        while len(aus) < N(d): aus = np.concatenate([aus[:-k], aus[-k:] * r[::-1] + x[:k] * r, x[k:]])
        return pegel(aus[:N(d)].copy())
    h = o.get('hoehe', 1) if n != 'klingeln' else o.get('f', 1200) / 1200; h = min(2, max(.5, h * (1 + .03 * ((seed * 7) % 5 - 2) if n in ('schritte', 'klick', 'wusch') else 1)))
    if abs(h - 1) > .004: x = resample_poly(x, 100, int(round(100 * h)), axis=0)
    if dauer and n not in FEST and N(dauer) < len(x): x = rand(x[:N(dauer + .12)], .001, min(.25, dauer * .4))
    else: x = rand(x, .001, .03)
    m = int(o.get('mal', 1) if n == 'hupe' else o.get('n', 1) if n in ('klingeln', 'hammer', 'hund') else 1)
    if m > 1:
        s = N({'hupe': .32, 'hammer': .2, 'hund': .38}.get(n, .16)); aus = np.zeros((s * (m - 1) + len(x), 2))
        for i in range(m): aus[i * s:i * s + len(x)] += (rand(x[:s], .001, .05) if n == 'hupe' and i < m - 1 else x)[:len(aus) - i * s]  if not (n == 'hupe' and i < m - 1) else np.concatenate([rand(x[:s], .001, .05), np.zeros((len(x) - min(s, len(x)), 2))])
        x = aus
    return pegel(x)

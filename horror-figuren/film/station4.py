"""Zeitplan "Station vier". Drehbuch: station4.md. Ereignisse ohne Stimme stehen gross geschrieben, Dauer in EXTRA."""
_ = """
V0 TITEL:3.4 | .3 L0 .25 V1 .3 L1 .3 V2 .15 ZETTEL:2.4 V3 .3 L2 .3 V4 SCHREIBEN:4.6 |
.1 L3 .3 V5 .5 L4 .3 V6 KARTE:3.4 .5 V7 .4 L5 .4 V8 SCHUBLADE:2.8 L6 .4 V9 .6 L7 LAECHELN:2.3 V10 ZUMAUFZUG:5.4 L8 .35 V11 .4 L9 TUERZU:1.5 V12 TUERN:1.6 ANZEIGE:4.4 |
RUNDE:9.5 RUFLICHT:4.2 KNOPF:1.6 T0 .4 L10 .4 T1 TASCHE:2.2 L11 .4 T2 ERSTARRT:1.8 T3 ABRISS:1.3 FAUST:5 |
KAFFEE:7.5 SCHILD:7 KNOPF2:1.2 T4 .5 L12 .4 T5 LOS:4.4 L13 .4 T6 UHR:6.2 DOSE:5.2 EINS:2.2 WASSER:11.5 HAHN:4.2 L14 .3 T7 .4 L15 .3 T8 KRACH:4.6 L16 |
.8 LICHTAUS:4.4 SITZEN:9 SCHLURF:8 KLAPPE:4.6 .2 L17 .5 T9 KLAPPEZU:1.6 SCHATTEN:13.5 MUND:4.2 |
LICHTAN:5 HOERER:3.8 W0 .3 L18 .3 W1 .4 L19 .4 W2 .3 L20 .3 W3 .5 L21 .3 W4 TAFEL:2.6 L22 .3 W5 TOT:4.8 FOTO:5.6 L23 NAH:2.4 L24 SPIND:6 L25 BLICKNEUN:2.8 L26 |
LADE:4.6 TREPPE:5 AUFZUG:6.6 KARTENROT:3 L27 LAMPE:3.4 L28 LAMPE2:5.2 |
KLAPPEAUF:2.8 L29 .3 T10 .3 L30 .3 T11 .25 L31 .3 T12 PAPIER:5 L32 .4 T13 .35 L33 LAMPE3:1.8 T14 GESTALT:4 TUER:4.2 T15 KLACK:3.2 |
TASTEN:4.6 T16 BETT:5.4 ARMBAND:4 L34 .4 T17 RUECK:5.4 L35 .4 T18 .5 L36 .4 T19 .6 L37 BLICKE:2.8 T20 |
PLING:3.4 L38 LICHT:4.6 W6 .5 V13 .4 W7 .35 V14 KARTE2:3 W8 .35 V15 DRUECK:1.4 L39 .1 T21 LOSLASS:1 W9 .4 V16 BEUGEN:1.6 W10 GEHT:8.4 STILLE:5 V17 HAND:8.2 BLATT:7.4
"""
_N = {'L': 'lena', 'V': 'vera', 'T': 'tobias', 'W': 'wolff'}; FOLGE = []; EXTRA = {}; _p = 0.
for _w in _.replace('|', ' ').split():
    if _w[0].isdigit() or _w[0] == '.': _p += float(_w); continue
    if ':' in _w: _k, _d = _w.split(':'); EXTRA[_k] = float(_d); FOLGE.append((_k, 0, _p))
    else: FOLGE.append((_N[_w[0]], int(_w[1:]), _p + (.12 if FOLGE and FOLGE[-1][0] in EXTRA else 0)))
    _p = 0.
FILTER = {'lena': 'highpass=f=95,equalizer=f=3200:t=q:w=1:g=2', 'vera': 'highpass=f=75,equalizer=f=170:t=q:w=1:g=1.5,equalizer=f=3000:t=q:w=1:g=2', 'tobias': 'highpass=f=70,equalizer=f=3000:t=q:w=1:g=2.5', 'wolff': 'highpass=f=75,equalizer=f=2800:t=q:w=1:g=2'}
NACH = 5.2
PRAE = 'station4-'
TEMPO = 1.0
LAUT = {'L16': .7, 'L17': .6, 'L23': .75, 'L26': .85, 'L33': .8, 'T9': .8, 'T14': .75, 'L38': 1.35, 'L39': 1.3, 'T8': 1.15, 'T15': 1.4, 'T21': 1.35}

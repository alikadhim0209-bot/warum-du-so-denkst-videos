"""Kamerafahrten Zahnarztpraxis (Folge 3, Kapitel 06, sets/e3b_zahnarzt.py, Ansicht a, Dienstag acht Uhr).
Raum: x -3.5..3.5, y -3.4..2.5, z 0..2.9. Rueckwand: Tuer mit Wartezimmer x -2.72, Bord und Kalender x -1.55, Uhr darueber, Fenster x -.2, Poster x 1.28,
Schrank x 2.55. Rechte Wand: Waschbecken y .95, Handtuch, Bilder, Wartebank. Links: Fenster, Garderobe. Gegenwand (nur a5): Anrichte, Zahnbuerste, Bilder.
Stuhl: laengs in x, Kopf rechts, Mitte y .35. Lehne 38 Grad. Geraet mit Tablett und Koecher rechts neben DU (2.42, .22), Hocker (-.95, 1.72).
Anker: patient (Huefte, Sitzhoehe) -.28/.35/.5, patient_welt, patient_fuss, patient_kopf .46/.35/1.2, du 1.7/.6, arzt -.25/1.25, telefon (Wand), vortelefon -1.55/1.9,
lampe .62/.5/1.92, lampe_griff 1.14/.42/1.0, bohrerhalter 2.04/.08/.92, schlauch 2.1/.02/.84, tablett, tuer, wartezimmer, fenster, uhr, mitte, links, rechts.
PATIENT: legs 'sit', seat 150, welt [-.28, .35, .2], rot 20 und lean 26 nach hinten (Vorzeichen je Kameraseite): Baustein pat() in 06_zahnarzt.js.
Kamera naeher als 1 m am Kopf (a2): patNah() nehmen, sonst steht die Tafel in der Ebene der Huefte und wird riesig.
LAMPE: fest gebaut, mit langem Griff schraeg zu DU herunter. Die Hand kommt mit griff() genau an lampe_griff (Reichweite der Arme nur .48 m, darum DU nicht verschieben).
BOHRER: 2D-Requisite in der Hand, Schlauch wird von der Hand zum Anker schlauch gezeichnet. Die vordere Mulde im Koecher ist leer (bohrerhalter).
WANDTELEFON: steht im Set, wird in den Fahrten entfernt, weil der Zahnarzt in der ganzen Folge ein Handy hat. Mit Umgebungsvariable E3B_ZAHN=tel bleibt es.
a1 Totale schraeg von links | a2 Untersicht auf DU, Kopf des Patienten vorn links | a3 Patientengesicht, DU dahinter | a4 DU halbnah, hinten links Telefonplatz
a5 Gegenrichtung (Gegenwand, immer zuletzt) | a6 Tablett nah | a7 Totale von rechts | a8 Dreier: Zahnarzt, Patient, DU. a6 und a7 nur als Entwurf, ungenutzt."""
def L(id, *P, **k):
    fahrt('e3b_zahnarzt', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 6 if '--final' in sys.argv else 0, **k})


_will = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
if 'tel' not in os.environ.get('E3B_ZAHN', ''):             # Der Zahnarzt hat ein Handy (ob_telefon, auch in Kapitel 08): Wandtelefon raus, Kalender hin. Mit E3B_ZAHN=tel bleibt es haengen.
    for _o in WANDTEL:
        bpy.data.objects.remove(_o)
    box(PX, B - .012, 1.32, .46, .02, .62, mat('#fff3dc', .8), .004); box(PX, B - .025, 1.7, .46, .008, .24, mat('#59b8e6', .8), 0)
    ball(PX + .08, B - .03, 1.76, .06, '#6fae4e', (2.2, .1, .8), sub=3); ball(PX - .12, B - .03, 1.86, .035, '#ffd23e', (1, .1, 1), sub=2)
    for _i in range(28):
        box(PX - .18 + _i % 7 * .06, B - .024, 1.6 - _i // 7 * .065, .034, .006, .034, mat('#e2473a' if _i == 8 else '#a9b6c6'), 0)
# Totale schraeg von links, langsam herum und heran
L('a1', ((-2.0, -3.05, 1.55), (.5, .9, 1.02), 25), ((-1.25, -2.9, 1.47), (.5, .9, 1.02), 25))
L('a2', ((.42, -.76, .95), (1.36, .3, 1.27), 26), ((.5, -.64, .95), (1.4, .4, 1.28), 26))
L('a3', ((-.62, -2.0, 1.25), (1.0, .45, 1.18), 33), ((-.35, -1.7, 1.22), (1.02, .45, 1.2), 33))
L('a4', ((1.5, -2.0, 1.38), (.75, .7, 1.2), 28), ((1.22, -1.7, 1.36), (.72, .7, 1.2), 28))
L('a6', ((1.5, -.95, 1.3), (2.25, .25, .95), 34), ((1.65, -.75, 1.27), (2.25, .25, .95), 34))
L('a7', ((2.3, -3.0, 1.55), (-.45, 1.1, 1.05), 26), ((1.6, -2.95, 1.5), (-.45, 1.1, 1.05), 26))
# Dreier: Zahnarzt am Fenster links hinten, Patient Mitte, DU rechts
L('a8', ((-.75, -2.65, 1.35), (.1, .5, 1.13), 27), ((-.5, -2.45, 1.33), (.14, .5, 1.13), 27))
# ---------- Gegenrichtung: vierte Wand, eingerichtet ----------
if 'alle' in _will or 'a5' in _will:
    gegenwand(V, 2 * RX, H, WAND, sockel=SOCKEL, sockelh=.95, leiste=LEISTE)
    _vor5 = set(bpy.data.objects)
    punkte(lambda a, z: pt(a, V + .002, z), -RX + .1, RX - .05)
    box(0, V + .05, H - .1, 2 * RX, .1, .1, LEISTE, .03)

    def _regal():                                          # Anrichte mit Buechern, Zahnmodell, Glas mit Zahnbuersten
        box(0, 0, 0, 1.7, .42, .84, mat('#7ab8cc', .5), .02); box(0, 0, .84, 1.78, .48, .045, mat('#b5743c', .5, wood=True), .012)
        for i in range(3):
            box(-.56 + i * .56, -.215, .08, .52, .02, .7, mat('#94cddd', .5), .012); ball(-.56 + i * .56 + .19, -.24, .5, .02, CHROM, sub=2)
        box(-.5, 0, .885, .34, .26, .04, mat('#b5743c', wood=True), .008); zahn(-.5, 0, .92, .4, .2, mat('#fff3dc', .35), .05)
        for i, (w, h, c) in enumerate(((.06, .3, '#e2604a'), (.08, .27, '#ffc23e'), (.05, .32, '#4f8fc0'), (.07, .28, '#5db04a'))):
            box(.0 + i * .075, 0, .885, w, .2, h, mat(c, .8), .006)
        cyl(.6, 0, .885, .06, .13, mat('#8fd0e8', .4), r2=.07, bevel=.006)
        for i, c in enumerate(('#e2473a', '#ffc23e', '#5db04a')):
            o = box(.57 + i * .03, 0, .95, .014, .01, .2, mat(c), .003); o.rotation_euler = (0, math.radians(i * 12 - 12), 0)
            o = box(.53 + i * .07, -.012, 1.12, .02, .025, .05, '#fff6e4', .004)
    place(_regal, 1.5, V + .25, 0, 180)

    def _buerste():                                        # Riesenzahnbuerste an der Wand
        box(0, 0, 0, 1.55, .05, .11, mat('#e2473a', .4), .024); box(.62, -.03, .02, .4, .03, .07, mat('#fff6e4'), .01)
        for i in range(7):
            box(.46 + i * .053, -.02, .1, .042, .06, .13, mat(('#8fd0e8', '#fff6e4')[i % 2], .8), .008)
    place(_buerste, 1.5, V + .06, 1.75, 180)
    for x, c, t in ((-.35, '#58a9d6', 0), (-1.2, '#ffe08a', 1)):
        place(lambda: (box(0, 0, 0, .66, .02, .86, mat('#b5743c', wood=True), .01), box(0, -.014, .04, .58, .008, .78, mat(c, .8), 0)), x, V + .02, 1.3, 180)
        if t:
            place(lambda: (ball(0, 0, 0, .19, mat('#ff9a3c'), (1.7, .05, .5), sub=3), ball(0, -.004, .2, .12, mat('#5db04a'), (1, .05, 1.2), sub=3)), x, V + .05, 1.62, 180)
        else:
            place(lambda: zahn(0, 0, -.22, .46, .012, mat('#fff6e4')), x, V + .045, 1.73, 180)
    place(lambda: plant(0, 0, 1.1, '#e2604a'), .25, V + .3)
    for o in bpy.data.objects:
        if o not in _vor5:
            o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    L('a5', ((-.75, 2.24, 1.55), (.98, .3, 1.12), 27), ((-.45, 2.18, 1.5), (1.06, .3, 1.13), 27))

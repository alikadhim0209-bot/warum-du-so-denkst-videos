"""Drei Wesen – Kurzfilm, 30 Sekunden: Mittagsfrau, Krampus und Nachtkrapp in Bewegung.

    blender -b --factory-startup -P projekte/drei_wesen/bauen.py -- [--fassung v2] [--szene N] [--vorschau] [--standbilder] [--render layout|entwurf|sendung|final]

Ohne Schalter werden alle fuenf Szenen gebaut, gespeichert (szenen/*.blend) und geprueft (qa/berichte/drei_wesen_*.md).
--vorschau   rendert je Szene jedes 6. Bild klein nach bilder_vorschau/ (schnelle Sichtkontrolle)
--render Q   rendert alle Bilder der Szene(n) nach bilder_<Q>/b00001.png … (bereits vorhandene Bilder werden uebersprungen)

Alle Zeiten kommen aus dem Bild-Zeitplan sprechzeiten_bild.json (falls vorhanden, sonst sprechzeiten.json): Schnitte, Gesten
und Kamerasprünge haengen an den gesprochenen Woertern. sprechzeiten_bild.json ist der Zeitplan, nach dem das Bild gebaut wurde.
Wird nur die Stimme getauscht (stimme_piper.py --zeitplan), bleibt er gleich – so laesst sich jede Fassung exakt nachbauen.

Fassungen (Auftrag 09): ohne --fassung entsteht Fassung 1 unveraendert (szenen/, bilder_<Q>/, Berichte drei_wesen_*).
--fassung v2 baut die korrigierte Fassung in eigene Ordner (szenen_v2/, bilder_v2_<Q>/, standbilder_v2/, Berichte drei_wesen_v2_*):
    Mittagsfrau: weniger Zoom, keine Abwaertsfahrt – der Aehrenkranz wurde ab 7,4 s oben angeschnitten
    Krampus:     dasselbe fuer die Hoerner (ab 11,9 s angeschnitten) und ein warmes Gesichtslicht (Falten deutlicher)
    Nachtkrapp:  weiche Kopfbewegung statt hartem Ruck (Gasse), langsames Kopfneigen statt Zucken (Grossaufnahme)
    Kinderzimmer: ruhige Einstellung ohne Zoom, damit der Kopf des Kindes nicht am linken Bildrand klebt (v1, 24,7–26,1 s: 0–3 % Abstand)
Die Tonereignisse (Schritte, Klopfen, Einschlaege) schreibt das Skript nach ereignisse.json – daraus mischt ton.py die Effekte.
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.normpath(os.path.join(HIER, "..", "..", "skripte")))
import _pfad  # noqa
import bpy
from studio import konfig, szene, kamera, figur, bewegung, monster, monsterbewegung as mb, schauplatz, render, pruefung, licht

# Bildaufbau (Referenz): Die Untertitel stehen bei 80,6 % der Bildhoehe, das untere Viertel bleibt ruhig. Deshalb liegt der Boden in
# jeder Totale bei etwa 75 % der Bildhoehe (Kameramitte = 0,25 x Bildhoehe ueber dem Boden) – Figuren stehen ueber der Schrift.
# Schnitttempo (Referenz, umgerechnet auf 30 s): 5–6 Szenen, 1–3 Kamerasprünge zu je 14 Bildern, Einstellungen um 3 s,
# hoechstens vier von fuenf Einstellungen mit Zoomfahrt. Die erste Fassung hatte sechs harte Spruenge und zoomte ueberall –
# die Endabnahme hat das als zu hektisch gemeldet. Deshalb hier: drei Spruenge, drei ruhige Einstellungen ohne Zoom.
FPS = konfig.FPS
DAUER_S = 30.0
ZEITPLAN = os.path.join(HIER, "sprechzeiten_bild.json") if os.path.exists(os.path.join(HIER, "sprechzeiten_bild.json")) else os.path.join(HIER, "sprechzeiten.json")
ZEITEN = json.load(open(ZEITPLAN, encoding="utf-8"))
V2 = "--fassung" in _pfad.argumente() and _pfad.argumente()[_pfad.argumente().index("--fassung") + 1] == "v2"
NACH = "_v2" if V2 else ""                                             # Namenszusatz aller Ausgaben der Fassung
SATZ = {s["marke"]: s for s in ZEITEN["saetze"]}
P = kamera.PRESETS
EREIGNISSE = []


def B(sek):
    """Sekunde -> Bildnummer (Bild 1 beginnt bei 0,0 s)."""
    return int(sek * FPS + 0.5) + 1


def wort(marke, text, n=0):
    """Beginn eines gesprochenen Wortes in Sekunden."""
    return [w for w in SATZ[marke]["woerter"] if w["wort"].lower() == text.lower()][n]["start"]


def ton(bild, art, **mehr):
    EREIGNISSE.append({"t": round((bild - 1) / FPS, 3), "bild": int(bild), "art": art, **mehr})


def wackle(cam, bild, bildhoehe, dauer, prozent, seed):
    """Kamerazittern, bezogen auf den Ausschnitt, der in diesem Moment zu sehen ist."""
    cam["bildhoehe"] = bildhoehe
    kamera.wackler(cam, bild, dauer, prozent, seed=seed)


def kind_bauen(x, z=0.0):
    k = figur.baue_hauptfigur("Erzaehler")
    bewegung.baue_alle(k)
    k.location = (x, 0.0, z)
    return k


S = {  # Schnittpunkte in Sekunden: das Bild wechselt kurz VOR dem Satz, der die neue Szene benennt
    "strasse": 0.0,
    "kornfeld": SATZ["mittagsfrau_name"]["start"] - 0.27,
    "winterhof": SATZ["krampus_name"]["start"] - 0.29,
    "gasse": SATZ["nachtkrapp_name"]["start"] - 0.26,
    "zimmer": SATZ["zweifel"]["start"] - 0.29,
    "ende": DAUER_S,
}


# ============================================================================ 1 · Dorfstrasse bei Nacht (Aufhaenger)
def sz01_strasse(f0, f1):
    schauplatz.dorfstrasse_nacht()
    k = kind_bauen(-0.95)
    gang = bewegung.laufe(k, -0.95, 0.20, f0, f1 + 1, aktion="AN_Gehen_Bodenkontakt" if V2 else "AN_Gehen")   # geht auf das Laternenlicht zu; v2: Standfuss rutscht nicht
    figur.ausdruck(k, "neutral", f0); figur.blick(k, 0.6, f0)
    cam = kamera.anlegen()
    kamera.halten(cam, f0, f1 + 1, 0.22, 1.36, 5.4, schwenk_x_pct_s=P["schwenk"]["schwenk_x_pct_s"])       # kein Zoom: die Kamera geht nur mit
    zyklus = 45.0 / gang["tempo"]                                     # Bilder je Doppelschritt
    f = f0 + 0.25 * zyklus
    while f < f1:
        ton(round(f), "schritt_weich"); f += zyklus / 2
    ton(f0, "atmo", name="nacht_dorf")


# ============================================================================ 2 · Kornfeld am Mittag (Mittagsfrau)
def sz02_kornfeld(f0, f1):
    schauplatz.kornfeld_mittag()
    k = kind_bauen(-0.62)
    bewegung.spiele(k, "AN_Stehen", f0, wiederholungen=3, halten=False)
    figur.ausdruck(k, "staunen", f0); figur.blick(k, 0.75, f0)
    mf = monster.baue_mittagsfrau("Mittagsfrau", 1.50, 0.30)
    mb.baue_alle(mf)
    mb.ruhe(mf, f0, f1 + 1, ein=0)                                   # sie schwebt die ganze Szene
    an = B(SATZ["mittagsfrau"]["start"] + 1.25)
    mb.gleite(mf, 1.50, 0.34, f0, an)
    mb.blick(mf, -1.0, -0.45, f0, dauer=0)                           # starrt das Kind an
    heben = B(wort("mittagsfrau", "mit") - 0.50)                    # die Sichel ist oben, wenn "mit einer Sichel" beginnt
    mb.geste(mf, "Sichelheben", heben)
    bewegung.spiele(k, "AN_Erschrecken", heben + 11, halten="danach")
    figur.ausdruck(k, "angst", heben + 11)
    nah = B(SATZ["mittagsfrau"]["ende"] - 0.72) + 10                 # in diesem Bild steht die Grossaufnahme
    sprung = nah - P["sprung"]["dauer"]
    mb.geste(mf, "Kopfneigen", nah - 1)
    mb.blick(mf, 0.0, -0.12, nah + 5)                                # ... und sieht dann uns an
    cam = kamera.anlegen()
    if V2:                                                           # Aehrenkranz behaelt >= 3 % Luft, Fuesse bleiben ueber dem Untertitelband
        kamera.halten(cam, f0, sprung, -0.14, 0.94, 3.75, zoom_pct_s=1.8)
    else:
        kamera.halten(cam, f0, sprung, -0.14, 0.95, 3.75, zoom_pct_s=P["push_in"]["zoom_pct_s"], schwenk_z_pct_s=-0.7)
    kamera.sprung(cam, sprung, 0.335, 2.27, 1.02, dauer=P["sprung"]["dauer"])
    kamera.halten(cam, nah, f1 + 1, 0.335, 2.27, 1.02)                # steht: das Gesicht bewegt sich, nicht die Kamera
    ton(f0, "atmo", name="mittag_feld"); ton(f0 + 4, "wind_auf")
    ton(heben + 9, "sichel"); ton(sprung + 4, "einschlag"); ton(nah - 1, "knacken")


# ============================================================================ 3 · Winterhof bei Nacht (Krampus)
def sz03_winterhof(f0, f1):
    schauplatz.winterhof_nacht()
    k = kind_bauen(-0.86)
    bewegung.spiele(k, "AN_Stehen", f0, wiederholungen=3, halten=False)
    figur.ausdruck(k, "sorge", f0); figur.blick(k, 0.75, f0)
    kr = monster.baue_krampus("Krampus", 2.05, 0.30)
    mb.baue_alle(kr)
    an = B(SATZ["krampus"]["start"] + 0.95)
    mb.bewege(kr, 2.05, 0.42, f0, an, zyklen=1.5, weich=False, bodenkontakt=V2)   # drei schwere Schritte; v2: Standhuf bleibt stehen
    mb.ruhe(kr, an, f1 + 1)
    mb.blick(kr, -1.0, -0.6, f0, dauer=0)
    bewegung.spiele(k, "AN_Erschrecken", f0 + 30, halten="danach")
    figur.ausdruck(k, "angst", f0 + 30)
    drohen = B(wort("krampus", "Kette") - 0.25)
    mb.geste(kr, "Drohen", drohen)
    nah = B(wort("krampus", "Rute") - 0.30) + 10
    sprung = nah - P["sprung"]["dauer"]
    mb.blick(kr, 0.0, -0.25, nah + 2)
    mb.geste(kr, "Zungenschlag", B(SATZ["krampus"]["ende"] - 0.05))
    cam = kamera.anlegen()
    if V2:                                                           # Hoerner behalten >= 3 % Luft; warmes Licht von vorn auf das Gesicht
        kamera.halten(cam, f0, sprung, -0.10, 1.20, 4.7, zoom_pct_s=1.5)
        licht.lampe("Gesicht_Krampus", 0.3, 2.35, tiefe=-1.4, hexfarbe="#ffb27a", helligkeit=1.0, reichweite=1.6)
    else:
        kamera.halten(cam, f0, sprung, -0.10, 1.17, 4.7, zoom_pct_s=P["push_in"]["zoom_pct_s"], schwenk_z_pct_s=-0.7)
    kamera.sprung(cam, sprung, 0.20, 2.27, 2.2, dauer=P["sprung"]["dauer"])
    kamera.halten(cam, nah, f1 + 1, 0.20, 2.27, 2.2, zoom_pct_s=P["push_in_stark"]["zoom_pct_s"])
    schritt = (an - f0) / 3.0
    for i in range(3):                                               # Auftritt bei gespreizten Beinen: Viertel und Dreiviertel des Zyklus
        f = round(f0 + (0.5 + i) * schritt)
        wackle(cam, f, 4.7, P["wackler_leicht"]["dauer"], 0.7, i + 1)
        ton(f, "stampfen"); ton(f + 2, "glocken")
    ton(f0, "atmo", name="winter_nacht"); ton(drohen + 4, "kette"); ton(drohen + 6, "rute"); ton(sprung + 4, "einschlag"); ton(B(SATZ["krampus"]["ende"] - 0.05), "fauchen")


# ============================================================================ 4 · Gasse bei Nacht (Nachtkrapp)
def sz04_gasse(f0, f1):
    schauplatz.gasse_nacht()
    k = kind_bauen(-0.74)
    bewegung.spiele(k, "AN_Stehen", f0, wiederholungen=3, halten=False)
    figur.ausdruck(k, "angst", f0); figur.blick(k, 0.75, f0)
    nk = monster.baue_nachtkrapp("Nachtkrapp", 1.95, 0.30)
    mb.baue_alle(nk)
    an = f0 + 64                                                     # vier Huepfer zu je 16 Bildern
    mb.bewege(nk, 1.95, 0.38, f0, an, zyklen=4, weich=False)
    mb.ruhe(nk, an, f1 + 1)
    mb.blick(nk, -1.0, -0.6, f0, dauer=0)
    schwingen = max(an + 2, B(wort("nachtkrapp", "Kinder") - 0.10))
    mb.geste(nk, "Schwingen", schwingen)
    bewegung.spiele(k, "AN_Erschrecken", schwingen + 6, halten="danach")
    ruck = B(wort("nachtkrapp", "nachts") - 0.05)
    mb.geste(nk, "Kopfruck_weich" if V2 else "Kopfruck", ruck)
    mb.blick(nk, 0.0, -0.2, ruck + 2)
    cam = kamera.anlegen()                                           # eine einzige Einstellung: der Rabe fuellt das Bild von selbst, die Nahaufnahme kommt am Fenster
    kamera.halten(cam, f0, f1 + 1, -0.12, 0.99, 3.95, zoom_pct_s=2.0, schwenk_z_pct_s=-0.55)
    for i in range(4):
        ton(f0 + 16 * (i + 1), "landen")
    ton(f0, "atmo", name="nacht_gasse"); ton(schwingen + 2, "fluegel"); ton(ruck, "knacken"); ton(B(SATZ["nachtkrapp"]["ende"] + 0.05), "kraechzen")     # das Kraechzen sitzt in der Sprechpause, nicht auf den Worten


# ============================================================================ 5 · Kinderzimmer bei Nacht (Schluss)
def sz05_zimmer(f0, f1):
    info = schauplatz.kinderzimmer_nacht()
    fx, fz = info["fenster"]
    k = kind_bauen(info["figur_x"], info["figur_z"])
    k["schwebt_erlaubt"] = True                                      # sitzt im Bett
    bewegung.spiele(k, "AN_Stehen", f0, wiederholungen=5, halten=False)
    figur.ausdruck(k, "neutral", f0); figur.blick(k, 0.0, f0)
    figur.ausdruck(k, "laecheln", B(wort("zweifel", "nie") + 0.1))
    figur.ausdruck(k, "sorge", B(SATZ["fenster"]["start"] + 0.1))
    rx = info["scheibe_rechts"]                                      # der Rabe schaut durch die rechte Scheibe: kein Fensterkreuz vor den Augen
    nk = monster.baue_nachtkrapp("Nachtkrapp", rx + 2.0, info["monster_tiefe"])
    mb.baue_alle(nk)
    los = B(wort("fenster", "Nacht") - 0.1)
    an = los + 80                                                    # fuenf Huepfer bis vors Fenster
    mb.bewege(nk, rx + 2.0, rx, los, an, zyklen=5, weich=False)
    mb.ruhe(nk, an, f1 + 1)
    mb.blick(nk, -0.6, -0.9, f0, dauer=0)                            # schaut hinunter zum Bett
    klopfen = max(an + 6, B(SATZ["fenster"]["ende"] + 0.40))
    mb.geste(nk, "Picken", klopfen)
    for i in range(3):
        ton(klopfen + 3 + 15 * i, "klopfen")
    bewegung.spiele(k, "AN_Erschrecken", klopfen + 4, halten="danach")
    figur.ausdruck(k, "angst", klopfen + 4)
    figur.blick(k, 0.0, klopfen + 3); figur.blick(k, 1.0, klopfen + 6)
    # Mondlicht wird schwaecher, wenn der Rabe vor dem Fenster steht
    lampe = info["mondlicht"].data
    voll = lampe.energy
    for f, anteil in ((los + 30, 1.0), (an, 0.45)):
        lampe.energy = voll * anteil
        lampe.keyframe_insert("energy", frame=f)
    # Kamera: Kind nah (steht) – harter Schnitt – langsame Fahrt aufs Fenster – ein Sprung auf die Augen
    weit = B(SATZ["fenster"]["start"] - 0.26)
    sprung = klopfen + 35                                            # gleich nach dem dritten Schnabelhieb
    augen = sprung + P["sprung"]["dauer"]
    cam = kamera.anlegen()
    kamera.halten(cam, f0, weit - 1, info["figur_x"] + 0.10, 1.12, 1.75)
    if V2:                                                           # Kind (Kopf ab x = -1,08 m) und Fenster (bis x = 1,09 m) brauchen die ganze Breite: kein Zoom, nur Fahrt nach oben
        kamera.halten(cam, weit, sprung, 0.0, 1.80, 4.25, schwenk_z_pct_s=0.6)
    else:
        kamera.halten(cam, weit, sprung, fx - 0.41, 1.80, 4.25, zoom_pct_s=3.0, schwenk_z_pct_s=0.6)        # Kind und Fenster bleiben beide im Bild
    kamera.sprung(cam, sprung, rx, 2.292, 1.0, dauer=P["sprung"]["dauer"])
    kamera.halten(cam, augen, f1 + 1, rx, 2.292, 1.0, zoom_pct_s=P["push_in_stark"]["zoom_pct_s"])
    mb.blick(nk, 0.0, 0.0, augen + 5)                                # der Blick springt zu uns
    mb.geste(nk, "Kopfneigen" if V2 else "Kopfzucken", augen + 26)   # Grossaufnahme: v1 kleines Zucken, v2 langsames Kopfneigen (kein Ruck)
    ton(f0, "atmo", name="zimmer_nacht"); ton(weit, "stille"); ton(sprung + 4, "einschlag_gross"); ton(augen + 28, "knacken")
    for i in range(5):
        ton(los + 16 * (i + 1), "landen_fern")


STANDBILDER = {"sz01_strasse": [60], "sz02_kornfeld": [200, 268], "sz03_winterhof": [345, 410], "sz04_gasse": [500, 560], "sz05_zimmer": [600, 700, 770, 850]}
SZENEN = [("sz01_strasse", sz01_strasse, "strasse", "kornfeld"), ("sz02_kornfeld", sz02_kornfeld, "kornfeld", "winterhof"), ("sz03_winterhof", sz03_winterhof, "winterhof", "gasse"),
          ("sz04_gasse", sz04_gasse, "gasse", "zimmer"), ("sz05_zimmer", sz05_zimmer, "zimmer", "ende")]


def main():
    arg = _pfad.argumente()
    nur = int(arg[arg.index("--szene") + 1]) if "--szene" in arg else None
    qual = arg[arg.index("--render") + 1] if "--render" in arg else None
    os.makedirs(os.path.join(HIER, "szenen" + NACH), exist_ok=True)
    bericht = {}
    for nr, (name, bauen, von, bis) in enumerate(SZENEN, 1):
        if nur and nr != nur:
            continue
        f0, f1 = B(S[von]), B(S[bis]) - 1
        sc = szene.neue_szene(name)
        sc.frame_start, sc.frame_end = f0, f1
        EREIGNISSE.clear()
        bauen(f0, f1)
        sc.frame_set(f0)
        sc["fassung"] = "v2" if V2 else "v1"
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HIER, "szenen" + NACH, name + ".blend"))
        e = pruefung.pruefe(sc, "Animation")
        pruefung.schreibe(e, konfig.WURZEL / "qa" / "berichte" / f"drei_wesen{NACH}_{name}")
        json.dump({"szene": name, "bild0": f0, "bild1": f1, "ereignisse": sorted(EREIGNISSE, key=lambda x: x["bild"])}, open(os.path.join(HIER, "szenen" + NACH, name + "_ton.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        bericht[name] = {"bilder": [f0, f1], "sekunden": round((f1 - f0 + 1) / FPS, 2), "pruefung": e["ergebnis"], "meldungen": [f"{p['titel'][:14]}: {m['text']}" for p in e["pruefungen"] for m in p["meldungen"]][:8]}
        if "--vorschau" in arg:
            render.einstellen(sc, None, "layout")
            sc.render.resolution_percentage = 25
            ordner = os.path.join(HIER, "bilder" + NACH + "_vorschau")
            os.makedirs(ordner, exist_ok=True)
            for f in range(f0, f1 + 1, 6):
                render.bild(os.path.join(ordner, f"v{f:05d}.png"), sc, f)
        if "--standbilder" in arg:                                  # je ein Bild in Endqualitaet aus jeder Einstellung (Abnahme vor dem grossen Rendern)
            render.einstellen(sc, None, "final")
            ordner = os.path.join(HIER, "standbilder" + NACH)
            os.makedirs(ordner, exist_ok=True)
            zeiten = []
            for f in STANDBILDER.get(name, []):
                f = min(f1, max(f0, f))
                zeiten.append(render.bild(os.path.join(ordner, f"s{f:05d}.png"), sc, f))
            bericht[name]["standbild_s"] = zeiten
        if qual:
            render.einstellen(sc, None, qual)
            bericht[name]["s_pro_bild"] = render.bildfolge(os.path.join(HIER, f"bilder{NACH}_{qual}"), f0, f1, sc)
    print("DREI_WESEN " + json.dumps(bericht, ensure_ascii=False))


main()

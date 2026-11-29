"""Inszenierung (Auftrag 14): aus den verstandenen Ereignissen entsteht der ganze Plan des Films im Modell film/3. Reines Python.

    m = inszeniere(verstaendnis, sprechzeiten, stilprofil, katalog, manifest, titel=..., stil=..., text=...)

Reihenfolge – jede Stufe benutzt nur, was davor feststeht:
  1 Besetzung      Wesen des Textes -> Figuren der Bibliothek (ein unbekanntes Wesen bekommt das Monster, das zum Ort passt: Annahme)
  2 Szenen         ein neuer Schauplatz im Text beginnt eine neue Szene; Wetter aus den Umgebungsereignissen
  3 Stellprobe     VOR der Animation: wo steht wer, von wo tritt wer auf, wohin geht wer, wie weit – aus Richtung, Lage und Bezug des
                   Textes; was der Text offen laesst, wird als Annahme entschieden. Kein Platz wird doppelt vergeben, jeder Weg passt
                   auf die Buehne oder endet als Abgang; Figuren halten Abstand (studio/kern/buehne.py) oder stehen in der Tiefe gestaffelt.
  4 Bewegungen     je Ereignis eine Bewegung mit Anfang und Ende in Bildern und Metern (natuerlicher Weg = Schritte x Schrittlaenge)
  5 Kamera         je Beat eine oder zwei Einstellungen nach dem INHALT: Umgebung zeigen, Auftritt enthuellen, Gefuehl nah, Flucht
                   verfolgen, zwei Figuren gemeinsam. Die Kamerabewegung folgt der Bedeutung, ihr Tempo dem Stilprofil.
  6 Umgebung/Licht Nebel, Wind, Wetter, Laterne, fernes Gewitter als Ereignisse mit Zeitpunkt; Lichtstimmung des Schauplatzes
  7 Ton            Geraeusche der Ereignisse, Atmo je Ort, Spannungskurve der Musik, Stille vor dem Umschlag
Verneinte und nur beabsichtigte Ereignisse werden NICHT inszeniert. Jede Entscheidung steht mit Herkunft im Entscheidungsregister.
"""
import math

from . import buehne as B
from . import lexikon as L
from . import modell

FPS = 30
MODUL = "inszenierung"
# Gangarten der Hauptfigur: Schrittlaenge (Meter, Koerperhoehe 1,30 m) und Schritte je Sekunde – dieselben Werte baut studio/bewegung2.py
GANG = {"gehen": (0.2715, 1.33), "schnell_gehen": (0.312, 2.0), "rennen": (0.403, 3.0), "schleichen": (0.195, 1.0), "rueckwaerts": (0.169, 1.6)}
MONSTER_TEMPO = {"Krampus": 0.50, "Mittagsfrau": 0.55, "Nachtkrapp": 0.60, None: 0.50}          # Meter je Sekunde in der eigenen Gangart
VOR_TEMPO = 1.1                  # Meter je Sekunde auf die Kamera zu (wirkt im Bild langsamer als ein Weg zur Seite)
MONSTER_EILIG = 1.5              # so viel schneller darf ein Monster hoechstens werden, wenn der Weg es verlangt
DAUER = {"drehen": 8, "fallen": 22, "aufstehen": 34, "springen": 22, "ducken": 14, "erschrecken": 14, "geste": 30, "kopf": 10, "angriff": 24}
KIND_GESTE = {"zeigen": "AN_Zeigen", "winken": "AN_Winken", "nicken": "AN_Nicken", "abwehr": "AN_Abwehr", "heben": "AN_Abwehr", "schwingen": "AN_Winken"}
OUTFIT = {"winterhof_nacht": "klassik", "kinderzimmer_nacht": "ringel", "kornfeld_mittag": "kappe", "gasse_nacht": "rotkapuze", "dorfstrasse_nacht": "klassik"}
WETTER = {"regen": "regen", "schnee": "schnee", "schneetreiben": "schneetreiben", "gewitter": "gewitter"}
ATMO = {"dorfstrasse_nacht": "nacht_dorf", "kornfeld_mittag": "mittag_feld", "winterhof_nacht": "winter_nacht", "gasse_nacht": "nacht_gasse", "kinderzimmer_nacht": "zimmer_nacht"}
STAFFEL_TIEFE = 0.75             # so weit hinter der Hauptfigur steht ein Monster, das dicht bei ihr ist (gestaffelt statt nebeneinander)
STAFFEL_X = 0.95
ZEITSPRUNG = ("später", "spaeter", "in der nacht", "am nächsten", "am abend", "am morgen", "danach", "stunden", "tage ", "wochen", "jahre", "inzwischen")


def schritte_weg(art, sekunden):
    schritt, takt = GANG[art]
    n = max(2, int(math.floor(takt * sekunden + 0.5)))
    return round((n - 1) * schritt, 4), n


def _bild(t):
    return int(round(t * FPS))


def inszeniere(v, zeiten, profil, katalog, manifest, titel="Film", stil="STYLE_002", text=None, lebendig="voll"):
    p = Planer(v, zeiten, profil, katalog, manifest, titel=titel, stil=stil, text=text, lebendig=lebendig)
    p.szenen(); p.stellprobe(); p.kamera(); p.umgebung(); p.ton()
    return p.m


class Planer:
    """Die Inszenierung in Stufen – fuer die Produktionskette, die jede Stufe einzeln ausfuehrt, prueft und protokolliert (studio/kern/kette.py)."""

    def __init__(self, v, zeiten, profil, katalog, manifest, titel="Film", stil="STYLE_002", text=None, lebendig="voll"):
        self.v, self.zeiten, self.profil, self.katalog, self.manifest, self.lebendig = v, zeiten, profil, katalog, manifest, lebendig
        m = modell.neu(titel, stil, [(s["absatz"], s["text"]) for s in v["saetze"]], text=text)
        m["format"] = "film/3"
        m["verstaendnis"] = {"verfahren": v["verfahren"], "wesen": v["wesen"], "ereignisse": v["ereignisse"], "orte": v["orte"], "zeit": v.get("zeit"), "offen": v["offen"],
                             "belege": _belege(v)}
        m["planung"].update({"dauer_s": zeiten["dauer_s"], "stimme": zeiten.get("stimme")})
        self.m = m
        self.reg = lambda pfad, wert, herkunft, grund, satz=None: modell.entscheide(m, MODUL, pfad, wert, herkunft, grund, satz=satz)
        self.orte = _orte_je_satz(v)

    def szenen(self):
        _besetzung(self.m, self.v, self.orte, self.katalog, self.manifest, self.reg)
        _szenen(self.m, self.v, self.zeiten, self.orte, self.reg, self.lebendig)
        return self.m

    def stellprobe(self):
        stand = {}
        for sz in self.m["szenen"]:
            stand = _stellprobe(self.m, self.v, sz, stand, self.reg)
        return self.m

    def kamera(self):
        for sz in self.m["szenen"]:
            _kamera(self.m, self.v, sz, self.profil, self.reg)
        return self.m

    def umgebung(self):
        for sz in self.m["szenen"]:
            _umgebung_licht(self.m, self.v, sz, self.reg)
        return self.m

    def ton(self):
        for sz in self.m["szenen"]:
            _ton(self.m, self.v, sz)
        _musik(self.m, self.v)
        return self.m


def _belege(v):
    out = []
    texte = {s["id"]: s["text"] for s in v["saetze"]}
    for e in v["ereignisse"]:
        for a, b in e["belege"]:
            out.append({"satz": e["satz"], "von": a, "bis": b, "wort": texte[e["satz"]][a:b], "zweck": e["typ"], "ereignis": e["id"]})
    for o in v["orte"]:
        a, b = o["beleg"]
        if b > a:
            out.append({"satz": o["satz"], "von": a, "bis": b, "wort": texte[o["satz"]][a:b], "zweck": "ort"})
    return out


# ------------------------------------------------------------------ 1 Besetzung
def _besetzung(m, v, orte, katalog, manifest, reg):
    erster_ort = next((o for o in orte.values() if o), "dorfstrasse_nacht")
    man = (manifest or {}).get("monster", {})
    menschen = 0
    for rolle, w in v["wesen"].items():
        if w["art"] == "mensch":
            menschen += 1
            outfit = OUTFIT.get(erster_ort, "klassik") if menschen == 1 else [o for o in katalog["hauptfigur"]["outfits"] if o != OUTFIT.get(erster_ort)][menschen % 4]
            m["figuren"][rolle] = {"art": "hauptfigur", "vorlage": "Erzaehler", "outfit": outfit, "name_im_text": w.get("name") or w.get("umschreibung"), "hoehe_m": 1.30}
            reg(f"figuren.{rolle}.vorlage", "Erzaehler", "text" if menschen == 1 else "annahme",
                f"Mensch im Text: {w.get('name') or w.get('umschreibung')}" + ("" if menschen == 1 else " – die Bibliothek hat nur EINE menschliche Figur; sie wird mit anderem Outfit wiederverwendet"))
            reg(f"figuren.{rolle}.outfit", outfit, "annahme", "der Text beschreibt keine Kleidung; Outfit nach dem ersten Schauplatz")
        else:
            mon, herkunft, grund = w.get("monster"), "text", f"Monster im Text: {w.get('monster')}"
            if mon is None:
                szene_orte = [orte[e["satz"]] for e in v["ereignisse"] if e["wer"] == rolle and orte.get(e["satz"])]
                mon = B.ERSATZMONSTER.get(szene_orte[0] if szene_orte else erster_ort, "Krampus")
                herkunft, grund = "annahme", f"der Text nennt nur '{w.get('umschreibung')}'; gewaehlt wurde das Monster, das zum Ort passt"
            f = {"art": "monster", "monster": mon, "hoehe_m": katalog["monster"][mon]["hoehe_m"]}
            if mon == "Krampus":
                f["variante"] = "augenringe_deutlich"
            eintrag = man.get(mon, {})
            fa = eintrag.get("varianten", {}).get(f.get("variante")) if f.get("variante") else eintrag.get("fingerabdruck")
            if fa:
                f["fingerabdruck_soll"] = fa
            m["figuren"][rolle] = f
            reg(f"figuren.{rolle}.monster", mon, herkunft, grund)
            if f.get("variante"):
                reg(f"figuren.{rolle}.variante", f["variante"], "regel", "Krampus wird mit deutlichen Augenringen gebaut (Pruefung Auftrag 10: die Standardringe sind in der Grossaufnahme zu schwach)")
    if not any(f["art"] == "hauptfigur" for f in m["figuren"].values()):
        m["figuren"]["kind"] = {"art": "hauptfigur", "vorlage": "Erzaehler", "outfit": OUTFIT.get(erster_ort, "klassik"), "name_im_text": None, "hoehe_m": 1.30, "nur_zuschauer": True}
        reg("figuren.kind.vorlage", "Erzaehler", "annahme", "der Text nennt keinen Menschen; die Hauptfigur steht als Zeuge im Bild")
        reg("figuren.kind.outfit", m["figuren"]["kind"]["outfit"], "annahme", "Outfit nach dem ersten Schauplatz")


# ------------------------------------------------------------------ 2 Szenen
def _orte_je_satz(v):
    stark, schwach = {}, {}
    for o in v["orte"]:
        (stark if o["stark"] else schwach).setdefault(o["satz"], []).append(o["ort"])
    out, aktuell = {}, None
    for s in v["saetze"]:
        sid = s["id"]
        if sid in stark:
            kand = stark[sid]
            aktuell = aktuell if aktuell in kand else max(set(kand), key=kand.count)
        elif aktuell is None and sid in schwach:
            aktuell = schwach[sid][0]
        out[sid] = aktuell
    erster = next((o for o in out.values() if o), None)
    return {k: (o or erster) for k, o in out.items()}


def _szenen(m, v, zeiten, orte, reg, lebendig):
    starts = [s["start"] for s in zeiten["saetze"]]
    grenzen = [0.0] + starts[1:] + [zeiten["dauer_s"]]
    bilder = [_bild(t) for t in grenzen]
    aktuell = None
    stark = {o["satz"] for o in v["orte"] if o["stark"]}
    for i, s in enumerate(v["saetze"]):
        ort = orte[s["id"]] or "dorfstrasse_nacht"
        if aktuell is None or ort != aktuell["ort"]:
            aktuell = {"id": f"sz{len(m['szenen']) + 1:02d}", "ort": ort, "umgebung": {"lebendig": lebendig, "wetter": None, "effekte": []}, "licht": {}, "figuren": [],
                       "uebergang_rein": "start" if not m["szenen"] else "abblende", "bild0": bilder[i] + 1, "bild1": None, "beats": [], "stellprobe": {}, "bewegungen": [],
                       "ausdruecke": [], "blicke": [], "einstellungen": [], "ton": [], "untertitel": []}
            m["szenen"].append(aktuell)
            hat = orte[s["id"]] is not None
            reg(f"szenen[{aktuell['id']}].ort", ort, "text" if hat else "annahme",
                ("Ortswort im Text" + (" (stark)" if s["id"] in stark else "")) if hat else "der Text nennt keinen Ort – Dorfstrasse bei Nacht als Standard", satz=s["id"])
            reg(f"szenen[{aktuell['id']}].umgebung.lebendig", lebendig, "regel", "Produktionsstandard der Umgebungsbewegung")
        aktuell["beats"].append({"id": f"b{len(aktuell['beats']) + 1:02d}", "satz": s["id"], "text": s["text"], "bild0": bilder[i] + 1, "bild1": bilder[i + 1],
                                 "dauer_s": round((bilder[i + 1] - bilder[i]) / FPS, 3)})
        aktuell["bild1"] = bilder[i + 1]
        aktuell["untertitel"].append({"bild0": bilder[i] + 1, "bild1": bilder[i + 1], "text": s["text"]})
    for sz in m["szenen"]:
        saetze = {b["satz"] for b in sz["beats"]}
        ev = [e for e in v["ereignisse"] if e["satz"] in saetze and not e["verneint"] and e.get("modal") not in L.NICHT_GESCHEHEN]
        for e in ev:
            if e["typ"] == "umgebung" and e["objekt"] in WETTER and not e.get("fern") and e["art"] not in ("enden", "schwaecher"):
                w = WETTER[e["objekt"]]
                if not (w == "schnee" and sz["ort"] == "winterhof_nacht"):
                    sz["umgebung"]["wetter"] = w
                    reg(f"szenen[{sz['id']}].umgebung.wetter", w, "text", f"Umgebungsereignis im Text: {e['objekt']}", satz=e["satz"])
        rollen = []
        for e in ev:
            for r in (e["wer"], (e.get("bezug") or {}).get("zu"), (e.get("lage") or {}).get("zu")):
                if r in m["figuren"] and r not in rollen and (r == e["wer"] or m["figuren"][r]["art"] == "hauptfigur"):
                    rollen.append(r)
        haupt = next(r for r, f in m["figuren"].items() if f["art"] == "hauptfigur")
        if haupt not in rollen and (m["figuren"][haupt].get("nur_zuschauer") or not rollen or any(m["figuren"][r]["art"] == "monster" for r in rollen)):
            rollen.insert(0, haupt)
        sz["figuren"] = sorted(rollen, key=lambda r: m["figuren"][r]["art"] != "hauptfigur")
        sz["_ereignisse"] = ev


# ------------------------------------------------------------------ 3 + 4 Stellprobe und Bewegungen
def _stellprobe(m, v, sz, davor, reg):
    b = B.buehne(sz["ort"])
    figs = m["figuren"]
    haupt = next((r for r in sz["figuren"] if figs[r]["art"] == "hauptfigur"), None)
    monster = [r for r in sz["figuren"] if figs[r]["art"] == "monster"]
    ev = sz.pop("_ereignisse")
    beat_von = {bt["satz"]: (j, bt) for j, bt in enumerate(sz["beats"])}
    p = f"szenen[{sz['id']}]"
    S = {r: {"x": None, "tiefe": 0.0, "blick": 1, "da": False, "liegt": False, "frei_ab": sz["bild0"], "rennt": False} for r in sz["figuren"]}
    hinweise = sz.setdefault("planhinweise", [])

    def bewegung(e, rolle, art, bild0, bild1, x0, x1, herkunft, grund, name=None, tiefe0=None, tiefe1=None, richtung=None, **mehr):
        j = beat_von[e["satz"]][0] if e else mehr.pop("beat", 0)
        mehr.pop("beat", None)
        x = {"id": f"m{len(sz['bewegungen']) + 1:02d}", "beat": j, "figur": rolle, "art": art, "bild0": int(bild0), "bild1": int(min(bild1, sz["bild1"])),
             "x0": round(x0, 3), "x1": round(x1, 3), "tiefe0": round(S[rolle]["tiefe"] if tiefe0 is None else tiefe0, 3),
             "tiefe1": round(S[rolle]["tiefe"] if tiefe1 is None else tiefe1, 3), "ereignis": e["id"] if e else None}
        if name:
            x["name"] = name
        if richtung or abs(x1 - x0) > 0.02:
            x["richtung"] = richtung or ("rechts" if x1 > x0 else "links")
        x.update(mehr)
        sz["bewegungen"].append(x)
        satz = e["satz"] if e else None
        reg(f"{p}.bewegungen[{x['id']}].art", art, herkunft if (herkunft in ("regel", "annahme") or not e) else "text",
            (f"Ereignis {e['id']}: {e['typ']}/{e['art']}" if e and herkunft == "text" else grund), satz=satz)
        if name:
            reg(f"{p}.bewegungen[{x['id']}].name", name, "regel", "Geste der Bibliothek, die zu diesem Ereignis passt", satz=satz)
        if "richtung" in x:
            reg(f"{p}.bewegungen[{x['id']}].richtung", x["richtung"], herkunft, grund, satz=satz)
        S[rolle]["x"], S[rolle]["tiefe"] = x1, x["tiefe1"]
        S[rolle]["frei_ab"] = x["bild1"] + 1
        return x

    def route(e, r, art, bild0, bild1, x0, t0, x1, t1, herkunft, grund, **mehr):
        """Weg eines Monsters von (x0, Tiefe t0) nach (x1, Tiefe t1) – um die Dinge der Buehne herum: seitlich bis zu einem Durchlass,
        dort nach vorn (oder hinten), dann seitlich weiter. Reicht die Zeit nicht, endet der Weg frueher; das Ziel bleibt vorgemerkt."""
        f, st = figs[r], S[r]
        v_seit, v_vor = MONSTER_TEMPO[f.get("monster")] * MONSTER_EILIG, VOR_TEMPO
        weise = mehr.pop("weise", None)
        if abs(t1 - t0) < 0.05 or not B.hindernisse(sz["ort"], t0, t1):
            teile = [("seite", x0, t0, x1, t1)]
        else:
            xg = B.durchlass(sz["ort"], B.halb(f), t0, t1, x1)
            hier = B.durchlass(sz["ort"], B.halb(f), t0, t1, x0)
            if hier is not None and abs(hier - x0) < 0.03:
                xg = x0                                                        # die Figur steht schon in einem Durchlass
            if xg is None:
                teile = [("seite", x0, t0, x1, t0)]
                hinweise.append(f"{r}: kein Durchlass von Tiefe {t0} nach {t1} – die Figur bleibt in ihrer Tiefe")
            else:
                teile = ([("seite", x0, t0, xg, t0)] if abs(xg - x0) > 0.2 else []) + [("vor", xg, t0, xg, t1)] + ([("seite", xg, t1, x1, t1)] if abs(x1 - xg) > 0.2 else [])
                im_weg = next((r2 for r2 in S if r2 != r and S[r2]["da"] and S[r2]["x"] is not None and abs(S[r2]["x"] - xg) < B.halb(f) + B.halb(figs[r2]) + 0.1
                               and min(abs(S[r2]["tiefe"] - t0), abs(S[r2]["tiefe"] - t1)) < 0.5), None)
                if im_weg:                                                     # im Durchlass steht eine andere Figur: nicht durch sie hindurch
                    if mehr.get("abgang"):
                        seite_ = 1 if x0 >= S[im_weg]["x"] else -1
                        teile = [("seite", x0, t0, b["spiel"][1 if seite_ > 0 else 0] + seite_ * 1.4, t0)]
                        hinweise.append(f"{r}: der Weg um das Ding fuehrt an {im_weg} vorbei, dort ist kein Platz – die Figur geht stattdessen zur Seite aus dem Bild")
                    else:
                        teile = [("seite", x0, t0, x0, t0)]
                        hinweise.append(f"{r}: der Weg nach vorn fuehrt an {im_weg} vorbei, dort ist kein Platz – die Figur bleibt in ihrer Tiefe")
        zeit = lambda s: abs(s[3] - s[1]) / v_seit if s[0] == "seite" else abs(s[4] - s[2]) / v_vor
        rest, fertig = (bild1 - bild0) / FPS, []
        for s in teile:
            bd = zeit(s)
            if bd <= rest + 0.05:
                fertig.append(s); rest -= bd
            else:
                if rest >= 1.0:
                    q = rest / bd
                    fertig.append((s[0], s[1], s[2], round(s[1] + (s[3] - s[1]) * q, 3), round(s[2] + (s[4] - s[2]) * q, 3)))
                break
        if not fertig:
            fertig = teile[:1]
        gekuerzt = len(fertig) < len(teile) or fertig[-1] != teile[len(fertig) - 1]
        ges = sum(zeit(s) for s in fertig) or 1.0
        bb, letzte = bild0, None
        for i, s in enumerate(fertig):
            b_ende = bild1 if i == len(fertig) - 1 else min(bild1 - 12, bb + max(14, round((bild1 - bild0) * zeit(s) / ges)))
            letzte = bewegung(e, r, art if i == 0 else "bewegen", bb, b_ende, s[1], s[3], herkunft, grund + ("" if len(fertig) == 1 else f" (Teil {i + 1} von {len(fertig)}: {'seitlich' if s[0] == 'seite' else 'nach vorn durch den Durchlass'})"),
                               tiefe0=s[2], tiefe1=s[4], weise="vor" if s[0] == "vor" else weise, **mehr)
            bb = b_ende + 1
        st["tiefe_ziel"], st["x_ziel"] = (t1, x1) if gekuerzt else (None, None)
        if gekuerzt:
            hinweise.append(f"{r}: der Weg in {e['id'] if e else art} ist in der Zeit des Satzes nicht ganz zu schaffen – er endet bei x = {letzte['x1']}, Tiefe {letzte['tiefe1']}; das Ziel bleibt vorgemerkt")
        return letzte

    # ---- Vorschau: was der Text spaeter in dieser Szene festlegt
    flucht = next((e for e in ev if e["wer"] == haupt and e["typ"] in ("bewegung", "abgang") and e["richtung"]), None)
    halt_an = {}                                       # Ereignis-Kennung einer Flucht -> Ding, an dem die Figur spaeter anhaelt ("Erst an der Laterne blieb er stehen")
    kind_ev = [e for e in ev if e["wer"] == haupt]
    for i, e in enumerate(kind_ev):
        if e["typ"] == "bewegung" and not e["richtung"] and not e["nach"]:
            for e2 in kind_ev[i + 1:]:
                if e2["typ"] == "bewegung":
                    break
                if e2["typ"] == "haltung" and e2["art"] in ("anhalten", "stehen", "warten", "bleiben", "ducken") and e2.get("ort"):
                    d = B.ding(sz["ort"], e2["ort"]["ding"])
                    if d is not None and d.get("breite", 0) < 6 and d.get("tiefe", 0) < 20:
                        halt_an[e["id"]] = (d, e2)
                    break
    flucht_ziel = next(((e, halt_an[e["id"]][0]) for e in kind_ev if e["id"] in halt_an and (e.get("bezug") or {}).get("relation") == "weg"), None)
    erstes = {}
    for e in ev:
        if e["wer"] in sz["figuren"] and e["wer"] not in erstes:
            erstes[e["wer"]] = e
    seite_m = {}                                       # Seite (+1 rechts / -1 links), von der ein Monster kommt
    for r in monster:
        e = erstes.get(r)
        seite, herkunft, grund = None, "annahme", "der Text nennt keine Seite; das Monster kommt von rechts (dorthin blickt die Hauptfigur)"
        if e and e["von_seite"]:
            seite, herkunft, grund = (1 if e["von_seite"] == "rechts" else -1), "text", f"Text: von {e['von_seite']}"
        elif haupt and davor.get(haupt, {}).get("rennt"):
            seite, herkunft, grund = -davor[haupt]["blick"], "regel", "die Hauptfigur kam aus der vorigen Szene gerannt – der Verfolger kommt aus derselben Richtung wie sie"
        elif flucht_ziel is not None:
            seite, herkunft, grund = (-1 if flucht_ziel[1]["x"] > b["figur_x"] else 1), "regel", f"die Hauptfigur flieht spaeter zu einem Ding bei x = {flucht_ziel[1]['x']} ({flucht_ziel[0]['id']}) – das Monster kommt von der anderen Seite"
        elif flucht is not None:
            seite, herkunft, grund = (-1 if flucht["richtung"] == "rechts" else 1), "regel", f"die Hauptfigur flieht spaeter nach {flucht['richtung']} ({flucht['id']}) – das Monster kommt von der anderen Seite"
        d = None
        if e and e["von"] and e["von"]["ding"] in ("haus", "tuer", "baum"):
            d = B.ding(sz["ort"], e["von"]["ding"], seite={1: "rechts", -1: "links"}.get(seite))
            if d is not None and seite is None:
                seite, herkunft, grund = (1 if d["x"] > 0 else -1), "regel", f"dort steht auf dieser Buehne das Ding '{e['von']['ding']}'"
            elif d is not None and (d["x"] > 0) != (seite > 0):
                seite, herkunft, grund = (1 if d["x"] > 0 else -1), "regel", f"auf dieser Buehne steht '{e['von']['ding']}' nur auf dieser Seite"
        seite_m[r] = {"seite": seite or 1, "herkunft": herkunft, "grund": grund, "ding": d}
    if len(monster) > 1:                               # zwei Monster: nie dieselbe Seite, ausser der Text verlangt es
        frei = [r for r in monster if seite_m[r]["herkunft"] == "annahme"]
        belegt = {seite_m[r]["seite"] for r in monster if seite_m[r]["herkunft"] != "annahme"}
        for i, r in enumerate(frei):
            wunsch = -1 if (1 in belegt) else 1
            seite_m[r]["seite"] = wunsch
            seite_m[r]["grund"] = "zwei Monster bekommen verschiedene Seiten"
            belegt.add(wunsch)

    # ---- Hauptfigur: Startplatz
    if haupt:
        e0 = erstes.get(haupt)
        st = S[haupt]
        vor = davor.get(haupt, {})
        if sz["ort"] == "kinderzimmer_nacht" and e0 and e0["typ"] == "haltung" and e0["art"] in ("liegen", "sitzen", "aufwachen"):
            st.update(x=b["figur_x"], da=True, blick=1, im_bett=True)
            sz["stellprobe"][haupt] = {"x": b["figur_x"], "tiefe": 0.0, "blick": 1, "z": b.get("figur_z", 0.0), "sichtbar_ab": sz["bild0"], "haltung": "im_bett"}
            reg(f"{p}.stellprobe.{haupt}.x", b["figur_x"], "text", f"Text: {e0['art']} im Bett", satz=e0["satz"])
        elif vor.get("rennt") and e0 and not (e0["typ"] == "bewegung" and e0["art"] in ("gehen", "rennen", "schnell_gehen")) \
                and not any(w in sz["beats"][0]["text"].lower() for w in ZEITSPRUNG):
            # kommt aus der vorigen Szene gerannt: betritt die Buehne von der Seite, aus der die Bewegung fortlaeuft
            r_ = vor["blick"]
            ziel = (0.5 if r_ < 0 else -0.5)
            dauer = min(1.6, beat_von[e0["satz"]][1]["dauer_s"] * 0.42)
            weg, n = schritte_weg("rennen", dauer)
            st.update(x=ziel - r_ * weg, blick=r_, da=True)
            sz["stellprobe"][haupt] = {"x": round(st["x"], 3), "tiefe": 0.0, "blick": r_, "sichtbar_ab": sz["bild0"]}
            reg(f"{p}.stellprobe.{haupt}.x", round(st["x"], 3), "annahme", "die Figur rannte am Ende der vorigen Szene; sie kommt von der Seite ins Bild, aus der die Flucht weitergeht")
            bewegung(None, haupt, "rennen", sz["bild0"], sz["bild0"] + _bild(dauer), st["x"], ziel, "annahme",
                     "Auftritt im Lauf: Fortsetzung der Flucht aus der vorigen Szene", beat=0, auftritt=True, ende="stolpern" if e0["art"] == "fallen" else "stopp")
            a_ = {"id": f"a{len(sz['ausdruecke']) + 1:02d}", "beat": 0, "figur": haupt, "ausdruck": "angst", "bild": sz["bild0"], "monster": False, "ereignis": None}
            sz["ausdruecke"].append(a_)
            reg(f"{p}.ausdruecke[{a_['id']}].ausdruck", "angst", "regel", "die Flucht aus der vorigen Szene geht weiter: der Ausdruck der Angst bleibt")
            st["rennt"] = True
        else:
            x0, blick = b["figur_x"], 1
            grund, herkunft = "Grundplatz der Hauptfigur auf diesem Schauplatz", "regel"
            if e0 and (e0["ort"] or e0["nach"]) and e0["typ"] == "haltung":
                d = B.ding(sz["ort"], (e0["ort"] or e0["nach"])["ding"])
                if d is not None:
                    x0 = max(b["spiel"][0] + 0.8, min(b["spiel"][1] - 0.8, d["x"] + (0.0 if d.get("tiefe", 0) >= 2 else -0.6)))
                    grund, herkunft = f"Text: {(e0['ort'] or e0['nach'])['relation']} {(e0['ort'] or e0['nach'])['ding']}", "text"
            if e0 and e0["typ"] == "bewegung" and e0["art"] in GANG and monster:
                # der erste Gang soll so enden, dass zum Auftrittsort des Monsters Abstand bleibt und fuer die Flucht Platz ist
                sm = seite_m[monster[0]]
                dauer = beat_von[e0["satz"]][1]["dauer_s"]
                weg, _ = schritte_weg(e0["art"], dauer)
                r_ = (1 if e0["richtung"] == "rechts" else -1) if e0["richtung"] else sm["seite"]
                auftritt_x = (B.kante(sm["ding"], "links" if sm["seite"] > 0 else "rechts") if sm["ding"] else sm["seite"] * 2.6)
                ende = auftritt_x - sm["seite"] * 3.2 if r_ == sm["seite"] else b["figur_x"]
                if flucht_ziel is not None:                                # spaeter flieht die Figur zu einem Ding: der Gang endet so, dass dorthin ein Weg bleibt
                    ende = flucht_ziel[1]["x"] + sm["seite"] * 2.4
                x0, blick = ende - r_ * weg, r_
                grund, herkunft = "so endet der erste Gang mit Abstand zum Auftrittsort des Monsters", "regel"
            elif e0 and e0["typ"] == "bewegung" and e0["art"] in GANG:
                dauer = beat_von[e0["satz"]][1]["dauer_s"]
                weg, _ = schritte_weg(e0["art"], dauer)
                r_ = -1 if e0["richtung"] == "links" else 1
                x0, blick = b["figur_x"] - r_ * weg / 2 - (0.3 if r_ > 0 else -0.3), r_
            st.update(x=x0, blick=blick, da=True)
            sz["stellprobe"][haupt] = {"x": round(x0, 3), "tiefe": 0.0, "blick": blick, "sichtbar_ab": sz["bild0"]}
            reg(f"{p}.stellprobe.{haupt}.x", round(x0, 3), herkunft, grund, satz=e0["satz"] if e0 else None)

    def andere(rolle):
        return [r for r in sz["figuren"] if r != rolle and S[r]["da"]]

    def gegenueber(rolle, e):
        z = (e.get("bezug") or {}).get("zu") or (e.get("lage") or {}).get("zu")
        if z in S and z != rolle:
            return z
        a = andere(rolle)
        if figs[rolle]["art"] == "monster":
            return haupt if haupt and haupt != rolle else (a[0] if a else None)
        return a[0] if a else (monster[0] if monster else None)

    def kollision(rolle, x, tiefe):
        """Kleinster zulaessiger Abstand zu den anderen verletzt? Gibt die Rolle zurueck, der man zu nahe kaeme."""
        for r in andere(rolle):
            if abs(S[r]["tiefe"] - tiefe) >= STAFFEL_TIEFE - 0.01:
                if abs(S[r]["x"] - x) < 0.55:
                    return r
            elif abs(S[r]["x"] - x) < B.mindestabstand(figs[rolle], figs[r]):
                return r
        return None

    def monster_auftritt(r, e, bild0, bild1):
        sm, st, f = seite_m[r], S[r], figs[r]
        s_ = sm["seite"]
        hx = S[haupt]["x"] if haupt else 0.0
        dauer = max(1.0, (bild1 - bild0) / FPS)
        lage = None
        weg = MONSTER_TEMPO[f.get("monster")] * dauer
        if e["lage"] and e["lage"]["zu"] == haupt and haupt:
            s_ = S[haupt]["blick"] if e["lage"]["relation"] == "vor" else (-S[haupt]["blick"] if e["lage"]["relation"] == "hinter" else s_)
            sm["seite"] = s_
            lage = e["lage"]["relation"]

        def merke(eintrag):
            eintrag["seite"] = "rechts" if s_ > 0 else "links"
            sz["stellprobe"][r] = eintrag
            reg(f"{p}.stellprobe.{r}.seite", eintrag["seite"], sm["herkunft"] if lage is None else "text", sm["grund"] if lage is None else
                f"Text: {lage} der Hauptfigur (sie blickt nach {'rechts' if S[haupt]['blick'] > 0 else 'links'})", satz=e["satz"])
        fenster = B.ding(sz["ort"], "fenster") if b["innen"] else None
        if fenster is not None and not (e["ort"] and e["ort"]["ding"] in ("bett", "tuer") or e["nach"] and e["nach"]["ding"] in ("bett", "tuer")):
            tiefe = b.get("draussen_tiefe", 1.6)
            x0, x1 = fenster["x"] + 1.75, fenster["x"] + 0.12
            merke({"x": round(x0, 3), "tiefe": tiefe, "blick": -1, "sichtbar_ab": bild0, "verborgen_hinter": "wand"})
            sz["stellprobe"][r]["seite"] = "rechts"
            st.update(x=x0, tiefe=tiefe, da=True, blick=-1)
            return bewegung(e, r, "auftritt", bild0, min(bild1, bild0 + 36), x0, x1, "regel", "in einem Innenraum erscheint das Monster draussen vor dem Fenster (es steht nicht im Zimmer, solange der Text das nicht sagt)",
                            tiefe0=tiefe, tiefe1=tiefe, weise="fenster")
        if sm["ding"] is not None and e["von"]:
            d = sm["ding"]
            kante = B.kante(d, "links" if s_ > 0 else "rechts")
            x0 = kante + s_ * (B.halb(f) + 0.25)                                  # ganz hinter dem Ding verborgen
            x1 = kante - s_ * (B.halb(f) + 0.35)                                  # neben der Kante, frei sichtbar
            x1 = hx + s_ * 1.9 if abs(x1 - hx) < 1.9 else x1
            tiefe = d["tiefe"] + 0.45
            merke({"x": round(x0, 3), "tiefe": tiefe, "blick": -s_, "sichtbar_ab": bild0, "verborgen_hinter": e["von"]["ding"]})
            st.update(x=x0, tiefe=tiefe, da=True, blick=-s_)
            return route(e, r, "auftritt", bild0, bild1, x0, tiefe, x1, 0.55, "text", f"Text: {e['von']['relation']} {e['von']['ding']} hervor", weise="hervor")
        # von ausserhalb des Bildes (aus dem Schatten, aus der Dunkelheit, ohne Angabe)
        nah = haupt and e["typ"] == "bewegung" and e["art"] in ("naehern", "kommen") and (e.get("bezug") or {}).get("relation") in (None, "hin")
        ziel = hx + s_ * (STAFFEL_X if nah else 2.3)
        tiefe1 = STAFFEL_TIEFE if nah else 0.45
        weg = min(3.4, max(1.7, weg * MONSTER_EILIG))                             # beginnt knapp ausserhalb des Bildes
        start = ziel + s_ * weg
        if e["typ"] == "haltung" and (e["ort"] or e["nach"]):
            d = B.ding(sz["ort"], (e["ort"] or e["nach"])["ding"], seite={1: "rechts", -1: "links"}[s_])
            if d is not None:
                ziel = d["x"] if d.get("breite", 0) < 6 else hx + s_ * 2.3              # ein weites Ding (Kornfeld): Platz im Abstand zur Hauptfigur
                tiefe = max(0.4, min(1.2, d.get("tiefe", 0.4) - 0.2))
                merke({"x": round(ziel, 3), "tiefe": tiefe, "blick": -s_, "sichtbar_ab": bild0})
                st.update(x=ziel, tiefe=tiefe, da=True)
                return bewegung(e, r, "auftritt", bild0, bild0 + 20, ziel, ziel, "text", f"Text: steht {(e['ort'] or e['nach'])['relation']} {(e['ort'] or e['nach'])['ding']} – die Figur IST ploetzlich da",
                                tiefe0=tiefe, tiefe1=tiefe, weise="da", richtung="links" if s_ > 0 else "rechts")
        merke({"x": round(start, 3), "tiefe": 0.45, "blick": -s_, "sichtbar_ab": bild0})
        st.update(x=start, tiefe=0.45, da=True, blick=-s_)
        wie = "aus dem Dunkel am Bildrand" if e["von"] else "von ausserhalb des Bildes"
        return bewegung(e, r, "auftritt", bild0, bild1, start, ziel, "text" if e["von"] or e["von_seite"] else "annahme",
                        f"Auftritt {wie}" + (f" (Text: {e['von']['relation']} {e['von']['ding']})" if e["von"] else ""), tiefe0=0.45, tiefe1=tiefe1, weise="seite")

    # ---- Ereignisse der Reihe nach
    for j, beat in enumerate(sz["beats"]):
        hier = sorted((e for e in ev if e["satz"] == beat["satz"]), key=lambda e: (e["folge"], e["id"]))
        b0, b1 = beat["bild0"], beat["bild1"]
        letzter_start, letzter_wer = b0, None
        for e in hier:
            r = e["wer"]
            if r not in S:
                continue
            st, f = S[r], figs[r]
            ist_m = f["art"] == "monster"
            if not ist_m and st["x"] is None:                               # weiterer Mensch ohne eigenen Platz: neben die Hauptfigur (Annahme)
                hx_ = S[haupt]["x"] if haupt and S[haupt]["x"] is not None else b["figur_x"]
                st.update(x=max(b["spiel"][0] + 0.6, min(b["spiel"][1] - 0.6, hx_ + 1.1)), da=True, blick=-1)
                sz["stellprobe"][r] = {"x": round(st["x"], 3), "tiefe": 0.0, "blick": -1, "sichtbar_ab": sz["bild0"]}
                reg(f"{p}.stellprobe.{r}.x", round(st["x"], 3), "annahme", "der Text nennt keinen Platz fuer diese Person; sie steht neben der Hauptfigur", satz=e["satz"])
            t0 = max(st["frei_ab"], b0 + (4 if not ist_m else 0))
            if letzter_wer not in (None, r):
                t0 = max(t0, letzter_start + 10)                         # Reaktion: erst nachdem die andere Figur begonnen hat
            letzter_start, letzter_wer = t0, r
            frei = 0
            for e2 in hier[hier.index(e) + 1:]:
                if e2["wer"] != r:
                    continue
                if ist_m and e2["typ"] in ("geste", "angriff", "haltung", "sprechen"):
                    if L.MONSTER_GESTE.get(f.get("monster"), {}).get(e2["art"]) not in (None, "Stehen", "Stampfen") and not (e2["typ"] == "sprechen" and any(
                            e3 is not e2 and e3["wer"] == r and e3["satz"] == e2["satz"] and e3["art"] == e2["art"] and e3["typ"] == "geste" for e3 in hier)):
                        frei += DAUER["geste"] + 14
                elif e2["typ"] in ("geste", "angriff"):
                    frei += DAUER["geste"] + 14
                elif e2["typ"] == "haltung" and e2["art"] in DAUER:
                    frei += DAUER[e2["art"]] + 10
                elif e2["typ"] in ("bewegung", "abgang"):
                    frei += 40
            rest = max(24, b1 - t0 - frei)
            g = gegenueber(r, e)
            typ, art = e["typ"], e["art"]
            if ist_m and not st["da"] and typ == "abgang":
                # der Text laesst das Monster nur gehen: dann stand es von Beginn der Szene an im Bild (Annahme), einen Auftritt gibt es nicht
                s_ = seite_m[r]["seite"]
                hx_ = S[haupt]["x"] if haupt and S[haupt]["x"] is not None else b["figur_x"]
                x_da = max(b["spiel"][0] + 1.0, min(b["spiel"][1] - 1.0, hx_ + s_ * 2.3))
                st.update(x=x_da, tiefe=0.45, da=True, blick=-s_)
                sz["stellprobe"][r] = {"x": round(x_da, 3), "tiefe": 0.45, "blick": -s_, "sichtbar_ab": sz["bild0"], "seite": "rechts" if s_ > 0 else "links"}
                reg(f"{p}.stellprobe.{r}.seite", sz["stellprobe"][r]["seite"], "annahme", "der Text laesst das Monster nur verschwinden – es steht von Beginn der Szene an im Bild", satz=e["satz"])
            elif ist_m and not st["da"]:                                    # erster Auftritt des Monsters in dieser Szene
                x = monster_auftritt(r, e, t0, max(b1 - frei, t0 + 45) if typ in ("auftritt", "bewegung") else t0 + 60)
                if haupt and x is not None:                                 # zurueckhaltende Reaktion: die Hauptfigur sieht hin – und dreht sich um, wenn das Monster hinter ihr ist
                    hs = S[haupt]
                    hinten = (x["x1"] - hs["x"]) * hs["blick"] < 0
                    tb = max(hs["frei_ab"], t0 + 16)
                    if hinten and not hs.get("liegt") and not hs.get("im_bett") and tb + DAUER["drehen"] < b1 and x.get("weise") != "fenster":
                        bewegung(e, haupt, "drehen", tb, tb + DAUER["drehen"], hs["x"], hs["x"], "annahme",
                                 f"Reaktion: die Hauptfigur dreht sich zu {r} um (der Text nennt keine Reaktion)", richtung="rechts" if hs["blick"] < 0 else "links")
                        hs["blick"] = -hs["blick"]
                    else:
                        sz["blicke"].append({"figur": haupt, "bild": t0 + 12, "zu_x": x["x1"], "grund": f"Reaktion auf den Auftritt von {r} (Annahme)"})
                if typ in ("auftritt",) or (typ == "bewegung" and art in ("naehern", "kommen", "stampfen", "schweben", "fliegen", "huepfen") and (e.get("bezug") or {}).get("relation") in (None, "hin")):
                    if e["tempo"] < 0 and x:
                        x["tempo"] = "langsam"
                    continue
            # ---------------- Hauptfigur
            if not ist_m:
                if st.get("liegt") and typ in ("bewegung", "abgang") or (st.get("liegt") and typ == "haltung" and art in ("drehen", "springen")):
                    bewegung(e, r, "aufstehen", t0, t0 + DAUER["aufstehen"], st["x"], st["x"], "regel", "die Figur liegt und muss erst aufstehen")
                    st["liegt"] = False
                    t0 = st["frei_ab"]
                if typ in ("bewegung", "abgang"):
                    gang = art if art in GANG else {"naehern": "gehen", "kommen": "gehen", "folgen": "schnell_gehen", "zurueck": "rueckwaerts", "ausweichen": "rueckwaerts",
                                                    "verschwinden": "gehen", "treten": "gehen"}.get(art, "gehen")
                    if e["tempo"] >= 2 and gang in ("gehen", "schnell_gehen"):
                        gang = "rennen"
                    bz = (e.get("bezug") or {}).get("relation")
                    herkunft, grund, r_ = "annahme", "der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter", st["blick"]
                    if e["richtung"]:
                        r_, herkunft, grund = (1 if e["richtung"] == "rechts" else -1), "text", f"Text: nach {e['richtung']}"
                    elif e["seite"]:
                        r_, herkunft, grund = (1 if e["seite"] == "rechts" else -1), "text", f"Text: {e['seite']}"
                    elif (e["nach"] or e["ort"]) and B.ding(sz["ort"], (e["nach"] or e["ort"])["ding"], nahe_x=st["x"]) is not None and (e["nach"] or art == "anhalten"):
                        d = B.ding(sz["ort"], (e["nach"] or e["ort"])["ding"], nahe_x=st["x"])
                        r_, herkunft, grund = (1 if d["x"] >= st["x"] else -1), "text", f"Text: {(e['nach'] or e['ort'])['relation']} {(e['nach'] or e['ort'])['ding']} (liegt bei x = {d['x']})"
                    elif bz in ("weg", "zurueck") and g and S[g]["x"] is not None:
                        r_, herkunft, grund = (-1 if S[g]["x"] > st["x"] else 1), "text", f"Text: weg von {g}"
                    elif bz in ("hin", "folgen") and g and S[g]["x"] is not None:
                        r_, herkunft, grund = (1 if S[g]["x"] > st["x"] else -1), "text", f"Text: zu {g} hin"
                    elif gang == "rueckwaerts":
                        r_, herkunft, grund = -st["blick"], "text", "Text: zurueck (entgegen der Blickrichtung)"
                    elif bz == "weg" and not g:
                        r_, herkunft, grund = -st["blick"], "annahme", "'davon' ohne sichtbare Bedrohung: die Figur kehrt um"
                    if gang != "rueckwaerts" and r_ != st["blick"]:              # erst umdrehen, dann loslaufen
                        bewegung(e, r, "drehen", t0, t0 + DAUER["drehen"], st["x"], st["x"], "regel", "Umdrehen vor dem Richtungswechsel", richtung="links" if r_ < 0 else "rechts")
                        st["blick"] = r_
                        t0 = st["frei_ab"]
                        rest = max(24, b1 - t0)
                    dauer = rest / FPS
                    weg, n = schritte_weg(gang, dauer)
                    if gang == "rueckwaerts":
                        weg = min(weg, 0.68)
                    ziel = st["x"] + r_ * weg
                    spaeter = [e2 for e2 in ev if e2["wer"] == r and (e2["satz"], e2["folge"]) > (e["satz"], e["folge"]) and e2["typ"] not in ("gefuehl", "sprechen")]
                    abgang = typ == "abgang" or bz == "weg" and gang == "rennen" and not spaeter
                    d = B.ding(sz["ort"], (e["nach"] or {}).get("ding"), nahe_x=st["x"]) if e["nach"] else None
                    if d is None and e["id"] in halt_an and (halt_an[e["id"]][0]["x"] - st["x"]) * r_ > 0.3:
                        d = halt_an[e["id"]][0]
                        grund += f"; Ziel ist das Ding, an dem die Figur danach anhaelt ({halt_an[e['id']][1]['id']})"
                    if d is not None and typ != "abgang":                          # Ziel ist ein Ding: davor stehen bleiben
                        ziel_d = d["x"] - r_ * (0.55 if d.get("tiefe", 0) < 2 else 0.0)
                        if (ziel_d - st["x"]) * r_ > 0.3:
                            ziel = st["x"] + r_ * min(abs(ziel_d - st["x"]), weg * 1.35)
                    if not abgang:
                        ziel = max(b["spiel"][0], min(b["spiel"][1], ziel))
                        c = kollision(r, ziel, st["tiefe"])
                        if c:                                                  # nicht in eine andere Figur hinein
                            ziel = S[c]["x"] - r_ * B.mindestabstand(f, figs[c])
                            hinweise.append(f"{r}: Weg in {e['id']} endet mit Abstand vor {c}")
                    schritt = GANG[gang][0]
                    weg_ist = abs(ziel - st["x"])
                    if weg_ist < schritt * 0.9:
                        hinweise.append(f"{r}: fuer {e['id']} ({gang}) ist kein Platz – die Figur bleibt stehen")
                    else:
                        n_ = max(1, int(round(weg_ist / schritt)))
                        ziel = st["x"] + r_ * n_ * schritt                         # ganze Schritte
                        x = bewegung(e, r, gang, t0, t0 + rest, st["x"], ziel, herkunft, grund, abgang=bool(abgang or abs(ziel) > b["spiel"][1]),
                                     blick=st["blick"], verschwindet=(e["nach"] or {}).get("ding") if typ == "abgang" else None)
                        st["rennt"] = gang == "rennen" and bool(abgang)
                        if gang != "rueckwaerts":
                            st["blick"] = r_
                elif typ == "haltung":
                    if art == "drehen":
                        ziel_r = -st["blick"]
                        if g and S[g]["x"] is not None and "um" not in " ".join(e.get("weise", [])):
                            pass
                        bewegung(e, r, "drehen", t0, t0 + DAUER["drehen"], st["x"], st["x"], "text", "Text: dreht sich um", richtung="links" if ziel_r < 0 else "rechts")
                        st["blick"] = ziel_r
                    elif art == "fallen":
                        if st.get("im_bett"):
                            continue
                        bewegung(e, r, "fallen", t0, t0 + DAUER["fallen"], st["x"], st["x"] + st["blick"] * 0.25, "text", "Text: faellt", richtung="rechts" if st["blick"] > 0 else "links")
                        st["liegt"], st["rennt"] = True, False
                    elif art == "aufstehen":
                        if st.get("liegt"):
                            bewegung(e, r, "aufstehen", t0, t0 + DAUER["aufstehen"], st["x"], st["x"], "text", "Text: steht auf")
                            st["liegt"] = False
                            for e2, name2 in st.pop("nachholen", []):
                                if e2["satz"] == e["satz"] and b1 - st["frei_ab"] > 20:
                                    ab = st["frei_ab"]
                                    bewegung(e2, r, "geste", ab, b1, st["x"], st["x"], "text", f"Text: {e2['art']} (nach dem Aufstehen)", name=name2, schleife=True)
                                    st["frei_ab"] = ab
                    elif art == "springen":
                        bewegung(e, r, "springen", t0, t0 + DAUER["springen"], st["x"], st["x"], "text", "Text: springt")
                    elif art == "ducken":
                        bewegung(e, r, "geste", t0, t0 + DAUER["ducken"], st["x"], st["x"], "text", "Text: duckt sich", name="AN_Ducken")
                    elif art in ("anhalten", "stehen", "warten", "bleiben", "erstarren", "liegen", "sitzen", "aufwachen", "lauern"):
                        st["rennt"] = False
                elif typ == "gefuehl":
                    ausdruck = L.KIND_AUSDRUCK.get(art)
                    if ausdruck:
                        a = {"id": f"a{len(sz['ausdruecke']) + 1:02d}", "beat": j, "figur": r, "ausdruck": ausdruck, "bild": max(sz["bild0"], t0 - 3), "monster": False, "ereignis": e["id"]}
                        sz["ausdruecke"].append(a)
                        reg(f"{p}.ausdruecke[{a['id']}].ausdruck", ausdruck, "text", f"Ereignis {e['id']}: Gefuehl {art}", satz=e["satz"])
                    name = {"entsetzt": "AN_Erschrecken", "zittern": "AN_Zittern", "keuchen": "AN_Keuchen"}.get(art)
                    if name and st.get("liegt") and name in ("AN_Zittern", "AN_Keuchen"):
                        st.setdefault("nachholen", []).append((e, name))
                    if name and not st.get("liegt") and not st.get("im_bett"):
                        schleife = name in ("AN_Zittern", "AN_Keuchen")
                        bewegung(e, r, "geste", t0, (b1 if schleife else t0 + DAUER["erschrecken"]), st["x"], st["x"], "text", f"Text: {art}", name=name, schleife=schleife)
                        if schleife:
                            st["frei_ab"] = t0
                elif typ == "geste":
                    name = KIND_GESTE.get(art)
                    if name:
                        bewegung(e, r, "geste", t0, t0 + DAUER["geste"], st["x"], st["x"], "text", f"Text: {art}", name=name)
                elif typ == "wahrnehmung":
                    ziel_x = S[e["objekt"]]["x"] if e["objekt"] in S and S[e["objekt"]]["x"] is not None else None
                    if ziel_x is None and isinstance(e["objekt"], str):
                        d = B.ding(sz["ort"], e["objekt"], nahe_x=st["x"])
                        ziel_x = d["x"] if d else None
                    if ziel_x is not None:
                        sz["blicke"].append({"figur": r, "bild": t0, "zu_x": round(ziel_x, 3), "ereignis": e["id"]})
                    st["frei_ab"] = t0 + DAUER["kopf"]
                elif typ == "sprechen":
                    ausdruck = L.KIND_AUSDRUCK.get(art)
                    if ausdruck:
                        a = {"id": f"a{len(sz['ausdruecke']) + 1:02d}", "beat": j, "figur": r, "ausdruck": ausdruck, "bild": max(sz["bild0"], t0 - 3), "monster": False, "ereignis": e["id"]}
                        sz["ausdruecke"].append(a)
                        reg(f"{p}.ausdruecke[{a['id']}].ausdruck", ausdruck, "text", f"Ereignis {e['id']}: {art}", satz=e["satz"])
                elif typ == "angriff":
                    bewegung(e, r, "geste", t0, t0 + DAUER["geste"], st["x"], st["x"], "text", f"Text: {art}", name="AN_Abwehr")
                continue
            # ---------------- Monster (ist schon auf der Buehne)
            mon = f.get("monster")
            if typ == "abgang" and e["nach"]:                                      # "verschwand hinter dem Haus": um das Ding herum in die Deckung
                d_ = B.ding(sz["ort"], e["nach"]["ding"], nahe_x=st["x"])
                if d_ is not None and d_.get("verdeckt"):
                    seite_ = 1 if d_["x"] > st["x"] else -1
                    x_ziel = B.kante(d_, "links" if seite_ > 0 else "rechts") + seite_ * (B.halb(f) + 0.25)
                    route(e, r, "bewegen", t0, t0 + rest, st["x"], st["tiefe"], x_ziel, d_["tiefe"] + 0.45, "text", f"Text: verschwindet {e['nach']['relation']} {e['nach']['ding']}",
                          abgang=True, verschwindet=e["nach"]["ding"])
                    continue
            if typ in ("bewegung", "abgang", "auftritt"):
                bz = (e.get("bezug") or {}).get("relation") or ("hin" if art in ("naehern", "kommen") else None)
                dauer = rest / FPS
                weg = MONSTER_TEMPO[mon] * dauer * (0.7 if e["tempo"] < 0 else 1.0)
                gx = S[g]["x"] if g and S[g]["x"] is not None else None
                herkunft, grund = "annahme", "der Text nennt keine Richtung; das Monster bewegt sich zur Hauptfigur"
                tiefe1 = st["tiefe"]
                if st.get("tiefe_ziel") is not None:                                # ein frueherer Weg endete vor seinem Ziel: jetzt weiter nach vorn
                    tiefe1 = st["tiefe_ziel"]
                if e["richtung"]:
                    r_, herkunft, grund = (1 if e["richtung"] == "rechts" else -1), "text", f"Text: nach {e['richtung']}"
                elif bz == "weg" and gx is not None or typ == "abgang":
                    r_, herkunft, grund = ((-1 if gx > st["x"] else 1) if gx is not None else seite_m[r]["seite"]), "text", "Text: weg / verschwindet"
                elif gx is not None:
                    r_ = 1 if gx > st["x"] else -1
                    if bz:
                        herkunft, grund = "text", f"Text: {'folgt' if bz == 'folgen' else 'zu'} {g}"
                else:
                    r_ = -seite_m[r]["seite"]
                ziel = st["x"] + r_ * weg
                if bz == "hin" and gx is not None:                                  # dicht heran: gestaffelt HINTER die Hauptfigur, nicht in sie hinein
                    nah = gx - r_ * STAFFEL_X
                    if (nah - st["x"]) * r_ > 0:
                        ziel = st["x"] + r_ * min(abs(nah - st["x"]), weg * 1.6)
                        if abs(ziel - gx) < B.mindestabstand(f, figs[g]):
                            tiefe1 = max(st["tiefe"], STAFFEL_TIEFE)
                elif bz == "folgen" and gx is not None:
                    if S[g].get("rennt") or abs(gx) > b["spiel"][1]:
                        ziel = st["x"] + r_ * weg                                   # der Verfolgte ist schneller: einfach hinterher
                    else:
                        ziel = st["x"] + r_ * min(weg, max(0.0, abs(gx - st["x"]) - B.mindestabstand(f, figs[g]) - 0.3))
                if typ != "abgang":
                    ziel = max(b["spiel"][0], min(b["spiel"][1], ziel))
                    c = kollision(r, ziel, tiefe1)
                    if c and not (S[c].get("rennt")):
                        ziel = S[c]["x"] - r_ * B.mindestabstand(f, figs[c])
                        hinweise.append(f"{r}: Weg in {e['id']} endet mit Abstand vor {c}")
                if abs(ziel - st["x"]) >= 0.2 or abs(tiefe1 - st["tiefe"]) > 0.3:
                    x = route(e, r, "bewegen", t0, t0 + rest, st["x"], st["tiefe"], ziel, tiefe1, herkunft, grund, gangart=art if art in ("stampfen", "schweben", "fliegen", "huepfen") else None)
                    if e["tempo"] < 0:
                        x["tempo"] = "langsam"
                else:
                    hinweise.append(f"{r}: fuer {e['id']} ist kein Weg noetig oder moeglich")
            elif typ in ("geste", "angriff", "haltung", "sprechen"):
                geste = L.MONSTER_GESTE.get(mon, {}).get(art)
                if geste and geste in ("Stehen", "Stampfen"):
                    geste = None
                if geste:
                    bewegung(e, r, "geste", t0, t0 + DAUER["geste"], st["x"], st["x"], "text", f"Text: {art}", name=geste)
                mim = L.MONSTER_MIMIK.get(mon, {}).get(art)
                if mim and not any(q["figur"] == r and q["beat"] == j and q["ausdruck"] == mim for q in sz["ausdruecke"]):
                    a = {"id": f"a{len(sz['ausdruecke']) + 1:02d}", "beat": j, "figur": r, "ausdruck": mim, "bild": max(sz["bild0"], t0 - 3), "monster": True, "ereignis": e["id"]}
                    sz["ausdruecke"].append(a)
                    reg(f"{p}.ausdruecke[{a['id']}].ausdruck", mim, "text", f"Ereignis {e['id']}: {art}", satz=e["satz"])
            elif typ in ("gefuehl", "wahrnehmung"):
                mim = L.MONSTER_MIMIK.get(mon, {}).get(art)
                if mim and not any(a["figur"] == r and a["beat"] == j for a in sz["ausdruecke"]):
                    a = {"id": f"a{len(sz['ausdruecke']) + 1:02d}", "beat": j, "figur": r, "ausdruck": mim, "bild": max(sz["bild0"], t0 - 3), "monster": True, "ereignis": e["id"]}
                    sz["ausdruecke"].append(a)
                    reg(f"{p}.ausdruecke[{a['id']}].ausdruck", mim, "text", f"Ereignis {e['id']}: {art}", satz=e["satz"])
                if typ == "wahrnehmung" and e["objekt"] in S and S[e["objekt"]]["x"] is not None:
                    sz["blicke"].append({"figur": r, "bild": t0, "zu_x": round(S[e["objekt"]]["x"], 3), "ereignis": e["id"]})
    for e in ev:
        if e["typ"] != "geraeusch" or e["wer"] is not None:
            continue
        j, beat = beat_von[e["satz"]]
        d = B.ding(sz["ort"], (e.get("ort") or {}).get("ding")) if e.get("ort") else None
        wer = e.get("vermutlich") if e.get("vermutlich") in figs and figs.get(e.get("vermutlich"), {}).get("art") == "monster" else None
        if any(S[r_]["da"] for r_ in monster):
            wer = None                                                       # die Szene zeigt ihr Monster selbst – kein zusaetzlicher Schemen
        if haupt:
            if d is not None:
                sz["blicke"].append({"figur": haupt, "bild": beat["bild0"] + 22, "zu_x": d["x"], "grund": "Reaktion auf das Geraeusch (Annahme)"})
            if not any(a["figur"] == haupt and a["beat"] == j for a in sz["ausdruecke"]):
                a = {"id": f"a{len(sz['ausdruecke']) + 1:02d}", "beat": j, "figur": haupt, "ausdruck": "entsetzt" if wer else "angst", "bild": beat["bild0"] + 24, "monster": False, "ereignis": e["id"]}
                sz["ausdruecke"].append(a)
                reg(f"{p}.ausdruecke[{a['id']}].ausdruck", a["ausdruck"], "annahme", f"Reaktion der Hauptfigur auf das Geraeusch ({e['art']}) – der Text nennt keine", satz=e["satz"])
        if wer and wer not in S and d is not None and b["innen"] and e["ort"]["ding"] == "fenster" and (e.get("aussen") or True):
            # der Text sagt nur "etwas": draussen am Fenster erscheint ein Schemen des Wesens, das die Geschichte kennt – als Annahme gekennzeichnet
            tiefe = b.get("draussen_tiefe", 1.6)
            x0, x1 = d["x"] + 1.75, d["x"] + 0.12
            S[wer] = {"x": x0, "tiefe": tiefe, "blick": -1, "da": True, "liegt": False, "frei_ab": beat["bild0"], "rennt": False}
            sz["figuren"].append(wer)
            sz["stellprobe"][wer] = {"x": round(x0, 3), "tiefe": tiefe, "blick": -1, "sichtbar_ab": beat["bild0"], "verborgen_hinter": "wand", "seite": "rechts", "schemen": True}
            reg(f"{p}.stellprobe.{wer}.seite", "rechts", "annahme", f"der Text sagt nur 'etwas' ({e['id']}); als Schemen draussen am Fenster wird das Wesen der Geschichte gezeigt", satz=e["satz"])
            bewegung(e, wer, "auftritt", beat["bild0"] + 2, beat["bild0"] + 34, x0, x1, "annahme", "Schemen tritt draussen vor das Fenster (der Text nennt nur 'etwas')",
                     tiefe0=tiefe, tiefe1=tiefe, weise="fenster", schemen=True)
    # ein Monster der Szene, das nie auftrat (nur genannt): bleibt draussen
    sz["figuren"] = [r for r in sz["figuren"] if S[r]["da"]] or sz["figuren"][:1]
    sz["_ev"] = ev
    return {r: {"blick": S[r]["blick"], "rennt": S[r].get("rennt", False), "x": S[r]["x"]} for r in S}


# ------------------------------------------------------------------ 5 Kamera
def _kamera(m, v, sz, profil, reg):
    k = profil["kamera"]
    push, schwenk, sprung = k["push_in_pct_s_median"], k["schwenk_pct_s_median"], int(round(k["sprung_bilder_median"]))
    figs, ev, b = m["figuren"], sz["_ev"], B.buehne(sz["ort"])
    haupt = next((r for r in sz["figuren"] if figs[r]["art"] == "hauptfigur"), None)
    p = f"szenen[{sz['id']}]"
    da_ab = {r: (sp.get("sichtbar_ab", sz["bild0"])) for r, sp in sz["stellprobe"].items()}
    erster_auftritt = {}
    for x in sz["bewegungen"]:
        if figs[x["figur"]]["art"] == "monster" and x["figur"] not in erster_auftritt:
            erster_auftritt[x["figur"]] = x["bild0"]

    def ort_von(rolle, bild):
        """x der Rolle in einem Bild laut Plan (zwischen den Bewegungen bleibt sie stehen)."""
        x = sz["stellprobe"].get(rolle, {}).get("x")
        for w in sz["bewegungen"]:
            if w["figur"] != rolle or w["bild0"] > bild:
                continue
            q = min(1.0, (bild - w["bild0"]) / max(1, w["bild1"] - w["bild0"]))
            x = w["x0"] + (w["x1"] - w["x0"]) * q
        return x

    def auf_buehne(rolle, bild):
        if figs[rolle]["art"] == "monster":
            return rolle in erster_auftritt and erster_auftritt[rolle] <= bild
        return rolle in sz["stellprobe"]

    def neu(b0, b1, j, groesse, ziel, rollen, bewegung, tempo, grund, ort=None, **mehr):
        nr = len(sz["einstellungen"]) + 1
        if sz["einstellungen"]:                                              # nicht zweimal hintereinander dasselbe Bild
            alt = sz["einstellungen"][-1]
            if alt["groesse"] == groesse and alt["ziel"] == ziel and alt["bewegung"] == bewegung and bewegung == "statisch" and (alt["bild1"] - alt["bild0"]) > 45:
                bewegung, tempo, grund = "push_in", push * 0.6, grund + "; leichter Push-in, damit das Bild nicht steht"
        e = {"nr": nr, "bild0": int(b0), "bild1": int(b1), "groesse": groesse, "ziel": ziel, "ziel_rollen": rollen, "ziel_ort": ort, "beat": j, "grund": grund,
             "bewegung": bewegung, "tempo_pct_s": round(tempo, 2), "sprung_bilder": sprung if sz["einstellungen"] else 0}
        e.update(mehr)
        sz["einstellungen"].append(e)
        satz = sz["beats"][j]["satz"]
        reg(f"{p}.einstellungen[{nr}].groesse", groesse, "regel", grund, satz=satz)
        reg(f"{p}.einstellungen[{nr}].ziel", ziel, "regel", grund, satz=satz)
        reg(f"{p}.einstellungen[{nr}].bewegung", bewegung, "regel", grund + f" (Tempo {tempo:.1f} %/s aus dem Stilprofil)" if tempo else grund, satz=satz)
        return e

    for j, beat in enumerate(sz["beats"]):
        b0, b1 = beat["bild0"], beat["bild1"]
        hier = [e for e in ev if e["satz"] == beat["satz"]]
        bew = [x for x in sz["bewegungen"] if x["beat"] == j and x["bild0"] <= b1]
        aus = [a for a in sz["ausdruecke"] if a["beat"] == j]
        teile = []                                                           # (ab Bild, Inhalt)
        m_auf = [x for x in bew if x["art"] == "auftritt"]
        m_bew = [x for x in bew if x["art"] == "bewegen"]
        k_lauf = [x for x in bew if x["figur"] == haupt and x["art"] in GANG]
        k_fall = [x for x in bew if x["figur"] == haupt and x["art"] in ("fallen", "aufstehen", "springen")]
        m_geste = [x for x in bew if x["art"] == "geste" and figs[x["figur"]]["art"] == "monster"]
        k_gefuehl = [a for a in aus if not a["monster"]]
        umg = [e for e in hier if e["typ"] == "umgebung"]                        # ein blosser Zustand ("Es war spaet") ist kein Bild fuer sich
        klang_ort = [e for e in hier if e["typ"] == "geraeusch" and e["wer"] is None and e.get("ort")]
        spricht = [e for e in hier if e["typ"] == "sprechen" and e["wer"] in sz["figuren"]]
        monster_da = [r for r in sz["figuren"] if figs[r]["art"] == "monster" and auf_buehne(r, b0 + 5)]
        for x in m_auf:
            teile.append((x["bild0"], "auftritt", x))
        for x in m_bew:
            teile.append((x["bild0"], "monster_bewegt", x))
        for x in k_lauf:
            teile.append((x["bild0"], "lauf", x))
        for x in k_fall:
            teile.append((x["bild0"], "koerper", x))
        for x in m_geste:
            teile.append((x["bild0"], "monster_geste", x))
        if k_gefuehl and not k_lauf and not k_fall:
            teile.append((k_gefuehl[0]["bild"], "gefuehl", k_gefuehl[0]))
        if klang_ort:
            teile.append((b0, "klang_ort", klang_ort[0]))
        if spricht and not teile:
            teile.append((b0, "spricht", spricht[0]))
        if umg and not (m_auf or m_bew or k_fall or m_geste):
            teile.insert(0, (b0, "umgebung", umg[0]))
        if j == 0 and not m_auf:
            if sz["stellprobe"].get(haupt, {}).get("haltung") == "im_bett" or not teile or teile[0][1] not in ("lauf", "umgebung"):
                teile.insert(0, (b0, "ort", None))
        if not teile:
            teile.append((b0, "ruhe", None))
        teile.sort(key=lambda t: (t[0], {"ort": 0, "umgebung": 1}.get(t[1], 2)))
        # hoechstens zwei Einstellungen je Beat, jede mindestens 1,1 s
        gruppen = [teile[0]]
        for t in teile[1:]:
            if t[1] != gruppen[-1][1] and t[0] - max(b0, gruppen[-1][0]) >= 33 and b1 - t[0] >= 33 and len(gruppen) < 2:
                gruppen.append(t)
        if len(gruppen) == 1 and (b1 - b0) > 135 and len(teile) > 1:
            zweite = next((t for t in teile[1:] if t[1] != gruppen[0][1]), None)
            if zweite:
                gruppen.append((max(zweite[0], b0 + (b1 - b0) // 2), zweite[1], zweite[2]))
        for gi, (ab, inhalt, x) in enumerate(gruppen):
            e0 = b0 if gi == 0 else max(b0 + 33, min(ab - 6, b1 - 33))
            e1 = b1 if gi == len(gruppen) - 1 else max(b0 + 33, min(gruppen[gi + 1][0] - 6, b1 - 33)) - 1
            da = [r for r in sz["figuren"] if auf_buehne(r, (e0 + e1) // 2)]
            if inhalt == "auftritt":
                r = x["figur"]
                letzte = [y for y in bew if y["figur"] == r and y["art"] in ("auftritt", "bewegen")][-1]
                hx = ort_von(haupt, e1) if haupt else None
                fenster = B.ding(sz["ort"], "fenster") if x.get("weise") == "fenster" else None
                if fenster is not None:
                    ort = {"x0": round(fenster["x"] - 1.2, 2), "x1": round(fenster["x"] + 1.2, 2), "z0": round(fenster.get("unten", 0.0) - 0.5, 2), "z1": round(fenster["hoehe"] + 0.45, 2), "ding": "fenster"}
                    mit = [haupt] if hx is not None and abs(hx - fenster["x"]) < 1.7 else []
                    neu(e0, e1, j, "halbnah", "ort", mit, "push_in", push * 0.6, f"{r} erscheint draussen am Fenster: die Kamera zeigt das Fenster" + (" mit der Hauptfigur davor" if mit else ""),
                        ort=ort, mit_figuren=bool(mit))
                elif x.get("weise") == "seite" and haupt in da and hx is not None and abs(letzte["x1"] - hx) < 3.2:
                    neu(e0, e1, j, "halbtotale", "beide", [haupt, r], "statisch", 0.0, f"{r} tritt von der Seite ins Bild, die Hauptfigur steht schon darin: der Ausschnitt zeigt, wo beide am Ende stehen",
                        weg=True, stich_ab=0.85)
                else:
                    neu(e0, e1, j, "halbtotale", r, [r], "push_in", push, f"{r} tritt auf: die Kamera zeigt den Ort, an dem die Figur ankommt, und naehert sich (Enthuellung)", weg=True,
                        stich_ab=0.45 if x.get("weise") in ("hervor", "seite") else 0.0)
            elif inhalt == "monster_bewegt":
                r = x["figur"]
                hx = ort_von(haupt, e1) if haupt else None
                nah = hx is not None and abs(x["x1"] - hx) < 3.0 and abs(hx) <= b["spiel"][1] and haupt in da
                if nah:
                    neu(e0, e1, j, "halbtotale", "beide", [haupt, r], "push_in", push, f"{r} kommt der Hauptfigur nahe: beide im Bild, die Kamera rueckt mit heran (Bedrohung waechst)", weg=True)
                else:
                    neu(e0, e1, j, "halbtotale", r, [r], "verfolgung", 0.0, f"{r} bewegt sich: die Kamera faehrt mit", weg=True)
            elif inhalt == "lauf":
                if x["art"] in ("rennen", "schnell_gehen"):
                    neu(e0, e1, j, "halbtotale", haupt, [haupt], "verfolgung", 0.0, f"die Hauptfigur {'rennt' if x['art'] == 'rennen' else 'eilt'}: die Kamera faehrt mit")
                elif j == 0:
                    neu(e0, e1, j, "totale", haupt, [haupt], "verfolgung", 0.0, "erster Beat der Szene: der Schauplatz mit der gehenden Hauptfigur, die Kamera faehrt ruhig mit", luft=1.0)
                else:
                    ziel, rollen = ("beide", da) if len(da) > 1 and all(abs((ort_von(r, e1) or 0) - (ort_von(haupt, e1) or 0)) < 3.2 for r in da) else (haupt, [haupt])
                    neu(e0, e1, j, "halbtotale", ziel, rollen, "verfolgung" if ziel == haupt else "statisch", 0.0, "die Hauptfigur bewegt sich", weg=True)
            elif inhalt == "koerper":
                neu(e0, e1, j, "halbtotale", haupt, [haupt], "statisch" if x["art"] == "fallen" else "push_in", 0.0 if x["art"] == "fallen" else push * 0.6,
                    f"die Hauptfigur {'faellt' if x['art'] == 'fallen' else 'bewegt sich am Ort'}: ganzer Koerper im Bild", weg=True)
            elif inhalt == "monster_geste":
                r = x["figur"]
                hx, mx = (ort_von(haupt, e1) if haupt else None), ort_von(r, e1)
                if haupt in da and hx is not None and abs(mx - hx) < 2.2:
                    neu(e0, e1, j, "halbtotale", "beide", [haupt, r], "push_in", push, f"{r}: {x.get('name')} dicht bei der Hauptfigur – beide im Bild", weg=True)
                else:
                    neu(e0, e1, j, "halbnah", r, [r], "push_in", push, f"{r}: {x.get('name')}")
            elif inhalt == "gefuehl":
                stark = x["ausdruck"] in ("entsetzt", "schreien")
                neu(e0, e1, j, "nah", haupt, [haupt], "push_in" if stark else "statisch", push * 1.3 if stark else 0.0, f"Gefuehl der Hauptfigur ({x['ausdruck']}): nah")
            elif inhalt == "spricht":
                neu(e0, e1, j, "nah", x["wer"], [x["wer"]], "statisch", 0.0, f"{x['wer']} {'denkt' if x['art'] == 'denken' else 'spricht'}: nah")
            elif inhalt == "klang_ort":
                d = B.ding(sz["ort"], x["ort"]["ding"])
                if d is not None:
                    halbe = max(0.9, d.get("breite", 1.2) / 2 + 0.55)
                    ort = {"x0": round(d["x"] - halbe, 2), "x1": round(d["x"] + halbe, 2), "z0": round(d.get("unten", 0.0) - 0.5, 2), "z1": round(d["hoehe"] + 0.45, 2), "ding": x["ort"]["ding"]}
                    hx_ = ort_von(haupt, e0) if haupt else None
                    mit = [haupt] if hx_ is not None and abs(hx_ - d["x"]) < 1.7 else []      # die Hauptfigur steht dicht dabei: ganz ins Bild, nicht angeschnitten
                    neu(e0, e1, j, "halbnah", "ort", mit, "push_in", push * 0.6, f"ein Geraeusch am {x['ort']['ding']}: die Kamera zeigt das {x['ort']['ding']}" +
                        (" mit der Hauptfigur davor" if mit else "") + " und rueckt heran", ort=ort, wackler_bei_ton=x["art"], mit_figuren=bool(mit))
                else:
                    neu(e0, e1, j, "nah", haupt, [haupt], "statisch", 0.0, "ein Geraeusch ohne sichtbare Quelle: die Hauptfigur lauscht")
            elif inhalt in ("umgebung", "ort"):
                dinge = []
                for e in (umg if inhalt == "umgebung" else []):
                    for name in (e["objekt"], (e.get("ort") or {}).get("ding")):
                        d = B.ding(sz["ort"], name, nahe_x=ort_von(haupt, e0) if haupt else 0.0) if name else None
                        if d is not None and d.get("tiefe", 0) < 20:
                            dinge.append((name, d))
                xs = [ort_von(r, e0) for r in da if ort_von(r, e0) is not None and abs(ort_von(r, e0)) < b["spiel"][1]] + [d["x"] for _, d in dinge]
                hoch = max([d["hoehe"] for _, d in dinge] + [2.0])
                if b.get("totale"):
                    ort = dict(b["totale"])
                else:
                    mitte = (min(xs) + max(xs)) / 2 if xs else b["figur_x"]
                    halbe = max(1.6, (max(xs) - min(xs)) / 2 + 0.9) if xs else 1.8
                    ort = {"x0": round(mitte - halbe, 2), "x1": round(mitte + halbe, 2), "z0": 0.0, "z1": round(max(hoch + 0.5, 3.6), 2)}
                was = ", ".join(sorted({e["objekt"] for e in umg if e.get("objekt")})) if inhalt == "umgebung" else "Schauplatz"
                hx = ort_von(haupt, e0) if haupt and haupt in da else None
                if dinge and hx is not None and abs(dinge[0][1]["x"] - hx) > 1.2 and not b.get("totale"):
                    # Schwenk von der Hauptfigur zu dem Ding, von dem der Satz spricht – hochkant ist ein Bild, das beides zugleich zeigt, zu weit
                    ziel_x = dinge[0][1]["x"]
                    r_ = 1 if ziel_x > hx else -1
                    start = hx + r_ * 0.5
                    ende = ziel_x - r_ * 0.2
                    ort = {"x0": round(start - 1.6, 2), "x1": round(start + 1.6, 2), "z0": 0.0, "z1": round(max(hoch + 0.5, 3.6), 2)}
                    tempo = abs(ende - start) / 3.2 / max(1.0, (e1 - e0 - 16) / FPS) * 100.0
                    neu(e0, e1, j, "totale", "ort", [r for r in da], "schwenk", tempo, f"der Satz beschreibt die Umgebung ({was}): die Kamera schwenkt von der Hauptfigur zu dem, was beschrieben wird",
                        ort=ort, schwenk_zu=round(ende, 2), schwenk_von=round(start, 2))
                else:
                    neu(e0, e1, j, "totale", "ort", [r for r in da], "push_in", push * 0.6,
                        f"der Satz beschreibt die Umgebung ({was}): Totale, die sie zeigt" if inhalt == "umgebung" else "Beginn der Szene: der Schauplatz", ort=ort)
            else:
                ziel, rollen = ("beide", da) if len(da) > 1 else (haupt or da[0], [haupt or da[0]])
                neu(e0, e1, j, "halbnah" if ziel != "beide" else "halbtotale", ziel, rollen, "statisch", 0.0, "kein eigenes Ereignis: ruhiges Bild der Anwesenden")
    # Bildbereiche lueckenlos machen
    es = sz["einstellungen"]
    for i, e in enumerate(es):
        e["bild0"] = sz["bild0"] if i == 0 else es[i - 1]["bild1"] + 1
    es[-1]["bild1"] = sz["bild1"]


# ------------------------------------------------------------------ 6 Umgebung und Licht
def _umgebung_licht(m, v, sz, reg):
    b = B.buehne(sz["ort"])
    eff = sz["umgebung"]["effekte"]
    ev = sz["_ev"]
    beat_von = {bt["satz"]: (j, bt) for j, bt in enumerate(sz["beats"])}
    p = f"szenen[{sz['id']}]"
    sz["licht"] = {"stimmung": b["licht"], "innen": b["innen"]}
    reg(f"{p}.licht.stimmung", b["licht"], "regel", "Lichtstimmung des Schauplatzes" + (f"; der Text nennt als Zeit: {v['zeit']}" if v.get("zeit") else ""))
    zeit_hier = next((e["objekt"] for e in ev if e["typ"] == "zustand" and e["art"] == "zeit"), None)
    if zeit_hier and ((zeit_hier == "tag") != (b["licht"] == "tag")):
        sz.setdefault("planhinweise", []).append(f"Zeit im Text ({zeit_hier}) passt nicht zur Lichtstimmung des Schauplatzes ({b['licht']})")
    for e in ev:
        if e["typ"] not in ("umgebung",):
            continue
        j, beat = beat_von[e["satz"]]
        was, art = e["objekt"], e["art"]
        frueh = j <= 1
        if was == "nebel":
            alt = next((x for x in eff if x["art"] == "nebel"), None)
            if art in ("staerker",):
                if alt:
                    alt["rampen"].append([beat["bild0"], beat["bild1"], alt["rampen"][-1][3] if alt["rampen"] else 0.55, 1.0])
                else:
                    eff.append({"art": "nebel", "bild0": sz["bild0"], "bild1": sz["bild1"], "rampen": [[beat["bild0"], beat["bild1"], 0.45, 1.0]], "ereignis": e["id"]})
            elif alt is None:
                start = sz["bild0"] if frueh else beat["bild0"]
                eff.append({"art": "nebel", "bild0": start, "bild1": sz["bild1"], "rampen": [[start, beat["bild0"] + 30, 0.25 if not frueh else 0.5, 0.7]], "ereignis": e["id"]})
        elif was == "wind":
            eff.append({"art": "wind", "bild0": beat["bild0"], "bild1": sz["bild1"], "staerke": 1.6 if art == "staerker" else 1.0, "ereignis": e["id"]})
        elif was == "laterne":
            eff.append({"art": "laterne_aus" if art == "aus" else "laterne_flackern", "bild0": beat["bild0"], "bild1": beat["bild1"] if art != "aus" else sz["bild1"], "ereignis": e["id"]})
        elif was in ("gewitter", "donner", "blitz"):
            fern = bool(e.get("fern")) or was == "donner"
            eff.append({"art": "ferngewitter" if fern else "blitz", "bilder": [beat["bild0"] + 12] + ([beat["bild0"] + 70] if beat["bild1"] - beat["bild0"] > 100 else []), "ereignis": e["id"]})
        elif was in ("dunkel",) or art == "dunkler":
            eff.append({"art": "dunkler", "bild0": beat["bild0"], "bild1": beat["bild1"], "ereignis": e["id"]})
        # Rauch, Feuer, Staub, Scheinwerfer: dafuer hat der Bau keinen Effekt – das Ereignis bleibt ohne Wirkung und wird von der Planpruefung als
        # geschichte.ereignis_offen gemeldet (kein Effekt, der dann nicht gebaut wuerde).
        elif was in ("regen", "schnee", "schneetreiben") and art in ("staerker",):
            eff.append({"art": "wetter_staerker", "bild0": beat["bild0"], "bild1": sz["bild1"], "ereignis": e["id"]})
    for i, x in enumerate(eff):
        x["id"] = f"u{i + 1:02d}"
        reg(f"{p}.umgebung.effekte[{x['id']}].art", x["art"], "text", f"Umgebungsereignis {x.get('ereignis')} im Text", satz=next((e["satz"] for e in ev if e["id"] == x.get("ereignis")), None))


# ------------------------------------------------------------------ 7 Ton
KLANG = {"kette": "kette", "klopfen": "klopfen", "knacken": "knacken", "einschlag": "einschlag", "glocken": "glocken", "schrei": "schrei", "bruellen": "bruellen",
         "kraechzen": "kraechzen", "wind_auf": "wind_auf", "fauchen": "fauchen", "schritte": "schritte_fern", "fluegel": "fluegel", "rute": "rute", "sichel": "sichel"}


def _ton(m, v, sz):
    ev = sz.pop("_ev")
    figs = m["figuren"]
    beat_von = {bt["satz"]: (j, bt) for j, bt in enumerate(sz["beats"])}
    ton = sz["ton"]

    def klang(art, bild, j, **mehr):
        ton.append(dict({"id": f"t{len(ton) + 1:02d}", "beat": j, "bild": int(max(sz["bild0"], min(sz["bild1"], bild))), "t": round((bild - 1) / FPS, 3), "art": art}, **mehr))

    ton.append({"id": "t01", "beat": 0, "bild": sz["bild0"], "t": round((sz["bild0"] - 1) / FPS, 3), "art": "atmo", "name": ATMO[sz["ort"]]})
    for e in ev:
        j, beat = beat_von[e["satz"]]
        bew = next((x for x in sz["bewegungen"] if x.get("ereignis") == e["id"]), None)
        bild = (bew["bild1"] + 8 if bew.get("schemen") else bew["bild0"] + 6) if bew else beat["bild0"] + 10 + 10 * e["folge"]
        if e["typ"] == "geraeusch":
            art = KLANG.get(e["art"])
            if art is None and e.get("objekt") == "schritte":
                art = "schritte_fern"
            if art:
                if e["wer"] is None and art in ("klopfen", "knacken", "schritte_fern"):
                    klang("stille", bild - 12, j, laenge=0.45)                       # kurze Stille vor einem Geraeusch ohne sichtbare Quelle
                klang(art, bild, j, figur=e["wer"], leise=("leise" in e.get("weise", [])), fern=bool(e.get("fern") or e.get("aussen")), ereignis=e["id"])
        elif e["typ"] == "umgebung":
            if e["objekt"] == "wind":
                klang("wind_heulen", beat["bild0"] + 4, j, ereignis=e["id"])
            elif e["objekt"] in ("gewitter", "donner"):
                klang("donner_fern" if (e.get("fern") or e["objekt"] == "donner") else "donner", beat["bild0"] + 22, j, ereignis=e["id"])
            elif e["objekt"] == "blitz":
                klang("donner", beat["bild0"] + 27, j, ereignis=e["id"])
        elif e["typ"] == "geste" and e["art"] == "rasseln":
            pass                                                                 # das Geraeusch dazu ist ein eigenes Ereignis (kette)
        elif e["typ"] == "sprechen" and e["art"] in ("fluestern",) and e["wer"]:
            pass
    for x in sz["bewegungen"]:
        j = x["beat"]
        if x["art"] == "fallen":
            klang("aufprall", x["bild0"] + 15, j, figur=x["figur"], quelle="Bewegung fallen")
        elif x["art"] == "springen":
            klang("landen", x["bild1"] - 3, j, figur=x["figur"], quelle="Bewegung springen")
        elif x["art"] == "auftritt" and figs[x["figur"]]["art"] == "monster" and not x.get("schemen"):
            klang("auftritt", x["bild0"], j, figur=x["figur"], quelle="Auftritt eines Monsters")
        elif x["art"] == "geste" and x.get("name") in ("Drohen", "Sichelschwung", "Picken", "Zungenschlag"):
            klang("fluegel", x["bild0"] + 8, j, figur=x["figur"], quelle="heftige Geste")
    ton.sort(key=lambda t: (t["bild"], t["id"]))
    for i, t in enumerate(ton):
        t["id"] = f"t{i + 1:02d}"


def _musik(m, v):
    """Spannungskurve der Musik (0 … 1) aus dem Inhalt: ruhig, solange nichts droht; Sprung beim Auftritt; Hoehepunkt bei Angriff und Drohung."""
    figs = m["figuren"]
    punkte = [[0.0, 0.5]]
    for sz in m["szenen"]:
        t_sz = (sz["bild0"] - 1) / FPS
        monster_da = False
        punkte.append([t_sz, 0.45 if sz is not m["szenen"][0] else 0.5])
        for x in sorted(sz["bewegungen"], key=lambda x: x["bild0"]):
            t = (x["bild0"] - 1) / FPS
            ist_m = figs[x["figur"]]["art"] == "monster"
            if x["art"] == "auftritt" and ist_m:
                punkte += [[max(t_sz, t - 0.4), punkte[-1][1]], [t + 0.2, 0.85]]
                monster_da = True
            elif ist_m and x["art"] == "bewegen":
                punkte.append([t + 0.3, min(1.0, max(punkte[-1][1], 0.8) + 0.08)])
                monster_da = True
            elif ist_m and x["art"] == "geste":
                punkte.append([t + 0.2, 1.0])
            elif x["art"] in ("rennen", "fallen"):
                punkte.append([t + 0.2, max(punkte[-1][1], 0.8)])
        for t_ in sz["ton"]:
            if t_["art"] == "stille":
                punkte.append([t_["t"], 0.3])
            elif t_["art"] in ("klopfen", "knacken") and not monster_da:
                punkte.append([t_["t"] + 0.1, 0.8])
    dauer = m["planung"]["dauer_s"]
    punkte.append([dauer, max(0.6, punkte[-1][1])])
    punkte = sorted(punkte, key=lambda p_: p_[0])
    sauber = []
    for t, w in punkte:
        t = round(min(dauer, max(0.0, t)), 2)
        if sauber and t <= sauber[-1][0]:
            t = round(sauber[-1][0] + 0.05, 2)
        sauber.append([t, round(w, 2)])
    m["musik"] = {"spannung": sauber, "erklaerung": "aus dem Inhalt: Auftritt, Naeherkommen, Drohung heben die Spannung; Stille vor einem Geraeusch ohne Quelle senkt sie"}

"""Regie Version 4.5: macht aus einer DREHBUCH-DATEI (JSON) die Bewegung der Hauptfiguren. Braucht bpy.

Im Drehbuch steht nur, WER WO WAS sagt und tut (Szenen, Aufstellung, Ablauf aus Saetzen und Handlungen).
Die Regie rechnet daraus:
- Plaetze: Gespraechspaar (zueinander, zur Kamera geoeffnet), Bank (Sitzplaetze, Stehplaetze davor und dahinter -
  gestaffelt, damit vier Figuren im Hochformat eng beieinander und trotzdem alle zu sehen sind), Nebenplaetze.
- Zeiten: ein Zeiger laeuft durch den Ablauf. Handlungen dauern so lange, wie die Bewegung braucht (Wege mit A-Stern,
  getrennte Dreh-Phasen); ein Satz beginnt erst, wenn die Handlung davor fertig ist und die Sprecherin an ihrem Platz
  steht. Daraus entsteht der Zeitplan fuer den Ton (Pausen vor jedem Satz).
- Spiel: Ausdruck, Betonung, Blick zur angesprochenen Figur, Gesten am passenden Wort, Zuhoerer mit eigener
  Verzoegerung und eigener Reaktion (aus 'reaktionen' oder aus der 'wirkung' des Satzes), Uebergaben, Hinsetzen, Lachen.
- Takte fuer den Kamera-Planer (wer spricht mit wem, wie stark, mit Haenden, Bewegung, Ankunft, Gegenschnitt).

Zwei Durchgaenge: ohne 'fest' bestimmt die Regie die Satzanfaenge selbst (-> zeitplan()); mit 'fest' stehen die
Satzanfaenge in der neu zusammengesetzten Tonspur und werden uebernommen.
"""
import math

import bpy
from mathutils import Vector

from ..v41 import gesicht41, requisit41
from ..v42 import strasse42
from ..v43 import leben43
from ..v44 import aufstellung44
from . import requisit45
from .motion45 import GESTEN, Darsteller45, Kurve, facing, richtung_von

GZ = strasse42.GEHWEG_Z
SITZ_Z = GZ + leben43.SITZ_HOEHE
SEEDS = {"lea": 21, "max": 9, "brandt": 33, "gerda": 4}
STARK = ("ueberrascht", "geschockt", "aengstlich", "wuetend")
HOEHE = {"strauss": 0.20, "stock": 0.10, "brezel": 0.08, "becher": 0.07}
WARTEN = {"max": "zappeln", "lea": "ruhig", "brandt": "ruhig", "gerda": "ruhig"}
LUSTIG = {"lea": ("lachen", 0.6), "gerda": ("gluecklich", 1.0), "max": ("frech", 1.0), "brandt": ("verlegen", 1.0)}


def F(t):
    return int(round(t * 30)) + 1


def _norm(w):
    return "".join(c for c in w.lower() if c.isalnum())


def schaetze_dialog(buch, je_wort=0.34, dazu=0.30):
    """Fuer die Plan-Vorschau OHNE Stimmen: Satzlaengen aus der Wortzahl geschaetzt (0,34 s je Wort + 0,3 s)."""
    zeilen, t = [], 0.0
    for sz in buch["szenen"]:
        for e in sz["ablauf"]:
            if "satz" not in e:
                continue
            w = e["text"].split()
            dauer = len(w) * je_wort + dazu
            t += 0.6
            zeilen.append({"nr": e["satz"], "sprecher": e["wer"], "text": e["text"], "start": round(t, 3), "ende": round(t + dauer, 3),
                           "ausdruck": e.get("staerke", 0.5),
                           "woerter": [{"w": x, "start": round(t + i * je_wort, 3), "ende": round(t + (i + 1) * je_wort, 3)} for i, x in enumerate(w)]})
            t += dauer
    return {"zeilen": zeilen, "dauer_s": round(t + 3.0, 3), "geschaetzt": True}


class Regie:
    def __init__(self, buch, zeilen, scene, cam, welt, figs, obj, fest=False, log=None):
        self.buch, self.scene, self.cam, self.welt, self.figs, self.obj = buch, scene, cam, welt, figs, obj
        self.Z = {z["nr"]: z for z in zeilen}
        self.fest = fest
        self.log = log if log is not None else []
        self.D, self.req = {}, {}
        self.baenke = {a["name"]: tuple(a["ort"]) for a in buch.get("ausstattung", []) if a["art"] == "bank"}
        self.szenen = {sz["nr"]: sz for sz in buch["szenen"]}
        self.plaetze = {}                       # szene -> cid -> Liste von Plaetzen (dict)
        self.s, self.e, self.woerter = {}, {}, {}
        self.takte, self.momente, self.nachbilder = [], [], []
        self.kamera_szenen, self._kkeys = {}, {}
        self.unterwegs = {}                     # cid -> [(von, bis)]
        self.frei_ab, self.hand_ab = {}, {}
        self.wo = {}                            # cid -> [(ab_bild, szene)]
        self.grenzen = {}                       # satz -> fruehestes Bild (fertig_vor_satz)
        self.gegenschnitte = []                 # (von, bis, satz) - Sprecher absichtlich nicht im Bild
        self.laeufe = []                        # (darsteller, von, bis)
        self.ende_handlung = 1
        self.hinweise = []

    # ================================================================== Plaetze
    def R(self, cid):
        return self.figs[cid]["stil"]["R"]

    def _frei(self, wunsch, cid, andere=()):
        p = self.welt.stellplatz(wunsch, self.R(cid) + 0.03, andere, suche=0.9)
        if p is None:
            self.hinweise.append(f"kein freier Platz bei {wunsch} fuer {cid} - Wunschort benutzt")
            p = tuple(wunsch)
        return p

    def _bankplatz(self, cid, wo, bank):
        """Plaetze an einer Bank. Drei Sitze (west, mitte, ost - 0,5 m Abstand); davor (vor_*) und dahinter (hinten_*).
        Wer hinten steht, steht 0,6 bis 0,8 m hinter der Lehne: mit etwas hoeherer Kamera sind die hinteren Gesichter dann
        UEBER den sitzenden zu sehen (gestaffelt in die Tiefe statt nebeneinander - so passt die Gruppe ins Hochformat)."""
        bx, by = self.baenke[bank]
        teil = wo.split("_")[-1]
        seite = {"west": -1, "mitte": 0, "ost": 1}[teil]
        if wo.startswith("sitz"):
            return {"art": "sitz", "sx": bx + 0.50 * seite, "h": -10.0 * seite, "my": by - 0.05, "bank": bank, "name": wo}
        if wo.startswith("vor"):
            ort = self._frei((bx + (0.50 * seite if seite else 0.12), by - 0.70), cid)
            zu = bx + (0.50 if seite < 0 else -0.50)
            h = aufstellung44.Welt.zur_kamera(richtung_von(zu - ort[0], by - 0.05 - ort[1]), 0.0, 34.0)
        elif wo.startswith("hinten"):
            ort = self._frei((bx + (0.50 * seite if seite else -0.25), by + (0.62 if seite else 0.80)), cid)
            h = -8.0 * seite if seite else 4.0
        else:                                   # seite_ost / seite_west
            ort = self._frei((bx + 1.20 * seite, by - 0.20), cid)
            h = -60.0 * seite
        return {"art": "steh", "ort": ort, "h": h, "name": wo}

    def plaetze_planen(self):
        for nr, sz in self.szenen.items():
            a, P = sz["aufstellung"], {}
            if a["art"] == "paar":
                w, o = a["wer"]
                paar = self.welt.paar(tuple(a["mitte"]), a.get("achse", 10.0), a.get("abstand", 0.88), self.R(w) + 0.05, self.R(o) + 0.05, 0.0,
                                      cheat=a.get("cheat", 36.0))
                if paar is None:
                    raise RuntimeError(f"Szene {nr}: kein Platz fuer das Gespraechspaar bei {a['mitte']}")
                for cid, (p, h) in zip((w, o), paar):
                    P[cid] = [{"art": "steh", "ort": p, "h": h, "name": "paar"}]
                for cid, n in a.get("neben", {}).items():
                    b = P[n["bei"]][0]["ort"]
                    wk = math.radians(n.get("richtung", 0.0))
                    andere = [(q[0]["ort"][0], q[0]["ort"][1], 0.36) for q in P.values()]
                    ort = self._frei((b[0] + n["abstand"] * math.cos(wk), b[1] + n["abstand"] * math.sin(wk)), cid, andere)
                    h = aufstellung44.Welt.zur_kamera(richtung_von(a["mitte"][0] - ort[0], a["mitte"][1] - ort[1]), 0.0, 40.0)
                    P[cid] = [{"art": "steh", "ort": ort, "h": h, "name": "neben"}]
            elif a["art"] == "bank":
                for gruppe in ("sitzt", "ankunft", "spaeter"):
                    for cid, wo in a.get(gruppe, {}).items():
                        P.setdefault(cid, []).append(dict(self._bankplatz(cid, wo, a["bank"]), gruppe=gruppe))
            else:
                raise ValueError(f"unbekannte Aufstellung {a['art']}")
            self.plaetze[nr] = P
            self.log.append({"schritt": f"Plaetze Szene {nr} ({sz['name']})",
                             "plaetze": {c: [{k: (list(map(lambda v: round(v, 2), q[k])) if k == "ort" else q[k]) for k in q if k != "bank"}
                                             for q in ps] for c, ps in P.items()}})

    def _sitzort(self, d, pl):
        tief, zurueck = d.sitzmasse(SITZ_Z)
        fx, fy = facing(pl["h"])
        ab = max(zurueck, 0.27)
        return (pl["sx"] + fx * ab, pl["my"] + fy * ab)

    def besetzen(self):
        """Figuren an ihre Startplaetze stellen, Darsteller anlegen, Gegenstaende geben."""
        from . import figur45
        self.plaetze_planen()
        for cid, fg in self.buch["figuren"].items():
            st, rig = fg["start"], self.figs[cid]["rig"]
            pl = None
            if "ort" in st:
                ort, h, sz0 = tuple(st["ort"]), float(st.get("richtung", 0.0)), self.buch["szenen"][0]["nr"]
            else:
                sz0 = st["szene"]
                pl = self.plaetze[sz0][cid][0]
                ort, h = (pl["sx"], pl["my"] - 0.25) if pl["art"] == "sitz" else pl["ort"], pl["h"]
            rig.location = (ort[0], ort[1], GZ)
            rig.rotation_euler = (0.0, 0.0, math.radians(h))
            if pl is not None and pl["art"] == "sitz":
                bpy.context.view_layer.update()
                ort = self._sitzort(Darsteller45(self.figs[cid], seed=1), pl)
                rig.location = (ort[0], ort[1], GZ)
            self.wo[cid] = [(1, sz0)]
        figur45.zur_kamera(self.cam)
        bpy.context.view_layer.update()
        for cid, fg in self.buch["figuren"].items():
            d = self.D[cid] = Darsteller45(self.figs[cid], seed=SEEDS.get(cid, 7))
            self.unterwegs[cid], self.frei_ab[cid], self.hand_ab[cid] = [], 1, 1
            st = fg["start"]
            pl = self.plaetze[st["szene"]][cid][0] if "szene" in st else None
            if pl is not None and pl["art"] == "sitz":
                d.sitzt(1, SITZ_Z)
                for sd in "LR":
                    d.hand[sd] = Kurve(d.hand_lokal(sd, d.knie_punkt()))
            gesicht41.setze_gesicht41(d.rig, frame=1, stimmung=fg.get("stimmung", "freundlich"))
            d.blick(1, ("fest", (0.0, 0.0)))
            for sd, art in fg.get("haelt", {}).items():
                r = requisit41.Requisit(requisit45.requisit_fuer45(self.figs[cid], art, self.obj), "aufrecht", tiefe=0.025)
                r.name45, r.hoehe45 = art, HOEHE.get(art, 0.1)
                r.halten(1, d, sd)
                d.haelt[sd] = r
                self.req[art] = r
                d.hand[sd] = Kurve(self.trage(d, sd, r, 1))
                d.handform(1, sd, "halten")
        return self.D

    def trage(self, d, sd, r, f):
        """Tragehaltung fuer einen Gegenstand (Handziel): so tief, dass er nicht bis ans Kinn reicht."""
        M, S = d.M, d.S
        sitzt = d.sitz.bei(f)[0] > 0.5
        if r.name45 == "stock":
            if not sitzt:
                return (0.0, 0.0, 0.0)
            # im Sitzen: Stock steht neben dem Knie auf dem Boden, die Hand liegt auf dem Griff
            return d.hand_lokal(sd, (M["handgelenk"][0] - 0.02, -(d.sitz_zurueck + 0.0), M["handgelenk"][2] + d.sitz_tief))
        if sitzt:
            kx, ky, kz = d.knie_punkt()
            return d.hand_lokal(sd, (kx + 0.09, ky + 0.02, kz + 0.02))
        return d.hand_lokal(sd, (0.11, -0.22, d._halte_z(sd, M["schulter"][2] - 0.30)))

    # ================================================================== Hilfen
    def sek(self, t):
        return int(round(t * 30))

    def W(self, nr, teil, sonst=None):
        t = _norm(teil)
        return next((w["bild"] for w in self.woerter[nr] if t in _norm(w["w"])), sonst if sonst is not None else self.s[nr])

    def in_szene(self, cid, f):
        nr = None
        for ab, sz in self.wo[cid]:
            if ab <= f:
                nr = sz
        return nr

    def bewegt(self, cid, f, rand=8):
        return any(a - rand <= f <= b + rand for a, b in self.unterwegs[cid])

    def anwesend(self, sz, f):
        """Hauptfiguren, die in Bild f am Ort der Szene sind (angekommen)."""
        alle = list(sz["figuren"]) + list(sz.get("nebenbei", []))
        return [c for c in alle if self.in_szene(c, f) == sz["nr"]]

    def kkey(self, sz, f, extra=()):
        da = tuple(c for c in sz["figuren"] if self.in_szene(c, f) == sz["nr"] or c in extra)
        if (sz["nr"], da) not in self._kkeys:
            key = f"{sz['nr']}{'abcdefgh'[sum(1 for k in self._kkeys if k[0] == sz['nr'])]}"
            self._kkeys[(sz["nr"], da)] = key
            self.kamera_szenen[key] = list(da)
        return self._kkeys[(sz["nr"], da)]

    def _punkt(self, was, f, fuer=None):
        """'figur:x' / 'requisit:x' / [x, y, z] -> Weltpunkt."""
        if was is None:
            return None
        if isinstance(was, (list, tuple)):
            return tuple(was) if len(was) == 3 else (was[0], was[1], GZ + 1.0)
        art, _, name = was.partition(":")
        if art == "figur":
            o = self.D[name]
            x, y = o.pos_bei(f)
            return (x, y, GZ + o.M["schulter"][2] - (o.sitz_tief if o.sitz.bei(f)[0] > 0.5 else 0.0))
        if art == "requisit":
            r = self.req[name]
            hd = r.halter_bei(f)
            if hd and hd[1] is not None:
                o = hd[1]
                x, y = o.pos_bei(f)
                fx, fy = facing(o.dreh.bei(f)[0])
                return (x + fx * 0.22, y + fy * 0.22, GZ + o.M["schulter"][2] - 0.25)
        raise ValueError(f"unbekanntes Ziel {was}")

    def _andere(self, cid, f, ziel_szene=None):
        out = []
        for c, o in self.D.items():
            if c == cid or self.bewegt(c, f, 0):
                continue
            x, y = o.pos_bei(f)
            out.append((x, y, self.R(c) + 0.08))
        if ziel_szene is not None:
            for c, ps in self.plaetze[ziel_szene].items():
                if c == cid or (self.bewegt(c, f, 0) and self.frei_ab[c] > f + 90):
                    continue                                  # wer erst viel spaeter ankommt, steht dem Weg jetzt nicht im Weg
                out += [(p["ort"][0], p["ort"][1], self.R(c) + 0.06) for p in ps if p["art"] == "steh"]
        return out

    # ================================================================== Ablauf
    def planen(self):
        cur, erster = 1, True
        saetze = sorted(self.Z)
        for sz in self.buch["szenen"]:
            nr_sz = sz["nr"]
            start = cur
            ort_takt = cur == 1
            for c in sz["figuren"]:                           # wer schon an seinem Platz dieser Szene ist, spielt hier mit
                if self.in_szene(c, cur) in (nr_sz, None) or self.bewegt(c, cur, 0) or c not in self.plaetze[nr_sz]:
                    continue
                pl = self.plaetze[nr_sz][c][0]
                ziel = (pl["sx"], pl["my"] - 0.3) if pl["art"] == "sitz" else pl["ort"]
                x, y = self.D[c].pos_bei(cur)
                if math.hypot(x - ziel[0], y - ziel[1]) < 0.6:
                    self.wo[c].append((cur, nr_sz))
            for e in sz["ablauf"]:
                f0 = cur + self.sek(e.get("verzoegert", 0.0))
                if "satz" in e:
                    n = e["satz"]
                    z = self.Z[n]
                    pause = e.get("pause", 0.6)
                    st = max(cur + self.sek(pause), self.grenzen.get(n, 1), self.frei_ab[e["wer"]] + 6)
                    an = e.get("an")
                    if an in self.D:
                        st = max(st, self.frei_ab[an] + 2) if self.in_szene(an, self.frei_ab[an]) == nr_sz else st
                    if erster:
                        st = max(st, F(1.2))
                    if self.fest:
                        soll = F(z["start"])
                        if abs(soll - st) > 3:
                            self.hinweise.append(f"Satz {n}: Tonspur beginnt bei Bild {soll}, Regie haette {st} gerechnet")
                        st = soll
                    dauer = F(z["ende"]) - F(z["start"])
                    self.s[n], self.e[n] = st, st + dauer
                    self.woerter[n] = [{"w": w["w"], "bild": st + self.sek(w["start"] - z["start"]),
                                        "start": (st - 1) / 30.0 + w["start"] - z["start"], "ende": (st - 1) / 30.0 + w["ende"] - z["start"]}
                                       for w in z["woerter"]]
                    if ort_takt:
                        self.takte.append({"von": start, "bis": st - 5, "art": "ort", "szene": self.kkey(sz, st)})
                        ort_takt = False
                    self._satz(e, sz)
                    cur, erster = self.e[n], False
                else:
                    ende = getattr(self, f"_tu_{e['tu']}")(e, f0, sz)
                    if "fertig_vor_satz" in e:
                        k = e["fertig_vor_satz"]
                        self.grenzen[k] = max(self.grenzen.get(k, 1), ende + 12)
                    if not e.get("parallel"):
                        cur = max(cur, ende)
                    self.ende_handlung = max(self.ende_handlung, ende)
        letzter = saetze[-1]
        self.schluss_ab = self.e[letzter] + 4
        self.ENDE = max(self.ende_handlung + 30, self.e[letzter] + 75)
        sz = self.buch["szenen"][-1]
        self.takte.append({"von": self.schluss_ab, "bis": self.ENDE, "art": "schluss", "szene": self.kkey(sz, self.e[letzter])})
        self._warten()
        return self.ENDE

    def zeitplan(self):
        saetze = sorted(self.Z)
        pausen, vor = {}, 1
        for n in saetze:
            pausen[str(n)] = round((self.s[n] - vor) / 30.0, 3)
            vor = self.e[n]
        return {"pause_vor": pausen, "nachlauf": round((self.ENDE + 1 - self.e[saetze[-1]]) / 30.0, 3),
                "saetze": {str(n): [self.s[n], self.e[n]] for n in saetze}}

    # ------------------------------------------------------------------ Satz
    def _satz(self, e, sz):
        n, sp = e["satz"], e["wer"]
        d, s, en = self.D[sp], self.s[n], self.e[n]
        gef, staerke, an = e.get("gefuehl", "freundlich"), float(e.get("staerke", 0.5)), e.get("an")
        da = [c for c in self.anwesend(sz, s) if c != sp]
        d.ausdruck(s - 2, gef, stark=gef in STARK)
        d.akzent(s + 1, 0.5 + 0.5 * staerke)
        lang = max(self.woerter[n], key=lambda w: len(_norm(w["w"])), default=None)
        if lang and lang["bild"] > s + 6:
            d.akzent(lang["bild"] + 1, 0.4 + 0.4 * staerke)
        if an in self.D:
            d.blick(s - 6, self.D[an])
            w = d.winkel_zu(s, self.D[an].pos_bei(s))
            if abs(w) > 50.0 and not self.bewegt(sp, s):      # steht nicht zugewandt: der Kopf dreht sich zur angesprochenen Figur
                dreh = max(-42.0, min(42.0, w * 0.55))
                k0 = d.kopf.bei(s)
                d.kopf.setze(s - 8, (k0[0], dreh, k0[2]), 10, "weich").setze(en + 4, (k0[0], 0.0, k0[2]), 14, "sanft")
        elif da:
            ziele = sorted(da, key=lambda c: c != "gerda")
            for i, c in enumerate(ziele[:3]):
                d.blick(s - 6 + i * max(14, (en - s) // max(1, len(ziele[:3]))), self.D[c])
        hat_geste = False
        for g in e.get("gesten", []):
            wer = self.D[g.get("wer", sp)]
            fw = self.W(n, g["wort"]) if "wort" in g else s
            ziel = self._punkt(g.get("ziel"), fw)
            if g["art"] == "blick":
                wer.blick(fw - 3, self.D[g["ziel"].partition(":")[2]])
                if an in self.D:
                    wer.blick(fw + 26, self.D[an])
                continue
            vz = wer.verzug if wer is not d else 0
            f = max(fw - 8 + vz, self.hand_ab[wer.cid] + 2)
            wx, wy = wer.pos_bei(f)
            eng = any(math.hypot(wx - o.pos_bei(f)[0], wy - o.pos_bei(f)[1]) < 0.66 for o in self.D.values() if o is not wer)
            ende = getattr(wer, GESTEN[g["art"]])(f, ziel=ziel, was=g.get("was"), eng=eng)
            self.hand_ab[wer.cid] = ende
            hat_geste = hat_geste or wer is d
        # Zuhoerer: Blick zur sprechenden Figur (jede mit eigener Verzoegerung), Nicken, Reaktion
        lz = self.woerter[n][-1]["bild"] if self.woerter[n] else s + (en - s) * 2 // 3
        woerter = self.woerter[n]
        for c in da:
            o = self.D[c]
            if self.bewegt(c, s):
                continue
            o.blick(s + o.verzug // 2, d)
            if en - s > 40:
                o.zuhoeren(woerter, F, 0.30 if o.sitz.bei(s)[0] > 0.5 else 0.38)
        wirkung = e.get("wirkung")
        for c in da:
            o = self.D[c]
            if self.bewegt(c, lz):
                continue
            art = e.get("reaktionen", {}).get(c)
            if isinstance(art, dict):                         # {"art": ..., "wort": ...}: Reaktion schon bei diesem Wort
                o.reaktion45(self.W(n, art["wort"], lz) + 3, art["art"], art.get("staerke", 1.0))
            elif art:
                o.reaktion45(lz, art, 1.0)
            elif wirkung == "ruehrend":
                o.reaktion45(en - 10, "geruehrt", 0.8)
            elif wirkung == "lustig":
                wie, st_ = LUSTIG.get(c, ("freundlich", 1.0))
                if wie == "lachen":
                    o.lachen45(en + 2, 26, st_)
                else:
                    o.reaktion45(en, wie, st_)
        self.nachbilder.append((sp, en + 3, gef))
        key = self.kkey(sz, s)
        partner = [an] if an in self.D and an in self.kamera_szenen[key] else None
        # Einstellungsart: Wunsch aus dem Drehbuch ('bild'), sonst Regel. In einer ENGEN GRUPPE (drei oder mehr Figuren dicht
        # beieinander) gibt es keinen Zweier - dort wuerden Koepfe und Koerper der anderen angeschnitten: Gruppe oder Nah.
        bild = e.get("bild")
        if bild is None and len(self.kamera_szenen[key]) >= 3:
            bild = "nah" if staerke >= 0.65 and not e.get("haende") else "gruppe"
        takt = {"von": s - 4, "bis": en, "art": "dialog", "szene": key, "sprecher": sp, "nr": n, "ausdruck": staerke,
                "an": an, "haende": bool(e.get("haende", False)), "partner": partner, "gesten": hat_geste}
        if bild == "gruppe":
            takt.update(art="gruppe", grund=f"Satz {n}: enge Gruppe - alle zeigen")
        elif bild == "nah":
            takt.update(ausdruck=max(staerke, 0.72), haende=False)
        elif bild == "zweier":
            takt.update(ausdruck=min(staerke, 0.6))
        self.takte.append(takt)
        gs = e.get("gegenschnitt")
        if gs:
            ab = self.W(n, gs["ab_wort"]) + 2
            if en - ab >= 30 and ab - s >= 30:
                self.takte.append({"von": ab, "bis": en, "art": "dialog", "szene": key, "sprecher": gs["wer"], "nr": None,
                                   "ausdruck": 0.8, "an": sp, "haende": False, "partner": [sp], "gegenschnitt": n})
                self.gegenschnitte.append((ab, en, n))
                self.D[gs["wer"]].reaktion45(ab - 6, gs.get("art", "geruehrt"), 1.0)

    # ------------------------------------------------------------------ Handlungen
    def _tu_geste(self, e, f0, sz):
        d = self.D[e["wer"]]
        f = max(f0, self.hand_ab[d.cid] + 2)
        ende = getattr(d, GESTEN[e["art"]])(f, ziel=self._punkt(e.get("ziel"), f), was=e.get("was"))
        self.hand_ab[d.cid] = ende
        return ende

    def _tu_drehen(self, e, f0, sz):
        d = self.D[e["wer"]]
        zu = e["zu"]
        h = self.plaetze[sz["nr"]][d.cid][0]["h"] if zu == "platz" else float(zu)
        ende = d.drehen45(f0, h)
        self.frei_ab[d.cid] = max(self.frei_ab[d.cid], ende)
        return ende

    def _zielplatz(self, nach, cid, sz):
        if nach == "platz":
            return sz["nr"], self.plaetze[sz["nr"]][cid][0]
        if isinstance(nach, str) and nach.startswith("szene:"):
            k = int(nach.split(":")[1])
            return k, self.plaetze[k][cid][0]
        return sz["nr"], {"art": "steh", "ort": tuple(nach[:2]), "h": nach[2] if len(nach) > 2 else None, "name": "ort"}

    def _weg(self, e, f0, sz, rennen):
        cid = e["wer"]
        d = self.D[cid]
        ziel_sz, pl = self._zielplatz(e["nach"], cid, sz)
        f = max(f0, self.frei_ab[cid] + 1)
        start = tuple(d.pos_bei(f))
        stationen = [start] + [tuple(q) for q in e.get("ueber", [])] + [tuple(pl["ort"])]
        andere, weg = self._andere(cid, f, ziel_sz), []
        for a_, b_ in zip(stationen, stationen[1:]):
            teil = self.welt.weg(a_, b_, self.R(cid), andere=andere) or self.welt.weg(a_, b_, self.R(cid))
            if teil is None:
                self.hinweise.append(f"{cid}: kein Weg von {a_} nach {b_} - gerade Linie")
                teil = [b_]
            weg += teil
        if rennen:
            ende = d.rennen45(f, weg, ende_richtung=pl["h"], faeuste=tuple(s_ for s_ in "LR" if s_ not in d.haelt))
        else:
            gang = None
            if e.get("gang") == "eilig":
                g0 = d.stil["geh"]
                gang = {"takt": max(6, int(round(g0["takt"] * 0.82))), "schritt": g0["schritt"] * 1.10}
            ende = d.gehen45(f, weg, ende_richtung=pl["h"], gang=gang)
        self.unterwegs[cid].append((f, ende))
        self.frei_ab[cid] = ende
        self.hand_ab[cid] = max(self.hand_ab[cid], ende)
        self._wo_neu = [(f, None), (ende, ziel_sz)]
        self.log.append({"schritt": f"{cid} {'rennt' if rennen else 'geht'} nach {e['nach']}", "start": f, "ankunft": ende,
                         "weg": [[round(v, 2) for v in p] for p in weg], "platz": pl["name"]})
        if e.get("gefuehl"):
            d.ausdruck(f - 2, e["gefuehl"])
        # wer zurueckbleibt, schaut hinterher (eigene Verzoegerung)
        vorher = self.in_szene(cid, f - 1)
        self.wo[cid] += self._wo_neu
        self.wo[cid].sort(key=lambda w: w[0])
        for c in self.D:
            if c != cid and vorher is not None and self.in_szene(c, f - 1) == vorher and not self.bewegt(c, f):
                self.D[c].blick(f + self.D[c].verzug, d)
        return f, ende, ziel_sz

    def _am_platz(self, cid, nr, f):
        if cid not in self.plaetze[nr]:
            return False
        pl = self.plaetze[nr][cid][0]
        ziel = (pl["sx"], pl["my"] - 0.3) if pl["art"] == "sitz" else pl["ort"]
        x, y = self.D[cid].pos_bei(f)
        return math.hypot(x - ziel[0], y - ziel[1]) < 0.6

    def _tu_gehen(self, e, f0, sz):
        return self._weg(e, f0, sz, False)[1]

    def _tu_rennen(self, e, f0, sz):
        f, ende, ziel_sz = self._weg(e, f0, sz, True)
        d = self.D[e["wer"]]
        zsz = self.szenen[ziel_sz]
        wartende = [c for c in zsz["figuren"] if c != d.cid and not self.bewegt(c, ende, 0) and self._am_platz(c, ziel_sz, ende)]
        for c in wartende:                                    # wer dort schon wartet, spielt ab jetzt in dieser Szene
            if self.in_szene(c, ende) != ziel_sz:
                self.wo[c].append((f, ziel_sz))
                self.wo[c].sort(key=lambda w: w[0])
        an = ende - 34 if wartende else ende + 1
        self.takte.append({"von": f + 6, "bis": an - 1 if wartende else ende + 1, "art": "bewegung", "szene": self.kkey(zsz, ende), "bewegt": d.cid})
        if wartende:
            self.takte.append({"von": an, "bis": ende + 6, "art": "gruppe", "szene": self.kkey(zsz, ende),
                               "grund": f"Ankunft: {d.cid} kommt bei {', '.join(wartende)} an"})
            for c in wartende:
                o = self.D[c]
                o.blick(ende - 40 + o.verzug, d)
                o.reaktion45(ende - 22, "ueberrascht", 0.7)
        self.laeufe.append((d, f, ende))
        return ende

    def _tu_hinsetzen(self, e, f0, sz):
        cid = e["wer"]
        d = self.D[cid]
        bank = sz["aufstellung"]["bank"]
        pl = self._bankplatz(cid, e["auf"], bank)
        f = max(f0, self.frei_ab[cid] + 1, self.hand_ab[cid] + 1)
        ziel = self._sitzort(d, pl)
        x, y = d.pos_bei(f)
        if math.hypot(ziel[0] - x, ziel[1] - y) > 0.50:       # erst hingehen (um die Bank herum), bis knapp vor den Sitz
            start, vor = (x, y), (ziel[0], ziel[1] - 0.12)
            weg = self.welt.weg(start, vor, self.R(cid), andere=self._andere(cid, f)) or self.welt.weg(start, vor, self.R(cid)) or [vor]
            an = d.gehen45(f, weg, ende_richtung=pl["h"])
            self.unterwegs[cid].append((f, an))
            self.log.append({"schritt": f"{cid} geht zum Sitz ({e['auf']})", "start": f, "ankunft": an, "weg": [[round(v, 2) for v in q] for q in weg]})
            f = an + 2
        else:
            f = d.drehen45(f, pl["h"]) + 1
        x, y = d.pos_bei(f)
        if math.hypot(ziel[0] - x, ziel[1] - y) > 0.03:
            f = d.schritt(f, (ziel[0] - x, ziel[1] - y), dauer=10) + 2
        ende = d.hinsetzen(f, SITZ_Z)
        self.unterwegs[cid].append((f0, ende))
        self.frei_ab[cid] = ende
        self.hand_ab[cid] = ende + 8
        self.log.append({"schritt": f"{cid} setzt sich ({e['auf']})", "von": f0, "sitzt_ab": ende, "ort": [round(v, 2) for v in ziel]})
        return ende

    def _tu_uebergabe(self, e, f0, sz):
        G, E, r = self.D[e["von"]], self.D[e["an"]], self.req[e["was"]]
        sg = next(s_ for s_, q in G.haelt.items() if q is r)
        f = max(f0, self.frei_ab[G.cid] + 1, self.frei_ab[E.cid] + 1, self.hand_ab[G.cid] + 1, self.hand_ab[E.cid] + 1)
        e_sitzt = E.sitz.bei(f)[0] > 0.5
        gx, gy = G.pos_bei(f)
        ex, ey = E.pos_bei(f)
        if e_sitzt:                                           # Koerpermitte der sitzenden Figur (Ursprung liegt bei den Fuessen)
            fx, fy = facing(E.dreh.bei(f)[0])
            ex, ey = ex - fx * E.sitz_zurueck, ey - fy * E.sitz_zurueck
        dist = math.hypot(ex - gx, ey - gy)
        ux, uy = (ex - gx) / dist, (ey - gy) / dist
        if e_sitzt:                                           # sitzende Empfaengerin: auf ihrer Schulterhoehe, nah bei ihr
            pz, ab_e, ab_g = GZ + E.M["schulter"][2] - E.sitz_tief - 0.03, 0.36, 0.34
        else:                                                 # beide strecken den Arm: niemand muss herantreten (Koepfe bleiben auseinander)
            pz, ab_e, ab_g = min(GZ + E.M["schulter"][2] - 0.13, GZ + G.M["schulter"][2] - 0.12), 0.38, 0.40
        P = Vector((ex - ux * ab_e, ey - uy * ab_e, pz))
        dg = math.hypot(P.x - gx, P.y - gy)
        tritt = max(0.0, dg - ab_g)
        if tritt > 0.03:
            f = G.schritt(f, (ux * tritt, uy * tritt), dauer=9) + 1
        self.log.append({"schritt": f"Uebergabe {e['was']} ({G.cid} an {E.cid})", "abstand": round(dist, 2), "geber_tritt_heran_m": round(tritt, 2)})
        neig, knie = G._vorbeugen_fuer(sg, tuple(P), f + G.T(10), 0.965)
        neig = min(neig, 8.0)                                 # nur leicht vorbeugen - der Kopf des Gebers bleibt vom Gesicht der anderen weg
        if neig > 0:
            G.rumpf.setze(f - 2, (neig, 0.0, 0.0), G.T(10), "weich")
            G.huefte.setze(f - 2, (0.0, knie, 0.0), G.T(10), "weich")
        zg, reich_g = G.hand_genau(sg, tuple(P), f + G.T(10), 0.965)
        G.hand[sg].setze(f, zg, G.T(10), "weich")
        G.blick(f, E)
        E.blick(f + E.verzug // 2, G)
        sr = E.freie_hand(E.hand_seite(f, (gx, gy)))
        kontakt, reich_e = E.greifen44(f + G.T(10) - 3, sr, tuple(P + Vector((ux * 0.06, uy * 0.06, -0.035))), 14, grenze=0.97)
        r.halten(kontakt, E, sr, uebergang=5)
        del G.haelt[sg]
        E.haelt[sr] = r
        frei_g = G.loslassen44(kontakt + 2, sg)
        E.hand[sr].setze(kontakt + 4, self.trage(E, sr, r, kontakt), E.T(12), "weich")
        E.rumpf.setze(kontakt + 4, (0.0, 0.0, 0.0), E.T(14), "weich")
        E.huefte.setze(kontakt + 4, (0.0, 0.0, 0.0), E.T(14), "weich")
        E.handform(kontakt + 5, sr, "halten")
        self.momente.append({"art": "uebergabe", "name": f"{e['was']} ({G.cid} an {E.cid})", "bild": kontakt, "von": (G, sg), "zu": (E, sr), "ort": None})
        ende = max(frei_g, kontakt + 4 + E.T(12))
        self.hand_ab[G.cid], self.hand_ab[E.cid] = frei_g, kontakt + 4 + E.T(12)
        self.frei_ab[G.cid] = max(self.frei_ab[G.cid], kontakt + 6)
        key = self.kkey(sz, f)
        self.takte.append({"von": f0 - 2, "bis": ende, "art": "dialog", "szene": key, "sprecher": G.cid, "nr": None, "ausdruck": 0.3,
                           "an": E.cid, "haende": True, "partner": [E.cid], "handlung": "uebergabe"})
        self.log.append({"schritt": f"Uebergabe {e['was']}", "kontakt": kontakt, "reich_geber": round(reich_g, 2), "reich_empfaenger": round(reich_e, 2),
                         "hand_empfaenger": sr})
        return ende

    def _tu_lachen(self, e, f0, sz):
        wer = e["wer"] if isinstance(e["wer"], list) else [e["wer"]]
        ende = f0
        for i, c in enumerate(wer):
            d = self.D[c]
            if self.bewegt(c, f0):
                continue
            ziel = self.D[wer[(i + 1) % len(wer)]]
            ende = max(ende, d.lachen45(f0 + 4 * i, e.get("dauer", 44), e.get("staerke", 1.0), blick_zu=ziel))   # nie zwei im selben Bild
        return ende

    # ------------------------------------------------------------------ Warten mit Leben
    def _warten(self):
        """Wo eine Figur laenger nichts zu tun hat (vor ihrem ersten Einsatz), bekommt sie ihre eigene Wartehaltung."""
        erste = {}
        for n in sorted(self.Z):
            erste.setdefault(self.Z[n]["sprecher"], self.s[n])
        for cid, d in self.D.items():
            bis = min([erste.get(cid, self.ENDE)] + [a for a, b in self.unterwegs[cid]] + [g[0] for g in d.gesten]) - 20
            if bis > 90 and d.sitz.bei(1)[0] < 0.5:
                art = WARTEN.get(cid, "ruhig")
                d.haltung44(20, bis, art, freie=tuple(s_ for s_ in "LR" if s_ not in d.haelt))
                if art == "zappeln":
                    for k, f in enumerate(range(50, bis - 40, 95)):
                        d.blick(f, ("fest", ((-0.5, 0.45)[k % 2], 0.0)))
            elif bis > 120:                                   # sitzend: schaut sich um
                for k, f in enumerate(range(40, bis - 30, 110)):
                    d.blick(f, ("fest", ((0.4, -0.35, 0.15)[k % 3], (-0.1, 0.0)[k % 2])))

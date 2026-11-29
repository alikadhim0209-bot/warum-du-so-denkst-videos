#!/usr/bin/env python3
"""videometrik.py – misst die Bild-, Schnitt- und Kamerasprache eines fertigen Videos.

Zweck
-----
1. Referenzanalyse: liefert die Kennzahlen, auf denen die Style-Bible beruht.
2. Qualitaetssicherung: dieselbe Messung laeuft ueber jedes eigene Video; `qa/stilvergleich.py`
   vergleicht die Werte mit den Referenzbereichen.

Aufruf
------
    python videometrik.py VIDEO --out ORDNER [--tag NAME] [--band 0.755 0.865] [--verfahren a12|a11]

Braucht: ffmpeg/ffprobe, numpy, opencv-python-headless.
Ausgabe: ORDNER/NAME_metrik.json (alle Einzelwerte) – keine Schaetzungen, nur Messungen.

Verfahren a12 (Auftrag 12, Standard) behebt sechs Fehler der Kameramessung, die zusammen den Fehlalarm "0 % Zoomfahrten" ergaben:
  1. Bildzugriff: Bild i wurde ueber "-ss i/fps" mit 4 Nachkommastellen geholt. Rundete der Wert auf, kam Bild i + 1 – und fuer das
     letzte Bild des Videos gar keins. Die LETZTE Einstellung JEDES Videos blieb deshalb ohne Messwert (auch bei den Referenzen).
     Jetzt: "-ss (i - 0,5)/fps", das liefert genau Bild i; das Ende einer Einstellung liegt nie hinter dem letzten Bild.
  2. Enden einer Einstellung: gemessen wird vom ersten bis zum letzten Bild. Liegt dort eine Auf- oder Abblende (Schlussblende),
     ist das Bild zu dunkel fuer den Vergleich. Jetzt: dunkle Bilder an den Enden werden uebersprungen (Helligkeit unter der Haelfte
     des Medians der Einstellung).
  3. Kamerasprung: Kandidat war nur ein Einbruch der Bild-zu-Bild-Aehnlichkeit, und er wurde verworfen, wenn sich die Bilder davor und
     danach nicht ueber Merkmale vergleichen liessen – gerade bei GROSSEN Spruengen. Die Einstellung lief dann ueber den Sprung hinweg
     und blieb ohne Messwert. Jetzt: zusaetzlich ist jede Folge schneller Bildbewegung ein Kandidat, und ein Sprung gilt, wenn ZWEI
     von drei unabhaengigen Messungen ihn bestaetigen (Merkmale nach Flaeche, aufsummierte Kachelbewegung der Zwischenbilder, direkte
     Ausrichtung Bild fuer Bild). Verworfene Kandidaten stehen unter "spruenge_verworfen".
  4. Statistik: Einstellungen ohne Messwert fielen stillschweigend aus dem Anteil der Zoomfahrten. Jetzt steht ihre Zahl im Ergebnis
     ("einstellungen_ohne_messwert"); sind weniger als 75 % der Einstellungen messbar, ist der Anteil "nicht messbar" (None) statt
     einer Zahl aus zu wenigen Einstellungen.
  5. Bewegte Figur statt Kamera: Der Merkmalsvergleich nahm die Bewegung mit den MEISTEN Merkmalen. Eine strukturierte Figur (Fell,
     Kleidung) hat mehr Merkmale als ein dunkler Hintergrund – ihr Gang erschien als Schwenk oder Kamerasprung. Jetzt zaehlen die
     Merkmale nach FLAECHE: je Bildfeld (Raster 6 x 10) hoechstens 3 Treffer.
  6. Zu wenige Merkmale: Flaechig gemalte Kulissen (z. B. der Winterhof bei Schneefall) haben kaum Bildmerkmale, an denen sich zwei
     Bilder vergleichen lassen – die Messung hing dann an wenigen Punkten, oft an der Figur. Jetzt gibt es ein ZWEITES Verfahren, die
     direkte Ausrichtung ueber alle Bildpunkte (Kanten und Flaechen, `direkt_strecke`); bewegte Bildteile verlieren dabei ihr Gewicht.
     Je Einstellung laufen beide Verfahren; welches gilt und ob sie einig sind, steht in der Einstellung ("messung", "einig",
     "unsicher", siehe `miss_einstellung`).
Dazu je Einstellung die Art der Kamerabewegung ("bewegung": statisch, push_in, pull_out, schwenk, fahrt und Kombinationen mit "+"):
    Zoom      mehr als 0,3 %/s Massstabsaenderung (unveraendert die Grenze fuer "Zoomfahrt")
    seitlich  mehr als 0,3 %/s der Bildbreite bzw. -hoehe.
              "schwenk" = alle Bildebenen wandern gleich weit (die Kamera dreht sich bzw. das ganze Bild wird verschoben),
              "fahrt"   = die Ebenen wandern verschieden weit (Parallaxe: die Kamera faehrt seitlich bzw. hoch; mindestens zwei
                          Bildkacheln wandern um mehr als 5 % anders als die uebrigen, oder eine um mehr als 30 %). Im Studio ist
                          der "Schwenk" der Kameramodule eine solche Fahrt.
Geprueft an Clips mit genau bekannter Kamera: skripte/18_kameraproben.py + qa/kameramessung_selbsttest.py; an eigenen Videos gegen
die gebaute Kamera: qa/kamera_abgleich.py.
Bekannte Grenzen (nicht behoben):
  - Fuellt eine bewegte Figur das Bild (Nahaufnahme eines gehenden Monsters), messen ALLE Verfahren ihre Bewegung statt der der Kamera:
    ihr Gang kann als Kamerasprung oder Schwenk erscheinen. Die Einstellung traegt dann meist den Vermerk "unsicher"; der Massstab
    (Zoom) stimmt in der Regel trotzdem.
  - Eine Fahrt in die Tiefe (Kamera faehrt nach vorn) vergroessert das Bild wie ein Zoom und wird als push_in gezaehlt.
  - Die Unterscheidung schwenk/fahrt braucht Bildinhalt in verschiedener Tiefe. Ein Schwenk, bei dem sich zugleich eine Figur durchs
    Bild bewegt, kann als "fahrt" erscheinen.
  - Die Referenzbereiche (qa/referenzbereiche.json) wurden mit dem Verfahren a11 gemessen und sind unveraendert.

Verfahren a11 rechnet genau wie vor Auftrag 12 (mit den Fehlern oben) – zum Nachstellen aelterer Messwerte.
"""
import argparse, json, subprocess, sys
import numpy as np
import cv2

FPS_FALLBACK = 30.0
# ---- Verfahren a12 (Auftrag 12)
ZOOM_GRENZE = 0.3          # %/s Massstab: ab hier zaehlt eine Einstellung als Zoomfahrt (unveraendert seit der Referenzanalyse)
SEITE_GRENZE = 0.3         # %/s der Bildbreite bzw. -hoehe: ab hier zaehlt eine seitliche Kamerabewegung
PARALLAXE_GRENZE = 0.05    # Kacheln: weicht die Verschiebung von mindestens ZWEI Kacheln um mehr als 5 % von der mittleren ab -> "fahrt",
                           # sonst "schwenk" (gemessen: Schwenk 0,3 bis 1 %, Fahrt ab 15 % – benachbarte Tiefenebenen des Studios liegen 8 bis 25 % auseinander)
PARALLAXE_EINZELN = 0.30   # ... oder EINE Kachel um mehr als 30 %: so viel anders wandert nur eine Ebene in ganz anderer Tiefe (Vordergrund gegen
                           # Haeuser: 50 %) – Messrauschen erreicht das nicht (gemessen unter 1 %). Eine einzelne Kachel kann auch eine Figur sein.
PARALLAXE_GRENZE_BAENDER = 0.15   # Merkmalsvergleich (nur drei Hoehenbaender, ungenauer): Unterschied der Baender, bezogen auf das schnellste
RASTER = (6, 10, 3)        # Treffer nach Flaeche: 6 x 10 Bildfelder, hoechstens 3 Treffer je Feld
KACHELN = (3, 5)           # Kacheln des Uebersichtsbilds (180 x 320) fuer die Bewegung von Bild zu Bild
SPRUNG_TEMPO = 0.005       # Anteil der Bildbreite je Bild (15 %/s bei 30 Bildern/s): schneller bewegt sich das Bild nur bei einem Sprung
MESSBAR_MIN = 0.75         # Anteil der Einstellungen mit Messwert, ab dem die Anteile (Zoom, Push-in, Pull-out) eine Zahl bekommen
DIREKT_BREITE = 270        # Arbeitsbreite der direkten Ausrichtung in Pixeln
DIREKT_SCHRITT = 10        # Bilder zwischen zwei Gliedern der Kette (so klein, dass jede Teilbewegung nahe am Startwert "keine Bewegung" liegt)
DIREKT_GUT = 0.30          # Reststreuung (in Einheiten der Bildstruktur), bis zu der eine direkte Ausrichtung als verlaesslich gilt
KACHELN_PARALLAXE = (3, 5) # Kacheln (Spalten, Zeilen), deren Verschiebung einzeln gemessen wird: Grundlage der Unterscheidung Schwenk / Fahrt
MERKMALE_STARK = (20, 10)  # Merkmalsvergleich gilt als stark ab 20 passenden Treffern in 10 Bildfeldern (ein Sechstel der Flaeche), in einem Stueck


def probe(video):
    out = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", video],
                         capture_output=True, text=True, check=True).stdout
    j = json.loads(out)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
    num, den = (int(x) for x in v["avg_frame_rate"].split("/"))
    meta = {"dauer_s": round(float(j["format"]["duration"]), 3), "breite": v["width"], "hoehe": v["height"],
            "fps": round(num / den, 3) if den else FPS_FALLBACK, "video_codec": v["codec_name"], "video_profil": v.get("profile"),
            "pix_fmt": v.get("pix_fmt"), "video_kbps": round(int(v.get("bit_rate", 0)) / 1000, 1),
            "gesamt_kbps": round(int(j["format"].get("bit_rate", 0)) / 1000, 1)}
    if a:
        meta.update({"audio_codec": a["codec_name"], "audio_profil": a.get("profile"), "audio_hz": int(a["sample_rate"]),
                     "audio_kanaele": a["channels"], "audio_kbps": round(int(a.get("bit_rate", 0)) / 1000, 1)})
    return meta


def decode(video, w, h, pix="gray"):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={w}:{h}:flags=area", "-f", "rawvideo", "-pix_fmt", pix, "-"],
                         capture_output=True, check=True).stdout
    c = 1 if pix == "gray" else 3
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, c).squeeze()


class Reader:
    """Holt Einzelbilder in voller Aufloesung (Graustufen oder Farbe) per ffmpeg-Sprung."""

    def __init__(self, video, w, h, fps, genau=True):
        self.video, self.w, self.h, self.fps, self.genau = video, w, h, fps, genau
        self.speicher = {}

    def get(self, i, pix="gray"):
        if (i, pix) not in self.speicher:
            if len(self.speicher) >= 12:
                self.speicher.pop(next(iter(self.speicher)))
            self.speicher[(i, pix)] = self._hole(i, pix)
        return self.speicher[(i, pix)]

    def folge(self, i0, i1, schritt, breite):
        """Bilder i0, i0 + schritt, ... und zuletzt i1 als Graustufen in kleiner Aufloesung – ein einziger ffmpeg-Aufruf."""
        hoehe = int(round(self.h * breite / self.w / 2)) * 2
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0.0, (i0 - 0.5) / self.fps):.6f}", "-i", self.video, "-frames:v", str(i1 - i0 + 1),
                              "-vf", f"scale={breite}:{hoehe}:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
        alle = np.frombuffer(raw, np.uint8).reshape(-1, hoehe, breite)
        if len(alle) < 2:
            return [], []
        nummern = sorted(set(list(range(0, len(alle) - 1, schritt)) + [len(alle) - 1]))
        return [i0 + k for k in nummern], [alle[k] for k in nummern]

    def _hole(self, i, pix):
        # genau (a12): Sprung auf die Mitte VOR Bild i – das erste Bild danach ist Bild i. Alt (a11): i/fps mit 4 Stellen; rundet der
        # Wert auf, liefert ffmpeg Bild i + 1 und am Videoende nichts.
        t = f"{max(0.0, (i - 0.5) / self.fps):.6f}" if self.genau else f"{i / self.fps:.4f}"
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", t, "-i", self.video, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", pix, "-"],
                             capture_output=True).stdout
        c = 1 if pix == "gray" else 3
        if len(raw) != self.w * self.h * c:
            return None
        return np.frombuffer(raw, np.uint8).reshape(self.h, self.w, c).squeeze()


def find_transitions(lum, diff, corr):
    """Abblenden durch Schwarz (dip) und harte Schnitte (cut)."""
    n = len(lum)
    events = []
    i = 8
    while i < n - 8:
        if lum[i] == lum[max(0, i - 4): i + 5].min():
            a0, a1 = max(0, i - 15), min(n - 1, i + 15)
            before = lum[a0: max(a0 + 1, i - 6)].max(); after = lum[min(a1, i + 7): a1 + 1].max()
            ref = min(before, after)
            if ref > 6 and lum[i] < 0.55 * ref:
                s = i
                while s > 0 and lum[s - 1] < 0.9 * before: s -= 1
                e = i
                while e < n - 1 and lum[e + 1] < 0.9 * after: e += 1
                events.append({"f": int(i), "typ": "dip", "f0": int(s), "f1": int(e), "tiefe": round(float(lum[i] / ref), 3)})
                i = e + 3
                continue
        i += 1
    busy = set()
    for ev in events:
        busy.update(range(ev["f0"] - 1, ev["f1"] + 2))
    for i in range(2, n - 2):
        if i in busy:
            continue
        loc = np.concatenate([diff[max(1, i - 12): i - 1], diff[i + 2: i + 13]])
        spike = diff[i] > 9.0 and diff[i] > 6.0 * (np.median(loc) + 0.25) and diff[i] > 2.5 * loc.max()
        drop = corr[i] < 0.55 and corr[i - 1] > 0.93 and corr[i + 1] > 0.93          # ein einzelnes Bild bricht die Aehnlichkeit
        if spike or drop:
            events.append({"f": int(i), "typ": "cut", "f0": int(i), "f1": int(i), "tiefe": 1.0})
    events.sort(key=lambda e: e["f"])
    out = []
    for ev in events:
        if out and ev["f"] - out[-1]["f"] < 6:
            continue
        out.append(ev)
    return out


def ausduennen(good, ka, W, H, raster):
    """Treffer nach Flaeche: je Bildfeld nur die besten k. So gewinnt beim Bildvergleich die Bewegung der groesseren Bildflaeche –
    nicht die des Bildteils mit den meisten Merkmalen (eine Figur mit Fell hat mehr Merkmale als ein dunkler Hof)."""
    sp, ze, k = raster
    felder = {}
    for g in sorted(good, key=lambda g: g.distance):
        x, y = ka[g.queryIdx].pt
        f = (min(sp - 1, int(x / W * sp)), min(ze - 1, int(y / H * ze)))
        if len(felder.setdefault(f, [])) < k:
            felder[f].append(g)
    return [g for v in felder.values() for g in v]


def similarity(reader, i, j, sift, bf, mask, raster=None):
    """Aehnlichkeitsabbildung (Massstab, Verschiebung, Drehung) von Bild i nach Bild j. raster=None: Verfahren a11 (alle Treffer);
    raster=(Spalten, Zeilen, k): Verfahren a12 (Treffer nach Flaeche, siehe `ausduennen`)."""
    a, b = reader.get(i), reader.get(j)
    if a is None or b is None:
        return None
    ka, da = sift.detectAndCompute(a, mask); kb, db = sift.detectAndCompute(b, mask)
    if da is None or db is None or len(ka) < 12 or len(kb) < 12:
        return None
    pairs = [p for p in bf.knnMatch(da, db, k=2) if len(p) == 2]
    good = [x for x, y in pairs if x.distance < 0.75 * y.distance]
    if len(good) < 10:
        return None
    H, W = a.shape
    felder = None
    if raster:
        good = ausduennen(good, ka, W, H, raster)
        if len(good) < 10:
            return None
    pa = np.float32([ka[g.queryIdx].pt for g in good]); pb = np.float32([kb[g.trainIdx].pt for g in good])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=4.0, maxIters=4000, confidence=0.995)
    if M is None or inl is None or inl.sum() < 8:
        return None
    if raster:
        drin = pa[inl.ravel() > 0]
        felder = len({(min(raster[0] - 1, int(x / W * raster[0])), min(raster[1] - 1, int(y / H * raster[1]))) for x, y in drin})
    s = float(np.hypot(M[0, 0], M[1, 0]))
    if not (0.05 < s < 20):
        return None
    c = np.array([W / 2, H / 2]); cm = M[:, :2] @ c + M[:, 2]
    d = pb - pa
    bands = {}
    for name, y0, y1 in (("oben", 0.0, 0.30), ("mitte", 0.30, 0.55), ("unten", 0.55, 0.755)):
        mm = (pa[:, 1] >= y0 * H) & (pa[:, 1] < y1 * H)
        if mm.sum() >= 6:
            bands[name] = round(float(np.median(d[mm, 0])) / W * 100, 2)
    out = {"zoom": round(s, 4), "dx_pct": round(float(cm[0] - c[0]) / W * 100, 2), "dy_pct": round(float(cm[1] - c[1]) / H * 100, 2),
           "rot_grad": round(float(np.degrees(np.arctan2(M[1, 0], M[0, 0]))), 3), "treffer": int(inl.sum()), "band_dx_pct": bands}
    if not raster:
        return out
    out["felder"] = felder
    # Auftrag 12: seitliche Verschiebung je Hoehenband OHNE den Zoomanteil (Verschiebung jedes Punkts minus seine Lage nach reinem Zoom um
    # die Bildmitte). Wandern die Baender verschieden weit, liegt Parallaxe vor (Kamerafahrt); wandern sie gleich, ein Schwenk.
    rest = pb - ((pa - c) * s + c)
    out["band_dx_ohne_zoom_pct"], out["band_dy_ohne_zoom_pct"] = {}, {}
    for name, y0, y1 in (("oben", 0.0, 0.30), ("mitte", 0.30, 0.55), ("unten", 0.55, 0.755)):
        mm = (pa[:, 1] >= y0 * H) & (pa[:, 1] < y1 * H)
        if mm.sum() >= 6:
            out["band_dx_ohne_zoom_pct"][name] = round(float(np.median(rest[mm, 0])) / W * 100, 2)
            out["band_dy_ohne_zoom_pct"][name] = round(float(np.median(rest[mm, 1])) / H * 100, 2)
    return out


def palette(rgb, k=5):
    lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, lbl, cen = cv2.kmeans(lab, k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    cnt = np.bincount(lbl.ravel(), minlength=k) / len(lab)
    cols = cv2.cvtColor(cen.reshape(1, k, 3).astype(np.uint8), cv2.COLOR_LAB2RGB).reshape(k, 3)
    order = np.argsort(-cnt)
    return [{"hex": "#%02x%02x%02x" % tuple(int(v) for v in cols[o]), "anteil": round(float(cnt[o]), 3)} for o in order]


def kachelbewegung(a, b, win, sp, ze):
    """Bewegung von Bild a nach Bild b aus den Verschiebungen einzelner Kacheln (Phasenkorrelation je Kachel).

    Angepasst wird das Modell  Verschiebung = t + k * (Ort - Bildmitte)  (t = Verschiebung, k = Massstabsaenderung je Bild). Kacheln ohne
    Struktur zaehlen nicht; Kacheln, die nicht zum Modell passen (eine Figur laeuft durchs Bild), fallen heraus. Gibt (tx, ty, k, tempo)
    in Pixeln des Uebersichtsbilds zurueck; tempo = |t| + |k| * halbe Bildbreite. Zu wenige passende Kacheln: (0, 0, 0, 0)."""
    h, w = a.shape
    kh, kw = h // ze, w // sp
    orte, vers = [], []
    for r in range(ze):
        for c in range(sp):
            ta = a[r * kh:(r + 1) * kh, c * kw:(c + 1) * kw]; tb = b[r * kh:(r + 1) * kh, c * kw:(c + 1) * kw]
            if ta.std() < 2.0 or tb.std() < 2.0:
                continue
            (dx, dy), resp = cv2.phaseCorrelate(ta, tb, win)
            if resp > 0.05:
                orte.append(((c + 0.5) * kw - w / 2, (r + 0.5) * kh - h / 2)); vers.append((dx, dy))
    if len(orte) < 4:
        return 0.0, 0.0, 0.0, 0.0
    P = np.array(orte, np.float64); D = np.array(vers, np.float64)
    ok = np.ones(len(P), bool)
    tx = ty = k = 0.0
    for _ in range(4):
        A = np.zeros((2 * int(ok.sum()), 3)); A[0::2, 0] = 1; A[0::2, 2] = P[ok, 0]; A[1::2, 1] = 1; A[1::2, 2] = P[ok, 1]
        tx, ty, k = np.linalg.lstsq(A, D[ok].reshape(-1), rcond=None)[0]
        rest = np.hypot(D[:, 0] - (tx + k * P[:, 0]), D[:, 1] - (ty + k * P[:, 1]))
        ok2 = rest <= max(0.5, 2.5 * float(np.median(rest[ok])))
        if ok2.sum() < 4 or (ok2 == ok).all():
            break
        ok = ok2
    if ok.sum() < max(4, len(P) / 2):
        return 0.0, 0.0, 0.0, 0.0
    return float(tx), float(ty), float(k), float(np.hypot(tx, ty) + abs(k) * w / 2)


def vorbereiten(g, band):
    """Bild fuer die direkte Ausrichtung: leicht geglaettet, grobe Helligkeit abgezogen (nur Kanten und Struktur bleiben), auf
    Streuung 1 gebracht – damit zaehlen Blenden und flackerndes Licht nicht. Gibt (Bild, Maske ohne Untertitelband) zurueck."""
    k = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.0)
    hp = k - cv2.GaussianBlur(k, (0, 0), 8.0)
    m = np.ones(hp.shape, bool); m[int(hp.shape[0] * band[0]): int(hp.shape[0] * band[1])] = False
    return hp / (float(hp[m].std()) + 1e-6), m


def ausrichten(A, B, m, start=(0.0, 0.0, 0.0), stufen=(4, 2, 1), frei=(True, True, True), runden=30):
    """Direkte Ausrichtung: sucht Massstab und Verschiebung, mit denen Bild B auf Bild A passt – ueber ALLE Bildpunkte (Kanten und
    Flaechen), nicht ueber einzelne Merkmale. Abbildung: Ort in B = (1 + k) * (Ort - Bildmitte) + Bildmitte + t.

    Gauss-Newton von grob nach fein; Bildpunkte, die nicht passen (eine Figur hat sich bewegt, Schnee faellt), verlieren ihr Gewicht
    (Tukey). Der Startwert entscheidet, welche Bildebene gefunden wird: vom Startwert "keine Bewegung" aus die, die sich am wenigsten
    bewegt hat – bei kleinen Zeitschritten der Hintergrund, nicht die gehende Figur. frei = welche der drei Groessen (k, tx, ty)
    angepasst werden. Gibt (k, tx, ty, Reststreuung) zurueck; t in Pixeln von A."""
    k, tx, ty = start
    idx = [i for i in range(3) if frei[i]]
    sig = 9.9
    for st in stufen:
        a = cv2.resize(A, None, fx=1 / st, fy=1 / st, interpolation=cv2.INTER_AREA) if st > 1 else A
        b = cv2.resize(B, None, fx=1 / st, fy=1 / st, interpolation=cv2.INTER_AREA) if st > 1 else B
        mm = cv2.resize(m.astype(np.uint8), (a.shape[1], a.shape[0]), interpolation=cv2.INTER_NEAREST) > 0
        h, w = a.shape
        cx, cy = (w - 1) / 2, (h - 1) / 2
        ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
        X, Y = xs - cx, ys - cy
        bx = cv2.Sobel(b, cv2.CV_32F, 1, 0, ksize=3) / 8; by = cv2.Sobel(b, cv2.CV_32F, 0, 1, ksize=3) / 8
        ux, uy = tx / st, ty / st
        for _ in range(runden):
            mx = ((1 + k) * X + cx + ux).astype(np.float32); my = ((1 + k) * Y + cy + uy).astype(np.float32)
            wb = cv2.remap(b, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=float("nan"))
            ok = mm & np.isfinite(wb)
            if ok.sum() < 200:
                return k, ux * st, uy * st, 9.9
            gx = cv2.remap(bx, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[ok]
            gy = cv2.remap(by, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[ok]
            r = (wb - a)[ok]
            sig = 1.4826 * float(np.median(np.abs(r - np.median(r)))) + 0.05
            u = r / (4.685 * sig)
            wt = np.where(np.abs(u) < 1, (1 - u * u) ** 2, 0.0)
            J = np.stack([gx * X[ok] + gy * Y[ok], gx, gy], 1)[:, idx]
            JW = J * wt[:, None]
            d = np.zeros(3)
            d[idx] = np.linalg.solve(JW.T @ J + np.eye(len(idx)) * 1e-6, -JW.T @ r)
            k += float(d[0]); ux += float(d[1]); uy += float(d[2])
            if abs(d[0]) * w < 0.01 and abs(d[1]) < 0.01 and abs(d[2]) < 0.01:
                break
        tx, ty = ux * st, uy * st
    return k, tx, ty, sig


def direkt_strecke(reader, a, b, band, schritt=DIREKT_SCHRITT, baender=True):
    """Kamerabewegung von Bild a nach Bild b durch direkte Ausrichtung: erst eine Kette kleiner Schritte (jeder vom Startwert "keine
    Bewegung"), dann der Gesamtvergleich erstes gegen letztes Bild mit der Kette als Startwert. Gibt None zurueck, wenn zu wenige
    Bilder da sind; sonst die Messung im gleichen Format wie `similarity`, dazu "streuung" (klein = die Bilder passen aufeinander)."""
    nummern, bilder = reader.folge(a, b, schritt, DIREKT_BREITE)
    if len(bilder) < 2:
        return None
    erstes, m = vorbereiten(bilder[0], band)
    vor = erstes
    K, TX, TY, schlecht = 0.0, 0.0, 0.0, 0.0
    for g in bilder[1:]:
        cur, _ = vorbereiten(g, band)
        k, tx, ty, sg = ausrichten(vor, cur, m)
        TX, TY = TX * (1 + k) + tx, TY * (1 + k) + ty
        K = (1 + K) * (1 + k) - 1
        schlecht = max(schlecht, sg)
        vor = cur
    k2, tx2, ty2, sg2 = ausrichten(erstes, vor, m, start=(K, TX, TY), stufen=(2, 1))
    h, w = erstes.shape
    if sg2 <= DIREKT_GUT and abs(np.log((1 + k2) / (1 + K))) < 0.02:
        K, TX, TY, art = k2, tx2, ty2, "gesamt"
    else:
        art = "kette"
    out = {"zoom": round(1 + K, 4), "dx_pct": round(TX / w * 100, 2), "dy_pct": round(TY / h * 100, 2), "rot_grad": 0.0,
           "streuung": round(sg2, 3), "streuung_kette": round(schlecht, 3), "art": art, "band_dx_ohne_zoom_pct": {}, "band_dy_ohne_zoom_pct": {}}
    # je Bildkachel die Verschiebung bei festem Massstab: wandern die Kacheln verschieden weit, liegen Ebenen in verschiedener Tiefe im
    # Bild und die Kamera faehrt (Parallaxe). Kacheln ohne Struktur (Himmel) zaehlen nicht.
    out["kacheln_ohne_zoom_pct"] = []
    sp, ze = KACHELN_PARALLAXE
    kh, kw = h // ze, w // sp
    for r in range(ze if baender else 0):
        for c in range(sp):
            mk = np.zeros_like(m); mk[r * kh:(r + 1) * kh, c * kw:(c + 1) * kw] = True
            mk &= m
            if mk.sum() < 0.5 * kh * kw or float((np.abs(erstes[mk]) > 0.5).mean()) < 0.02:
                continue
            _, bx_, by_, sgb = ausrichten(erstes, vor, mk, start=(K, TX, TY), stufen=(2, 1), frei=(False, True, True))
            if sgb <= 2 * DIREKT_GUT:
                out["kacheln_ohne_zoom_pct"].append([r, c, round(bx_ / w * 100, 2), round(by_ / h * 100, 2)])
    for name, zeilen in (("oben", (0, 1)), ("mitte", (2,)), ("unten", (3, 4))):
        v = [k_ for k_ in out["kacheln_ohne_zoom_pct"] if k_[0] in zeilen]
        if v:
            out["band_dx_ohne_zoom_pct"][name] = round(float(np.median([k_[2] for k_ in v])), 2)
            out["band_dy_ohne_zoom_pct"][name] = round(float(np.median([k_[3] for k_ in v])), 2)
    out["band_dx_pct"] = dict(out["band_dx_ohne_zoom_pct"])
    return out


def verketten(t1, t2):
    """Zwei aufeinander folgende Messungen zusammensetzen (Drehung vernachlaessigt: die Kamera dreht nie)."""
    out = {"zoom": round(t1["zoom"] * t2["zoom"], 4), "dx_pct": round(t1["dx_pct"] * t2["zoom"] + t2["dx_pct"], 2),
           "dy_pct": round(t1["dy_pct"] * t2["zoom"] + t2["dy_pct"], 2), "rot_grad": round(t1["rot_grad"] + t2["rot_grad"], 3),
           "treffer": min(t1["treffer"], t2["treffer"]), "felder": min(t1["felder"], t2["felder"])}
    for key in ("band_dx_pct", "band_dx_ohne_zoom_pct", "band_dy_ohne_zoom_pct"):
        out[key] = {b: round(t1[key][b] + t2[key][b], 2) for b in t1[key] if b in t2[key]}
    return out


def miss_strecke(reader, a, b, sift, bf, mask, tiefe=0):
    """Vergleich Bild a -> Bild b; scheitert er, in zwei Haelften messen (hoechstens drei Teilungen, Stuecke ab 6 Bildern).
    Gibt (Messung oder None, Liste der gemessenen Stuecke) zurueck. Fehlt ein Stueck, gilt die Messung nur fuer die gemessenen."""
    tr = similarity(reader, a, b, sift, bf, mask, RASTER)
    if tr is not None:
        return tr, [(a, b)]
    if tiefe >= 3 or b - a < 12:
        return None, []
    m = (a + b) // 2
    t1, s1 = miss_strecke(reader, a, m, sift, bf, mask, tiefe + 1)
    t2, s2 = miss_strecke(reader, m, b, sift, bf, mask, tiefe + 1)
    if t1 is None or t2 is None:
        return (t1 or t2), (s1 or s2)
    return verketten(t1, t2), s1 + s2


def miss_einstellung(reader, h0, h1, lum, fps, sift, bf, mask, band):
    """Kamerabewegung einer Einstellung (Verfahren a12) mit zwei unabhaengigen Verfahren:

    direkt    Ausrichtung ueber alle Bildpunkte (`direkt_strecke`). Genau bei flaechig gemalten Kulissen mit wenigen Merkmalen und
              unempfindlich gegen eine Figur, die durchs Bild geht. Gilt als verlaesslich bis zur Reststreuung DIREKT_GUT.
    merkmale  Vergleich einzelner Bildmerkmale, nach Flaeche gezaehlt (`miss_strecke`). Braucht strukturierte Bilder.
    Gewaehlt wird "direkt", wenn es verlaesslich ist und ein STARKER Merkmalsvergleich (MERKMALE_STARK) nicht widerspricht. Sonst gilt
    "merkmale" – mit dem Vermerk "unsicher": das Bild liess sich nicht als Ganzes ausrichten, oder die Verfahren widersprechen sich.
    Meist fuellt dann eine bewegte Figur das Bild: ihr Atmen oder ihre Geste sieht fuer die direkte Ausrichtung wie ein Zoom aus, ihr
    Gang fuer den Merkmalsvergleich wie ein Schwenk. Der Massstab aus den Merkmalen stimmt dann in der Regel (eine Figur aendert ihre
    Groesse nicht), die seitlichen Werte nicht. Beide Ergebnisse stehen zum Vergleich in der Einstellung ("direkt", "merkmale",
    "einig"). Dunkle Bilder an den Enden (Blende) werden uebersprungen."""
    med = float(np.median(lum[h0:h1 + 1]))
    a, b = h0, h1
    while b - a > 12 and lum[a] < 0.5 * med:
        a += 1
    while b - a > 12 and lum[b] < 0.5 * med:
        b -= 1
    info = {"enden_uebersprungen": [int(a - h0), int(h1 - b)]}
    d = direkt_strecke(reader, a, b, band)
    tr, stuecke = miss_strecke(reader, a, b, sift, bf, mask)
    bilder_m = sum(y - x for x, y in stuecke)
    if tr is not None and bilder_m < 0.5 * (h1 - h0):
        tr = None                                             # weniger als die Haelfte der Einstellung vergleichbar: kein Wert
    rate = lambda t, bilder: round((t["zoom"] - 1) * 100 / (bilder / fps), 2)
    if d is not None:
        info["direkt"] = {"zoom": d["zoom"], "zoom_pct_s": rate(d, b - a), "dx_pct": d["dx_pct"], "dy_pct": d["dy_pct"], "streuung": d["streuung"],
                          "streuung_kette": d["streuung_kette"], "art": d["art"]}
    if tr is not None:
        info["merkmale"] = {"zoom": tr["zoom"], "zoom_pct_s": rate(tr, bilder_m), "dx_pct": tr["dx_pct"], "dy_pct": tr["dy_pct"], "treffer": tr["treffer"],
                            "felder": tr["felder"], "stuecke": len(stuecke), "anteil": round(bilder_m / max(1, h1 - h0), 2)}
    direkt_gut = d is not None and d["streuung"] <= DIREKT_GUT
    stark = tr is not None and len(stuecke) == 1 and tr["treffer"] >= MERKMALE_STARK[0] and tr["felder"] >= MERKMALE_STARK[1]
    if d is not None and tr is not None:
        info["einig"] = bool(abs(info["direkt"]["zoom_pct_s"] - info["merkmale"]["zoom_pct_s"]) <= ZOOM_GRENZE)
    if direkt_gut and (tr is None or info["einig"] or not stark):
        wahl, bilder, info["messung"] = d, b - a, "direkt"        # verlaesslich, und der Merkmalsvergleich widerspricht nicht oder ist schwach
    elif tr is not None:
        wahl, bilder, info["messung"] = tr, bilder_m, "merkmale"
        # unsicher: die beiden Verfahren widersprechen sich, oder das Bild liess sich nicht als Ganzes ausrichten
        info["unsicher"] = True
    else:
        info["messung"] = "ohne Messwert"
        return info
    secs = bilder / fps
    info["gemessen_anteil"] = round(bilder / max(1, h1 - h0), 2)
    info.update({"zoom": wahl["zoom"], "zoom_pct_s": rate(wahl, bilder), "pan_x_pct_s": round(wahl["dx_pct"] / secs, 2),
                 "pan_y_pct_s": round(wahl["dy_pct"] / secs, 2), "dx_pct": wahl["dx_pct"], "dy_pct": wahl["dy_pct"], "band_dx_pct": wahl["band_dx_pct"],
                 "band_dx_ohne_zoom_pct": wahl["band_dx_ohne_zoom_pct"], "band_dy_ohne_zoom_pct": wahl.get("band_dy_ohne_zoom_pct", {}),
                 "kacheln_ohne_zoom_pct": wahl.get("kacheln_ohne_zoom_pct", [])})
    info["bewegung"], info["parallaxe"] = bewegungsart(info, secs)
    return info


def bewegungsart(h, secs):
    """Art der Kamerabewegung aus den Messwerten einer Einstellung. Gibt (Name, Parallaxe 0..1 oder None) zurueck."""
    teile = []
    if h["zoom_pct_s"] > ZOOM_GRENZE:
        teile.append("push_in")
    elif h["zoom_pct_s"] < -ZOOM_GRENZE:
        teile.append("pull_out")
    par = None
    if max(abs(h["pan_x_pct_s"]), abs(h["pan_y_pct_s"])) > SEITE_GRENZE:
        # Parallaxe in der Richtung der staerkeren Bewegung: wie verschieden weit wandern die Bildteile? Direkte Ausrichtung: Kacheln
        # (10. bis 90. Perzentil – eine einzelne abweichende Kachel, etwa eine Figur, entscheidet nicht). Merkmale: drei Hoehenbaender.
        quer = abs(h["dx_pct"]) >= abs(h["dy_pct"])
        kach = h.get("kacheln_ohne_zoom_pct") or []
        grenze = PARALLAXE_GRENZE
        if len(kach) >= 4:
            # Kacheln: zweitgroesste Abweichung von der mittleren Verschiebung – eine einzelne Kachel (eine Figur) entscheidet nicht
            v = np.array([k_[2 if quer else 3] for k_ in kach], float)
            mitte = float(np.median(v))
            if abs(mitte) / secs > SEITE_GRENZE:
                abw = np.sort(np.abs(v - mitte)) / abs(mitte)
                par = round(float(abw[-2]), 3)
                if par <= grenze and float(abw[-1]) > PARALLAXE_EINZELN:
                    par = round(float(abw[-1]), 3)                # eine einzelne, aber deutlich anders wandernde Kachel
        else:
            v = list((h["band_dx_ohne_zoom_pct"] if quer or not h.get("band_dy_ohne_zoom_pct") else h["band_dy_ohne_zoom_pct"]).values())
            schnell = max((abs(x) for x in v), default=0.0)
            grenze = PARALLAXE_GRENZE_BAENDER
            if len(v) >= 2 and schnell / secs > SEITE_GRENZE:
                par = round((max(v) - min(v)) / schnell, 3)
        teile.append("fahrt" if par is not None and par > grenze else "schwenk")
    return "+".join(teile) or "statisch", par


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video"); ap.add_argument("--out", default="."); ap.add_argument("--tag", default=None)
    ap.add_argument("--band", nargs=2, type=float, default=[0.755, 0.865], help="Untertitelband (Anteil der Bildhoehe), wird ausgeblendet")
    ap.add_argument("--verfahren", choices=("a12", "a11"), default="a12", help="a12 = korrigierte Kameramessung (Standard), a11 = wie vor Auftrag 12")
    args = ap.parse_args()
    neu = args.verfahren == "a12"
    tag = args.tag or args.video.rsplit("/", 1)[-1].rsplit(".", 1)[0]
    meta = probe(args.video)
    fps, W, H = meta["fps"], meta["breite"], meta["hoehe"]
    sw, sh = 180, 320
    g = decode(args.video, sw, sh)                       # uint8 behalten (Speicher), Bild fuer Bild rechnen
    n = len(g)
    m = np.ones((sh, sw), bool); m[int(sh * args.band[0]): int(sh * args.band[1])] = False
    lum = np.zeros(n, np.float32); diff = np.zeros(n, np.float32); corr = np.ones(n, np.float32)
    shift = np.zeros((n, 2), np.float32)                  # Verschiebung von Bild zu Bild, Grundlage der Wackler-Erkennung
    kbew = np.zeros((n, 4), np.float32)                   # a12: Bewegung aus den Kacheln (tx, ty, k, tempo)
    win = cv2.createHanningWindow((sw, sh), cv2.CV_32F)
    kwin = cv2.createHanningWindow((sw // KACHELN[0], sh // KACHELN[1]), cv2.CV_32F)
    prev = prev_c = prev_cn = prev_full = None
    for i in range(n):
        f = g[i].astype(np.float32)
        v = f[m]; lum[i] = v.mean()
        c = v - v.mean(); cn = np.linalg.norm(c) + 1e-6
        full = f.copy(); full[~m] = lum[i]
        if prev is not None:
            diff[i] = np.abs(v - prev).mean()
            corr[i] = float((c * prev_c).sum() / (cn * prev_cn))
            (dx, dy), resp = cv2.phaseCorrelate(prev_full, full, win)
            if resp > 0.05:
                shift[i] = (dx, dy)
            if neu:
                kbew[i] = kachelbewegung(prev_full, full, kwin, *KACHELN)
        prev, prev_c, prev_cn, prev_full = v, c, cn, full
    del g

    events = find_transitions(lum, diff, corr)
    bounds = [0] + [e["f"] for e in events] + [n]
    reader = Reader(args.video, W, H, fps, genau=neu)
    sift = cv2.SIFT_create(nfeatures=4000, contrastThreshold=0.02)
    bf = cv2.BFMatcher(cv2.NORM_L2)
    mask = np.full((H, W), 255, np.uint8); mask[int(H * args.band[0]): int(H * args.band[1])] = 0

    def laeufe(low, c0):
        runs, i = [], 0
        while i < len(low):
            if low[i]:
                j = i
                while j + 1 < len(low) and (low[j + 1] or (j + 2 < len(low) and low[j + 2])): j += 1
                runs.append((c0 + i, c0 + j)); i = j + 1
            else:
                i += 1
        return runs

    scenes = []
    for k in range(len(bounds) - 1):
        a, b = bounds[k], bounds[k + 1]
        tin = events[k - 1] if k > 0 else None
        tout = events[k] if k < len(events) else None
        c0 = a + ((tin["f1"] - tin["f"]) + 2 if tin else 0)
        c1 = b - ((tout["f"] - tout["f0"]) + 2 if tout else 0)
        sc = {"nr": k + 1, "t0": round(a / fps, 3), "t1": round(b / fps, 3), "dauer": round((b - a) / fps, 3),
              "rein": tin["typ"] if tin else "start", "raus": tout["typ"] if tout else "ende", "snaps": [], "halte": [], "wackler": []}
        if c1 - c0 >= 8:
            seg = corr[c0:c1]
            base = float(np.median(seg)); thr = min(0.94, base - 0.035)
            runs = laeufe(seg < thr, c0)
            if neu:
                # zusaetzliche Kandidaten: schnelle Bildbewegung (auch ohne Einbruch der Aehnlichkeit); ueberlappende Laeufe zusammenfassen
                tempo = kbew[c0:c1, 3]
                grenze = max(SPRUNG_TEMPO * sw, 3.0 * float(np.median(tempo)))
                alle = sorted(runs + laeufe(tempo > grenze, c0))
                runs = []
                for s, e in alle:
                    if runs and s <= runs[-1][1] + 1:
                        runs[-1] = (runs[-1][0], max(runs[-1][1], e))
                    else:
                        runs.append((s, e))
            for s, e in runs:
                cnt = e - s + 1
                if cnt < 3 or cnt > 45 or s - 3 <= c0 or e + 3 >= c1:
                    continue
                gross = lambda t: bool(t is not None and (abs(np.log(t["zoom"])) > 0.10 or abs(t["dx_pct"]) > 6 or abs(t["dy_pct"]) > 6))
                tr = similarity(reader, s - 2, e + 2, sift, bf, mask, RASTER if neu else None)
                if not neu:
                    if not gross(tr):
                        continue
                else:
                    # a12: ein Sprung braucht ZWEI Bestaetigungen aus drei unabhaengigen Messungen – Merkmale (nach Flaeche), aufsummierte
                    # Kachelbewegung der Zwischenbilder und, wenn diese beiden sich nicht einig sind, die direkte Ausrichtung Bild fuer Bild.
                    # Eine gehende Figur taeuscht oft EINE Messung, selten zwei; ein grosser Sprung laesst sich oft nicht ueber Merkmale
                    # vergleichen, die beiden anderen Messungen sehen ihn trotzdem.
                    stk = kbew[s - 1:e + 3]
                    kach = {"zoom": round(float(np.exp(np.log1p(stk[:, 2]).sum())), 4), "dx_pct": round(float(stk[:, 0].sum()) / sw * 100, 2),
                            "dy_pct": round(float(stk[:, 1].sum()) / sh * 100, 2)}
                    stimmen = {"merkmale": gross(tr), "kacheln": gross(kach)}
                    dk = None
                    if stimmen["merkmale"] != stimmen["kacheln"]:
                        dk = direkt_strecke(reader, s - 2, e + 2, args.band, schritt=1, baender=False)
                        stimmen["direkt"] = gross(dk)
                    if sum(stimmen.values()) < 2:
                        if any(stimmen.values()):
                            sc.setdefault("spruenge_verworfen", []).append({"t": round(s / fps, 2), "f0": int(s), "f1": int(e), "stimmen": stimmen,
                                                                             "merkmale_dx_pct": tr["dx_pct"] if tr else None, "kacheln_dx_pct": kach["dx_pct"],
                                                                             "direkt_dx_pct": dk["dx_pct"] if dk else None})
                        continue
                    if gross(tr):
                        tr = dict(tr, messung="merkmale")
                    elif gross(dk):
                        tr = {"zoom": dk["zoom"], "dx_pct": dk["dx_pct"], "dy_pct": dk["dy_pct"], "messung": "direkt"}
                    else:
                        tr = dict(kach, messung="bildfolge")
                    tr["stimmen"] = stimmen
                sc["snaps"].append({"t": round(s / fps, 2), "bilder": int(cnt), "f0": int(s), "f1": int(e), **tr})
            cuts = [c0] + [v for sn in sc["snaps"] for v in (sn["f0"], sn["f1"])] + [c1]
            for q in range(0, len(cuts), 2):
                h0 = cuts[q] + (2 if q else 0); h1 = cuts[q + 1] - (2 if q + 1 < len(cuts) - 1 else 0)
                if neu:
                    h1 = min(h1, n - 1)                    # das Ende einer Einstellung liegt nie hinter dem letzten Bild
                if h1 - h0 < 12:
                    continue
                secs = (h1 - h0) / fps
                hold = {"t0": round(h0 / fps, 2), "dauer": round(secs, 2), "f0": int(h0), "f1": int(h1)}
                if neu:
                    hold.update(miss_einstellung(reader, h0, h1, lum, fps, sift, bf, mask, args.band))
                else:
                    tr = similarity(reader, h0, h1, sift, bf, mask)
                    if tr:
                        hold.update({"zoom": tr["zoom"], "zoom_pct_s": round((tr["zoom"] - 1) * 100 / secs, 2), "pan_x_pct_s": round(tr["dx_pct"] / secs, 2),
                                     "pan_y_pct_s": round(tr["dy_pct"] / secs, 2), "dx_pct": tr["dx_pct"], "dy_pct": tr["dy_pct"], "band_dx_pct": tr["band_dx_pct"]})
                mid = (h0 + h1) // 2
                rgb = reader.get(mid, "rgb24")
                if rgb is not None:
                    small = cv2.resize(rgb, (sw, sh), interpolation=cv2.INTER_AREA)
                    small = np.concatenate([small[: int(sh * args.band[0])], small[int(sh * args.band[1]):]])
                    hsv = cv2.cvtColor(small, cv2.COLOR_RGB2HSV)
                    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32)
                    gx = cv2.Sobel(gray, cv2.CV_32F, 1, 0); gy = cv2.Sobel(gray, cv2.CV_32F, 0, 1); gmag = np.hypot(gx, gy)
                    gmag[int(H * args.band[0]): int(H * args.band[1])] = 0
                    hp = gray - cv2.GaussianBlur(gray, (0, 0), 1.5)
                    flat = cv2.GaussianBlur(gmag, (0, 0), 3) < 12
                    flat[int(H * args.band[0]): int(H * args.band[1])] = False
                    hold.update({"hell_mittel": round(float(hsv[..., 2].mean()), 1), "saettigung_mittel": round(float(hsv[..., 1].mean()), 1),
                                 "kantendichte": round(float((gmag > 60).mean()), 4), "korn_std": round(float(hp[flat].std()), 3) if flat.sum() > 5000 else None,
                                 "palette": palette(small)})
                # Wackler: schnelle Vorzeichenwechsel der Bildverschiebung
                sx = shift[h0:h1, 0]; sy = shift[h0:h1, 1]; mag = np.hypot(sx, sy)
                j = 0
                while j < len(mag) - 4:
                    if mag[j] > 0.45:
                        e2 = j
                        while e2 + 1 < len(mag) and (mag[e2 + 1] > 0.3 or (e2 + 2 < len(mag) and mag[e2 + 2] > 0.3)): e2 += 1
                        segx, segy = sx[j:e2 + 1], sy[j:e2 + 1]
                        flips = int((np.diff(np.sign(segx[np.abs(segx) > 0.2])) != 0).sum() + (np.diff(np.sign(segy[np.abs(segy) > 0.2])) != 0).sum())
                        if e2 - j >= 3 and flips >= 3:
                            sc["wackler"].append({"t": round((h0 + j) / fps, 2), "bilder": int(e2 - j + 1), "ampl_pct_breite": round(float(mag[j:e2 + 1].max()) / sw * 100, 2), "wechsel": flips})
                        j = e2 + 2
                    else:
                        j += 1
                sc["halte"].append(hold)
        scenes.append(sc)

    holds = [h for s in scenes for h in s["halte"]]
    snaps = [x for s in scenes for x in s["snaps"]]
    dur = np.array([s["dauer"] for s in scenes])
    hz = np.array([h["zoom_pct_s"] for h in holds if "zoom_pct_s" in h])
    # a12: Anteile nur, wenn genug Einstellungen einen Messwert haben – sonst "nicht messbar" (None) statt einer Zahl aus zu wenigen
    zaehlbar = len(hz) > 0 and (not neu or len(hz) >= MESSBAR_MIN * len(holds))
    summary = {
        "szenen": len(scenes), "abblenden": sum(e["typ"] == "dip" for e in events), "harte_schnitte": sum(e["typ"] == "cut" for e in events),
        "szenendauer_median_s": round(float(np.median(dur)), 2), "szenendauer_mittel_s": round(float(dur.mean()), 2),
        "szenendauer_min_s": round(float(dur.min()), 2), "szenendauer_max_s": round(float(dur.max()), 2),
        "abblende_dauer_bilder_median": float(np.median([e["f1"] - e["f0"] + 1 for e in events if e["typ"] == "dip"])) if any(e["typ"] == "dip" for e in events) else None,
        "snaps": len(snaps), "snap_bilder_median": float(np.median([s["bilder"] for s in snaps])) if snaps else None,
        "einstellungen_gesamt": len(holds), "einstellung_dauer_median_s": round(float(np.median([h["dauer"] for h in holds])), 2) if holds else None,
        "drift_zoom_pct_s_median_abs": round(float(np.median(np.abs(hz))), 2) if len(hz) else None,
        "anteil_einstellungen_mit_zoom": round(float((np.abs(hz) > 0.3).mean()), 2) if zaehlbar else None,
        "anteil_push_in": round(float((hz > 0.3).mean()), 2) if zaehlbar else None, "anteil_pull_out": round(float((hz < -0.3).mean()), 2) if zaehlbar else None,
        "wackler": sum(len(s["wackler"]) for s in scenes),
        "helligkeit_mittel": round(float(lum.mean()), 1), "anteil_dunkler_bilder": round(float((lum < 60).mean()), 3),
        "kantendichte_median": round(float(np.median([h["kantendichte"] for h in holds if "kantendichte" in h])), 4) if holds else None,
        "korn_std_median": round(float(np.median([h["korn_std"] for h in holds if h.get("korn_std")])), 3) if any(h.get("korn_std") for h in holds) else None,
        "identische_folgebilder": round(float((diff[1:] < 0.02).mean()), 4)}
    # Helligkeitsflimmern: zweite Ableitung der mittleren Helligkeit innerhalb ruhiger Einstellungen (flackernde Materialien/Lichter)
    flim = []
    for h in holds:
        seg = lum[h["f0"] + 2: h["f1"] - 2]
        if len(seg) > 6:
            flim.append(float(np.abs(seg[2:] - 2 * seg[1:-1] + seg[:-2]).mean()))
    summary["flimmern_helligkeit"] = round(float(np.median(flim)), 4) if flim else None
    kopf = {"datei": args.video, "meta": meta}
    if neu:
        arten = {}
        for h in holds:
            arten[h.get("bewegung", "ohne Messwert")] = arten.get(h.get("bewegung", "ohne Messwert"), 0) + 1
        summary.update({"einstellungen_mit_messwert": int(len(hz)), "einstellungen_ohne_messwert": len(holds) - int(len(hz)),
                        "einstellungen_ohne_messwert_t0": [h["t0"] for h in holds if "zoom_pct_s" not in h],
                        "einstellungen_unsicher": sum(1 for h in holds if h.get("unsicher")),
                        "einstellungen_verfahren_uneinig": sum(1 for h in holds if h.get("einig") is False),
                        "snaps_ohne_merkmalsvergleich": sum(1 for x in snaps if x.get("messung") in ("bildfolge", "direkt")),
                        "spruenge_verworfen": sum(len(s.get("spruenge_verworfen", [])) for s in scenes), "bewegungsarten": dict(sorted(arten.items()))})
        kopf["verfahren"] = "a12"
        kopf["schwellen"] = {"zoom_pct_s": ZOOM_GRENZE, "seite_pct_s": SEITE_GRENZE, "parallaxe": PARALLAXE_GRENZE, "parallaxe_einzelne_kachel": PARALLAXE_EINZELN, "parallaxe_baender": PARALLAXE_GRENZE_BAENDER, "raster": list(RASTER),
                             "sprung_tempo_anteil_breite_je_bild": SPRUNG_TEMPO, "messbar_min": MESSBAR_MIN,
                             "direkt_breite": DIREKT_BREITE, "direkt_schritt": DIREKT_SCHRITT, "direkt_gut": DIREKT_GUT}
    json.dump({**kopf, "zusammenfassung": summary, "uebergaenge": events, "szenen": scenes}, open(f"{args.out}/{tag}_metrik.json", "w"), indent=1, ensure_ascii=False)
    print(json.dumps({"tag": tag, **summary}, ensure_ascii=False))


if __name__ == "__main__":
    sys.exit(main())

# -*- coding: utf-8 -*-
"""pruef_durch.py - Geht eine Figur durch einen Gegenstand? (CLAUDE.md A4 „Niemand und nichts geht durch Gegenstände“, Ali 14.12.)

Reine Geometrie, rendert nichts, schreibt nichts in den Produktionsordner. Für alle Produktionen mit dem banane01-Gerüst
(voll\\regie.json + voll\\three\\szene.json/geo.bin + figuren_*.py mit pose_fuer/male).

    python pruef_durch.py <produktion>\\voll [--tiefe 0.02] [--flaeche 12] [--auflage 0.04] [--bilder 0-900]
                          [--figuren FRAU,PORTIER] [--ohne REGEX] [--nur REGEX] [--modul figuren_x.py] [--jobs 6]
                          [--res 0.2] [--json treffer.json] [--alle]

Ablauf
  1. Welt: alle Dreiecke aus geo.bin in der Nähe der Figuren -> zusammenhängende Teile (je Teil ein Körper).
     Körper (Volumen): exakter Innen-Test über senkrechte Strahlen (2-cm-Raster, Höhen-Intervalle), also auch L-Formen,
     Sofas, Tische mit Beinen. Dünne Flächen (Wände, Böden, Decken als Ebene): Seiten-Test - Figurteil liegt hinter der
     Ebene, von der Figur aus gesehen. Kleine Flächen (Bilder, Schilder), Glas/Leucht/Additiv, Himmel/Boden/Gras/Türen: aus.
     Bewegte Dinge: b.welt.obj (an/s/v) und Autos (b.autos pos/gier) werden je Bild mitbewegt.
  2. Figur: die echte Figurenebene je Bild (pose_fuer/male aus figuren_*.py der Produktion, klein gezeichnet im Speicher)
     -> jeder deckende Pixel wird wie in film.js auf die Tafel gestellt (Blick zur Kamera, Neigung nick*0,55).
     Damit zählen Hände, Unterarme, Füße, Unterschenkel, Rumpf UND gehaltene Dinge genau so, wie sie gemalt werden.
  3. Treffer = verdeckte Figurfläche >= --flaeche cm² mit Eindringtiefe >= --tiefe, nur im Kamerabild.
     Beabsichtigtes Auflegen zählt nicht: Pixel bis --auflage unter einer freien Oberseite (Hand auf Tisch, Ding auf Platte,
     Sitzen auf Sitzfläche, Liegen im Bett) - außer die Figur geht unter der Platte weiter (dann ist sie durch).
     Rückgabecode 1 bei Treffern, 0 ohne, 2 bei Fehler.
Grenzen: siehe LIESMICH.md.
"""
import argparse
import json
import math
import os
import re
import sys
import time
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ZELLE = 0.02                       # Raster der Körper (m)
AUS_MAT = re.compile(r"leucht|additiv|glas|licht|schatten", re.I)   # Materialien, die nie als Körper zählen
AUS_NAME_STD = r"(^|_)(Himmel|Wolken|Ferne|Boden|Gras|Tuer|Tür|Licht|Lichtkegel|Schatten|Strahl|Staub|Nebel|Regen|Bild|Linse|Rec|Schild|Brems|Decke|Bettdecke)($|_|\d)"   # Decke = Bettdecke/Zimmerdecke (Liegen unter der Decke ist gewollt)
TAFEL_U, TAFEL_V = (-600 / 560, 600 / 560), (-130 / 560, 1470 / 560)


# ====================================================================== Welt
def lade_welt(D, R, args, figpos):
    S = json.load(open(D / "three" / "szene.json", encoding="utf-8"))
    NJ = json.load(open(D / "namen.json", encoding="utf-8")) if (D / "namen.json").exists() else {}
    NA = NJ.get("autos", {}) if isinstance(NJ.get("autos"), dict) else {}
    geo = np.memmap(D / "three" / "geo.bin", dtype=np.float32, mode="r")
    aus = re.compile(args.ohne_std + (("|" + args.ohne) if args.ohne else ""), re.I)
    nur = re.compile(args.nur, re.I) if args.nur else None
    dyn = set()
    for b in R["bilder"]:
        dyn.update(((b.get("welt") or {}).get("obj") or {}).keys())
    autos = {a for a in NA if any(o["name"] == a for o in S["objekte"])}
    roi = set()                                                    # 1-m-Zellen um alle Figurpositionen (+-2,5 m)
    for c in {(math.floor(p[0]), math.floor(p[1])) for p in figpos}:
        for dx in range(-3, 4):
            for dy in range(-3, 4):
                roi.add((c[0] + dx, c[1] + dy))
    roi_a = np.array(sorted(roi), dtype=np.int64)
    roi_key = set((roi_a[:, 0] * 100003 + roi_a[:, 1]).tolist())
    teile = []
    for o in S["objekte"]:
        if o.get("typ", "MESH") != "MESH":
            continue
        name = o["name"]
        if aus.search(name) or (nur and not nur.search(name)):
            continue
        if any(name.startswith(a + "_") for a in autos):           # Räder, Bremslichter: am Auto-Körper genug
            continue
        M = np.array(o.get("matrix") or np.eye(4).ravel(), dtype=np.float64).reshape(4, 4)
        tris = []
        for mat, ab, n in o.get("mats", []):
            if not n or AUS_MAT.search(mat):
                continue
            v = np.asarray(geo[ab // 4: ab // 4 + n * 11], dtype=np.float64).reshape(n, 11)[:, :3]
            tris.append(v)
        if not tris:
            continue
        v = np.concatenate(tris)
        v = v[: len(v) // 3 * 3]
        if name in autos or name in dyn:                           # Auto / bewegtes Ding: lokal lassen, je Bild bewegen
            art = "auto" if name in autos else "dyn"; tri = v.reshape(-1, 3, 3)
        else:
            w = v @ M[:3, :3].T + M[:3, 3]
            tri = w.reshape(-1, 3, 3)
            mitte = np.floor(tri.mean(1)[:, :2]).astype(np.int64)
            lo = np.floor(tri.min(1)[:, :2]).astype(np.int64); hi = np.floor(tri.max(1)[:, :2]).astype(np.int64)
            k = mitte[:, 0] * 100003 + mitte[:, 1]
            drin = np.fromiter((x in roi_key for x in k.tolist()), bool, len(k))
            gross = ((hi - lo) > 2).any(1)                           # große Dreiecke (Wände, Böden): Ecken prüfen
            if gross.any():
                for j in np.nonzero(gross & ~drin)[0]:
                    x0, y0 = lo[j]; x1, y1 = hi[j]
                    if (roi_a[:, 0] >= x0).any() and ((roi_a[:, 0] >= x0) & (roi_a[:, 0] <= x1) & (roi_a[:, 1] >= y0) & (roi_a[:, 1] <= y1)).any():
                        drin[j] = True
            tri = tri[drin]
            art = "fest"
        if len(tri):
            teile.append((name, art, tri, M))
    korper = []
    for name, art, tri, M in teile:
        for ci, t in enumerate(zerlege(tri)):
            k = baue_koerper(name, ci, t)
            if k is not None:
                k["art"] = art; k["basis"] = M
                k["flach"] = (k["typ"] == "ebene" and abs(k["n"][2]) > .95) or (k["typ"] == "koerper" and k["hi"][2] - k["lo"][2] < .06)
                korper.append(k)
    return korper, NA


def zerlege(tri):
    """Dreiecke -> zusammenhängende Teile (gemeinsame Eckpunkte, 1 mm gerundet)."""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    q = np.round(tri.reshape(-1, 3) * 1000).astype(np.int64)
    _, inv = np.unique(q, axis=0, return_inverse=True)
    inv = inv.ravel(); e = inv.reshape(-1, 3); nv = inv.max() + 1
    r = np.concatenate([e[:, 0], e[:, 1]]); c = np.concatenate([e[:, 1], e[:, 2]])
    n, lab = connected_components(coo_matrix((np.ones(len(r), np.int8), (r, c)), shape=(nv, nv)), directed=False)
    tl = lab[e[:, 0]]
    ordn = np.argsort(tl, kind="stable"); grenzen = np.searchsorted(tl[ordn], np.arange(n + 1))
    return [tri[ordn[grenzen[j]:grenzen[j + 1]]] for j in range(n)]


def _raster(P2, tri2, h, lo, nx, ny, maxzellen=1_500_000):
    """Welche Rasterzellen (Mitte) liegen in welchem Dreieck (2D)? -> (dreieck, zelle_x, zelle_y, baryz)"""
    a, b, c = tri2[:, 0], tri2[:, 1], tri2[:, 2]
    tmin = np.floor((tri2.min(1) - lo) / h - .5).astype(np.int64); tmax = np.ceil((tri2.max(1) - lo) / h - .5).astype(np.int64)
    tmin = np.maximum(tmin, 0); tmax = np.minimum(tmax, [nx - 1, ny - 1])
    wx = tmax[:, 0] - tmin[:, 0] + 1; wy = tmax[:, 1] - tmin[:, 1] + 1
    ok = (wx > 0) & (wy > 0)
    cnt = np.where(ok, wx * wy, 0)
    if cnt.sum() > maxzellen * 4:
        return None
    ti = np.repeat(np.arange(len(tri2)), cnt)
    if not len(ti):
        return None
    start = np.repeat(np.cumsum(cnt) - cnt, cnt); k = np.arange(len(ti)) - start
    cx = tmin[ti, 0] + k % wx[ti]; cy = tmin[ti, 1] + k // wx[ti]
    px = lo[0] + (cx + .5) * h; py = lo[1] + (cy + .5) * h
    v0 = b[ti] - a[ti]; v1 = c[ti] - a[ti]
    v2x = px - a[ti, 0]; v2y = py - a[ti, 1]
    den = v0[:, 0] * v1[:, 1] - v1[:, 0] * v0[:, 1]
    den = np.where(np.abs(den) < 1e-14, np.nan, den)
    l1 = (v2x * v1[:, 1] - v1[:, 0] * v2y) / den; l2 = (v0[:, 0] * v2y - v2x * v0[:, 1]) / den
    e = -1e-9
    m = (l1 >= e) & (l2 >= e) & (l1 + l2 <= 1 - e)
    return ti[m], cx[m], cy[m], l1[m], l2[m]


def baue_koerper(name, ci, tri):
    lo3 = tri.reshape(-1, 3).min(0); hi3 = tri.reshape(-1, 3).max(0); ext = hi3 - lo3
    nrm = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])
    fl = np.linalg.norm(nrm, axis=1)
    if fl.sum() < 1e-8:
        return None
    if ext.min() < 0.006 or _eben(tri, nrm, fl):                     # dünne Fläche -> Ebene
        nn = nrm / np.maximum(fl[:, None], 1e-12)
        ref = nn[np.argmax(fl)]
        n = (nn * np.sign(nn @ ref)[:, None] * fl[:, None]).sum(0); n /= np.linalg.norm(n)
        if abs(n[2]) > .95:
            e1 = np.array([1.0, 0, 0])
        else:
            e1 = np.cross([0, 0, 1.0], n); e1 /= np.linalg.norm(e1)
        e2 = np.cross(n, e1)
        P = tri.reshape(-1, 3); d = float((P @ n).mean())
        t2 = np.stack([tri @ e1, tri @ e2], -1)
        lo = t2.reshape(-1, 2).min(0); hi = t2.reshape(-1, 2).max(0)
        if (hi - lo).min() < 0.40:                                   # kleine Flächen (Bild, Schild, Teppichkante): aus
            return None
        h = max(ZELLE, math.sqrt((hi - lo).prod() / 1.5e6))
        nx, ny = int(math.ceil((hi - lo)[0] / h)) + 1, int(math.ceil((hi - lo)[1] / h)) + 1
        occ = np.zeros((nx, ny), bool)
        r = _raster(None, t2, h, lo, nx, ny)
        if r is None:
            return None
        occ[r[1], r[2]] = True
        from scipy.ndimage import binary_dilation
        occ = binary_dilation(occ)
        return dict(typ="ebene", name=name, ci=ci, n=n, d=d, e1=e1, e2=e2, lo2=lo, h=h, occ=occ, lo=lo3, hi=hi3)
    # Körper: senkrechte Strahlen, Ein-/Austritt nach Dreiecksnormale (Nicht-Null-Regel)
    lo = lo3[:2].copy(); h = ZELLE
    nx, ny = int(math.ceil(ext[0] / h)) + 1, int(math.ceil(ext[1] / h)) + 1
    if nx * ny > 2_000_000:
        h = math.sqrt(ext[0] * ext[1] / 2_000_000) + 1e-6
        nx, ny = int(math.ceil(ext[0] / h)) + 1, int(math.ceil(ext[1] / h)) + 1
    sel = np.abs(nrm[:, 2]) > 1e-9 * np.maximum(fl, 1e-12)
    t = tri[sel]; nz = nrm[sel, 2]
    if not len(t):
        return None
    r = _raster(None, t[:, :, :2], h, lo, nx, ny)
    if r is None or not len(r[0]):
        return None
    ti, cx, cy, l1, l2 = r
    z = t[ti, 0, 2] + l1 * (t[ti, 1, 2] - t[ti, 0, 2]) + l2 * (t[ti, 2, 2] - t[ti, 0, 2])
    s = np.where(nz[ti] < 0, 1, -1).astype(np.int32)                  # Normale nach unten = Eintritt (Strahl von unten)
    zell = cx * ny + cy
    zl, zh = lo3[2] - 1, hi3[2] + 1
    key = zell.astype(np.float64) * (zh - zl + 1) + (z - zl)
    o = np.lexsort((-s, key)); key = key[o]; zell = zell[o]; z = z[o]; s = s[o]
    # doppelte Treffer an gemeinsamen Kanten (gleiche Zelle, gleiche Höhe, gleiches Vorzeichen) zusammenlegen
    dup = np.zeros(len(z), bool); dup[1:] = (zell[1:] == zell[:-1]) & (np.abs(z[1:] - z[:-1]) < 1e-6) & (s[1:] == s[:-1])
    key, zell, z, s = key[~dup], zell[~dup], z[~dup], s[~dup]
    neu = np.ones(len(z), bool); neu[1:] = zell[1:] != zell[:-1]
    grp = np.cumsum(neu) - 1
    cs = np.cumsum(s); basis = (cs - s)[neu]
    tief = cs - basis[grp]                                           # Windungszahl nach diesem Übergang
    if not (tief != 0).any():
        # offene Hülle / falsche Normalen: gerade-ungerade-Regel
        idx = np.arange(len(z)) - np.nonzero(neu)[0][grp]
        tief = (idx % 2 == 0).astype(np.int32)
    occ = np.zeros((nx, ny), bool); occ[(zell // ny), (zell % ny)] = True
    from scipy.ndimage import distance_transform_edt
    rand = distance_transform_edt(np.pad(occ, 1)) [1:-1, 1:-1] * h - h / 2
    unten = np.full(nx * ny, np.inf); np.minimum.at(unten, zell, z)
    return dict(typ="koerper", name=name, ci=ci, lo=lo3, hi=hi3, lo2=lo, h=h, nx=nx, ny=ny, zl=zl, zh=zh,
                key=key, zell=zell, z=z, tief=tief, rand=rand, unten=unten.reshape(nx, ny))


def _eben(tri, nrm, fl):
    """Alle Dreiecke (fast) in einer Ebene?"""
    nn = nrm / np.maximum(fl[:, None], 1e-12)
    ref = nn[np.argmax(fl)]
    if (np.abs(nn @ ref) < .999).any():
        return False
    d = tri.reshape(-1, 3) @ ref
    return d.max() - d.min() < 0.004


def innen(K, P):
    """Punkte im Körper? -> (drin, tiefe_senkrecht, abstand_oberseite, unterseite, zelle)"""
    n = len(P)
    cx = np.floor((P[:, 0] - K["lo2"][0]) / K["h"]).astype(np.int64); cy = np.floor((P[:, 1] - K["lo2"][1]) / K["h"]).astype(np.int64)
    ok = (cx >= 0) & (cy >= 0) & (cx < K["nx"]) & (cy < K["ny"]) & (P[:, 2] > K["lo"][2] - .01) & (P[:, 2] < K["hi"][2] + .01)
    drin = np.zeros(n, bool); tv = np.zeros(n); oben = np.zeros(n); unten = np.zeros(n); rand = np.zeros(n)
    if not ok.any():
        return drin, tv, oben, unten, rand
    j = np.nonzero(ok)[0]
    zell = cx[j] * K["ny"] + cy[j]
    q = zell.astype(np.float64) * (K["zh"] - K["zl"] + 1) + (P[j, 2] - K["zl"])
    k = np.searchsorted(K["key"], q, side="right") - 1
    k2 = np.minimum(k + 1, len(K["z"]) - 1)
    g = (k >= 0) & (K["zell"][np.maximum(k, 0)] == zell) & (K["tief"][np.maximum(k, 0)] != 0) & (k + 1 < len(K["z"])) & (K["zell"][k2] == zell)
    jj = j[g]; kk = k[g]
    drin[jj] = True
    z0 = K["z"][kk]; z1 = K["z"][kk + 1]
    tv[jj] = np.minimum(P[jj, 2] - z0, z1 - P[jj, 2]); oben[jj] = z1 - P[jj, 2]; unten[jj] = z0
    rand[jj] = K["rand"][cx[jj], cy[jj]]
    return drin, tv, oben, unten, rand


def unter_platte(K, P, rand_min=0.0):
    """Punkt im Grundriss des Körpers (mind. rand_min vom Rand), direkt (1–3,5 cm) unter seiner untersten Fläche?"""
    cx = np.floor((P[:, 0] - K["lo2"][0]) / K["h"]).astype(np.int64); cy = np.floor((P[:, 1] - K["lo2"][1]) / K["h"]).astype(np.int64)
    ok = (cx >= 0) & (cy >= 0) & (cx < K["nx"]) & (cy < K["ny"])
    r = np.zeros(len(P), bool)
    j = np.nonzero(ok)[0]
    u_ = K["unten"][cx[j], cy[j]]
    r[j] = (P[j, 2] < u_ - .01) & (P[j, 2] > u_ - .035) & (K["rand"][cx[j], cy[j]] >= rand_min)   # direkt unter der Platte = durchgehend
    return r


# ====================================================================== Figuren
class _Shim:
    """Ersatz für 'cairo' im Figurenmodul: male() zeichnet klein (Faktor f) statt 1200x1600·fein."""

    def __init__(self, cairo, f):
        self._c, self.f, self.r = cairo, f, 1.0

    def __getattr__(self, k):
        return getattr(self._c, k)

    def ImageSurface(self, fmt, w, h):
        self.r = self.f * 1200 / w
        return self._c.ImageSurface(fmt, int(round(1200 * self.f)), int(round(1600 * self.f)))

    def Context(self, surf):
        c = self._c.Context(surf); c.scale(self.r, self.r); return c


def finde_modul(D, wahl=None):
    if wahl:
        p = Path(wahl); return p if p.is_absolute() else D / p
    kand = [p for p in D.glob("figuren_*.py") if "def pose_fuer" in p.read_text(encoding="utf-8", errors="ignore")
            and "def male" in p.read_text(encoding="utf-8", errors="ignore")]
    if not kand:
        return None
    eigen = [p for p in kand if not re.search(r"_(atm|robot)$|vor|alt|_v\d", p.stem)]
    if eigen:
        return max(eigen, key=lambda p: p.stat().st_mtime)
    return max(kand, key=lambda p: (p.stem == "figuren_atm", p.stat().st_mtime))


def lade_modul(pfad):
    src = pfad.read_text(encoding="utf-8")
    src = re.sub(r"^(\s*)(\w+)\.mkdir\(.*\)\s*$", r"\1pass", src, flags=re.M)   # nichts anlegen (ebenen, pruef_fig)
    alt = sys.argv; sys.argv = [str(pfad)]
    ns = {"__file__": str(pfad), "__name__": "pruef_durch_figuren"}
    cwd = os.getcwd(); os.chdir(pfad.parent)
    try:
        exec(compile(src, str(pfad), "exec"), ns)
    finally:
        sys.argv = alt; os.chdir(cwd)
    return ns


_W = {}


def _init(args_d):
    import cairo
    a = argparse.Namespace(**args_d)
    _W["a"] = a
    _W["ns"] = lade_modul(Path(a.modul)) if a.modul else None
    if _W["ns"]:
        _W["shim"] = _Shim(cairo, a.res)
        _W["ns"]["cairo"] = _W["shim"]
    _W["cairo"] = cairo
    _W["R"] = json.load(open(Path(a.voll) / "regie.json", encoding="utf-8"))
    import pickle
    with open(a.welt_pickle, "rb") as f:
        _W["K"], _W["NA"] = pickle.load(f)


def maske(name, i):
    """Deckende Pixel der Figurenebene -> lokale Tafelkoordinaten (u nach rechts, v nach oben, Meter ab Fußpunkt)."""
    a, ns, R = _W["a"], _W["ns"], _W["R"]
    z = R["bilder"][i]["tafeln"][name]
    f = a.res
    if ns is not None:
        cairo = _W["cairo"]
        if R["tafeln"][name] == "HUND" and "hund_zustand" in ns:
            surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, int(round(1200 * f)), int(round(1600 * f)))
            ns["HF"].zeichne_hund(ns["hund_zustand"](name, i), surface=surf, skala=f)
        else:
            surf = ns["male"](name, i)
        surf.flush()
        w, hh, st = surf.get_width(), surf.get_height(), surf.get_stride()
        al = np.frombuffer(surf.get_data(), np.uint8).reshape(hh, st)[:, 3:w * 4:4]
        ys, xs = np.nonzero(al > 102)                               # alphaTest .4 wie film.js
        u = ((xs + .5) / f - 600) / 560; v = (1470 - (ys + .5) / f) / 560
        return u, v, xs
    return _ersatz_maske(z, f)


def _ersatz_maske(z, f):
    """Ohne Figurenmodul: Strichfigur 1,72 m aus Fußpunkt + Hand-Zielen (grob)."""
    pts = []
    def strich(a, b, r):
        L = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) * 560 * f))
        for t in np.linspace(0, 1, L + 1):
            x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            for dx in np.arange(-r, r + 1e-9, 1 / (560 * f)):
                pts.append((x + dx, y))
    sp = -1 if z.get("spiegel") else 1
    sitzt = z.get("sitzt")
    hu = .92 if not sitzt else (z.get("sitz_bein_m") or 0.0) + .0
    strich((-.07, 0), (0, hu), .05); strich((.07, 0), (0, hu), .05); strich((0, hu), (0, hu + .52), .14)
    sh = (0, hu + .46)
    for k in ("l", "r"):
        h = z.get(k)
        if isinstance(h, dict) and isinstance(h.get("ziel"), list):
            strich(sh, (sp * h["ziel"][0], h["ziel"][1]), .04)
        else:
            strich(sh, ((.18 if k == "r" else -.18) * sp, hu + .05), .04)
    strich((0, hu + .62), (0, hu + .80), .10)
    p = np.array(pts) if pts else np.zeros((0, 2))
    return p[:, 0], p[:, 1], np.round((p[:, 0] * 560 + 600) * f).astype(int)


def stelle(z, kam, u, v):
    """Lokale Tafelpunkte -> Welt (wie film.js setzeTafeln)."""
    q = z["pos"]; cp = kam["pos"]; zp = kam["ziel"]
    zur = math.atan2(cp[0] - q[0], -(cp[1] - q[1]))
    nick = math.atan2(cp[2] - zp[2], math.hypot(cp[0] - zp[0], cp[1] - zp[1]))
    a = max(0.0, nick) * .55
    cz, sz = math.cos(zur), math.sin(zur)
    y = v * math.sin(a); zz = v * math.cos(a)
    return np.stack([q[0] + u * cz - y * sz, q[1] + u * sz + y * cz, q[2] + zz], 1)


def im_bild(kam, P, rand=0.0):
    cp = np.array(kam["pos"]); zp = np.array(kam["ziel"])
    f = zp - cp; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 0, 1.0]); r /= max(np.linalg.norm(r), 1e-9); up = np.cross(r, f)
    d = P - cp; zf = d @ f
    th = 18 / kam.get("brenn", 30)
    x = (d @ r) / np.maximum(zf, 1e-6); y = (d @ up) / np.maximum(zf, 1e-6)
    return (zf > .12) & (np.abs(x) <= th * 1080 / 1920 * (1 + rand)) & (np.abs(y) <= th * (1 + rand))


def _rx(a):
    c, s_ = math.cos(a), math.sin(a); return np.array([[1, 0, 0, 0], [0, c, -s_, 0], [0, s_, c, 0], [0, 0, 0, 1.0]])


def _ry(a):
    c, s_ = math.cos(a), math.sin(a); return np.array([[c, 0, s_, 0], [0, 1, 0, 0], [-s_, 0, c, 0], [0, 0, 0, 1.0]])


def _rz(a):
    c, s_ = math.cos(a), math.sin(a); return np.array([[c, -s_, 0, 0], [s_, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.0]])


def _t(v):
    m = np.eye(4); m[:3, 3] = v[:3]; return m


def lage(K, b, NA, R):
    """Bewegte Körper wie film.js: (sichtbar, Matrix lokal->Welt oder None für feste Körper)."""
    if K["art"] == "fest":
        return True, None
    if K["art"] == "dyn":
        d = ((b.get("welt") or {}).get("obj") or {}).get(K["name"])
        if d is None:
            return True, K["basis"]
        if d.get("an") is False or (d.get("s", 1) if d.get("s") is not None else 1) <= .02:
            return False, None
        M = _t(np.array(d.get("v") or [0, 0, 0], float)) @ K["basis"]
        if d.get("r"):
            M = M @ _rx(d["r"][0]) @ _ry(d["r"][1]) @ _rz(d["r"][2])
        if d.get("rzx"):
            M = M @ _rz(d["rzx"][0]) @ _rx(d["rzx"][1])
        if d.get("s") not in (None, 1):
            M = M @ np.diag([d["s"], d["s"], d["s"], 1.0])
        return True, M
    z = (b.get("autos") or {}).get(K["name"])
    if z is None:
        if R.get("autos_ruhe"):
            return False, None
        na = NA.get(K["name"], {}); z = {"pos": na.get("pos", [0, 0, 0]), "gier": math.radians(na.get("gier_grad", 0))}
    if z.get("an") is False:
        return False, None
    p = np.array(list(z.get("pos") or [0, 0, 0]) + [0, 0, 0], float)[:3]
    return True, _t(p) @ _rz(z.get("gier", 0) or 0)


def welt_box(K, M):
    if M is None:
        return K["lo"], K["hi"]
    c = np.array([[x, y, z_, 1.0] for x in (K["lo"][0], K["hi"][0]) for y in (K["lo"][1], K["hi"][1]) for z_ in (K["lo"][2], K["hi"][2])]) @ M.T
    return c[:, :3].min(0), c[:, :3].max(0)


def koerperteil(z, u, v, G):
    """Grobe Zuordnung eines Pixels zu einem Körperteil (Hände aus l/r.ziel, sonst Höhe)."""
    sp = -1 if z.get("spiegel") else 1
    for k, nm in (("r", "Hand r"), ("l", "Hand l")):
        h = z.get(k)
        if isinstance(h, dict) and isinstance(h.get("ziel"), list) and h.get("u", 1) > 0:
            if math.hypot(u - sp * h["ziel"][0], v - h["ziel"][1]) < .16 * G:
                return nm + (f" + {h['ding']}" if h.get("ding") else "")
    if z.get("_hund"):
        return "Hund"
    if z.get("sitzt") and not z.get("sitz_bein_m"):
        v = v + .45 * G
    r = v / G
    if r < .12: return "Fuß"
    if r < .50: return "Unterschenkel"
    if r < .92: return "Oberschenkel/Hüfte"
    if r < 1.45: return "Rumpf/Arm"
    return "Kopf/Arm oben"


def pruefe(auftrag):
    """Worker: Liste von (i, name, [körper-indizes]) -> Treffer."""
    a, R, KK, NA = _W["a"], _W["R"], _W["K"], _W["NA"]
    GR = (_W["ns"] or {}).get("BB").GROESSE if _W["ns"] and hasattr((_W["ns"] or {}).get("BB"), "GROESSE") else {}
    pix = (1 / (560 * a.res)) ** 2 * 1e4                          # cm² je Pixel
    aus = []; lcache = {}
    for i, name, kidx in auftrag:
        b = R["bilder"][i]; z = b["tafeln"][name]; kam = b["kamera"]
        try:
            u, v, xs = maske(name, i)
        except Exception as e:                                       # Figurenmodul scheitert -> Ersatzfigur
            u, v, xs = _ersatz_maske(z, a.res)
        if not len(u):
            continue
        P = stelle(z, kam, u, v)
        sicht = im_bild(kam, P, .02)
        G = GR.get(R["tafeln"][name], 1.0)
        mitte = P[np.argsort(v)[len(v) // 2]] if len(v) else np.array(z["pos"])
        pmin, pmax = P.min(0) - .01, P.max(0) + .01
        for kn in kidx:
            K = KK[kn]
            ck = (i, K["name"])
            if ck not in lcache:
                lcache[ck] = lage(K, b, NA, R)
            an, M = lcache[ck]
            if not an:
                continue
            wl, wh = welt_box(K, M)
            if not ((wl < pmax).all() and (wh > pmin).all()):
                continue
            if M is not None:
                Mi = np.linalg.inv(M); Q = P @ Mi[:3, :3].T + Mi[:3, 3]
                tr = lambda X, Mi=Mi: X @ Mi[:3, :3].T + Mi[:3, 3]
            else:
                Q = P; tr = None
            boden = K["flach"] and M is None and K["hi"][2] <= z["pos"][2] + .06                      # Boden/Teppich/Stufe unter den Füßen
            tiefe_min = max(a.tiefe, .08) if boden else a.tiefe      # Sohlen ragen gemalt ~3 cm unter den Fußpunkt
            if K["typ"] == "ebene":
                s = Q @ K["n"] - K["d"]
                rm = (tr(mitte[None])[0] if tr else mitte) @ K["n"] - K["d"]
                if abs(rm) < .03:
                    fp = np.array(z["pos"], float) + [0, 0, .05]
                    rm = (tr(fp[None])[0] if tr else fp) @ K["n"] - K["d"]
                if abs(rm) < .01:
                    continue
                hinter = (s * np.sign(rm)) < -tiefe_min
                if not hinter.any():
                    continue
                c1 = np.floor((Q[hinter] @ K["e1"] - K["lo2"][0]) / K["h"]).astype(int); c2 = np.floor((Q[hinter] @ K["e2"] - K["lo2"][1]) / K["h"]).astype(int)
                ok = (c1 >= 0) & (c2 >= 0) & (c1 < K["occ"].shape[0]) & (c2 < K["occ"].shape[1])
                hh = np.zeros(hinter.sum(), bool); hh[ok] = K["occ"][c1[ok], c2[ok]]
                m = np.zeros(len(P), bool); m[np.nonzero(hinter)[0][hh]] = True
                m &= sicht
                tiefe = np.abs(s[m]).max() if m.any() else 0
            else:
                lo, hi = K["lo"], K["hi"]
                bb = (Q[:, 0] > lo[0]) & (Q[:, 0] < hi[0]) & (Q[:, 1] > lo[1]) & (Q[:, 1] < hi[1]) & (Q[:, 2] > lo[2]) & (Q[:, 2] < hi[2])
                if not bb.any():
                    continue
                jj = np.nonzero(bb)[0]
                drin, tv, oben, unten, rand = innen(K, Q[jj])
                if not drin.any():
                    continue
                td = np.minimum(tv, rand)
                aufl = drin & (oben < a.auflage) & (rand >= tiefe_min)    # Auflage nur, wo die Figur wirklich über der Platte steht
                tief = drin & ~aufl & (td >= tiefe_min) if not boden else drin & (P[jj, 2] < K["hi"][2] - tiefe_min)
                m = np.zeros(len(P), bool); m[jj[tief]] = True
                if aufl.any() and not boden:                                       # Auflage: nur Fehler, wenn die Figur unter der Platte weitergeht
                    up = unter_platte(K, Q, tiefe_min)
                    spalten = set(xs[up].tolist())
                    if spalten:
                        durch = np.fromiter((x in spalten for x in xs[jj[aufl]].tolist()), bool, int(aufl.sum()))
                        m[jj[aufl][durch]] = True
                m &= sicht
                tiefe = float(td[m[jj]].max()) if m.any() else 0
            n = int(m.sum())
            if n * pix < a.flaeche:
                continue
            if tiefe < a.tiefe and n * pix < 4 * a.flaeche:            # nur „durch dünne Platte“: erst ab 4facher Fläche (Hand auf Theke ist kein Fehler)
                continue
            teile = {}
            zh = dict(z, _hund=R["tafeln"][name] == "HUND")
            for uu, vv in zip(u[m][:: max(1, n // 60)], v[m][:: max(1, n // 60)]):
                t = koerperteil(zh, uu, vv, G); teile[t] = teile.get(t, 0) + 1
            teil = max(teile, key=teile.get)
            aus.append(dict(bild=i, figur=name, rolle=R["tafeln"][name], pose=z.get("pose"), koerper=f"{K['name']}#{K['ci']}",
                            mitte=[round(float(x), 2) for x in ((K["lo"] + K["hi"]) / 2 if M is None else (np.append((K["lo"] + K["hi"]) / 2, 1) @ M.T)[:3])], typ=K["typ"], teil=teil,
                            flaeche_cm2=round(n * pix, 1), tiefe_cm=round(float(tiefe) * 100, 1)))
    return aus


# ====================================================================== Ablauf
def tafel_box(z, kam):
    q = z["pos"]
    P = stelle(z, kam, np.array([TAFEL_U[0], TAFEL_U[1], TAFEL_U[0], TAFEL_U[1]]), np.array([TAFEL_V[0], TAFEL_V[0], TAFEL_V[1], TAFEL_V[1]]))
    return P.min(0) - .05, P.max(0) + .05


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("voll")
    ap.add_argument("--tiefe", type=float, default=0.03, help="Mindest-Eindringtiefe in m (Standard 0,03)")
    ap.add_argument("--flaeche", type=float, default=12.0, help="Mindest-verdeckte Figurfläche in cm² (Standard 12)")
    ap.add_argument("--auflage", type=float, default=0.04, help="Auflagezone unter einer Oberseite in m (Standard 0,04)")
    ap.add_argument("--bilder", default="", help="z. B. 0-900 oder 120,300-400")
    ap.add_argument("--figuren", default="", help="nur diese Tafeln, Komma-Liste")
    ap.add_argument("--ohne", default="", help="zusätzliche Objektnamen ausschließen (Regex)")
    ap.add_argument("--nur", default="", help="nur diese Objektnamen prüfen (Regex)")
    ap.add_argument("--modul", default="", help="Figurenmodul (Standard: figuren_*.py mit pose_fuer/male)")
    ap.add_argument("--ersatz", action="store_true", help="ohne Figurenmodul (grobe Strichfigur aus regie.json)")
    ap.add_argument("--res", type=float, default=0.2, help="Zeichenmaßstab der Figurenmaske (0,2 = 0,9 cm je Pixel)")
    ap.add_argument("--schritt", type=int, default=1, help="nur jedes n-te Bild prüfen, um Treffer herum dann alle (schneller)")
    ap.add_argument("--jobs", type=int, default=min(6, os.cpu_count() or 2))
    ap.add_argument("--json", default="", help="Treffer zusätzlich als JSON (Pfad außerhalb des Produktionsordners empfohlen)")
    ap.add_argument("--alle", action="store_true", help="jede Treffer-Strecke ausgeben (sonst je Figur/Körper zusammengefasst)")
    args = ap.parse_args()
    args.ohne_std = AUS_NAME_STD
    t0 = time.time()
    D = Path(args.voll).resolve()
    if D.name != "voll" and (D / "voll").is_dir():
        D = D / "voll"
    R = json.load(open(D / "regie.json", encoding="utf-8"))
    fps = R.get("fps", 30)
    bset = None
    if args.bilder:
        bset = set()
        for t in args.bilder.split(","):
            a_, _, b_ = t.partition("-"); bset.update(range(int(a_), int(b_ or a_) + 1))
    fset = set(args.figuren.split(",")) if args.figuren else None
    jobs = []
    for i, b in enumerate(R["bilder"]):
        if bset is not None and i not in bset:
            continue
        if not b.get("kamera"):
            continue
        for n, z in (b.get("tafeln") or {}).items():
            if z.get("an") and z.get("pos") is not None and not z.get("auto") and (fset is None or n in fset):
                jobs.append((i, n))
    alle_jobs = jobs
    if args.schritt > 1:
        jobs = [(i, n) for i, n in alle_jobs if i % args.schritt == 0]
    figpos = [R["bilder"][i]["tafeln"][n]["pos"] for i, n in jobs]
    if not figpos:
        print("Keine Figuren im Bild."); return 0
    K, NA = lade_welt(D, R, args, figpos)
    t1 = time.time()
    # Vorauswahl: Tafel-Hüllquader gegen Körper-Hüllquader
    lo = np.array([k["lo"] for k in K]); hi = np.array([k["hi"] for k in K])
    huelle = np.array([k["typ"] == "koerper" and k["art"] == "fest" and (k["hi"] - k["lo"])[0] > 3 and (k["hi"] - k["lo"])[1] > 3 and (k["hi"] - k["lo"])[2] > 2 for k in K])
    flach = np.array([k["flach"] and k["art"] == "fest" for k in K])
    bew_obj = {}
    for kn, k in enumerate(K):
        if k["art"] != "fest":
            bew_obj.setdefault(k["name"], []).append(kn)
    bew_obj = {nm: (np.array(ks), np.array([[[x, y, z_, 1.0] for x in (K[q]["lo"][0], K[q]["hi"][0]) for y in (K[q]["lo"][1], K[q]["hi"][1])
                                              for z_ in (K[q]["lo"][2], K[q]["hi"][2])] for q in ks])) for nm, ks in bew_obj.items()}
    def mache_auftrag(jobs):
      auftrag = []
      for i, n in jobs:
        b = R["bilder"][i]; z = b["tafeln"][n]
        a, c = tafel_box(z, b["kamera"])
        tr = (lo[:, 0] < c[0]) & (hi[:, 0] > a[0]) & (lo[:, 1] < c[1]) & (hi[:, 1] > a[1]) & (lo[:, 2] < c[2]) & (hi[:, 2] > a[2])
        q = np.array(z["pos"]) + [0, 0, .9]
        tr &= ~(huelle & (lo <= q).all(1) & (hi >= q).all(1))        # Raumhülle um die Figur: aus
        tr &= ~(flach & (hi[:, 2] <= z["pos"][2] + .06))             # Boden/Teppich unter den Füßen: aus
        for nm, (ks, ecken) in bew_obj.items():                     # bewegte Körper: Lage in diesem Bild (je Objekt eine Matrix)
            an, M = lage(K[ks[0]], b, NA, R)
            if not an:
                tr[ks] = False; continue
            w = ecken @ M.T
            wl = w[:, :, :3].min(1); wh = w[:, :, :3].max(1)
            tr[ks] = (wl < c).all(1) & (wh > a).all(1)
        idx = np.nonzero(tr)[0].tolist()
        if idx:
            auftrag.append((i, n, idx))
      return auftrag
    auftrag = mache_auftrag(jobs)
    modul = None if args.ersatz else finde_modul(D, args.modul or None)
    import pickle, tempfile
    tmp = Path(tempfile.gettempdir()) / f"pruef_durch_{os.getpid()}.pkl"
    with open(tmp, "wb") as f:
        pickle.dump((K, NA), f, protocol=4)
    ad = dict(voll=str(D), modul=str(modul) if modul else "", res=args.res, tiefe=args.tiefe, flaeche=args.flaeche,
              auflage=args.auflage, welt_pickle=str(tmp))
    print(f"pruef_durch: {D.parent.name}  {len(jobs)} Figur-Bilder, {len(K)} Körper/Ebenen in der Nähe, "
          f"{len(auftrag)} Figur-Bilder mit Gegenstand in Reichweite. Figuren: {modul.name if modul else 'Ersatz-Strichfigur'}")
    treffer = []
    pool = None
    def lauf(auftrag):
        nonlocal pool
        out = []
        pakete = [auftrag[k:k + 12] for k in range(0, len(auftrag), 12)]
        if args.jobs > 1 and (pool is not None or len(pakete) > 4):
            if pool is None:
                from multiprocessing import Pool
                pool = Pool(args.jobs, initializer=_init, initargs=(ad,))
            for r in pool.imap_unordered(pruefe, pakete):
                out += r
        else:
            if not _W:
                _init(ad)
            for p in pakete:
                out += pruefe(p)
        return out
    try:
        treffer = lauf(auftrag)
        if args.schritt > 1 and treffer:                             # um jeden Treffer herum alle Bilder nachprüfen
            st = args.schritt; um = {(r["figur"], j) for r in treffer for j in range(r["bild"] - st + 1, r["bild"] + st)}
            neu = [(i, n) for i, n in alle_jobs if (n, i) in um and i % st]
            treffer += lauf(mache_auftrag(neu))
    finally:
        if pool is not None:
            pool.close(); pool.join()
        try:
            tmp.unlink()
        except OSError:
            pass
    t2 = time.time()
    for r in treffer:
        r["ding"] = r["koerper"].split("#")[0]
    treffer.sort(key=lambda r: (r["figur"], r["ding"], r["bild"]))
    strecken = []
    for r in treffer:
        s = strecken[-1] if strecken else None
        if s and s["figur"] == r["figur"] and s["ding"] == r["ding"] and r["bild"] - s["bis"] <= 3:
            if r["bild"] != s["bis"]:
                s["n"] += 1
            s["bis"] = r["bild"]; s["teile_k"][r["koerper"]] = max(s["teile_k"].get(r["koerper"], 0), r["tiefe_cm"]); s["tiefe"] = max(s["tiefe"], r["tiefe_cm"]); s["flaeche"] = max(s["flaeche"], r["flaeche_cm2"])
            s["teile"][r["teil"]] = s["teile"].get(r["teil"], 0) + 1; s["posen"].add(r["pose"])
        else:
            strecken.append(dict(figur=r["figur"], rolle=r["rolle"], ding=r["ding"], teile_k={r["koerper"]: r["tiefe_cm"]}, koerper=r["koerper"], mitte=r["mitte"], typ=r["typ"], von=r["bild"], bis=r["bild"],
                                 n=1, tiefe=r["tiefe_cm"], flaeche=r["flaeche_cm2"], teile={r["teil"]: 1}, posen={r["pose"]}))
    strecken.sort(key=lambda s: s["von"])
    sek = lambda i: f"{i / fps:.2f}".replace(".", ",")
    for s in strecken:
        teil = max(s["teile"], key=s["teile"].get)
        s["koerper"] = max(s["teile_k"], key=s["teile_k"].get); kk = next(r for r in treffer if r["koerper"] == s["koerper"]); s["mitte"] = kk["mitte"]; s["typ"] = kk["typ"]
        print(f"TREFFER {s['figur']:10s} {teil:24s} in {s['koerper']:22s} ({s['typ']}, Mitte {s['mitte'][0]:.2f}/{s['mitte'][1]:.2f}/{s['mitte'][2]:.2f})  "
              f"Bilder {s['von']}-{s['bis']} ({sek(s['von'])}-{sek(s['bis'])} s, {s['n']} B.)  bis {s['tiefe']:.1f} cm tief, {s['flaeche']:.0f} cm²  "
              f"Pose {','.join(sorted(map(str, s['posen'])))}")
    nb = len({r["bild"] for r in treffer})
    print(f"Ergebnis: {len(strecken)} Treffer-Strecken, {nb} Bilder betroffen.  Zeit {time.time() - t0:.1f} s "
          f"(Welt {t1 - t0:.1f} s, Figuren {t2 - t1:.1f} s).  Toleranz: tiefe {args.tiefe * 100:.0f} cm, fläche {args.flaeche:.0f} cm², auflage {args.auflage * 100:.0f} cm")
    if args.json:
        json.dump(dict(strecken=[dict(s, posen=sorted(map(str, s["posen"]))) for s in strecken], treffer=treffer), open(args.json, "w", encoding="utf-8"),
                  ensure_ascii=False, indent=1)
    return 1 if strecken else 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except SystemExit:
        raise
    except Exception as e:
        import traceback; traceback.print_exc()
        sys.exit(2)

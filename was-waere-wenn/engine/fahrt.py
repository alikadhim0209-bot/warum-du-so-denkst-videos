#!/usr/bin/env python3
"""Zwischenbilder einer Kamerafahrt aus wenigen Stuetzbildern (Version 2: Kamera).

Eingabe (von sets/bl.py, fahrt()):  build/fahrten/<fahrt>/fahrt.json, k0.png, k1.png ..., build/fahrten/geo_<hash>.npy
Ausgabe je Shot:                    build/fahrten/<fahrt>/<clip>.mp4 (Farbe, fast verlustfrei), <clip>.tz (Tiefe + Sonne je Pixel), <clip>.json (Kamera je Bild)

Verfahren: Statt Tiefenbilder zu verschieben (Gummikanten!) wird die echte Geometrie der Kulisse fuer jedes Filmbild neu
gerastert (4 Abtastpunkte je Pixel). Jeder Punkt holt seine Farbe aus den Stuetzbildern, sofern er dort sichtbar war
(Tiefenvergleich); Mischpixel an Kanten der Stuetzbilder werden gemieden. Darum: scharfe, geglaettete Kanten, echte Parallaxe.

Aufruf:  python3 engine/fahrt.py auftrag.json [--jobs 4]
auftrag.json = [{"fahrt":"opazimmer_f1","clip":"abc","u":[0,.01,...],"schaerfe":[2.4,1] | null}, ...]
"""
import sys, os, json, math, time, zlib, subprocess
import numpy as np
os.environ.setdefault('NUMBA_NUM_THREADS', '1')
from numba import njit
from multiprocessing import get_context

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FD = os.environ.get('FAHRTEN') or os.path.join(ROOT, 'build', 'fahrten')
sys.path.insert(0, os.path.join(ROOT, 'engine'))
from format import masse, LB
W, H = masse()
OX = np.array([.375, .875, .125, .625])
OY = np.array([.125, .375, .625, .875])
NEAR = .06
TOL = .006
F4 = np.float32


# ---------------------------------------------------------------- Kamera
def blick(pos, ziel):
    """Zeilen: rechts, unten, vorne."""
    v = np.array(ziel, float) - np.array(pos, float)
    v /= np.linalg.norm(v)
    r = np.cross(v, [0, 0, 1.])
    if np.linalg.norm(r) < 1e-5:
        r = np.array([1., 0, 0])
    r /= np.linalg.norm(r)
    return np.array([r, np.cross(v, r), v])


def _bahn(P, U, u):
    """Weicher Weg durch die Stuetzpunkte (Catmull-Rom, bei zwei Punkten gerade)."""
    P = np.array(P, float).reshape(len(U), -1)
    if len(U) == 1:
        return P[0]
    i = min(max(np.searchsorted(U, u, 'right') - 1, 0), len(U) - 2)
    h = U[i + 1] - U[i]
    s = (u - U[i]) / h

    def m(j):
        if j == 0:
            d = (P[1] - P[0]) / (U[1] - U[0])
            return d
        if j == len(U) - 1:
            return (P[-1] - P[-2]) / (U[-1] - U[-2])
        return (P[j + 1] - P[j - 1]) / (U[j + 1] - U[j - 1])
    a, b = m(i) * h, m(i + 1) * h
    return (2 * s**3 - 3 * s**2 + 1) * P[i] + (s**3 - 2 * s**2 + s) * a + (-2 * s**3 + 3 * s**2) * P[i + 1] + (s**3 - s**2) * b


def pose(F, u):
    """Kamera an Stelle u (0..1) des Weges: (Ort, Achsen, Brennweite in Pixeln bei 1920)."""
    S = [k for k in F['stuetzen'] if not k.get('nur_bild')]
    U = np.array([k['u'] for k in S], float)
    u = min(max(u, U[0]), U[-1])
    pos = _bahn([k['pos'] for k in S], U, u)
    ziel = _bahn([k['ziel'] for k in S], U, u)
    li = math.exp(_bahn([math.log(k['linse']) for k in S], U, u)[0])
    return pos, blick(pos, ziel), li / 36 * LB


# ---------------------------------------------------------------- Rastern
@njit(cache=True, fastmath=False)
def aufbereiten(T, C, R, f, cx, cy, w, h, SV, PL):
    """Welt-Dreiecke -> Bildschirm. SV[n,3,2] Ecken, PL[n,5] = Ebene der Kehrtiefe (gx, gy, c, min, max). Gibt Anzahl zurueck."""
    n = 0
    X = np.zeros((3, 3))
    Q = np.zeros((4, 3))
    for t in range(T.shape[0]):
        zmax = -1e9
        zmin = 1e9
        for i in range(3):
            a, b, c = T[t, i, 0] - C[0], T[t, i, 1] - C[1], T[t, i, 2] - C[2]
            for j in range(3):
                X[i, j] = R[j, 0] * a + R[j, 1] * b + R[j, 2] * c
            zmax = max(zmax, X[i, 2])
            zmin = min(zmin, X[i, 2])
        if zmax <= NEAR:
            continue
        # Sichtkegel
        o0 = o1 = o2 = o3 = True
        for i in range(3):
            x, y, z = X[i, 0] * f, X[i, 1] * f, X[i, 2]
            if x > -cx * z: o0 = False
            if x < (w - cx) * z: o1 = False
            if y > -cy * z: o2 = False
            if y < (h - cy) * z: o3 = False
        if o0 or o1 or o2 or o3:
            continue
        e1x, e1y, e1z = X[1, 0] - X[0, 0], X[1, 1] - X[0, 1], X[1, 2] - X[0, 2]
        e2x, e2y, e2z = X[2, 0] - X[0, 0], X[2, 1] - X[0, 1], X[2, 2] - X[0, 2]
        nx, ny, nz = e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x
        nl = math.sqrt(nx * nx + ny * ny + nz * nz)
        if nl < 1e-14:
            continue
        d = (nx * X[0, 0] + ny * X[0, 1] + nz * X[0, 2]) / nl
        if abs(d) < 1e-7:
            continue
        gx, gy = nx / nl / (f * d), ny / nl / (f * d)
        gc = nz / nl / d - gx * cx - gy * cy
        m = 0
        if zmin > NEAR:
            for i in range(3):
                Q[i, 0], Q[i, 1], Q[i, 2] = X[i, 0], X[i, 1], X[i, 2]
            m = 3
        else:
            for i in range(3):
                j = (i + 1) % 3
                if X[i, 2] > NEAR:
                    Q[m, 0], Q[m, 1], Q[m, 2] = X[i, 0], X[i, 1], X[i, 2]
                    m += 1
                if (X[i, 2] > NEAR) != (X[j, 2] > NEAR):
                    s = (NEAR - X[i, 2]) / (X[j, 2] - X[i, 2])
                    Q[m, 0], Q[m, 1], Q[m, 2] = X[i, 0] + s * (X[j, 0] - X[i, 0]), X[i, 1] + s * (X[j, 1] - X[i, 1]), NEAR
                    m += 1
        izl, izh = 1 / zmax, 1 / max(zmin, NEAR)
        for k in range(m - 2):
            if n >= SV.shape[0]:
                return -1
            for q, i in ((0, 0), (1, k + 1), (2, k + 2)):
                SV[n, q, 0] = Q[i, 0] / Q[i, 2] * f + cx
                SV[n, q, 1] = Q[i, 1] / Q[i, 2] * f + cy
            PL[n, 0], PL[n, 1], PL[n, 2], PL[n, 3], PL[n, 4] = gx, gy, gc, izl, izh
            n += 1
    return n


@njit(cache=True, error_model='numpy')
def rastern(SV, PL, n, w, h, iz, tr):
    iz[:] = 0
    tr[:] = -1
    for t in range(n):
        # Kanten einheitlich von oben nach unten, damit Nachbardreiecke luftdicht schliessen
        a, b, c = 0, 1, 2
        ya, yb, yc = SV[t, 0, 1], SV[t, 1, 1], SV[t, 2, 1]
        if (yb, SV[t, b, 0]) < (ya, SV[t, a, 0]):
            a, b, ya, yb = b, a, yb, ya
        if (yc, SV[t, c, 0]) < (yb, SV[t, b, 0]):
            b, c, yb, yc = c, b, yc, yb
        if (yb, SV[t, b, 0]) < (ya, SV[t, a, 0]):
            a, b, ya, yb = b, a, yb, ya
        xa, xb, xc = SV[t, a, 0], SV[t, b, 0], SV[t, c, 0]
        if yc <= 0 or ya >= h:
            continue
        gx, gy, gc, izl, izh = PL[t]
        j0, j1 = max(0, int(math.floor(ya - 1))), min(h - 1, int(math.floor(yc)))
        kl = (xc - xa) / (yc - ya) if yc > ya else 0.
        k1 = (xb - xa) / (yb - ya) if yb > ya else 0.
        k2 = (xc - xb) / (yc - yb) if yc > yb else 0.
        for j in range(j0, j1 + 1):
            for s in range(4):
                y = j + OY[s]
                if y < ya or y >= yc:
                    continue
                x0 = xa + (y - ya) * kl
                x1 = xa + (y - ya) * k1 if y < yb else xb + (y - yb) * k2
                if x1 < x0:
                    x0, x1 = x1, x0
                i0, i1 = max(0, int(math.ceil(x0 - OX[s]))), min(w - 1, int(math.ceil(x1 - OX[s])) - 1)
                if i0 > i1:
                    continue
                v = gx * (i0 + OX[s]) + gy * y + gc
                for i in range(i0, i1 + 1):
                    q = min(max(v, izl), izh)
                    if q > iz[j, i, s]:
                        iz[j, i, s] = q
                        tr[j, i, s] = t
                    v += gx


@njit(cache=True, inline='always', error_model='numpy')
def nah(a, b):
    return abs(a - b) <= TOL * max(a, b) + 2e-5


# ---------------------------------------------------------------- Stuetzbild vorbereiten
@njit(cache=True, error_model='numpy')
def stuetzkarte(iz, tr, PL, h, w):
    """Je Pixel: Ebene der Kehrtiefe + Guete (0 Mischpixel, 1 rein, 2 rein und Umgebung 5x5 glatt)."""
    P = np.zeros((h, w, 3), F4)
    rein = np.zeros((h, w), np.uint8)
    for j in range(h):
        for i in range(w):
            t = tr[j, i, 0]
            if t >= 0:
                P[j, i, 0], P[j, i, 1], P[j, i, 2] = PL[t, 0], PL[t, 1], PL[t, 2]
            ok = True
            for s in range(1, 4):
                v = P[j, i, 0] * (i + OX[s]) + P[j, i, 1] * (j + OY[s]) + P[j, i, 2]
                if not (nah(v, iz[j, i, s]) or nah(iz[j, i, 0], iz[j, i, s])):
                    ok = False
            z0 = iz[j, i, 0]
            for dj, di, s in ((0, -1, 1), (0, 1, 2), (-1, 0, 3), (1, 0, 0)):
                a, b = j + dj, i + di
                if 0 <= a < h and 0 <= b < w:
                    v = P[j, i, 0] * (b + OX[s]) + P[j, i, 1] * (a + OY[s]) + P[j, i, 2]
                    if not (nah(v, iz[a, b, s]) or nah(z0, iz[a, b, s])):
                        ok = False
            rein[j, i] = 1 if ok else 0
    glatt = np.zeros((h, w), np.uint8)
    for j in range(2, h - 2):
        for i in range(2, w - 2):
            ok = True
            for a in range(j - 2, j + 3):
                for b in range(i - 2, i + 3):
                    if rein[a, b] == 0:
                        ok = False
                        break
                if not ok:
                    break
            if ok:
                glatt[j, i] = 1
    for j in range(h):
        for i in range(w):
            if glatt[j, i]:
                rein[j, i] = 2
    return P, rein


@njit(cache=True, fastmath=True, error_model='numpy')
def tasten(K, B, P, G, kz, x, y, z, fein, out):
    """Farbe an Stelle x,y (Kehrtiefe z) in Stuetzbild K. Rueckgabe Vertrauen 0..1, Farbe in out."""
    h, w = G.shape[1], G.shape[2]
    i, j = int(math.floor(x)), int(math.floor(y))
    if i < 0 or j < 0 or i >= w or j >= h:
        return 0.
    if G[K, j, i] == 2:
        v = P[K, j, i, 0] * x + P[K, j, i, 1] * y + P[K, j, i, 2]
        if nah(v, z):
            i0, j0 = int(math.floor(x - .5)), int(math.floor(y - .5))
            if i0 >= 1 and j0 >= 1 and i0 < w - 2 and j0 < h - 2:
                t, u = x - .5 - i0, y - .5 - j0
                if not fein:                                # das leichtere der beiden Bilder: bilinear reicht
                    a, b, c, d = (1 - t) * (1 - u), t * (1 - u), (1 - t) * u, t * u
                    for q in range(3):
                        out[q] = a * B[K, j0, i0, q] + b * B[K, j0, i0 + 1, q] + c * B[K, j0 + 1, i0, q] + d * B[K, j0 + 1, i0 + 1, q]
                    return 1.
                # Catmull-Rom 4x4
                x0, x1, x2, x3 = t * (-.5 + t * (1 - .5 * t)), 1 + t * t * (1.5 * t - 2.5), t * (.5 + t * (2 - 1.5 * t)), t * t * (.5 * t - .5)
                r = g = b = 0.
                for a in range(4):
                    if a == 0:
                        q = u * (-.5 + u * (1 - .5 * u))
                    elif a == 1:
                        q = 1 + u * u * (1.5 * u - 2.5)
                    elif a == 2:
                        q = u * (.5 + u * (2 - 1.5 * u))
                    else:
                        q = u * u * (.5 * u - .5)
                    jj = j0 - 1 + a
                    r += q * (x0 * B[K, jj, i0 - 1, 0] + x1 * B[K, jj, i0, 0] + x2 * B[K, jj, i0 + 1, 0] + x3 * B[K, jj, i0 + 2, 0])
                    g += q * (x0 * B[K, jj, i0 - 1, 1] + x1 * B[K, jj, i0, 1] + x2 * B[K, jj, i0 + 1, 1] + x3 * B[K, jj, i0 + 2, 1])
                    b += q * (x0 * B[K, jj, i0 - 1, 2] + x1 * B[K, jj, i0, 2] + x2 * B[K, jj, i0 + 1, 2] + x3 * B[K, jj, i0 + 2, 2])
                out[0], out[1], out[2] = r, g, b
                return 1.
    for stufe in range(3):
        rad = (1, 3, 2)[stufe]
        sg = (.42, 1.0, .8)[stufe]
        sw = r = g = b = 0.
        for a in range(max(0, j - rad), min(h, j + rad + 1)):
            for c in range(max(0, i - rad), min(w, i + rad + 1)):
                if stufe < 2:
                    if G[K, a, c] == 0:
                        continue
                    v = P[K, a, c, 0] * x + P[K, a, c, 1] * y + P[K, a, c, 2]
                    v2 = P[K, a, c, 0] * (c + .5) + P[K, a, c, 1] * (a + .5) + P[K, a, c, 2]
                    if not (nah(v, z) or nah(v2, z)):
                        continue
                    q = 1.
                else:
                    q = 0.
                    for s in range(4):
                        if nah(kz[K, a, c, s], z):
                            q += .25
                    if q == 0:
                        continue
                    q *= q
                dx, dy = c + .5 - x, a + .5 - y
                q *= math.exp(-(dx * dx + dy * dy) / (2 * sg * sg))
                sw += q
                r += q * B[K, a, c, 0]
                g += q * B[K, a, c, 1]
                b += q * B[K, a, c, 2]
        if sw > (.12, .02, .01)[stufe]:
            out[0], out[1], out[2] = r / sw, g / sw, b / sw
            return (.9, .4, .02)[stufe]
    return 0.


@njit(cache=True, fastmath=True, error_model='numpy')
def farbe(x, y, z, MA, TV, n, KB, KP, KG, KZ, KF, KW, f, tmp, out):
    """Punkt im neuen Bild (Kehrtiefe z) -> Farbe aus allen Stuetzbildern. MA/TV: Bild -> Stuetzbild, je k vorberechnet."""
    sw = r = g = b = 0.
    for k2 in range(2 * n):
        k = k2 % n
        if k2 == n and sw > .03:          # Reserve nur, wenn die beiden Nachbarn nichts Sauberes liefern
            break
        if (KW[k] < 1e-2) != (k2 >= n):
            continue
        Z = MA[k, 2, 0] * x + MA[k, 2, 1] * y + MA[k, 2, 2] + z * TV[k, 2]
        if Z <= 1e-6:
            continue
        X = MA[k, 0, 0] * x + MA[k, 0, 1] * y + MA[k, 0, 2] + z * TV[k, 0]
        Y = MA[k, 1, 0] * x + MA[k, 1, 1] * y + MA[k, 1, 2] + z * TV[k, 1]
        q = tasten(k, KB, KP, KG, KZ, X / Z, Y / Z, z / Z, KW[k] >= .5 or k2 >= n, tmp)
        if q > 0:
            d = min(1., KF[k] / (f * Z))          # sieht das Stuetzbild die Stelle groeber als das neue Bild?
            d *= d
            q *= max(KW[k], .001 if k2 < n else .05) * d * d
            sw += q
            r += q * tmp[0]
            g += q * tmp[1]
            b += q * tmp[2]
    if sw > 0:
        out[0], out[1], out[2], out[3] = r / sw, g / sw, b / sw, sw
        return True
    return False


@njit(cache=True, fastmath=True, error_model='numpy')
def malen(iz, tr, PL, C, R, f, cx, cy, n, KB, KP, KG, KZ, MA, TV, KF, KW, bild, zmap, loch, sonne, SM, SL, smin, smass, sdir):
    h, w = zmap.shape
    tmp, out = np.zeros(3), np.zeros(4)
    nl = 0
    for j in range(h):
        for i in range(w):
            # Einheitlicher Pixel? -> einmal rechnen
            t = tr[j, i, 0]
            z0 = iz[j, i, 0]
            p0 = p1 = p2 = 0.
            if t >= 0:
                p0, p1, p2 = PL[t, 0], PL[t, 1], PL[t, 2]
            ein = True
            for s in range(1, 4):
                t2 = tr[j, i, s]
                if t2 != t:
                    v = p0 * (i + OX[s]) + p1 * (j + OY[s]) + p2
                    if not (nah(v, iz[j, i, s])):
                        ein = False
                        break
            if ein:
                z = p0 * (i + .5) + p1 * (j + .5) + p2 if t >= 0 else 0.
                zmap[j, i] = z
                if farbe(i + .5, j + .5, z, MA, TV, n, KB, KP, KG, KZ, KF, KW, f, tmp, out):
                    bild[j, i, 0], bild[j, i, 1], bild[j, i, 2] = out[0], out[1], out[2]
                    loch[j, i] = 2 if out[3] < .03 else 0          # 2 = nur Mischpixel gefunden: brauchbar, aber ein Flicken waere besser
                else:
                    loch[j, i] = 1
                    nl += 1
            else:
                r = g = b = 0.
                m = 0
                a, c2 = 0., 0.
                for s in range(4):
                    v = iz[j, i, s]
                    if v > a:
                        a, c2 = v, a
                    elif v > c2:
                        c2 = v
                    if farbe(i + OX[s], j + OY[s], v, MA, TV, n, KB, KP, KG, KZ, KF, KW, f, tmp, out):
                        r += out[0]
                        g += out[1]
                        b += out[2]
                        m += 1
                zmap[j, i] = c2
                if m:
                    bild[j, i, 0], bild[j, i, 1], bild[j, i, 2] = r / m, g / m, b / m
                    loch[j, i] = 0
                else:
                    loch[j, i] = 1
                    nl += 1
            # Sonne: trifft das Hauptlicht diesen Punkt?
            z = zmap[j, i]
            if (i | j) & 1:                      # Sonne nur je 2x2 Pixel
                sonne[j, i] = sonne[j & ~1, i & ~1]
            elif z > 1e-4 and SM.shape[0] > 1:
                nx, ny, nz = p0 * f, p1 * f, p0 * cx + p1 * cy + p2           # Flaechennormale (Kameraachsen), zeigt nach vorn
                wx, wy, wz = R[0, 0] * nx + R[1, 0] * ny + R[2, 0] * nz, R[0, 1] * nx + R[1, 1] * ny + R[2, 1] * nz, R[0, 2] * nx + R[1, 2] * ny + R[2, 2] * nz
                nn = math.sqrt(wx * wx + wy * wy + wz * wz) + 1e-12
                l = (wx * sdir[0] + wy * sdir[1] + wz * sdir[2]) / nn          # >0: der Sonne zugewandt (Normale zeigt weg von der Kamera)
                li = 0.
                if l > .02:
                    dx, dy = (i + .5 - cx) / f, (j + .5 - cy) / f
                    qx = (R[0, 0] * dx + R[1, 0] * dy + R[2, 0]) / z + C[0]
                    qy = (R[0, 1] * dx + R[1, 1] * dy + R[2, 1]) / z + C[1]
                    qz = (R[0, 2] * dx + R[1, 2] * dy + R[2, 2]) / z + C[2]
                    a = (SL[0, 0] * qx + SL[0, 1] * qy + SL[0, 2] * qz - smin[0]) * smass
                    b = (SL[1, 0] * qx + SL[1, 1] * qy + SL[1, 2] * qz - smin[1]) * smass
                    d = SL[2, 0] * qx + SL[2, 1] * qy + SL[2, 2] * qz
                    m = 0
                    st = max(1.5, .025 * smass)
                    zug = .02 + st / smass * min(3., math.sqrt(max(0., 1 - l * l)) / l)
                    for u in range(-1, 2):
                        for v2 in range(-1, 2):
                            ii, jj = int(a + u * st), int(b + v2 * st)
                            if 0 <= ii < SM.shape[1] and 0 <= jj < SM.shape[0]:
                                if d < SM[jj, ii] + zug:
                                    m += 1
                            else:
                                m += 1
                    li = m / 9. * min(1., l * 4)
                sonne[j, i] = int(li * 3 + .5)
            else:
                sonne[j, i] = 3 if z <= 1e-4 else 0
    return nl


@njit(cache=True, error_model='numpy')
def fuellen(bild, zmap, loch):
    """Restluecken: vom naechsten Nachbarn derselben Flaeche, sonst vom Hintergrund."""
    h, w = zmap.shape
    neu = []
    for j in range(h):
        for i in range(w):
            if loch[j, i] != 1:
                continue
            z = zmap[j, i]
            for stufe in range(3):
                sw = r = g = b = 0.
                for k in range(16):
                    an = k * math.pi / 8
                    cx, cy = math.cos(an), math.sin(an)
                    for d in range(1, 90):
                        a, c = int(j + .5 + cy * d), int(i + .5 + cx * d)
                        if a < 0 or c < 0 or a >= h or c >= w:
                            break
                        if loch[a, c]:
                            continue
                        zz = zmap[a, c]
                        if stufe == 0 and abs(zz - z) > .012 * z * (1 + d * .06) + 1e-5:
                            continue
                        if stufe == 1 and zz > z * 1.05 + 1e-5:
                            continue
                        q = 1. / (d * d)
                        sw += q
                        r += q * bild[a, c, 0]
                        g += q * bild[a, c, 1]
                        b += q * bild[a, c, 2]
                        break
                if sw > 0:
                    neu.append((j, i, r / sw, g / sw, b / sw))
                    break
    for j, i, r, g, b in neu:
        bild[j, i, 0], bild[j, i, 1], bild[j, i, 2] = r, g, b


# ---------------------------------------------------------------- Schattenkarte der Sonne
@njit(cache=True, error_model='numpy')
def schattenkarte(T, SL, lo, mass, n, SM):
    SM[:] = 1e9
    for t in range(T.shape[0]):
        p = np.zeros((3, 3))
        for i in range(3):
            for j in range(3):
                p[i, j] = SL[j, 0] * T[t, i, 0] + SL[j, 1] * T[t, i, 1] + SL[j, 2] * T[t, i, 2]
            p[i, 0] = (p[i, 0] - lo[0]) * mass
            p[i, 1] = (p[i, 1] - lo[1]) * mass
        ar = (p[1, 0] - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (p[1, 1] - p[0, 1])
        if abs(ar) < 1e-9:
            continue
        i0, i1 = max(0, int(min(p[0, 0], p[1, 0], p[2, 0]))), min(n - 1, int(max(p[0, 0], p[1, 0], p[2, 0])) + 1)
        j0, j1 = max(0, int(min(p[0, 1], p[1, 1], p[2, 1]))), min(n - 1, int(max(p[0, 1], p[1, 1], p[2, 1])) + 1)
        for j in range(j0, j1 + 1):
            for i in range(i0, i1 + 1):
                x, y = i + .5, j + .5
                u = ((x - p[0, 0]) * (p[2, 1] - p[0, 1]) - (p[2, 0] - p[0, 0]) * (y - p[0, 1])) / ar
                v = ((p[1, 0] - p[0, 0]) * (y - p[0, 1]) - (x - p[0, 0]) * (p[1, 1] - p[0, 1])) / ar
                if u >= -1e-6 and v >= -1e-6 and u + v <= 1.000001:
                    d = p[0, 2] + u * (p[1, 2] - p[0, 2]) + v * (p[2, 2] - p[0, 2])
                    if d < SM[j, i]:
                        SM[j, i] = d


# ---------------------------------------------------------------- Tiefenunschaerfe
@njit(cache=True, error_model='numpy')
def _kasten(A, r):
    """Mittelwert ueber (2r+1)^2, getrennt, letzte Achse = Kanaele"""
    h, w, n = A.shape
    B = np.zeros_like(A)
    s = np.zeros(n, F4)
    q = 1 / (2 * r + 1)
    for j in range(h):
        s[:] = 0
        for i in range(-r, r + 1):
            for c in range(n):
                s[c] += A[j, min(max(i, 0), w - 1), c]
        for i in range(w):
            for c in range(n):
                B[j, i, c] = s[c] * q
                s[c] += A[j, min(i + r + 1, w - 1), c] - A[j, max(i - r, 0), c]
    D = np.zeros_like(A)
    S = np.zeros((w, n), F4)
    for j in range(-r, r + 1):
        jj = min(max(j, 0), h - 1)
        for i in range(w):
            for c in range(n):
                S[i, c] += B[jj, i, c]
    for j in range(h):
        a, b = min(j + r + 1, h - 1), max(j - r, 0)
        for i in range(w):
            for c in range(n):
                D[j, i, c] = S[i, c] * q
                S[i, c] += B[a, i, c] - B[b, i, c]
    return D


@njit(cache=True, error_model='numpy')
def _mischen(bild, coc, lagen, radien):
    h, w = coc.shape
    n = len(radien)
    for j in range(h):
        for i in range(w):
            k = coc[j, i]
            if k < .3:
                continue
            u = 0
            while u < n and radien[u] < k:
                u += 1
            r1 = radien[u - 1] if u else 0.
            if u >= n:
                u, s = n - 1, 1.
            else:
                s = (k - r1) / (radien[u] - r1)
            L = lagen[u]
            for c in range(3):
                b = L[j, i, c] / max(L[j, i, 3], 1e-4)
                a = bild[j, i, c] if u == 0 else lagen[u - 1][j, i, c] / max(lagen[u - 1][j, i, 3], 1e-4)
                bild[j, i, c] = a + (b - a) * s


def unschaerfe(bild, zmap, fokus, staerke):
    """fokus in m, staerke = Zerstreuung in Pixeln fuer unendlich weit (6 leicht, 14 kraeftig). Was naeher als der Fokus ist, bleibt fast scharf."""
    coc = np.clip(staerke * (1 - zmap * fokus) - .12 * staerke, 0, staerke).astype(F4)      # nur Hintergrund
    lagen, radien = [], []
    for r in (2., 4., 8., 14.):
        # nur Pixel, die selbst unscharf sind, duerfen in die Lage bluten (sonst Lichthof um scharfe Kanten)
        g = np.clip(coc / r * 1.4, 0, 1) ** 2 + 1e-4
        A = np.concatenate([bild * g[..., None], g[..., None]], 2).astype(F4)
        q = max(1, int(round(r * .6)))
        lagen.append(_kasten(_kasten(_kasten(A, q), q), q))
        radien.append(r)
        if r >= staerke:
            break
    _mischen(bild, coc, lagen, np.array(radien))


# ---------------------------------------------------------------- Tiefe packen: 14 Bit log. Tiefe + 2 Bit Sonne
TK = 16383 / math.log(5000)


@njit(cache=True, error_model='numpy')
def packen(zmap, sonne, A, B):
    h, w = zmap.shape
    for j in range(h):
        v = 0
        vs = 0
        for i in range(w):
            z = zmap[j, i]
            if z <= 1. / 499:
                q = 16383
            else:
                q = int(math.log(1. / z / .1) * TK + .5) if z < 10 else 0
            d = (q - v) & 0x3fff
            d = d - 16384 if d > 8191 else d
            d = (d << 1) ^ (d >> 31)
            A[j, i] = d & 255
            B[j, i] = ((d >> 8) & 63) | (((sonne[j, i] ^ vs) & 3) << 6)
            v = q
            vs = sonne[j, i]


# ---------------------------------------------------------------- Ablauf
class Fahrt:
    def __init__(s, name):
        from PIL import Image
        s.name = name
        s.dir = os.path.join(FD, name)
        s.F = F = json.load(open(os.path.join(s.dir, 'fahrt.json')))
        s.T = np.load(os.path.join(FD, F['geo']), mmap_mode='r')
        s.solid = np.load(os.path.join(FD, F['geo'].replace('geo_', 'sol_')), mmap_mode='r') if F.get('sonne') else None
        n = len(s.T)
        s.SV, s.PL = np.zeros((n + n // 4 + 1000, 3, 2)), np.zeros((n + n // 4 + 1000, 5))
        K = F['stuetzen']
        s.KB, s.KP, s.KG, s.KZ, C, Rr, Ff = [], [], [], [], [], [], []
        for i, k in enumerate(K):
            B = np.asarray(Image.open(os.path.join(s.dir, 'k%d.png' % i)).convert('RGB')).astype(F4)
            h, w = B.shape[:2]
            c, r, f = np.array(k['pos'], float), blick(k['pos'], k['ziel']), k['linse'] / 36 * LB * F.get('mass', 1)
            iz, tr, m = s.raster(c, r, f, w, h)
            P, G = stuetzkarte(iz, tr, s.PL, h, w)
            if k.get('felder'):                   # Flicken: nur diese Rechtecke sind gerendert
                Z = np.zeros((h, w), bool)
                for x0, y0, x1, y1 in k['felder']:
                    Z[y0 + 2:y1 - 2, x0 + 2:x1 - 2] = True
                G[~Z] = 0
                iz[~Z] = -1
            s.KB.append(B); s.KP.append(P); s.KG.append(G); s.KZ.append(iz)
            C.append(c); Rr.append(r); Ff.append(f)
        s.KC, s.KR, s.KF = np.array(C), np.array(Rr), np.array(Ff)
        s.KU = np.array([k['u'] for k in K], float)
        s.nurb = np.array([bool(k.get('nur_bild')) for k in K])
        s.KB, s.KP, s.KG, s.KZ = np.array(s.KB), np.array(s.KP), np.array(s.KG), np.array(s.KZ)
        s.sonnenkarte()
        s.iz, s.tr = np.zeros((H, W, 4), F4), np.zeros((H, W, 4), np.int32)

    def raster(s, c, r, f, w, h, iz=None, tr=None):
        if iz is None:
            iz, tr = np.zeros((h, w, 4), F4), np.zeros((h, w, 4), np.int32)
        n = aufbereiten(s.T, c, r, f, w / 2, h / 2, w, h, s.SV, s.PL)
        assert n >= 0
        rastern(s.SV, s.PL, n, w, h, iz, tr)
        return iz, tr, n

    def sonnenkarte(s):
        d = s.F.get('sonne')
        s.SL, s.smin, s.smass, s.sdir, s.SM = np.eye(3), np.zeros(2), 1., np.zeros(3), np.zeros((1, 1), F4)
        if not d:
            return
        d = np.array(d, float) / np.linalg.norm(d)
        a = np.cross(d, [0, 0, 1.]); a /= np.linalg.norm(a) + 1e-9
        s.SL = np.array([a, np.cross(d, a), d]); s.sdir = d
        mitte = np.mean([np.array(k['pos']) * .5 + np.array(k['ziel']) * .5 for k in s.F['stuetzen']], 0)
        p = np.concatenate([(s.T[:, i] @ s.SL.T.astype(F4))[:, :2] for i in range(3)])
        lo, hi = p.min(0), p.max(0)
        m = (s.SL @ mitte)[:2]
        lo, hi = np.maximum(lo, m - 14), np.minimum(hi, m + 14)
        n = 4096
        s.smin, s.smass = lo.astype(float), n / float((hi - lo).max())
        s.SM = np.zeros((n, n), F4)
        schattenkarte(np.asarray(s.T[np.asarray(s.solid)]), s.SL, s.smin, s.smass, n, s.SM)

    def bild(s, u, schaerfe=None):
        c, r, f = pose(s.F, u)
        s.raster(c, r, f, W, H, s.iz, s.tr)
        # Gewichte der Stuetzbilder: die beiden Nachbarn, die uebrigen nur als Reserve
        KW = np.full(len(s.KU), 1e-5)
        ix = [i for i in np.argsort(s.KU) if not s.nurb[i]]
        US = s.KU[ix]
        if len(ix) == 1:
            KW[ix[0]] = 1
        else:
            k = min(max(np.searchsorted(US, u, 'right') - 1, 0), len(ix) - 2)
            q = min(max((u - US[k]) / (US[k + 1] - US[k]), 0), 1)
            q = min(max((q - .3) / .4, 0), 1)            # nur in der Mitte ueberblenden, sonst reicht ein Bild (Licht ist gleich)
            q = q * q * (3 - 2 * q)
            KW[ix[k]], KW[ix[k + 1]] = max(1 - q, 1e-5), max(q, 1e-5)
        KW[s.nurb] = 1e-3
        kh, kw = s.KG.shape[1:]
        MA, TV = np.zeros((len(KW), 3, 3)), np.zeros((len(KW), 3))
        zu = np.array([[1 / f, 0, -W / 2 / f], [0, 1 / f, -H / 2 / f], [0, 0, 1]])
        for i in range(len(KW)):
            k = np.array([[s.KF[i], 0, kw / 2], [0, s.KF[i], kh / 2], [0, 0, 1]]) @ s.KR[i]
            MA[i], TV[i] = k @ r.T @ zu, k @ (c - s.KC[i])
        bild, zmap, loch, so = np.zeros((H, W, 3), F4), np.zeros((H, W), F4), np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
        nl = malen(s.iz, s.tr, s.PL, c, r, f, W / 2, H / 2, len(KW), s.KB, s.KP, s.KG, s.KZ, MA, TV, s.KF, KW,
                   bild, zmap, loch, so, s.SM, s.SL, s.smin, s.smass, s.sdir)
        s.loch = loch
        if nl:
            fuellen(bild, zmap, loch)
        if schaerfe:
            unschaerfe(bild, zmap, float(schaerfe[0]), float(schaerfe[1]))
        A, B = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
        packen(zmap, so, A, B)
        return np.clip(bild + .5, 0, 255).astype(np.uint8), zlib.compress(A.tobytes() + B.tobytes(), 1), nl / (W * H), [*c, *r.ravel(), f]


_F = None


def _start(name):
    global _F
    _F = Fahrt(name) if isinstance(name, str) else name


def _eins(a):
    return _F.bild(*a)


def backen(auftrag, jobs):
    """Alle Clips einer Fahrt."""
    global _F
    t = time.time()
    _F = Fahrt(auftrag[0]['fahrt'])
    tl = time.time() - t
    cx = get_context('fork')
    alle = [(u, a.get('schaerfe')) for a in auftrag for u in a['u']]
    jobs = min(jobs, len(alle))
    t = time.time()
    with cx.Pool(jobs) as pool:
        it = pool.imap(_eins, alle) if jobs > 1 else map(_eins, alle)
        for a in auftrag:
            b = os.path.join(_F.dir, a['clip'])
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', os.environ.get('BILDRATE') or '60', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv',
                                   '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '11', '-pix_fmt', 'yuv444p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                                   '-g', '15', '-keyint_min', '15', '-sc_threshold', '0', '-bf', '0', '-threads', '2', '-f', 'mp4', b + '.tmp'], stdin=subprocess.PIPE)
            kam, pos, luecke = [], [0], []
            with open(b + '.tz.tmp', 'wb') as tz:
                for _ in a['u']:
                    im, z, nl, k = next(it)
                    ff.stdin.write(im.tobytes()); tz.write(z)
                    pos.append(pos[-1] + len(z)); kam.append([round(float(v), 7) for v in k]); luecke.append(nl)
            ff.stdin.close()
            assert ff.wait() == 0
            os.replace(b + '.tz.tmp', b + '.tz'); os.replace(b + '.tmp', b + '.mp4')
            json.dump({'kamera': kam, 'tiefe': pos, 'luecke': [round(max(luecke) * 100, 3), round(sum(luecke) / len(luecke) * 100, 3)]}, open(b + '.json.tmp', 'w'))
            os.replace(b + '.json.tmp', b + '.json')
            print('FAHRT %s/%s %d Bilder, Luecken max %.3f %% mittel %.3f %%' % (_F.name, a['clip'], len(a['u']), max(luecke) * 100, sum(luecke) / len(luecke) * 100), flush=True)
    d = time.time() - t
    print('  laden %.1fs, %d Bilder in %.1fs = %.1f/s (%d Dreiecke, %d Stuetzen)' % (tl, len(alle), d, len(alle) / d, len(_F.T), len(_F.KU)), flush=True)


def _loch(u):
    _F.bild(u)
    return np.packbits(_F.loch > 0), int((_F.loch > 0).sum())


def luecken(name, jobs=4):
    """Sucht die Stelle des Weges mit den meisten Luecken und die Bildfelder (Pixel des Stuetzbildes), die dort nachgerendert werden sollten."""
    global _F
    _F = Fahrt(name)
    fein = int(os.environ.get('FAHRT_FEIN', 8))                              # FAHRT_FEIN=40: dichter pruefen, Luecken liegen auch zwischen den 9 Punkten
    U = [i / fein for i in range(fein + 1)] if (~_F.nurb).sum() > 1 else [0.]
    nz = os.path.join(FD, 'nutzung.json')                                      # engine/nutzung.js: nur Stellen pruefen, die der Film zeigt
    if fein > 8 and os.path.exists(nz) and len(U) > 1:
        V = json.load(open(nz)).get(name)
        if V: U = [V[round(i * (len(V) - 1) / min(fein, max(1, len(V) - 1)))] for i in range(min(fein, max(1, len(V) - 1)) + 1)]
    with get_context('fork').Pool(jobs) as p:
        L = p.map(_loch, U)
    n = [l[1] / (W * H) * 100 for l in L]
    i = int(np.argmax(n))
    M = np.unpackbits(L[i][0]).reshape(H, W)
    ka = 60
    G = M.reshape(H // ka, ka, W // ka, ka).sum((1, 3)) > 12
    G[1:] |= G[:-1].copy() & (M.reshape(H // ka, ka, W // ka, ka).sum((1, 3)) > 0)[1:]
    from scipy import ndimage
    lab, m = ndimage.label(G, np.ones((3, 3)))
    k = _F.KF[0] / (_F.F['stuetzen'][0]['linse'] / 36 * LB)              # Massstab Vorschau/fertig
    kh, kw = _F.KG.shape[1:]
    R = []
    for sl in ndimage.find_objects(lab):
        y0, y1, x0, x1 = sl[0].start * ka - 16, sl[0].stop * ka + 16, sl[1].start * ka - 16, sl[1].stop * ka + 16
        q = [(x0 - W / 2) * k + kw / 2, (y0 - H / 2) * k + kh / 2, (x1 - W / 2) * k + kw / 2, (y1 - H / 2) * k + kh / 2]
        R.append([max(0, int(q[0])), max(0, int(q[1])), min(kw, int(q[2])), min(kh, int(q[3]))])
    from_ = _F.F['stuetzen']
    c, _, f = pose(_F.F, U[i])
    S = [q for q in from_ if not q.get('nur_bild')]
    ziel = _bahn([q['ziel'] for q in S], np.array([q['u'] for q in S], float), U[i]) if len(S) > 1 else np.array(S[0]['ziel'])
    print(json.dumps({'prozent': [round(v, 3) for v in n], 'max': max(n), 'u': U[i], 'pos': [float(v) for v in c], 'ziel': [float(v) for v in ziel], 'linse': f / LB * 36, 'felder': R}))


if __name__ == '__main__':
    if sys.argv[1] == '--luecken':
        luecken(sys.argv[2])
        sys.exit()
    A = json.load(open(sys.argv[1]))
    jobs = int(sys.argv[sys.argv.index('--jobs') + 1]) if '--jobs' in sys.argv else 4
    namen = []
    for a in A:
        if a['fahrt'] not in namen:
            namen.append(a['fahrt'])
    for n in namen:
        backen([a for a in A if a['fahrt'] == n], jobs)

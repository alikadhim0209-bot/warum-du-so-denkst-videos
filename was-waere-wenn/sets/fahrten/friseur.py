"""Kamerafahrten friseur (Version 2)."""
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
if ANSICHT == 'a':
    fahrt('friseur', 'cs1', [{'pos': (-1.55, -1.75, 1.45), 'ziel': (.3, .7, 1.1), 'linse': 28}, {'pos': (-.95, -1.85, 1.38), 'ziel': (.3, .7, 1.1), 'linse': 28}], flicken=2 if '--final' in sys.argv else 0, samples=5 if '--final' in sys.argv else 3)
# ---------- Folge 15 "Montag", Kapitel 04 opa (Regentag r), ep15-montag/shots3d/04_opa.js ----------
# DU sitzt bei (.1, .55), Blick +y. Opa (-.84, .42). Spiegelfahrten: Kamera steht im Spiegel und schaut nach -y.
if ANSICHT == 'r':
    from e11_ahilfe import fahrten
    _du, _op = (SX, SY, .35, 1.1, 90, '#e8b92f'), (-.84, .42, 0, 1.68, 60, '#8a5a46')
    _w = [(x, y, .1, 1.45, 90, c) for (x, y), c in zip(R_SITZE, ('#7fb0e0', '#e0806a', '#d9a05a'))]
    def _z(a, b, n=2):
        return [tuple(tuple(p + (q - p) * i / (n - 1) for p, q in zip(u, v)) if isinstance(u, tuple) else u + (v - u) * i / (n - 1) for u, v in zip(a, b)) for i in range(n)]
    def _aus(L, w):
        def f():
            for o in L:
                o.visible_camera = w
        return f
    fahrten('friseur', {
        # ganzer Laden schraeg von links vorn: Opa und Stuhl mit Fuessen, Spiegelwand
        'd_tot': (_z(((-.95, -2.38, 2.2), (-.3, .9, .82), 23), ((-.45, -2.3, 2.1), (-.3, .9, .8), 23)), [_du, _op]),
        # Kamera = Spiegel, beide halbnah; laeuft langsam auf DU zu
        'd_spiegel': (_z(((-.22, 2.37, 1.42), (-.36, 0, 1.13), 21), ((-.16, 2.12, 1.36), (-.26, 0, 1.15), 23), 3), [_du, _op] + _w),
        # Kamera = Spiegel, nah an Opas Gesicht (DUs Ohr und die Schere am Rand) und nah an DU
        'd_opanah': (_z(((-.5, 2.12, 1.44), (-.72, .42, 1.3), 27), ((-.56, 1.98, 1.42), (-.75, .42, 1.31), 30)), [_du, _op] + _w),
        'd_dunah': (_z(((-.02, 2.25, 1.38), (-.02, .6, 1.17), 27), ((.02, 2.02, 1.34), (.02, .6, 1.19), 29)), [_du, _op] + _w),
        # Kamera = Spiegel, weit: DU vorn, drei Wartende dahinter
        'd_vier': (_z(((-.05, 2.38, 1.46), (-.12, -1.2, 1.1), 24), ((-.05, 2.2, 1.43), (-.12, -1.2, 1.12), 24)), [_du] + _w),
        # ueber die Schulter in den Spiegel
        'd_schulter': (_z(((-.5, -1.85, 2.34), (-.36, 1.2, 1.36), 31), ((-.36, -1.65, 2.3), (-.36, 1.2, 1.38), 31)), [_du, _op]),
        # von draussen durch die nasse Scheibe
        'd_scheibe': (_z(((-1.45, -3.85, 1.5), (-.5, .4, 1.2), 42), ((-1.25, -3.45, 1.46), (-.52, .4, 1.2), 42)), [_du, _op]),
        # DU steht neben dem Stuhl (-.7, .45), Tasche im Bild; Opa mit Besen hinten rechts
        'd_weg': (_z(((-1.8, 2.12, 1.2), (.0, .1, .84), 22), ((-1.68, 2.0, 1.16), (-.03, .15, .84), 22)), [(-.7, .45, 0, 1.45, 60, '#e8b92f'), (2.3, -.3, 0, 1.68, 100, '#8a5a46')]),
        # am Besenstiel hinunter zu den Stiefeln, Opa bei (2.3, -.3)
        'd_besen': (_z(((1.95, 2.15, 1.32), (2.15, -.3, 1.1), 27), ((1.95, 1.4, .62), (2.25, -.3, .2), 27), 3), [(2.3, -.3, 0, 1.68, 90, '#8a5a46')]),
    })
# ---------- Folge 15, Kapitel 05 feuerwehr, Z15 (shots3d/_05b.js) ----------
if ANSICHT == 'r':
    from e11_ahilfe import fahrten as _f5
    _k5, _o5, _u5 = (SX, SY, .35, 1.4, 90, '#7fb0e0'), (-.84, .42, 0, 1.68, 60, '#8a5a46'), (-1.02, -2.0, .1, 1.45, 90, '#e8b92f')
    _f5('friseur', {
        # vom Spiegelplatz schraeg in den Laden: Kunde von vorn, Opa ganz mit Stiefeln
        'd5_frag': ([((-1.5, 2.2, 1.62), (-.42, .3, .9), 20), ((-1.3, 2.05, 1.52), (-.42, .3, .92), 20.5)], [_k5, _o5]),
        # nur Kopf und Umhang auf dem Stuhl
        'd5_kopf': ([((.14, 2.38, 1.45), (.1, .5, 1.3), 22), ((.1, 2.28, 1.45), (.1, .5, 1.32), 22.5)], [_k5]),
        # DU auf dem Hocker am Schaufenster, Opa steht am Fenster und schaut in den Regen
        'd5_du': ([((-1.6, 1.0, 1.36), (-.3, -2.0, .9), 24), ((-1.4, .6, 1.28), (-.35, -2.0, .92), 24)], [_u5, (.5, -2.1, 0, 1.68, -90, '#8a5a46')]),
        # DUs Stiefel nah
        'd5_schuhe': ([((-1.42, -.2, .5), (-1.02, -1.75, .3), 36), ((-1.3, -.5, .42), (-1.02, -1.75, .24), 36)], [_u5]),
    })

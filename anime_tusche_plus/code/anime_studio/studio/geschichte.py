"""geschichte.py - zerlegt eine frei erzählte Geschichte in Szenen und Handlungen.

Absatz = Szene. Wörtliche Rede in „…“ wird Dialog, Verben werden Handlungen, Stimmungswörter werden Gesichter.
Was nicht verstanden wird, landet in plan['offen'] und wird bei der Prüfung gemeldet, nie still übergangen.
"""
import re

ORTE = {"dach": r"\bdach|hochhaus", "wiese": r"wiese|feld|hügel|garten"}
ZEITEN = {"abend": r"abend|sonnenuntergang", "nacht": r"\bnacht|mond", "tag": r"\btag|morgen|mittag|sonne"}
VERBEN = [("rennen", r"\brenn|\brannte|sprint|stürmt"), ("springen", r"\bspring|\bsprang|hüpf"), ("tritt", r"\btritt\b|\btrat\b|kickt"),
          ("schlag", r"schläg|schlug|boxt"), ("gehen", r"\bgeh|\bging|\bläuft|\blief|schlender|kommt"), ("drehen", r"dreht|wendet sich"),
          ("stehen", r"\bsteh|\bstand\b|wartet|schaut|blickt|schweig|atmet")]
ABWEHR = r"blockt|wehrt|pariert"
GEFUEHLE = [("wut", r"wüt|zornig|brüll"), ("angst", r"ängst|zittert"), ("traurig", r"traurig|leise weinend"), ("schreck", r"erschrock|erschrick|entsetz"),
            ("froh", r"lach|froh|lächel|grins|freu"), ("ernst", r"ernst|ruhig|entschlossen")]
WECHSEL = ["wisch", "iris", "blende"]


def _finde(tabelle, text, sonst=None):
    for n, m in (tabelle.items() if isinstance(tabelle, dict) else tabelle):
        if re.search(m, text, re.I):
            return n
    return sonst


def _namen(text, figuren):
    """Figuren in der Reihenfolge ihrer Nennung."""
    t = [(m.start(), f) for f in figuren for m in [re.search(rf"\b{re.escape(f)}\b", text)] if m]
    return [f for _, f in sorted(t)]


def _saetze(absatz):
    """Sätze trennen, wörtliche Rede bleibt ganz."""
    teile, puffer, tief = [], "", 0
    for i, c in enumerate(absatz):
        puffer += c
        tief += (c == "„") - (c == "“")
        naechst = absatz[i + 1:i + 2]
        if tief == 0 and (c in ".!?" or (c == "“" and puffer[-2:-1] in ".!?" and not re.match(r"\s*,|\s*[a-zäöü]", absatz[i + 1:]))) and naechst in ("", " ", "\n"):
            teile.append(puffer.strip())
            puffer = ""
    if puffer.strip():
        teile.append(puffer.strip())
    return [t for t in teile if t]


def zerlege(text, figuren):
    zeilen = text.strip().splitlines()
    titel = "Ohne Titel"
    if zeilen and zeilen[0].startswith("#"):
        titel, text = zeilen[0].lstrip("# ").strip(), "\n".join(zeilen[1:])
    szenen, offen, ort, zeit, letzter = [], [], "wiese", "tag", None
    for absatz in [" ".join(a.split()) for a in re.split(r"\n\s*\n", text) if a.strip()]:
        ohne_rede = re.sub(r"„[^“]*“", " ", absatz)
        ort, zeit = _finde(ORTE, ohne_rede, ort), _finde(ZEITEN, ohne_rede, zeit)
        da = _namen(absatz, figuren) or ([letzter] if letzter else [])
        sz = dict(nr=len(szenen) + 1, ort=ort, zeit=zeit, figuren=da, beats=[], uebergang=WECHSEL[len(szenen) % len(WECHSEL)])
        for satz in _saetze(absatz):
            rede, rest = re.search(r"„([^“]*)“", satz), re.sub(r"„[^“]*“", " ", satz)
            wer, gef = _namen(rest, figuren), _finde(GEFUEHLE, rest)
            if wer:
                letzter = wer[0]
            elif letzter is None or not (rede or re.search(r"\b(er|sie)\b", rest, re.I)):
                if not _finde(ORTE, rest) and not _finde(ZEITEN, rest):
                    offen.append(satz)
                continue
            a, b = (wer or [letzter])[0], (wer[1] if len(wer) > 1 else None)
            if rede:
                sz["beats"].append(dict(art="rede", wer=a, text=rede.group(1).strip(), gefuehl=gef))
                continue
            tun = _finde(VERBEN, re.split(rf",|\bund\b (?={'|'.join(map(re.escape, figuren))})", rest)[0], None) or _finde(VERBEN, rest)
            if tun is None:
                if gef:
                    sz["beats"].append(dict(art="tun", wer=a, tun="stehen", gefuehl=gef, dauer=1.2))
                else:
                    offen.append(satz)
                continue
            beat = dict(art="tun", wer=a, tun=tun, gefuehl=gef)
            if tun in ("schlag", "tritt"):
                if not b:
                    offen.append(satz + "  [Ziel der Attacke fehlt]")
                    continue
                beat.update(ziel=b, reaktion="block" if re.search(ABWEHR, rest) else "getroffen")
            elif tun in ("gehen", "rennen", "springen"):
                beat["wohin"] = b or ("links" if re.search(r"\blinks|zurück|weg\b", rest) else None if tun == "springen" and not re.search(r"über|weit|nach", rest) else "rechts")
            sz["beats"].append(beat)
        if not sz["beats"]:
            sz["beats"].append(dict(art="tun", wer=da[0], tun="stehen", gefuehl=None, dauer=1.5)) if da else offen.append(absatz)
        if sz["beats"]:
            szenen.append(sz)
    return dict(titel=titel, szenen=szenen, offen=offen)

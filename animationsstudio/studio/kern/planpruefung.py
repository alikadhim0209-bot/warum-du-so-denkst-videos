"""Pruefungen am Plan, BEVOR gebaut wird (Auftrag 13, Arbeitspaket 1). Ohne Blender lauffaehig.

Die alte Kette prueft vor dem Bau nur, ob das Drehbuch baubar ist (studio/drehbuch.pruefe: gibt es Ort, Figur, Geste?). Ob der Plan
zur Geschichte passt, sah erst ein Mensch am fertigen Bild. Diese Pruefungen arbeiten auf dem Modell (film/2) und nennen, was schon
aus den Daten vorhersehbar ist:

    raum.plaetze               Der Schauplatz stellt EINEN Platz fuer Monster bereit (studio/regie.py setzt jedes Monster auf
                               info["monster_x"]). Braucht eine Szene mehr Plaetze, stehen die Monster am selben Ort, bis sich
                               zufaellig eines bewegt (Auftrag 12, Gegenprobe: Abstand 0,0 m).                          FEHLER
    animation.auftritt_fehlt   Eine Figur "erscheint" und hat im selben Beat keine Fortbewegung: sie wird nur eingeblendet. Hinweis
    kamera.umgebungssatz       Der Satz loest fuer keine Figur etwas aus (er beschreibt Umgebung, Wetter, Stimmung), die
                               Einstellung zeigt aber eine Figur halbnah oder enger.                                    Hinweis
    kamera.ziel_handelt_nicht  Die Einstellung zielt auf EINE Figur, im selben Beat handelt aber nur eine andere.       Hinweis
    regie.einstellung_kurz     Einstellung kuerzer als 0,5 s.                                                           Hinweis
"""
from . import befund

QUELLE = "studio/kern/planpruefung.py"
ENG = ("halbnah", "nah", "grossaufnahme")


def pruefe(m, katalog=None, schritt=None):
    out = []
    fps = m["planung"].get("fps", 30)

    def melde(regel, stufe, text, ursache=None, messwert=None, **ort):
        out.append(befund.neu(regel, stufe, text, schritt=schritt, quelle=QUELLE, ort=ort, ursache=ursache, messwert=messwert))

    for sz in m["szenen"]:
        sid = sz["id"]
        monster = [r for r in sz["figuren"] if m["figuren"].get(r, {}).get("art") == "monster"]
        plaetze = 1                                                   # regie.baue_szene: x = info.get("monster_x", 0.6) fuer JEDES Monster
        if len(monster) > plaetze:
            melde("raum.plaetze", "fehler", f"{len(monster)} Monster ({', '.join(monster)}) in einer Szene, der Schauplatz '{sz['ort']}' hat {plaetze} Platz fuer Monster",
                  ursache="studio/regie.baue_szene() stellt jedes Monster auf info['monster_x']; eine Stellprobe (Platz je Figur) gibt es noch nicht",
                  messwert={"monster": monster, "plaetze": plaetze}, szene=sid)
        for j, beat in enumerate(sz["beats"]):
            bew = [x for x in sz["bewegungen"] if x["beat"] == j]
            ausdr = [x for x in sz["ausdruecke"] if x["beat"] == j]
            for x in bew:
                if x["art"] == "erscheinen" and not any(y["figur"] == x["figur"] and y["art"] in ("bewegen", "gehen", "rennen") for y in bew):
                    melde("animation.auftritt_fehlt", "hinweis", f"{x['figur']} erscheint ohne Auftrittsbewegung – die Figur wird im Bild {x['bild0']} eingeblendet",
                          ursache="es gibt keine Auftritts-Animation; 'erscheinen' schaltet nur die Sichtbarkeit", szene=sid, figur=x["figur"], satz=beat["satz"])
            handelnde = {x["figur"] for x in bew} | {x["figur"] for x in ausdr}
            for e in [e for e in sz["einstellungen"] if e.get("beat") == j]:
                if not handelnde and e["groesse"] in ENG:
                    melde("kamera.umgebungssatz", "hinweis", f"Einstellung {e['nr']} ({e['groesse']} auf {e['ziel']}): der Satz „{beat.get('text', '')}“ loest fuer keine Figur "
                                                             f"etwas aus – beschreibt er die Umgebung, zeigt die Kamera sie nicht",
                          ursache="studio/planung._groesse(): ohne Aktion gilt die Grundregel 'halbnah'", szene=sid, einstellung=e["nr"], satz=beat["satz"])
                if e["ziel"] != "beide" and handelnde and e["ziel"] not in handelnde:
                    melde("kamera.ziel_handelt_nicht", "hinweis", f"Einstellung {e['nr']} zielt auf {e['ziel']}, in diesem Beat handelt aber {', '.join(sorted(handelnde))}",
                          szene=sid, einstellung=e["nr"], satz=beat["satz"])
        for e in sz["einstellungen"]:
            if (e["bild1"] - e["bild0"] + 1) / fps < 0.5:
                melde("regie.einstellung_kurz", "hinweis", f"Einstellung {e['nr']} dauert {(e['bild1'] - e['bild0'] + 1) / fps:.2f} s", szene=sid, einstellung=e["nr"])
    return out

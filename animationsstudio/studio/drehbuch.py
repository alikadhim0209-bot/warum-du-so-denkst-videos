"""Drehbuch als JSON (Auftrag 10): Format, Pruefung, Laden – Schritt 1 der Kette GESCHICHTE -> FERTIGES VIDEO. Ohne Blender lauffaehig.

Format "drehbuch/1":
{
  "format": "drehbuch/1", "titel": "...", "sprache": "de",
  "stil": "STYLE_002",                                     Pflicht: genau ein Stil aus studio/stile/ (studio/stilprofil.py)
  "figuren": {                                             Rollen -> Vorlagen aus der Bibliothek (studio/katalog.json)
      "kind": {"vorlage": "Erzaehler", "outfit": "klassik"},
      "krampus": {"monster": "Krampus", "variante": "augenringe_deutlich"}},
  "szenen": [{
      "id": "sz01", "ort": "winterhof_nacht", "lebendig": "voll", "wetter": null,
      "figuren": ["kind", "krampus"],
      "beats": [{                                          ein Beat = ein gesprochener Satz
          "text": "Der Krampus stampfte durch den Schnee.",
          "dauer_s": 2.4,                                  optional – sonst aus Sprechtempo des Stils
          "aktionen": [{"figur": "krampus", "art": "bewegen", "richtung": "links"},
                       {"figur": "kind", "art": "geste", "name": "AN_Ducken"}],
          "ausdruecke": {"kind": "angst", "krampus": "zorn"},
          "kamera": {"groesse": "halbnah", "ziel": "krampus"},     optional – sonst entscheidet studio/planung.py
          "ton": ["stampfen"],
          "begruendung": ["..."]}]}]                       optional – woher eine automatische Entscheidung kommt
}
Aktionsarten: gehen / rennen (Hauptfigur, richtung links|rechts), stehen, geste (Hauptfigur: AN_<Name>, Monster: Gestenname),
bewegen (Monster laeuft, richtung), erscheinen (Monster ist ab diesem Beat im Bild).

    pruefe(drehbuch, katalog)  -> Liste von Meldungen {"stufe": "fehler"|"warnung", "pfad": "szenen[0].beats[2].aktionen[0]", "text": ...}
    lade(pfad)                 -> Drehbuch (dict)
    katalog()                  -> Inhalt von studio/katalog.json (erzeugt in Blender: skripte/12_katalog_erzeugen.py)
"""
import json
import os

FORMAT = "drehbuch/1"
GROESSEN = ("totale", "halbtotale", "halbnah", "nah", "grossaufnahme")
AKTIONSARTEN = ("gehen", "rennen", "stehen", "geste", "bewegen", "erscheinen")
_HIER = os.path.dirname(os.path.abspath(__file__))


def katalog(pfad=None):
    with open(pfad or os.path.join(_HIER, "katalog.json"), encoding="utf-8") as f:
        return json.load(f)


def lade(pfad):
    with open(pfad, encoding="utf-8") as f:
        return json.load(f)


def pruefe(d, kat=None, stile=None):
    """Prueft ein Drehbuch gegen den Katalog der Bibliothek. Fehler = so nicht baubar; Warnung = baubar, aber vermutlich ungewollt."""
    kat = kat or katalog()
    m = []
    def melde(stufe, pfad, text):
        m.append({"stufe": stufe, "pfad": pfad, "text": text})
    if d.get("format") != FORMAT:
        melde("fehler", "format", f"Format '{d.get('format')}' – erwartet '{FORMAT}'")
    if stile is None:
        try:
            from . import stilprofil
        except ImportError:
            import stilprofil  # type: ignore
        stile = [k for k, _ in stilprofil.liste()]
    if d.get("stil") not in stile:
        melde("fehler", "stil", f"Stil '{d.get('stil')}' unbekannt – vorhanden: {', '.join(stile)}")
    rollen = d.get("figuren") or {}
    if not rollen:
        melde("fehler", "figuren", "keine Figuren")
    for rolle, f in rollen.items():
        if "monster" in f:
            mon = kat["monster"].get(f["monster"])
            if mon is None:
                melde("fehler", f"figuren.{rolle}", f"Monster '{f['monster']}' gibt es nicht – vorhanden: {', '.join(kat['monster'])}")
            elif f.get("variante") and f["variante"] not in mon["varianten"]:
                melde("fehler", f"figuren.{rolle}.variante", f"Variante '{f['variante']}' gibt es nicht – vorhanden: {', '.join(mon['varianten']) or 'keine'}")
        elif f.get("vorlage") == kat["hauptfigur"]["vorlage"]:
            if f.get("outfit") and f["outfit"] not in kat["hauptfigur"]["outfits"]:
                melde("fehler", f"figuren.{rolle}.outfit", f"Outfit '{f['outfit']}' gibt es nicht – vorhanden: {', '.join(kat['hauptfigur']['outfits'])}")
        else:
            melde("fehler", f"figuren.{rolle}", f"Vorlage '{f.get('vorlage')}' unbekannt (Hauptfigur: {kat['hauptfigur']['vorlage']} oder ein Monster)")
    szenen = d.get("szenen") or []
    if not szenen:
        melde("fehler", "szenen", "keine Szenen")
    ids = set()
    for i, s in enumerate(szenen):
        p = f"szenen[{i}]"
        if s.get("id") in ids:
            melde("fehler", f"{p}.id", f"Szenen-Kennung '{s.get('id')}' doppelt")
        ids.add(s.get("id"))
        if s.get("ort") not in kat["orte"]:
            melde("fehler", f"{p}.ort", f"Ort '{s.get('ort')}' gibt es nicht – vorhanden: {', '.join(kat['orte'])}")
        if s.get("lebendig", "voll") not in (False, True, "voll", "deutlich"):     # "deutlich" seit Auftrag 11 (studio/schauplatz.py)
            melde("fehler", f"{p}.lebendig", "lebendig muss false, true, \"voll\" oder \"deutlich\" sein")
        if s.get("wetter") not in (None,) + tuple(kat["wetter"]):
            melde("fehler", f"{p}.wetter", f"Wetter '{s.get('wetter')}' unbekannt – moeglich: {', '.join(kat['wetter'])}")
        figs = s.get("figuren") or []
        for r in figs:
            if r not in rollen:
                melde("fehler", f"{p}.figuren", f"Rolle '{r}' ist oben nicht angelegt")
        if sum(1 for r in figs if "monster" not in rollen.get(r, {"monster": 1})) > 1:
            melde("warnung", f"{p}.figuren", "mehr als eine Hauptfigur in einer Szene – die Planung stellt nur eine sicher ins Bild")
        beats = s.get("beats") or []
        if not beats:
            melde("fehler", f"{p}.beats", "Szene ohne Beats")
        for j, b in enumerate(beats):
            q = f"{p}.beats[{j}]"
            if not (b.get("text") or "").strip():
                melde("fehler", f"{q}.text", "Beat ohne Text")
            if "dauer_s" in b and not (0.4 <= float(b["dauer_s"]) <= 20):
                melde("warnung", f"{q}.dauer_s", f"ungewoehnliche Dauer {b['dauer_s']} s")
            for k, a in enumerate(b.get("aktionen") or []):
                r = f"{q}.aktionen[{k}]"
                rolle = a.get("figur")
                if rolle not in figs:
                    melde("fehler", r, f"Figur '{rolle}' ist in dieser Szene nicht dabei")
                    continue
                art = a.get("art")
                if art not in AKTIONSARTEN:
                    melde("fehler", r, f"Aktionsart '{art}' unbekannt – moeglich: {', '.join(AKTIONSARTEN)}")
                    continue
                ist_monster = "monster" in rollen[rolle]
                if art == "geste":
                    erlaubt = kat["monster"][rollen[rolle]["monster"]]["gesten"] if ist_monster else kat["hauptfigur"]["aktionen"]
                    if a.get("name") not in erlaubt:
                        melde("fehler", r, f"Geste '{a.get('name')}' gibt es fuer {rolle} nicht – vorhanden: {', '.join(erlaubt)}")
                if art in ("gehen", "rennen") and ist_monster:
                    melde("fehler", r, "Monster laufen mit 'bewegen', nicht mit 'gehen'/'rennen'")
                if art in ("bewegen", "erscheinen") and not ist_monster:
                    melde("fehler", r, f"'{art}' gibt es nur fuer Monster")
            for rolle, ausdruck in (b.get("ausdruecke") or {}).items():
                if rolle not in figs:
                    melde("fehler", f"{q}.ausdruecke.{rolle}", f"Figur '{rolle}' ist in dieser Szene nicht dabei")
                    continue
                erlaubt = (kat["monster"][rollen[rolle]["monster"]]["mimik"] + ["neutral"]) if "monster" in rollen[rolle] else kat["hauptfigur"]["ausdruecke"]
                if ausdruck not in erlaubt:
                    melde("fehler", f"{q}.ausdruecke.{rolle}", f"Ausdruck '{ausdruck}' gibt es fuer {rolle} nicht – vorhanden: {', '.join(erlaubt)}")
            kam = b.get("kamera")
            if kam:
                if kam.get("groesse") not in GROESSEN:
                    melde("fehler", f"{q}.kamera.groesse", f"Einstellungsgroesse '{kam.get('groesse')}' unbekannt – moeglich: {', '.join(GROESSEN)}")
                if kam.get("ziel") not in figs + ["beide"]:
                    melde("fehler", f"{q}.kamera.ziel", f"Kameraziel '{kam.get('ziel')}' ist keine Figur dieser Szene")
            for t in b.get("ton") or []:
                if t not in kat["effekte"]:
                    melde("warnung", f"{q}.ton", f"Effekt '{t}' gibt es (noch) nicht – wird uebergangen")
    return m

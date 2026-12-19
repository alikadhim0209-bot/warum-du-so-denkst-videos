"""figur_rc.generator - NEUE Figuren im Stil der sechs Originale aus der Stil-Bibel (stil.json).

    from studio.figur_rc import neue_figur                 # nur in Blender (braucht bpy zum Bauen)
    fig = neue_figur("bankier", palette="bordeaux_creme", kleidung="blazer", kopfform_seed=7)
    spec = generator.spec_bauen("koechin", seed=3)          # NUR Spec (reines Python, ohne Blender): dict fuer koerper.bauen

Parameter
  rolle         eine der ROLLEN (bankier, koechin, mechaniker, forscherin, kapitaen, detektiv, gaertner, kellner, schmied, pilotin,
                oma, sheriff, cowboy, gauner, reisender, wachmann, koenig ...) oder 'zufall'
  palette       Name aus stil.json['paletten'] ODER dict(haupt, zweit, akzent, metall, hut, hut_band, haare[, haut]) ODER None (passend zur Rolle, per seed)
  kleidung      Name eines Bausteins/Satzes (KLEIDUNGSSAETZE) ODER Liste von dict(typ=...)/Namen ODER None (Rolle)
  kopfform_seed int: bestimmt Ei/Wangen/Kinn/Wellen des organischen Kopfs (gleicher Seed = gleicher Kopf)
  seed          int: alles Uebrige (Proportionen, Hautbasis, Frisur, Hut, Gesicht); id = '<rolle>_<seed>'
  hut / haare / fest / haut / mimik / ueber  einzeln ueberschreibbar
Regeln stehen in STIL_BIBEL.md. Alles hier liest nur stil.json + die vorhandenen Bausteine; die alten Module bleiben unveraendert.
"""
import json
import random
import zlib
from pathlib import Path

STIL = json.load(open(Path(__file__).with_name("stil.json"), encoding="utf-8"))
PALETTEN = STIL["paletten"]
HAUT_BASEN = STIL["haut"]["basen"]
HAARFARBEN = STIL["haare"]["farben"]
PR = STIL["proportionen"]

# --------------------------------------------------------------------------------------------- Kleidungssaetze
# jede Funktion: (pal, F) -> (rumpf_farbe, [kleidungs-dicts]); F = Maße der Figur
def _ks_blazer(p, F):
    return p["haupt"], [dict(typ="blazer", farbe=p["haupt"], hemd="#F4F1EA", krawatte=p["zweit"], knopf=p["akzent"]), dict(typ="band", farbe=p["akzent"], von=0.035, hoehe=0.03)]

def _ks_kittel(p, F):
    return p["haupt"], [dict(typ="kittel", farbe=p["haupt"], stifte=(p["zweit"], p["akzent"], p["zweit"]), knopf=p["metall"], hemd="#9CC4E8")]

def _ks_overall(p, F):
    return p["haupt"], [dict(typ="overall", farbe=p["haupt"], gurt=p["zweit"], niete=p["metall"], hemd=p["akzent"])]

def _ks_schuerze(p, F):
    return p["zweit"] if False else p["haupt"], [dict(typ="schuerze", farbe=p["zweit"], band=p["akzent"], naht=p["akzent"]),
                                                 dict(typ="knoepfe", farbe=p["metall"], anzahl=2, ab=0.05, bis=0.09)]

def _ks_mantel(p, F):
    return p["haupt"], [dict(typ="mantel", farbe=p["haupt"], innen=p["zweit"], knopf=p["metall"], guertel=p["akzent"], laenge=0.40, weite=0.25)]

def _ks_weste(p, F):          # wie Eddie: Jacke + Hemd-Streifen + Knoepfe + Gurt + Schnalle
    return p["haupt"], [dict(typ="hemd_streifen", farbe=p["zweit"], breite=0.20, unten=0.06, ringe=12), dict(typ="jackenkante", farbe=p["akzent"], breite=0.20, unten=0.06),
                        dict(typ="band", farbe=p["akzent"], von=0.03, hoehe=0.055), dict(typ="schnalle"), dict(typ="falten", farbe=p["haupt"], anzahl=5, seed=3)]

def _ks_western(p, F):        # wie Herausforderer: Nieten, Knoepfe, Patronengurt
    return p["haupt"], [dict(typ="nieten", farbe=p["zweit"], reihe=0.075, breite=0.14, anzahl=8), dict(typ="knoepfe", farbe=p["zweit"], anzahl=3, ab=0.15, bis=0.27),
                        dict(typ="band", farbe=p["akzent"], von=0.03, hoehe=0.055), dict(typ="schnalle"), dict(typ="falten", farbe=p["haupt"], anzahl=5, seed=4)]

def _ks_wildleder(p, F):      # wie Eddie: Fransenjacke
    return p["haupt"], [dict(typ="hemd_streifen", farbe=p["zweit"], breite=0.21, unten=0.06, ringe=12), dict(typ="jackenkante", farbe=p["akzent"], breite=0.21, unten=0.06),
                        dict(typ="fransen", farbe=p["haupt"], breite=0.20, anzahl=11, laenge=0.07), dict(typ="band", farbe="#2E2016", von=0.03, hoehe=0.06), dict(typ="schnalle")]

def _ks_uniform(p, F):
    return p["haupt"], [dict(typ="knoepfe", farbe=p["metall"], anzahl=4, ab=0.12, bis=0.32), dict(typ="band", farbe=p["akzent"], von=0.03, hoehe=0.05),
                        dict(typ="krawatte", farbe=p["zweit"], streifen=None, laenge=0.22), dict(typ="falten", farbe=p["haupt"], anzahl=5, seed=5)]

def _ks_rollkragen(p, F):
    return p["haupt"], [dict(typ="rollkragen", farbe=p["haupt"]), dict(typ="gurte", farbe=p["zweit"], x=0.10, breite=0.016), dict(typ="falten", farbe=p["haupt"], anzahl=6, seed=6)]

def _ks_kleid(p, F):
    return p["haupt"], [dict(typ="rock", farbe=p["haupt"], laenge=0.36, weite=0.27, saum=p["zweit"]), dict(typ="band", farbe=p["zweit"], von=0.05, hoehe=0.04),
                        dict(typ="knoepfe", farbe=p["metall"], anzahl=3, ab=0.08, bis=0.22), dict(typ="falten", farbe=p["haupt"], anzahl=4, seed=7)]

KLEIDUNGSSAETZE = dict(blazer=_ks_blazer, kittel=_ks_kittel, overall=_ks_overall, schuerze=_ks_schuerze, mantel=_ks_mantel, weste=_ks_weste,
                       western=_ks_western, wildleder=_ks_wildleder, uniform=_ks_uniform, rollkragen=_ks_rollkragen, kleid=_ks_kleid)

# --------------------------------------------------------------------------------------------- Rollen
# paletten: passende Palettennamen; kleidung: Saetze; hut: (typ,...) oder None; haare: Typen; fest: Merkmal-Listen
ROLLEN = dict(
    bankier=dict(paletten=["bordeaux_creme", "uniform_blau", "buero_gelb", "violett_gelb"], kleidung=["blazer"], hut=[("melone",), None], haare=["schale", "kappe"], fest=[["schnurrbart_duenn"], ["brille"], []], mimik="ernst"),
    koechin=dict(paletten=["rosa_kleid", "ocker_schmied", "kittel_weiss"], kleidung=["schuerze"], hut=[("schlafmuetze",), None], haare=["dutt", "tolle"], fest=[["sommersprossen"], []], mimik="grinsen"),
    mechaniker=dict(paletten=["overall_orange", "himmelblau", "gruene_weste"], kleidung=["overall"], hut=[("basecap",), None], haare=["schale", "igel", "tolle"], fest=[["stoppeln"], ["schnurrbart"], []], mimik="stur"),
    forscherin=dict(paletten=["kittel_weiss", "tuerkis_kuehl"], kleidung=["kittel"], hut=[None], haare=["dutt", "schale", "tolle"], fest=[["brille"], ["brille", "sommersprossen"]], mimik="staunen"),
    kapitaen=dict(paletten=["uniform_blau", "smaragd_senf"], kleidung=["mantel", "uniform"], hut=[("polizei",)], haare=["schale"], fest=[["schnurrbart", "spitzbart"], ["schnurrbart"]], mimik="ernst"),
    detektiv=dict(paletten=["bordeaux_creme", "wildleder", "ocker_schmied"], kleidung=["mantel"], hut=[("melone",), ("breit_flach",)], haare=["schale"], fest=[["schnurrbart_duenn"], ["schnurrbart"]], mimik="stur"),
    gaertner=dict(paletten=["gruene_weste", "ocker_schmied", "smaragd_senf"], kleidung=["overall", "weste"], hut=[("breit_flach",), ("cowboy",)], haare=["schale", "kappe"], fest=[["stoppeln"], ["schnurrbart"]], mimik="ruhe"),
    kellner=dict(paletten=["bordeaux_creme", "uniform_blau", "kittel_weiss"], kleidung=["weste", "blazer"], hut=[None], haare=["schale", "tolle"], fest=[["schnurrbart_duenn"], []], mimik="ruhe"),
    schmied=dict(paletten=["ocker_schmied", "wildleder"], kleidung=["schuerze"], hut=[("schlafmuetze",)], haare=["schale"], fest=[["schnurrbart", "spitzbart"], ["schnurrbart"]], mimik="stur"),
    pilotin=dict(paletten=["himmelblau", "lila_modern", "overall_orange"], kleidung=["rollkragen", "blazer"], hut=[("basecap",), None], haare=["dutt", "tolle", "kappe"], fest=[[], ["sommersprossen"]], mimik="cool"),
    oma=dict(paletten=["rosa_kleid", "lila_modern", "tuerkis_kuehl"], kleidung=["kleid"], hut=[None], haare=["dutt"], fest=[["brille"], ["brille", "falten"]], mimik="ruhe"),
    sheriff=dict(paletten=["wildleder", "uniform_blau", "western_rot"], kleidung=["wildleder", "weste"], hut=[("cowboy",), ("breit_flach",)], haare=["schale"], fest=[["schnurrbart"], ["stoppeln", "schnurrbart"]], mimik="stur"),
    cowboy=dict(paletten=["western_rot", "violett_gelb", "wildleder"], kleidung=["western", "weste"], hut=[("breit_flach",), ("cowboy",)], haare=["schale", "kappe"], fest=[["stoppeln", "narbe"], ["schnurrbart_duenn"]], mimik="grinsen"),
    gauner=dict(paletten=["violett_gelb", "western_rot", "smaragd_senf"], kleidung=["western", "weste"], hut=[("breit_flach",), ("melone",)], haare=["schale"], fest=[["stoppeln", "pflaster"], ["narbe"]], mimik="frech"),
    reisender=dict(paletten=["lila_modern", "himmelblau", "gruene_weste", "overall_orange"], kleidung=["rollkragen", "blazer"], hut=[("basecap",), None], haare=["igel", "tolle", "schale"], fest=[[], ["brille"]], mimik="ruhe"),
    wachmann=dict(paletten=["uniform_blau", "smaragd_senf"], kleidung=["uniform"], hut=[("polizei",), ("basecap",)], haare=["schale"], fest=[["schnurrbart"], []], mimik="stur"),
    koenig=dict(paletten=["koenig_gold", "tuerkis_kuehl"], kleidung=["mantel"], hut=[("krone",)], haare=["schale"], fest=[["schnurrbart_duenn", "spitzbart"], ["schnurrbart", "spitzbart"]], mimik="stur"),
)


def _pal(name_oder_dict, rnd, rolle):
    if isinstance(name_oder_dict, dict):
        base = dict(PALETTEN["western_rot"])
        base.update(name_oder_dict)
        return base
    if name_oder_dict is None:
        name_oder_dict = rnd.choice(ROLLEN[rolle]["paletten"])
    return dict(PALETTEN[name_oder_dict]), name_oder_dict


def spec_bauen(rolle="zufall", palette=None, kleidung=None, kopfform_seed=None, seed=None, id=None, **ueber):
    """Reines Python: baut ein Spec-dict fuer koerper.bauen() aus Rolle + Palette + Kleidung + Seeds. Siehe Modul-Doku."""
    seed = random.randrange(1, 10**6) if seed is None else int(seed)
    rnd = random.Random(zlib.crc32(f"{rolle}|{seed}".encode()))
    if rolle == "zufall":
        rolle = rnd.choice(list(ROLLEN))
    R = ROLLEN[rolle]
    if isinstance(palette, dict):
        pal, pname = _pal(palette, rnd, rolle), "eigene"
    else:
        pal, pname = _pal(palette, rnd, rolle)
    cid = id or f"{rolle}_{seed}"
    kopfform_seed = seed if kopfform_seed is None else kopfform_seed
    # ---- Proportionen (Bibel-Bereiche)
    kopf_r = round(rnd.uniform(*PR["kopf_radius_m"]), 3)
    rb = round(rnd.uniform(*PR["rumpf_radius_unten_m"]), 3)
    F = dict(id=cid, name=f"{rolle} ({pname})", kopf_r=kopf_r, rumpf_h=round(rnd.uniform(*PR["rumpf_hoehe_m"]), 3), rumpf_rb=rb,
             rumpf_rt=round(rb * rnd.uniform(0.86, 0.92), 3), bein=round(rnd.uniform(0.88, 1.04), 2))
    F["kopf_x"] = round(rnd.uniform(1.0, 1.07), 3)
    F["kopf_z"] = round(rnd.uniform(0.98, 1.05), 3)
    F["face"] = dict(augen_x=round(rnd.uniform(0.30, 0.38), 3), augen_y=round(rnd.uniform(0.07, 0.13), 3), augen_r=round(rnd.uniform(0.165, 0.205), 3),
                     brauen_y=round(rnd.uniform(0.36, 0.43), 3), mund_y=round(rnd.uniform(-0.52, -0.44), 3))
    F["hand"] = dict(stil="haut", groesse=round(rnd.uniform(0.78, 0.95), 2))
    F["haut"] = ueber.pop("haut", None) or pal.get("haut") or HAUT_BASEN[rnd.choice(["creme_weiss", "elfenbein", "pfirsich_hell", "rosa_hell", "sand", "kuehl_weiss", "elfenbein"])]
    # ---- Kopfform (organisch, je Seed)
    kr = random.Random(zlib.crc32(f"kopf|{kopfform_seed}".encode()))
    P = STIL["kopfform"]["parameter"]
    F["kopf_form"] = dict(seed_text=f"{rolle}#{kopfform_seed}", ei=round(kr.uniform(*P["ei"]), 4), wangen=round(kr.uniform(*P["wangen"]), 4),
                          lappen=round(kr.uniform(0.8, 1.6), 3), kinn=round(kr.uniform(*P["kinn_flach"]), 4))
    F["kopf_organisch"] = round(kr.uniform(1.2, 1.8), 2)
    # ---- Kleidung
    k = kleidung if kleidung is not None else rnd.choice(R["kleidung"])
    if isinstance(k, str):
        rumpf, teile = KLEIDUNGSSAETZE[k](pal, F)
    elif isinstance(k, (list, tuple)):
        rumpf, teile = pal["haupt"], [dict(t) if isinstance(t, dict) else dict(typ=t) for t in k]
    else:
        raise ValueError("kleidung: Name, Liste oder None")
    F["rumpf_farbe"], F["kleidung"] = rumpf, teile
    # ---- Kopf: Haare, Hut, Gesicht
    hut = ueber.pop("hut", "auto")
    if hut == "auto":
        h = rnd.choice(R["hut"])
        hut = dict(typ=h[0], farbe=pal["hut"], band=pal["hut_band"], kippen=(round(rnd.uniform(-4, 4), 1), round(rnd.uniform(-5, 5), 1))) if h else None
    haare = ueber.pop("haare", "auto")
    if haare == "auto":
        t = rnd.choice(R["haare"])
        haare = dict(typ=t, farbe=pal["haare"]) if t != "glatze" else None
        if haare and hut and t in ("dutt", "tolle", "igel") and hut["typ"] in ("cowboy", "breit_flach", "melone", "polizei", "schlafmuetze"):
            haare["typ"] = "schale"
    F["hut"], F["haare"] = hut, haare
    fest = ueber.pop("fest", None)
    F["fest"] = list(fest if fest is not None else rnd.choice(R["fest"]))
    F["bart_farbe"] = pal["haare"]
    F["start_mimik"] = ueber.pop("mimik", R["mimik"])
    F["kleid_eps"] = 0.006                       # Kleidungsflaechen 6 mm vor dem Rumpf (sonst Z-Fighting-Flecken)
    F["kopfform_seed"], F["rolle"], F["palette"] = kopfform_seed, rolle, pname
    F.update(ueber)
    return F


def neue_figur(rolle="zufall", palette=None, kleidung=None, kopfform_seed=None, seed=None, variante="D", **kw):
    """Baut die Figur in Blender (nach licht.anwenden). variante 'D' = Figur mit Revers/gebogenen Aermchen (varianten.bauen_figur), None = koerper.bauen."""
    from . import kleidung_neu  # noqa: F401  (registriert die neuen Bausteine)
    from . import koerper
    spec = spec_bauen(rolle, palette, kleidung, kopfform_seed, seed, **kw)
    if variante:
        from . import varianten as va
        P = va._v(variante)
        fig = koerper.bauen(spec)
        fig.variante = P
        eigene = {"blazer", "kittel", "mantel", "hemd_streifen", "overall", "schuerze", "rollkragen", "rock"}      # haben schon Revers/Kragen
        if P["kragen"] and not any(t["typ"] in eigene for t in spec["kleidung"]):
            va.revers(fig)
        if P["arme"]:
            va.strichaermchen(fig)
    else:
        fig = koerper.bauen(spec)
    fig.spec = spec
    return fig

"""figur_rc.figuren - fertige Figurbeschreibungen (Specs) der Original-Videos. Siehe FIGURENLISTE.md.
    from studio.figur_rc import figuren, koerper
    eddie = koerper.bauen(figuren.EDDIE)
"""
HERAUSFORDERER = dict(
    id="herausforderer", name="Herausforderer",
    kopf_r=0.27, rumpf_h=0.50, rumpf_rb=0.200, rumpf_rt=0.180, bein=0.98,
    rumpf_farbe="#E3372E", haut="#FBF3E4",
    hut=dict(typ="breit_flach", farbe="#1D1D24", band="#E2B13C", kippen=(0, 0)),
    hand=dict(stil="haut", groesse=0.95),
    fest=[("stoppeln", dict(farbe="#C9A268", anzahl=26)), "narbe", "pflaster", "schnurrbart_duenn"],
    bart_farbe="#2A2018",
    kleidung=[dict(typ="nieten", farbe="#F3D36B", reihe=0.075, breite=0.14, anzahl=8),
              dict(typ="knoepfe", farbe="#F3D36B", anzahl=3, ab=0.15, bis=0.27),
              dict(typ="patronen", von=0.0, hoehe=0.075, anzahl=9, breite=0.12),
              dict(typ="gurte", x=0.085),
              dict(typ="schnalle"),
              dict(typ="holster", seite="R", revolver_griff="#2A1C16", muster="#8A6A3A")],
    start_mimik="grinsen",
)
EDDIE = dict(
    id="eddie", name="Eddie",
    kopf_r=0.26, rumpf_h=0.53, rumpf_rb=0.228, rumpf_rt=0.200, bein=1.00,
    rumpf_farbe="#8B5A33", haut="#FBF3E4",
    hut=dict(typ="cowboy", farbe="#F3E8C6", band="#B58A4E", kippen=(0, 0)),
    hand=dict(stil="haut", groesse=0.78),
    zubehoer=["strohhalm"],
    fest=["schnurrbart"],
    bart_farbe="#2E2218",
    face=dict(mund_y=-0.50),
    kleidung=[dict(typ="hemd_streifen", farbe="#35BFAE", breite=0.21, unten=0.06),
              dict(typ="jackenkante", farbe="#E8A24A", breite=0.21, unten=0.06),
              dict(typ="fransen", farbe="#7A4E2A", breite=0.20, anzahl=11, laenge=0.07),
              dict(typ="band", farbe="#2E2016", von=0.03, hoehe=0.060),
              dict(typ="schnalle"),
              dict(typ="holster", seite="R")],
    start_mimik="stur",
)


# ============================================================================ zahlen02 (Desert State Bank, Lotterie-Hochhaus)
KASSIERER = dict(
    id="kassierer", name="Kassierer (Mann im gelben Sakko)", kopf_r=0.27, rumpf_h=0.50, rumpf_rb=0.215, rumpf_rt=0.185, bein=0.95,
    rumpf_farbe="#EBA524", haare=dict(typ="schale", farbe="#3A2216"), fest=["falten"], start_mimik="ruhe",
    kleidung=[dict(typ="krawatte", farbe="#7A3A22", streifen="#C98A52"), dict(typ="taschen")],
)
POLIZIST = dict(
    id="polizist", name="Polizist", kopf_r=0.26, rumpf_h=0.50, rumpf_rb=0.20, rumpf_rt=0.18, bein=1.05,
    rumpf_farbe="#26397A", hut=dict(typ="polizei", farbe="#1E2C5E", band="#14183A"), fest=["schnurrbart_duenn"],
    kleidung=[dict(typ="knoepfe", farbe="#E8C050", anzahl=3, ab=0.12, bis=0.30), dict(typ="band", farbe="#14183A", von=0.03, hoehe=0.05)],
)
PRUEFERIN = dict(
    id="prueferin", name="Pruefer (Frau mit Dutt und runder Brille)", kopf_r=0.26, rumpf_h=0.48, rumpf_rb=0.20, rumpf_rt=0.175, bein=0.95,
    rumpf_farbe="#6A3FB0", haare=dict(typ="dutt", farbe="#9A4A2A"), fest=["brille"],
    kleidung=[dict(typ="krawatte", farbe="#E8B93C", streifen=None, laenge=0.22)],
)
GEFANGENER = dict(id="gefangener", name="Gefangener (orange)", kopf_r=0.25, rumpf_h=0.46, rumpf_rb=0.19, rumpf_rt=0.17, bein=0.95,
                  rumpf_farbe="#EE7A2A", haare=dict(typ="schale", farbe="#2A1A12", hoehe=0.30))

# ============================================================================ speer02 (zwei Koenigreiche, Schmied)
KOENIG_ROT = dict(
    id="koenig_rot", name="Roter Koenig", kopf_r=0.26, rumpf_h=0.50, rumpf_rb=0.20, rumpf_rt=0.17, bein=1.00, rumpf_farbe="#C8312B",
    hut=dict(typ="krone", farbe="#E8B830", band="#D8362B"), fest=["schnurrbart_duenn", "spitzbart"], bart_farbe="#2A1A12",
    kleidung=[dict(typ="rock", farbe="#C8312B", laenge=0.55, weite=0.30, saum="#E8C060"), dict(typ="band", farbe="#E8B830", von=0.02, hoehe=0.04)],
    start_mimik="stur",
)
KOENIG_TUERKIS = dict(
    id="koenig_tuerkis", name="Tuerkiser Koenig", kopf_r=0.26, rumpf_h=0.50, rumpf_rb=0.20, rumpf_rt=0.18, bein=1.00, rumpf_farbe="#1F8C93",
    hut=dict(typ="krone", farbe="#CBD3DE", band="#3A6FD0"), fest=[("vollbart", dict(farbe="#F2F2F4"))],
    kleidung=[dict(typ="umhang", farbe="#1D7F8A", laenge=0.9)], start_mimik="stur",
)
SCHMIED = dict(
    id="schmied", name="Schmied (Schlafmuetze, Schnurrbart + Kinnbart)", kopf_r=0.27, rumpf_h=0.48, rumpf_rb=0.21, rumpf_rt=0.19, bein=0.90,
    rumpf_farbe="#C98A2E", hut=dict(typ="schlafmuetze", farbe="#E8E4D8", band="#5A8AD0"), fest=["schnurrbart", "spitzbart"], bart_farbe="#2A1A12",
    kleidung=[dict(typ="knoepfe", farbe="#7A4E1E", anzahl=3, ab=0.15, bis=0.32), dict(typ="band", farbe="#5A3A1E", von=0.04, hoehe=0.06)],
)

# ============================================================================ teleport02 (New York <-> Tokyo)
REISENDER = dict(
    id="reisender", name="Reisender (lila Shirt, Spitzfrisur)", kopf_r=0.26, rumpf_h=0.46, rumpf_rb=0.185, rumpf_rt=0.165, bein=1.00,
    rumpf_farbe="#6B3FB4", haare=dict(typ="igel", farbe="#4A2E1E"), start_mimik="ruhe",
)
BLAUE_KAPPE = dict(id="blaue_kappe", name="Mann mit blauer Kappe", kopf_r=0.25, rumpf_h=0.46, rumpf_rb=0.19, rumpf_rt=0.17, bein=0.95,
                   rumpf_farbe="#3E9A4A", hut=dict(typ="basecap", farbe="#2F5FD0"))
GELBE_KAPPE = dict(id="gelbe_kappe", name="Mann mit gelber Kappe", kopf_r=0.25, rumpf_h=0.46, rumpf_rb=0.19, rumpf_rt=0.17, bein=0.95,
                   rumpf_farbe="#5A8AD0", hut=dict(typ="basecap", farbe="#F2C230"))
OMA = dict(id="oma", name="Oma (rosa Kleid, grauer Dutt)", kopf_r=0.26, rumpf_h=0.46, rumpf_rb=0.20, rumpf_rt=0.18, bein=0.90, rumpf_farbe="#EC8A9A",
           haare=dict(typ="dutt", farbe="#B8B8C4"), fest=["brille", "falten"], kleidung=[dict(typ="rock", farbe="#EC8A9A", laenge=0.35, weite=0.27, saum="#F4E8E0")])
KOLLEGE = dict(id="kollege", name="Kollege (orange Hemd)", kopf_r=0.25, rumpf_h=0.46, rumpf_rb=0.19, rumpf_rt=0.17, bein=0.95, rumpf_farbe="#F0902E",
               haare=dict(typ="schale", farbe="#2A1A12", hoehe=0.30))

# ============================================================================ rubbel02 (Vault-Buster-Lotterie)
ANGESTELLTER = dict(
    id="angestellter", name="Angestellter (gelbe Jacke, Ausweisband)", kopf_r=0.27, rumpf_h=0.50, rumpf_rb=0.21, rumpf_rt=0.185, bein=1.00,
    rumpf_farbe="#EBA524", haare=dict(typ="tolle", farbe="#9A4A2A", hoehe=0.34),
    kleidung=[dict(typ="krawatte", farbe="#2A4AA0", streifen="#E8B93C"), dict(typ="gurte", farbe="#D8362B", x=0.06, breite=0.012)],
)
HOTLINE = dict(
    id="hotline", name="Mann am Hotline-Telefon (Kopfhoerer, Schnurrbart)", kopf_r=0.27, rumpf_h=0.48, rumpf_rb=0.21, rumpf_rt=0.185, bein=0.80,
    rumpf_farbe="#1B2A66", hut=dict(typ="kopfhoerer", farbe="#1F2A5A", band="#2A4AA0"), haare=dict(typ="schale", farbe="#15151C", hoehe=0.45),
    fest=["schnurrbart"], bart_farbe="#15151C", kleidung=[dict(typ="krawatte", farbe="#E8B93C", streifen=None)],
)
KASSIERERIN = dict(id="kassiererin", name="Kassiererin (orange, Dutt)", kopf_r=0.25, rumpf_h=0.46, rumpf_rb=0.20, rumpf_rt=0.18, bein=0.95,
                   rumpf_farbe="#EE642A", haare=dict(typ="dutt", farbe="#6A3A24"))

# ============================================================================ zeitlupe02 (Freefall-Turm, Chrono-2)
WISSENSCHAFTLER = dict(
    id="wissenschaftler", name="Wissenschaftler (weisser Kittel, Brille)", kopf_r=0.26, rumpf_h=0.52, rumpf_rb=0.20, rumpf_rt=0.175, bein=1.00,
    rumpf_farbe="#F4F4F8", haare=dict(typ="schale", farbe="#2A1A12", hoehe=0.34), fest=["brille"],
    kleidung=[dict(typ="taschen"), dict(typ="knoepfe", farbe="#B8C0D0", anzahl=3, ab=0.15, bis=0.34)],
)
TESTER = dict(
    id="tester", name="Testperson (orange Weste, rote Kappe)", kopf_r=0.26, rumpf_h=0.46, rumpf_rb=0.19, rumpf_rt=0.17, bein=1.00,
    rumpf_farbe="#F08A2A", hut=dict(typ="basecap", farbe="#D8362B"), fest=["brille"],
    kleidung=[dict(typ="gurte", farbe="#2A4AA0", x=0.10, breite=0.02), dict(typ="knoepfe", farbe="#E8E8F0", anzahl=3, ab=0.18, bis=0.32)],
)
SELBSTHILFE = dict(id="selbsthilfe", name="Mitglied Crash Survivors (lila/blau)", kopf_r=0.25, rumpf_h=0.46, rumpf_rb=0.19, rumpf_rt=0.17, bein=0.90,
                   rumpf_farbe="#6A58C8", haare=dict(typ="tolle", farbe="#6A3A24"))

ALLE = {k.lower(): v for k, v in dict(globals()).items() if isinstance(v, dict) and "id" in v and "kopf_r" in v}

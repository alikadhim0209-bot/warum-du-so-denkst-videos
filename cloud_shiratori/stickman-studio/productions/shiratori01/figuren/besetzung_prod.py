# -*- coding: utf-8 -*-
"""shiratori01 – Besetzung (Alis Kit, Look 3D-PLASTISCH, Farben wie meer01 v4: kräftig, eher dunkel; Haare dunkel).
NEU = {"name": (dict(<FigurMe-Argumente>), hoehe_m, seed)}"""
UNI_BL = dict(f="#1e2c48", dunkel="#121c30", guertel="#15110e", knopf="#d4b259", riemen=False, taschen=True)
NEU = {
    # Hauptfigur: orange Häftlingskleidung, Vollbart, kurze schwarze Haare (Vorlage: Bart, Orange)
    "shiratori": (dict(haar="dunkel", haarfarbe=("#160e0c", "#382620"), bart=True, vollbart=True, bartfarbe="#1a1210", falten=1,
                       kleid=("uniform", dict(f="#b8560e", dunkel="#803a06", guertel="#302016", knopf="#c8a050", riemen=False, taschen=False)),
                       aermel=("#b8560e", "#803a06"), beinfarbe="#b8560e", schuhe="#302016"), 1.68, 301),
    # Abashiri: eiserne Hand-/Fußfesseln (14 kg) kommen als 3D-Gegenstand am Hand-/Fußknochen (siehe STECKBRIEF), Sprite gleich
    "shiratori_fesseln": (dict(haar="dunkel", haarfarbe=("#160e0c", "#382620"), bart=True, vollbart=True, bartfarbe="#1a1210", falten=2,
                               kleid=("uniform", dict(f="#a04c0e", dunkel="#703205", guertel="#302016", knopf="#c8a050", riemen=False, taschen=False)),
                               aermel=("#a04c0e", "#703205"), beinfarbe="#a04c0e", schuhe="#302016"), 1.68, 302),
    "waerter": (dict(haar="schiffchen", haarfarbe=("#160e0c", "#382620"), bart=True, bartfarbe="#1a1210",
                     kleid=("uniform", UNI_BL), aermel=("#1e2c48", "#121c30"), beinfarbe="#182236", schuhe="#15110e"), 1.74, 303),
    "kobayashi": (dict(haar="kurz", haarfarbe=("#76727e", "#aca8b4"), brille=True, brillenfarbe="#2a2630", falten=2,
                       kleid=("uniform", dict(f="#2c6a3a", dunkel="#1c4626", guertel="#15110e", knopf="#d4b259", riemen=False, taschen=True)),
                       aermel=("#2c6a3a", "#1c4626"), beinfarbe="#1c4626", schuhe="#15110e"), 1.70, 304),
    "polizist": (dict(haar="schiffchen", haarfarbe=("#2e160c", "#5e3620"), bart=True, bartfarbe="#2e160c",
                      kleid=("uniform", dict(f="#243a68", dunkel="#16244a", guertel="#15110e", knopf="#e8e0c8", riemen=True, taschen=True)),
                      aermel=("#243a68", "#16244a"), beinfarbe="#16244a", schuhe="#15110e"), 1.76, 305),
    "bauer": (dict(haar="kappe", kappe=("#c48a08", "#8a5e00"), abzeichen="#8a5e00", haarfarbe=("#76727e", "#aca8b4"), stoppel=True, falten=2,
                   kleid=("pulli", dict(f="#2458b0", dunkel="#163a7c", hose="#4a3424", kragen="#e8e0d0")), aermel=("#2458b0", "#163a7c"), beinfarbe="#4a3424", schuhe="#302016"), 1.66, 306),
    "aufseher": (dict(haar="schiffchen", haarfarbe=("#160e0c", "#382620"), bart=True, bartfarbe="#160e0c",
                      kleid=("uniform", dict(f="#2c2630", dunkel="#1a1620", guertel="#0e0a08", knopf="#9a9aa4", riemen=True, taschen=False)),
                      aermel=("#2c2630", "#1a1620"), beinfarbe="#1a1620", schuhe="#0e0a08"), 1.80, 307),
    "tante": (dict(haar="zopf_schulter", haarfarbe=("#2e160c", "#5e3620"), rouge=True, falten=1,
                   kleid=("kleid", dict(f="#6a3aa0", dunkel="#48246e", laenge=1150, weit=70, guertel="#e8e0d0")), aermel=("#6a3aa0", "#48246e"), beinfarbe="#4a3424", schuhe="#302016"), 1.58, 308),
    "frau": (dict(haar="lang_wellig", haarfarbe=("#160e0c", "#382620"), haarlaenge=780, rouge=True,
                  kleid=("bluse_rock", dict(f="#c8362c", dunkel="#8e2018", rock="#2c2630", rock_d="#1a1620")), aermel=("#c8362c", "#8e2018"), beinfarbe="#302016", schuhe="#302016"), 1.60, 309),
    "kaufmannssohn": (dict(haar="dunkel2", haarfarbe=("#2e160c", "#5e3620"),
                           kleid=("pulli", dict(f="#e8e0d0", dunkel="#bdb29c", hose="#302016", kragen="#2e5a88")), aermel=("#e8e0d0", "#bdb29c"), beinfarbe="#302016", schuhe="#302016"), 1.74, 310),
    "doerfler": (dict(haar="meliert", haarfarbe=("#76727e", "#aca8b4"), stoppel=True, falten=2,
                      kleid=("pulli", dict(f="#4a6a3a", dunkel="#2e4626", hose="#4a3424", kragen="#c8bca0")), aermel=("#4a6a3a", "#2e4626"), beinfarbe="#4a3424", schuhe="#302016"), 1.68, 311),
    "komplize": (dict(haar="wild", kleid=("tshirt", dict(hemd="#1e2230", hemd_d="#12141c", hose="#14161e", hose_d="#0c0e14")), aermel=("#1e2230", "#12141c"), beinfarbe="#14161e", schuhe="#0e0a08"), 1.72, 312),
    "richter": (dict(haar="kurz", haarfarbe=("#76727e", "#aca8b4"), brille=True, brillenfarbe="#2a2630", falten=2,
                     kleid=("anzug", dict(f="#16161b", dunkel="#0c0c10", hemd="#e8e4da", krawatte="#8e2018", hose="#16161b")), aermel=("#16161b", "#0c0c10"), beinfarbe="#0c0c10", schuhe="#0c0c10"), 1.72, 313),
}

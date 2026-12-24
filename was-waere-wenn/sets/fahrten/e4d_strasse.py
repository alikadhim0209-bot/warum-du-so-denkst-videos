"""Folge 4, Teil D (wach, fenster, schere): eigene Fahrten auf der Strasse der Leitung. Wird von sets/fahrten/strasse.py eingelesen.
P(id, ((pos), (ziel), linse), ...) wie dort; ids beginnen mit sn_d (Nacht), sl_d (Nacht, alle Fenster hell) oder sd_d (Tag). Ergebnis: build/fahrten/strasse_<id>.
Rechnen: python3 sets/strasse.py --view a --fahrt sn_d1[,sn_d2] [--final]     (alle ids eines Aufrufs mit gleichem Anfang sn/sl/sd)"""

"""Folge 4, Teil D (wach, fenster, schere): eigene Fahrten auf der Strasse der Leitung. Wird von sets/fahrten/strasse.py eingelesen.
P(id, ((pos), (ziel), linse), ...) wie dort; ids beginnen mit sn_d (Nacht), sl_d (Nacht, alle Fenster hell) oder sd_d (Tag). Ergebnis: build/fahrten/strasse_<id>.
Rechnen: python3 sets/strasse.py --view a --fahrt sn_d1[,sn_d2] [--final]     (alle ids eines Aufrufs mit gleichem Anfang sn/sl/sd)"""

# ---------- Kapitel 17 "wach" (shots3d/17_wach.js), sn_dw*. DU steht erst mitten auf der Fahrbahn (-1.6, .5), dann an der Laterne (-4.5, 3.35), Blick zu Petersen (-y) ----------
P('sn_dw1', ((-.9, 3.6, 1.55), (-.62, -5.5, 1.75), 27), ((-.8, 2.7, 1.5), (-.62, -5.5, 1.75), 27))                              # Traum: hinter DU hinueber zu Petersens Tuer
P('sn_dw2', ((-1.05, -2.0, 1.42), (-1.6, .5, 1.4), 34), ((-1.15, -1.55, 1.42), (-1.6, .5, 1.42), 34))                            # DU nah in der Strassenmitte, Blick zur Familienseite
P('sn_dw3', ((-.1, -3.0, 1.7), (-1.6, .7, 1.05), 28), ((1.5, -5.2, 3.2), (-1.4, .6, .9), 28), ((3.1, -7.4, 4.9), (-1.2, .5, .8), 28))   # zieht weg und hoch: DU klein auf der leeren Strasse
P('sn_dw4', ((-7.4, .3, .75), (2.5, .1, 1.75), 26), ((-7.9, .3, .75), (2.5, .1, 1.75), 26))                                      # tief, die leere Strasse entlang, viel Himmel
P('sn_dw5', ((-7.3, 1.7, 1.35), (-4.3, 2.65, 1.12), 30), ((-7.0, 1.75, 1.35), (-4.3, 2.65, 1.12), 30))                           # Profil: Schritt zurueck an die Laterne
P('sn_dw6', ((-5.35, 1.25, 1.5), (-4.45, 3.2, 1.45), 34), ((-5.25, 1.45, 1.5), (-4.45, 3.2, 1.45), 34))                          # nah an der Laterne: Gesicht, Pulli
P('sn_dw7', ((-4.75, 2.15, 1.6), (-2.7, 2.93, .1), 28), ((-4.3, 2.2, 1.55), (-2.2, 2.93, .1), 28))                                # weisse Linie, wie DU sie sieht: den Bordstein entlang
P('sn_dw8', ((-5.5, 2.05, .62), (-4.45, 3.02, .2), 36), ((-5.4, 2.13, .6), (-4.45, 3.02, .2), 36))                               # Fuesse neben der Linie
P('sn_dw9', ((-3.6, 1.55, 1.1), (-4.5, 3.05, 1.42), 32), ((-3.72, 1.75, 1.1), (-4.5, 3.05, 1.42), 32))                           # Gesicht leicht von unten: Begreifen
P('sn_dw10', ((1.3, 4.55, 2.5), (-1.7, -.9, .75), 27), ((1.0, 4.45, 2.45), (-1.7, -.9, .75), 27))                                # Totale von der Familienseite: DU klein, dahinter Petersens dunkles Haus
P('sn_dw11', ((-5.6, 1.6, 1.0), (-4.42, 3.1, 1.43), 32), ((-5.3, 1.98, 1.05), (-4.42, 3.1, 1.43), 32))                           # Halbprofil leicht von unten: Begreifen, kriecht heran

# ---------- Kapitel 18 "fenster" (shots3d/18_fenster.js), sn_df*. DU steht an der Laterne (-4.5, 3.35), geht mit geschlossenen Augen hinueber zur Laterne (4.0, -2.6) ----------
P('sn_df1', ((-3.7, 4.72, 1.66), (-1.9, -9.6, 1.75), 30), ((-3.85, 4.5, 1.64), (-1.9, -9.6, 1.8), 30))                            # hinter DU: drueben ist Petersens Haus dunkel
P('sn_df2', ((-6.6, 2.62, .42), (-4.2, 2.6, .27), 34))                                                                           # Fuesse am Bordstein im Profil (steht)
P('sn_df3', ((-.3, 1.75, 1.3), (3.4, 1.65, .98), 28), ((-.3, .15, 1.3), (3.4, .05, .98), 28), ((-.3, -1.3, 1.3), (3.4, -1.4, .98), 28))   # gleitet neben DU ueber die Fahrbahn
P('sn_df4', ((3.0, -.75, 1.42), (3.35, -2.6, 1.3), 32), ((2.7, -.75, 1.42), (3.1, -2.6, 1.3), 32))                               # Hand streicht ueber den Laternenpulli
P('sn_df5', ((-6.1, 1.9, 1.5), (-4.45, 3.05, 1.4), 38), ((-5.95, 2.0, 1.5), (-4.45, 3.05, 1.4), 38))                             # DU nah, Halbprofil
P('sn_df6', ((-2.0, 1.2, 1.9), (-1.0, 7.5, 3.85), 46), ((-1.9, 1.7, 1.95), (-1.0, 7.5, 3.9), 46))                               # ein Fenster im ersten Stock (Erinnerung: einer sitzt dort)
P('sn_df7', ((-1.6, -3.2, 1.5), (-.6, 5.0, 1.7), 26), ((-1.5, -3.2, 1.5), (-.2, 5.0, 3.1), 26), ((-1.4, -3.2, 1.5), (.2, 5.0, 4.9), 26))   # Blick an den Haeusern hoch

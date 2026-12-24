"""Folge 6, Teil C. n_fernnah: Tele wie n_fern, naeher an Matti (29.6; -3.2). l_fersen: aus der Luecke auf Fussmatte und Fersen, Strasse dahinter."""
if ANSICHT == 'n':
    H.Q('e6c_linde', 'n_fernnah', ((9.0, -3.5, 1.45), (29.6, -3.2, .92), 150), ((9.4, -3.5, 1.42), (29.6, -3.2, .95), 175))
if ANSICHT == 'l':
    H.Q('e6c_linde', 'l_fersen', ((.55, .95, .85), (.02, -1.15, .12), 32), ((.35, .8, .78), (.0, -1.15, .14), 32))
if ANSICHT == 'w':                                                                 # Kapitel 18: langsam auf die Luecke zu; naeher auf Frau Becker und die zweite Decke
    H.Q('e6c_linde', 'w_luecke', ((.6, -10.2, 1.9), (.5, .4, 1.55), 30), ((.5, -8.6, 1.75), (.35, .2, 1.3), 30))
    H.Q('e6c_linde', 'w_decke', ((1.0, -2.1, 1.5), (.35, 1.6, .75), 30), ((.7, -1.85, 1.45), (.35, 1.6, .75), 30))
if ANSICHT == 'l':                                                                 # Schlussbild Kapitel 20: Matte und Fersen gross, ein Stuetzbild
    H.Q('e6c_linde', 'l_fersennah', ((.35, .8, .78), (-.03, -.75, .02), 49))
if ANSICHT == 'n':                                                                 # Socken auf der Schwelle, ein Stuetzbild
    H.Q('e6c_linde', 'n_fuss', ((-1.35, -3.75, 1.2), (-.1, -.5, .56), 70))

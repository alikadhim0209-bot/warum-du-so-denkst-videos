"""Kamerafahrten Kinderzimmer (Folge 6)."""
Q, N_, v = H6.Q, 'e6_zimmer', ANSICHT
Q(N_, v + '_tuer', ((-1.55, -1.6, 1.25), (.45, 1.6, 1.0), 28), ((-1.27, -1.7, 1.25), (.45, 1.6, 1.0), 28))
if v != 'm6':
    Q(N_, v + '_bett', ((.15, -.55, 1.0), (-1.3, 1.5, .78), 32), ((-.04, -.62, 1.0), (-1.3, 1.5, .78), 32))
if v == 'm6':
    Q(N_, 'm6_fen', ((1.0, -.5, 1.25), (1.7, 2.3, 1.15), 30))
if v == 'ma':
    Q(N_, 'ma_karte', ((-.55, .5, 1.5), (-1.2, 2.38, 1.6), 35))
    Q(N_, 'ma_gegen', ((-1.9, 1.9, 1.3), (-.3, .2, .9), 28), ((-1.72, 1.98, 1.3), (-.3, .2, .9), 28))
if os.environ.get('E6A_OHNETUER') and v == 'm5':         # E6A_OHNETUER=1 python3 sets/e6_zimmer.py --view m5 --fahrt m5_offen: Mitte von m5_tuer ohne Tuerblatt
    Q('e6a_zimmer', 'm5_offen', ((-1.41, -1.65, 1.25), (.45, 1.6, 1.0), 28))

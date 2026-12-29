"""Fahrten Lehrerzimmer (Folge 19, Kapitel 06, Teil B). Standorte im Kopf von sets/e19_lehrerzimmer.py."""
def _F(id, *S, **k):
    fahrt('e19_lehrerzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if '--final' in sys.argv else 0, 'samples': 6 if '--final' in sys.argv else 3, **k})
_F('a_rein', ((-.9, -2.6, 1.6), (-.5, 1.2, .72), 25), ((-.55, -1.9, 1.5), (-.5, 1.2, .72), 25))             # leere Sofas, Kuchen
_F('a_kuchen', ((.05, -1.35, 1.32), (-.3, .7, .76), 30), ((0, -1.1, 1.26), (-.3, .7, .78), 30))          # Kuchen gross
_F('a_sofa', ((.1, -1.35, 1.3), (-.55, 1.7, .95), 29), ((.0, -1.05, 1.27), (-.55, 1.7, .97), 29))             # Platz s3
_F('a_zurueck', ((-.1, -.95, 1.36), (-.5, 1.6, .9), 27), ((-.02, -1.3, 1.48), (-.46, 1.45, .79), 26), ((.08, -1.75, 1.62), (-.42, 1.3, .68), 25), ((.18, -2.3, 1.78), (-.36, 1.1, .54), 24), ((.3, -2.95, 1.95), (-.3, .9, .4), 23), flicken=5)   # langsam zurueck: elf Mulden

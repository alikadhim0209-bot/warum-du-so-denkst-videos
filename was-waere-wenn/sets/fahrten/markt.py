"""Kamerafahrten auf dem Marktplatz: Ansicht a = Kapitel stadtfest und tragen (markt_a.py), b und c = opasteht und zuzweit (markt_b.py)."""
_d = os.path.join(ROOT, 'sets', 'fahrten', 'markt_a.py' if ANSICHT == 'a' else 'markt_b.py')
exec(compile(open(_d).read(), _d, 'exec'), globals())

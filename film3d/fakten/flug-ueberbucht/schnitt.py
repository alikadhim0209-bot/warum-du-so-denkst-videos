"""cut of this film: like kern.py schnitt, but while Viktor holds the boarding pass (27.0 s to the cut at 28.74 s) the caption stands lower, so that hand and card stay free.  python3 fakten/flug-ueberbucht/schnitt.py"""
import sys, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.argv = [F+'/kern.py', 'schnitt', 'flug-ueberbucht']; sys.path.insert(0, F); __file__ = F+'/kern.py'
s = open(__file__).read()
def r(a, b): global s; assert s.count(a) >= 1, a; s = s.replace(a, b)
r("im[y_text:y_text+200]", "im[y_:y_+200]"); r("c = edit.cap_img(", "y_ = 1700 if 27.0 < g[0] < 28.742 else y_text; c = edit.cap_img("); r("G[-1][1] += .3; return G", "G[-1][1] += .3; [g.__setitem__(1, min(g[1], 28.742)) for g in G if g[0] < 28.742]; return G")
exec(compile(s, __file__, 'exec'))

"""Only for the close-ups of Karim in handy-klingelt-am-ohr (s8, s10, s12, s18): closes the gap in his hairline.
python3 episodes/handy-klingelt-am-ohr.karim.py s10 [out=folder] [frame ..]   instead of   film.py actors handy-klingelt-am-ohr s10   (finished frames are skipped)
Same hair change as vier-kekse-tisch-acht.s19.py, and full hair density in the medium shots too. Only in this process, the shared hair module stays as it is."""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import film, hair, shot
M = hair.HAIRLINES['male']; hair.HAIRLINES['k19'] = [(s, u+d) for (s, u), d in zip(M, (2, 4, 8, 13, 14, 8, 2))]+M[7:]
shot.LOOK['karim']['hair']['hairline'] = 'k19'; G = hair.groom
def groom(h, *a, **k):
    if h.name == 'karim': k['density'] = max(k.get('density', 1.), 1.); G(h, *a, **dict(k, key='haar_unten', length=.5, seed=9, sweep=.3, back=-.6, vol=.6))
    return G(h, *a, **k)
hair.groom = groom
if __name__ == '__main__':
    s = sys.argv[1]; o = [x[4:] for x in sys.argv[2:] if x.startswith('out=')]; f = [int(x) for x in sys.argv[2:] if x.isdigit()]
    film.actors(film.load('handy-klingelt-am-ohr'), [s], fr=f or None, out=o[0] if o else None, spp=48 if s == 's12' else 12)      # s12: few frames, small heads -> more samples, calmer hair

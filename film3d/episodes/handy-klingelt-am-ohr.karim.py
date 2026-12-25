"""Only for the close-ups of Karim in handy-klingelt-am-ohr (s8, s10, s18): closes the gap in his hairline.
python3 episodes/handy-klingelt-am-ohr.karim.py s10 [frame ..]   instead of   film.py actors handy-klingelt-am-ohr s10
Same hair change as vier-kekse-tisch-acht.s19.py, and full hair density in the medium shots too. Only in this process, the shared hair module stays as it is."""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import film, hair, shot
M = hair.HAIRLINES['male']; hair.HAIRLINES['k19'] = [(s, u+d) for (s, u), d in zip(M, (2, 4, 8, 13, 14, 8, 2))]+M[7:]
shot.LOOK['karim']['hair']['hairline'] = 'k19'; G = hair.groom
def groom(h, **k):
    if h.name == 'karim': k['density'] = max(k.get('density', 1.), 1.); G(h, **dict(k, key='haar_unten', length=.5, seed=9, sweep=.3, back=-.6, vol=.6))
    return G(h, **k)
hair.groom = groom
if __name__ == '__main__':
    e = film.load('handy-klingelt-am-ohr'); k = sys.argv[1]; s = next(x for x in e['shots'] if x['id'] == k); f0, f1 = film.frames(e, s); N = f1-f0
    film.actors(e, [k], fr=[int(x) for x in sys.argv[2:]] or list(range(0, N+2, 2)))

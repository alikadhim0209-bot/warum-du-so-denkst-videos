"""Only for shot s19 of vier-kekse-tisch-acht (Karim, big close-up): closes the gap in his hairline.
python3 episodes/vier-kekse-tisch-acht.s19.py [out folder]   instead of   film.py actors vier-kekse-tisch-acht s19
Slightly lower hairline at the temple plus a short second layer of hair under the parting. Changes hair and look only in this process, the shared hair module stays as it is."""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import film, hair, shot
M = hair.HAIRLINES['male']; hair.HAIRLINES['k19'] = [(s, u+d) for (s, u), d in zip(M, (2, 4, 8, 13, 14, 8, 2))]+M[7:]
shot.LOOK['karim']['hair']['hairline'] = 'k19'; G = hair.groom
def groom(h, **k):
    if h.name == 'karim': G(h, **dict(k, key='haar_unten', length=.5, seed=9, sweep=.3, back=-.6, vol=.6))
    return G(h, **k)
hair.groom = groom
if __name__ == '__main__':
    e = film.load('vier-kekse-tisch-acht'); s = next(x for x in e['shots'] if x['id'] == 's19'); f0, f1 = film.frames(e, s); N = f1-f0
    film.actors(e, ['s19'], fr=list(range(0, N+2, 2)), out=sys.argv[1] if len(sys.argv) > 1 else None)

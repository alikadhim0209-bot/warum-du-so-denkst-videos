"""Close-up s13 of papa-luegt-jeden-tag: the fork lies still on the table beside the plate, only the plate and the child's hand move.
python3 episodes/papa-luegt-jeden-tag.teller.py [film=1] [spp=]      still, then with film=1 the moving pictures"""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import inserts as N, props_regie as Q, props_bewegt as V
from mathutils import Matrix
ID = 'papa-luegt-jeden-tag/s13'
def bild(S, d):
    Q.gross_tisch(S); Q.ding('nudeln', -.010, .03, fuellung='halb', yaw=0); Q.ding('gabel', -.172, .012, 0, yaw=-7)
    Q.hand({1: (.098, -.062, .026), 2: (.126, -.018, .012), 3: (.122, -.036, .008), 4: (.110, -.052, .006)}, (.170, -.150, .040), (-.45, .88, -.10), (-.62, .10, -.75), Q.wer(S, d, 'emil'), curl={5: (0, 40, 50, 30)}); Q.kam(S, (-.020, .005, .012), .365, 52, 0, 85, .06)
def bewegt(S, d, rec):
    F = V.fest(V.gruppe(rec, 'nudeln', 'hand'))
    def set_(f): k = 1-V.aus(f, 0, 36); V.setze(F, Matrix.Translation((.040*k, -.070*k, 0)) @ V.um((0, .03, 0), V.dreh(-8*k, (0, 0, 1))))
    return V.schritte((0, 36, 2)), set_, None
Q.R[ID] = bild; V.B[ID] = bewegt; O = dict(a.split('=') for a in sys.argv[1:]); e = N.eintraege('papa-luegt-jeden-tag', ['s13'])[0]; o = O.get('out', R+'/inserts')+'/'+ID
if O.get('film'): V.film(e, o, 720, int(O.get('spp', 16)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None)
else: N.eins(e, o+'.jpg', 720, int(O.get('spp', 28)))

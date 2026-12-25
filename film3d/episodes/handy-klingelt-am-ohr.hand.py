"""Only for the shots of handy-klingelt-am-ohr with Jonas on the phone (s1, s4, s5, s15, s22): a hand that really holds the phone.
python3 episodes/handy-klingelt-am-ohr.hand.py s15 [out=folder] [frame ..]   instead of   film.py actors handy-klingelt-am-ohr s15   (finished frames are skipped)
Thumb on the front edge, three finger tips on the back edge, index finger on the back of the phone, phone on the ear along the cheek. Fitted to the size of Jonas' hand and head
(skinned hand against the phone body: nothing inside the phone, every finger tip touches it). Other people need their own fit. The shared grips stay as they are; only this process uses it."""
import os, sys; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import film, numpy as np, _poses as Q, actors as AC
FI = Q._h((13.4, 21.8, 32.9, 37.0), (-3.6, 22.1, 11.7), 15.9, (.673, .521, .584), 2.6)
Q.GRIPS['phone'].update(dict(at=(.0309, .0420, .0145), up=(.699, 0, .715), front=(.143, .980, -.140)), **FI)
Q.POSES['telefon_ohr']['arm_R'].update(dict(at=(.0861, -.0528, -.0769), dir=(.118, -.252, .961), palm=(-.914, .351, .204)), **FI)
A0 = AC.actor
def actor(key, *a, **k):
    h = A0(key, *a, **k)
    if key == 'jonas':                                       # shirt under the shoulder of the open jacket: would poke out at the lifted arm
        ob = h.parts['top']; t = h.garments['top'].rest0; n = h.body_info.J['neck01'][2]; g = ob.vertex_groups.get('shown')
        if g: g.remove([int(i) for i in np.nonzero((t[:, 0] < -.14) & (t[:, 2] > n-.20))[0]])      # added to the mask that is already there
        else: print('  shirt has no mask, shoulder left as it is')
    return h
AC.actor = actor
if __name__ == '__main__':
    s = sys.argv[1]; o = [x[4:] for x in sys.argv[2:] if x.startswith('out=')]; f = [int(x) for x in sys.argv[2:] if x.isdigit()]
    film.actors(film.load('handy-klingelt-am-ohr'), [s], fr=f or None, out=o[0] if o else None)

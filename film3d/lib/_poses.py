"""Data for motion.py.  Arm specs are written for either hand: x = outwards (away from the body's middle), y = backwards (front is negative), z = up.  Metres for a 1.70 m person, scaled by arm length.
at = centre of the palm (pt='wrist': wrist joint) in the given space: sh (shoulder joint), chest (between the shoulders, turns with the chest), head (skull joint, turns with the head), hip (hip joint),
thigh (knee, y runs along the thigh towards the hip), table (table top in front of the body).  dir = finger direction, palm = where the palm looks, pole = where the elbow points."""
def _h(curl, thumb=(8, 12, 14), tin=10, joints=(1., 1.25, .8), spread=0): return dict(curl=curl, thumb=thumb, thumb_in=tin, joints=joints, spread=spread)
RELAX = _h((14, 20, 26, 32)); FLAT = _h((5, 6, 8, 11), (4, 5, 6), 6, (1, 1, .8), 1.5); POINT = _h((4, 68, 74, 76), (18, 26, 30), 30, (.95, 1.25, .8)); FIST = _h((66, 70, 72, 74), (18, 26, 30), 30)
OPEN = _h((9, 13, 17, 22), (4, 6, 8), 0, (1, 1.2, .8), 3.)
HANDS = dict(
 relaxed=RELAX, flat=FLAT, point=POINT, fist=FIST, open=OPEN,
 haengt=dict(space='sh', at=(.085, -.090, -.545), dir=(-.02, -.26, -1), palm=(-1, .10, 0), pole=(.35, 1, 0), **RELAX),
 schoss=dict(space='thigh', at=(-.015, .150, .078), dir=(-.42, -.90, -.05), palm=(.05, 0, -1), pole=(.8, .7, -.2), **_h((13, 16, 20, 25), (6, 8, 10), 8)),
)
_lap2 = dict(HANDS['schoss'], at=(-.020, .165, .078), dir=(-.50, -.86, -.05))
HANDS['_trinkt'] = dict(space='head', at=(.052, -.148, -.068), dir=(-.42, -.62, .42), palm=(-.88, -.10, -.28), pole=(.75, .05, -1), **_h((40, 42, 44, 46), (14, 16, 18), 34, (.75, 1.05, .8)))
DEFAULT_SIT = dict(hip_pitch=-9, hip_yaw=0, chest=(3, 0, 0), neck=(3, 0, 0), head=(-1, 0, 0), eyes=(0, 0), foot_L=(.125, .015, 7), foot_R=(-.115, -.035, -9), clav_L=(0, 3, 0), clav_R=(0, -3, 0), arm_L=HANDS['schoss'], arm_R=_lap2)
POSES = {
 'steht': dict(),
 'steht_frei': dict(arm_L='haengt', arm_R='haengt'),
 'sitzt': dict(),
 'steht_arme_verschraenkt': dict(chest=(-1.5, 0, 0), clav=(0, 1, -5),
   arm_R=dict(space='chest', at=(-.160, -.165, -.140), coat=(0, -.014, 0), dir=(-.88, .36, .18), palm=(.35, .93, 0), pole=(.9, .0, -.75), still=1, **_h((12, 13, 14, 15), (6, 8, 8), 30, (1, 1, .7), -4)),        # flat on the left upper arm, thumb behind the fingers
   arm_L=dict(space='chest', at=(-.095, -.075, -.175), coat=(0, -.012, 0), dir=(-.88, .30, .36), palm=(.1, 1, 0), pole=(.9, .0, -.75), still=1, **_h((8, 9, 10, 12), (4, 6, 8), 20, spread=0))),   # tucked under the right upper arm
 'steht_hand_huefte': dict(chest=(0, 1.5, 0), arm_R=dict(space='hip', at=(.083, -.058, .128), coat=(.022, -.030, 0), dir=(-.38, -.90, -.15), palm=(-.85, .40, -.2), pole=(1, .55, .05), **_h((14, 16, 18, 20), (25, 20, 15), 35, spread=-2))),      # four fingers on the front of the hip, thumb behind
 'telefon_ohr': dict(head=(0, -3, 0), arm_R=dict(space='head', at=(.103, -.039, -.080), dir=(.075, -.237, .968), palm=(-.715, .664, .218), pole=(.55, -.35, -1), **_h((17.2, 9.3, 19.3, 29.9), (20.3, 11.5, 15.7), -11.6, (.46, .82, .81)))),
 'handy_schauen': dict(head=(9, 0, -2), neck=(8, 0, -2), chest=(2, 0, 0), arm_R=dict(space='sh', at=(-.075, -.300, -.165), dir=(-.40, -.52, .62), palm=(-.12, .74, .62), pole=(.55, .55, -1), **_h((17.2, 9.3, 19.3, 29.9), (20.3, 11.5, 15.7), -11.6, (.46, .82, .81)))),
 'papier_lesen': dict(head=(9, 0, 0), neck=(8, 0, 0), chest=(2, 0, 0), arms=dict(space='sh', at=(-.060, -.330, -.175), dir=(-.42, -.62, .55), palm=(-.70, .35, .52), pole=(.65, .45, -1), **_h((38, 42, 46, 50), (14, 16, 16), 26, (.8, 1.05, .7)))),
 'zeigt_blatt': dict(chest=(-1, 0, 0), arms=dict(space='mid', at=(.100, -.290, -.150), dir=(-.62, .10, .78), palm=(-.10, -.99, .05), pole=(.55, .45, -1), **_h((5, 6, 7, 8), (10, 14, 16), 26, (1., .8, .6)))),      # sheet at the chest, writing towards the viewer (grip 'zeigen')
 'zeigt_blatt_tief': dict(chest=(2, 0, 0), head=(6, 0, 0), neck=(5, 0, 0), arms=dict(space='mid', at=(.100, -.305, -.255), dir=(-.62, .02, .78), palm=(-.10, -.99, -.03), pole=(.55, .5, -1), **_h((5, 6, 7, 8), (10, 14, 16), 26, (1., .8, .6)))),
 'zeigt_schein': dict(chest=(2, 0, 3), arm_R=dict(space='sh', at=(-.050, -.340, -.150), dir=(-.35, -.62, .70), palm=(-.66, -.42, -.30), pole=(.40, .55, -1), **_h((40, 44, 50, 54), (16, 18, 18), 30, (.8, 1.05, .7)))),      # one hand holds a small note up (grip 'schein')
 'reicht': dict(chest=(5, 0, 5), arm_R=dict(space='sh', at=(-.075, -.445, -.185), dir=(-.12, -.98, .12), palm=(-.62, .05, .78), pole=(.45, .6, -1), **_h((34, 38, 42, 46), (12, 14, 14), 24, (.8, 1.05, .7)))),
 'haelt_hoch': dict(chest=(1, 0, 4), arm_R=dict(space='sh', at=(.045, -.330, .105), dir=(-.30, -.35, .88), palm=(-.45, .75, .10), pole=(.45, .45, -1), **_h((34, 38, 42, 46), (12, 14, 14), 24, (.8, 1.05, .7)))),      # shows a small thing to the camera at shoulder height
 'zeigt': dict(chest=(3, 0, 6), arm_R=dict(space='sh', at=(-.035, -.490, -.050), dir=(-.10, -1, .04), palm=(-.55, .0, -.84), pole=(.55, .35, -1), **POINT)),
 'hand_offen': dict(chest=(3, 0, 3), arm_R=dict(space='sh', at=(.005, -.365, -.255), dir=(.02, -.97, .10), palm=(-.30, .12, .95), pole=(.40, .6, -1), **OPEN)),
 'haende_tisch': dict(chest=(4, 0, 0), arms=dict(space='table', at=(.085, -.400, .031), coat=(0, 0, .004), dir=(-.55, -.83, -.02), palm=(-.03, 0, -1), pole=(.75, .55, -.6), **_h((3, 4, 6, 8), (0, 0, 0), -10, (1, 1, .8), 2))),      # finger tips rest on the table (1 to 5 mm above it, never inside), palm slightly raised
 'tippt': dict(chest=(5, 0, 0), neck=(5, 0, 0), head=(4, 0, 0), dyn='tippt', arms=dict(space='table', at=(.075, -.375, .062), dir=(-.24, -.96, -.14), palm=(-.10, .05, -1), pole=(.8, .55, -.6), **_h((22, 25, 26, 25), (8, 10, 12), 10, (.7, 1.2, .8)))),
 'trinkt': dict(head=(-7, 0, 0), neck=(-2, 0, 0), arm_R=HANDS['_trinkt']),
 'hand_mund': dict(chest=(-3, 0, 0), head=(2, 0, 0), arm_R=dict(space='head', at=(.030, -.150, -.080), dir=(-.62, .20, .72), palm=(-.10, 1, .12), pole=(.6, .0, -1), **_h((12, 14, 18, 24), (6, 10, 12), 4))),
 'achselzucken': dict(chest=(-1, 0, 0), head=(-1, 7, 0), neck=(2, 0, 0), clav=(0, -9, -3), arms=dict(space='sh', at=(.125, -.265, -.235), dir=(.58, -.78, .12), palm=(.05, -.10, 1), pole=(.35, .7, -1), **OPEN)),
 'abwehr': dict(chest=(-5, 0, 0), head=(-2, 0, 0), arms=dict(space='sh', at=(.005, -.345, -.090), dir=(-.06, -.22, 1), palm=(-.08, -1, -.18), pole=(.65, .3, -1), **OPEN)),
 'klingelt': dict(chest=(3, 0, 7), arm_R=dict(space='sh', at=(-.060, -.440, -.070), dir=(-.10, -.99, .10), palm=(-.35, .0, -.94), pole=(.6, .35, -1), **POINT)),
}
ALIAS = {'telefon': 'telefon_ohr', 'handy': 'handy_schauen', 'arme_verschraenkt': 'steht_arme_verschraenkt', 'hand_huefte': 'steht_hand_huefte', 'papier': 'papier_lesen'}
# grips: finger shape plus where the prop sits in the hand: at / up / front in hand axes (fingers, palm normal, thumb side)
GRIPS = {
 'phone': dict(at=(.0338, .0404, .0030), up=(.791, 0, .611), front=(.128, .978, -.165), **_h((17.2, 9.3, 19.3, 29.9), (20.3, 11.5, 15.7), -11.6, (.46, .82, .81))),      # thumb on one long edge, finger tips on the other; fitted for all adults together (at most 0.5 mm inside the phone)
 'papier': dict(at=(.030, .022, .045), up=(.55, 0, .84), front=(0, 1, 0), **_h((38, 42, 46, 50), (14, 16, 16), 26, (.8, 1.05, .7))),
 'tasse': dict(at=(.030, .026, .004), up=(.12, 0, 1), front=(1, 0, 0), hand_x=1, **_h((54, 60, 66, 70), (14, 20, 22), 30, (.75, 1.3, .8))),
 'brief': dict(at=(.0451, .0477, -.0245), up=(.769, .372, .520), front=(-.484, .870, .094), **_h((18.5, 20.9, 22.9, 23.9), (11.8, 11.7, 3.2), -8, (.91, .84, .83), 2.4)),      # envelope (22 x 11 cm): fingers flat behind its lower corner, thumb in front; needs "als": "brief" at the prop
 'becher': dict(at=(.012, .036, .000), up=(0, 0, 1), front=(-1, 0, 0), **_h((40, 42, 44, 46), (14, 16, 18), 34, (.75, 1.05, .8))),
 'zeigen': dict(at=(.030, .022, .045), up=(.55, 0, .84), front=(0, 1, 0), **_h((5, 6, 7, 8), (10, 14, 16), 26, (1., .8, .6))),      # wide sheet, writing away from the body: poses zeigt_blatt, zeigt_blatt_tief
 'schein': dict(at=(.075, .022, .030), up=(1, 0, .1), front=(0, 1, 0), **_h((40, 44, 50, 54), (16, 18, 18), 30, (.8, 1.05, .7))),      # banknote held up, its face towards the other person: pose zeigt_schein
 'offen': dict(at=(.018, .016, .004), up=(0, 1, 0), front=(1, 0, 0), **_h((20, 22, 25, 30), (8, 10, 12), 10)),      # coins on the open palm: pose hand_offen
 'karte': dict(at=(.050, .020, .035), up=(1, 0, .1), front=(0, 1, 0), **_h((40, 44, 50, 54), (16, 18, 18), 30, (.8, 1.05, .7))),
 'klein': dict(at=(.052, .026, .030), up=(.4, 0, 1), front=(0, 1, 0), **_h((44, 48, 54, 58), (16, 20, 20), 32, (.8, 1.1, .7))),
 'mantel': dict(at=(0, 0, 0), up=(0, 1, 0), front=(0, 0, 1), **_h((30, 34, 38, 42), (12, 14, 16), 20)),
 'tuete': dict(at=(.020, .024, .0), up=(-1, 0, 0), front=(0, 1, 0), **_h((62, 66, 70, 74), (16, 20, 26), 22, (.75, 1.35, .75))),
}
# ---------------------------------------------------------------- emotions
_U = {'puller': 'mouth-corner-puller', 'depr': 'mouth-depression', 'dr': 'mouth-depression-retraction', 'ur': 'mouth-upward-retraction', 'el': 'mouth-elevation', 'cp': 'mouth-compression', 'op': 'mouth-open', 'pa': 'mouth-parling', 'rt': 'mouth-retraction', 'pl': 'mouth-part-later', 'pu': 'mouth-pursing', 'ev': 'mouth-eversion', 'pr': 'mouth-protusion', 'plat': 'neck-platysma', 'ncomp': 'nose-compression', 'ndep': 'nose-depression',
      'pullerx': None}
_B = {'down': 'eyebrows-{}-down', 'ext': 'eyebrows-{}-extern-up', 'inn': 'eyebrows-{}-inner-up', 'up': 'eyebrows-{}-up', 'clo': 'eye-{}-closure', 'wide': 'eye-{}-opened-up', 'slit': 'eye-{}-slit', 'nel': 'nose-{}-elevation', 'ndil': 'nose-{}-dilatation'}
def _e(_keep=.25, _brow=.5, _blink=1., **k):
    o = dict(_keep=_keep, _brow=_brow, _blink=_blink)
    for a, v in k.items():
        if a in _B: l, r = v if isinstance(v, tuple) else (v, v*.92); o[_B[a].format('left')] = l; o[_B[a].format('right')] = r
        else: o[_U[a]] = v
    return o
EMO = {
 'neutral': _e(),
 'freundlich': _e(puller=.55, rt=.10, slit=.16, inn=.12, pa=.10),
 'strahlt': _e(puller=.52, ur=.42, dr=.22, el=.18, pa=.25, slit=.34, up=.16, inn=.12, rt=.10),
 'lacht': _e(puller=.50, ur=.45, dr=.12, el=.15, op=.17, slit=.50, clo=.08, nel=.10, inn=.12, _blink=.8),
 'schmunzelt': _e(puller=.42, cp=.28, slit=.20, up=(.05, .22), _keep=.2),
 'besorgt': _e(inn=.95, down=.18, up=.08, depr=.17, cp=.10, pa=.10, slit=.06, _brow=.2, _keep=.05),
 'aengstlich': _e(inn=.85, up=.35, wide=.55, rt=.30, pa=.45, op=.045, depr=.18, plat=.25, _keep=0, _brow=.2, _blink=1.7),
 'geschockt': _e(up=.80, inn=.70, ext=.10, wide=.85, op=.23, pa=.35, el=.12, _keep=0, _brow=.1, _blink=.5),
 'wuetend': _e(down=1., slit=.42, cp=.35, ndil=.55, nel=.18, depr=.25, _keep=0, _brow=0, _blink=.6),
 'genervt': _e(up=(.10, .28), clo=.24, slit=.10, cp=.32, depr=.22, rt=.25, _keep=0, _brow=.1, _blink=.9),
 'ueberheblich': _e(up=(.12, .50), clo=.20, puller=.18, depr=.18, el=.05, cp=.12, _keep=.1, _brow=.1, _blink=.6),
 'traurig': _e(inn=1.05, depr=.34, clo=.16, down=.05, cp=.05, el=.03, _keep=0, _brow=.1, _blink=.9),
 'geruehrt': _e(inn=.75, puller=.40, cp=.22, slit=.24, clo=.05, depr=.10, _keep=.1, _brow=.2, _blink=1.6),
 'misstrauisch': _e(down=(.62, .30), up=(.0, .22), slit=(.55, .42), cp=.14, depr=.14, _keep=0, _brow=.1, _blink=.6),
 'verlegen': _e(puller=.40, cp=.38, inn=.42, slit=.10, clo=.08, rt=.12, _keep=.1, _brow=.3, _blink=1.7),
 'erleichtert': _e(puller=.40, pa=.40, op=.05, inn=.35, up=.12, clo=.14, slit=.08, _keep=.15, _brow=.3),
}
# head xyz, neck xyz (degrees, x = down), chest forward, shoulders up, shoulders forward, eyes yaw, eyes pitch, extra breath
EMO_BODY = {
 'freundlich': (0, 1.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0), 'strahlt': (-2, 2, 0, -1, 0, 0, -1, 1, 0, 0, 0, .15), 'lacht': (-4, 2, 0, -1, 0, 0, 1, 2, 0, 0, 0, .3), 'schmunzelt': (1, 2.5, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0),
 'besorgt': (2, 2.5, 0, 2, 0, 0, 1.5, 1, 1, 0, 0, 0), 'aengstlich': (-1, 0, 0, -3, 0, 0, -2, 5, 3, 0, 0, .3), 'geschockt': (-3, 0, 0, -4, 0, 0, -3, 4, 0, 0, 0, .7), 'wuetend': (4, 0, 0, 3, 0, 0, 3, 1.5, 1, 0, 0, .3),
 'genervt': (-2, -3, 2, 0, 0, 0, 0, -1, 0, 5, 4, 0), 'ueberheblich': (-5, -2, 1, -2, 0, 0, -2.5, 0, -3, 0, -3, 0), 'traurig': (5, 2, 0, 5, 0, 0, 3.5, -2.5, 3, 0, -7, 0), 'geruehrt': (0, 4, 0, 2, 0, 0, 0, 1.5, 1, 0, 0, .15),
 'misstrauisch': (2, -2.5, 5, 0, 0, 0, -1.5, 0, 0, -5, 0, 0), 'verlegen': (6, 3, 3, 4, 0, 0, 2, 2, 3, 6, -9, 0), 'erleichtert': (-2, 2, 0, -2, 0, 0, 0, -3.5, -1, 0, 0, -.2),
}
# ---------------------------------------------------------------- how the arm carries a prop when the pose itself says nothing about it (steht, sitzt, haende_tisch ...)
_PG = _h((17.2, 9.3, 19.3, 29.9), (20.3, 11.5, 15.7), -11.6, (.46, .82, .81)); _SG = _h((38, 42, 46, 50), (14, 16, 16), 26, (.8, 1.05, .7))
_RD = dict(dir=(-.42, -.62, .55), palm=(-.70, .35, .52)); _ph = dict(dir=(-.40, -.60, .52), palm=(-.20, .68, .70)); _cu = dict(dir=(-.48, -.87, .06), palm=(-.87, .48, .08))
HOLD = {
 ('phone', 'neutral'): dict(space='sh', at=(-.055, -.275, -.285), pole=(.45, .7, -1), **_ph, **_PG), ('phone', 'table'): dict(space='table', at=(.070, -.340, .115), pole=(.6, .6, -1), **_ph, **_PG),
 ('papier', 'neutral'): dict(space='sh', at=(-.060, -.285, -.300), pole=(.45, .7, -1), **_RD, **_SG), ('papier', 'table'): dict(space='table', at=(.095, -.350, .085), pole=(.6, .6, -1), **_RD, **_SG),
 ('cup', 'neutral'): dict(space='sh', at=(-.030, -.285, -.265), pole=(.45, .7, -1), **_cu), ('cup', 'give'): dict(space='sh', at=(-.060, -.430, -.200), pole=(.45, .6, -1), **_cu), ('cup', 'table'): dict(space='table', at=(.105, -.370, 0), pole=(.6, .5, -1), **_cu),
 ('klein', 'table'): dict(space='table', at=(.085, -.370, .052), dir=(-.50, -.84, -.20), palm=(-.74, .10, -.66), pole=(.6, .5, -1), **_h((44, 48, 54, 58), (16, 20, 20), 32, (.8, 1.1, .7))),
 ('mantel', 'neutral'): dict(space='sh', at=(-.165, -.275, -.270), dir=(-.86, -.50, .06), palm=(.10, .25, -1), pole=(.6, .5, -1), still=1, **_h((30, 34, 38, 42), (12, 14, 16), 20)),          # coat over the forearm
 ('folder', 'neutral'): dict(space='sh', at=(.118, -.045, -.530), dir=(-.06, -.12, -1), palm=(-1, 0, 0), pole=(.35, 1, 0), **_h((58, 62, 66, 70), (10, 14, 16), 12, (1., .9, .5))),
}
BOX = dict(dir=(-.12, -.97, -.16), palm=(-.90, .0, .44), pole=(.55, .8, -1), still=1, **_h((16, 20, 24, 28), (4, 6, 8), 4)); PLATE = dict(dir=(-.30, -.94, -.02), palm=(-.50, .0, .87), pole=(.55, .8, -1), still=1, **_h((16, 18, 22, 26), (14, 16, 14), 30))
KIND = dict(mantel='mantel', paket='box', keksdose='box', tablett='box', teller_steak='box', teller_salat='box', laptop='box', pflanze='box', ordner='folder', buch='folder', tasse='cup', glas='cup', handy='phone', papier='papier', umschlag='papier', schulheft='papier', schild='papier', kalender='papier', bilderrahmen='papier', geld='papier',
            schluessel='klein', stift='klein', ausweis='klein', preisschild='klein')

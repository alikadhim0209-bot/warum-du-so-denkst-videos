"""Outfit 'schal' (emil, jonas, viktor; standing): the clothes of another outfit plus a knitted wool scarf round the neck (wardrobe.scarf, simulated once, then cached).
Same yarn as props_dinge.schal(BLAU), so the lying scarf and the worn one are the same piece."""
import copy, numpy as np, bpy
import wardrobe as W, cast, people_a as PA, people_b as PB
BLAU, GRAU = (.040, .085, .150), (.060, .062, .068)
def _mat(h, c): return W.fabric_mat(h.name+'_scarf', kind='rib', color=c, color2=tuple(x*.62 for x in c), tile=.050, depth=.0022, melange=.30, sheen=.4, seams=False)
def _schal(h, c, **spec):
    B, G = h.body_info, h.garments; outer = G.get('coat', G['top'] if 'top' in G else G.get('shirt')); _, bp = W._body_bvh(h, B); st = [(bp, B.faces)]+[(g.posed, g.faces) for g in dict.fromkeys([outer, G.get('top', outer)])]
    dg = bpy.context.evaluated_depsgraph_get()
    for n in ('lapels', 'collar', 'shirtcollar', 'tie', 'knot'):
        if n in h.parts: me = h.parts[n].evaluated_get(dg).data; st.append((np.array([h.parts[n].matrix_world @ v.co for v in me.vertices]), [tuple(p.vertices) for p in me.polygons]))
    return W.scarf(h, B, outer, st, _mat(h, c), **spec)
EMIL = {k: v for k, v in PB.EMIL_IN.items() if k not in ('hood', 'cords', 'pocket')}
def emil(h, sit=False): PB._wear(h, 'schal', copy.deepcopy(EMIL), sit, k=PB._E); _schal(h, BLAU, rx=.108, ry=.136, height=.155, tail=(.040, .34, .150)); PB._finish(h)
def jonas(h, sit=False): PA.OUTFITS_EXTRA[('jonas', 'strasse')](h, sit); _schal(h, BLAU, rx=.122, ry=.158, height=.175, tail=(.026, .30, .125))
def viktor(h, sit=False):
    PA.viktor_anzug(h, sit); _schal(h, GRAU, rx=.126, ry=.162, height=.185, tail=(.034, .30, .130)); z = W.neck_axis(h)[0][2]-.22
    y, zn = W.neck_axis(h)[0][1]+.03, W.neck_axis(h)[0][2]-.10
    for n, yn in (('shirtcollar', 9.), ('top', y), ('placket', y)):      # shirt collar and the shirt in front lie under the scarf: masked, so that nothing white pokes through
        if n in h.parts: o = h.parts[n]; W.mask_part(o, np.array([(o.matrix_world @ v.co).y < yn and (o.matrix_world @ v.co).z > zn for v in o.data.vertices]), 'unter_schal')
    for n in ('tie', 'knot'):      # the scarf covers the upper part of the tie: masked, so that nothing red comes through the knit
        if n in h.parts: o = h.parts[n]; W.mask_part(o, np.array([(o.matrix_world @ v.co).z > z for v in o.data.vertices]))
OUTFITS_EXTRA = {('emil', 'schal'): emil, ('jonas', 'schal'): jonas, ('viktor', 'schal'): viktor, ('viktor', 'schal_jung'): viktor}
# viktor 'schal_jung': the same man about 25 years younger (flashback)
_b = copy.deepcopy(PA.CAST_EXTRA['viktor']['build']); _b['macro'].update(age=.56, weight=.66); _b['age'] = 36
_b['detail'].update({'head/head-age': 0., 'head/head-fat': .10, 'neck/neck-double': 0., 'cheek/l-cheek-volume': .10, 'cheek/r-cheek-volume': .14, 'cheek/l-cheek-trans': -.10, 'cheek/r-cheek-trans': -.06, 'chin/chin-jaw-drop': .06})
_l = copy.deepcopy(PA.CAST_EXTRA['viktor']['look']); _l['skin'].update(age_wrinkles=.05, under_eye=.15, redness=.45, moles=.3, hair_color=(.05, .035, .025)); _l['hair'].update(grey=0., hairline='male', thin=0.); _l['brows'].update(grey=0.)
VARIANTEN = {('viktor', 'schal_jung'): dict(build=_b, look=_l)}
def jonas_aermel(h, sit=False):
    """street outfit for wide shots from the side: the jumper sleeve stays visible 14 cm above the wrist, so that no bare forearm shows in the open coat cuff"""
    PA.OUTFITS_EXTRA[('jonas', 'strasse')](h, sit); B = h.body_info; tp = h.garments['top']; tr = tp.rest0
    ta = tp.W[:, [B.ix[b+S] for S in ('.L', '.R') for b in ('lowerarm01', 'lowerarm02', 'wrist')]].sum(1); wd = np.min([np.linalg.norm(tr-B.J['wrist'+S], axis=1) for S in ('.L', '.R')], 0)
    m = (ta > .6) & (wd < .14) & ~W.poking(tp.posed, tp.E, h.garments['coat'], edge=.055, grow=0); tp.ob.vertex_groups['shown'].add([int(i) for i in np.where(m)[0]], 1., 'REPLACE'); print('  jumper sleeve shown', int(m.sum()), 'of', int(((ta > .6) & (wd < .14)).sum()))
def jonas_telefon(h, sit=False):
    """indoor outfit for the phone shot (right arm raised): the short sleeve of the t-shirt under the overshirt is masked, so that no light strip shows at the shoulder"""
    PA.OUTFITS_EXTRA[('jonas', 'drinnen')](h, sit); B = h.body_info; tp = h.garments['top']; tr = tp.rest0; ta = tp.W[:, [B.ix[b+S] for S in ('.L', '.R') for b in ('upperarm01', 'upperarm02')]].sum(1)
    m = (ta > .30) | (np.abs(tr[:, 0]) > .150); tp.ob.vertex_groups['shown'].remove([int(i) for i in np.where(m)[0]]); print('  t-shirt sleeve hidden', int(m.sum()))
OUTFITS_EXTRA.update({('jonas', 'strasse_aermel'): jonas_aermel, ('jonas', 'drinnen_telefon'): jonas_telefon})

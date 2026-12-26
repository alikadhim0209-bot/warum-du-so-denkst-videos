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
    for n in ('tie', 'knot'):      # the scarf covers the upper part of the tie: masked, so that nothing red comes through the knit
        if n in h.parts: o = h.parts[n]; W.mask_part(o, np.array([(o.matrix_world @ v.co).z > z for v in o.data.vertices]))
OUTFITS_EXTRA[('jonas', 'strasse')](h, sit); _schal(h, BLAU, rx=.122, ry=.158, height=.175, tail=(.026, .30, .125))
def viktor(h, sit=False): PA.viktor_anzug(h, sit); _schal(h, GRAU, rx=.126, ry=.162, height=.185, tail=(.034, .30, .130))
OUTFITS_EXTRA = {('emil', 'schal'): emil, ('jonas', 'schal'): jonas, ('viktor', 'schal'): viktor}

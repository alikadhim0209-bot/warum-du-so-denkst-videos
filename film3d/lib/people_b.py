"""Indoor / work outfits of lena, karim, ruth and the schoolboy emil (10).
Registry of actors.py: CAST_EXTRA['emil'] (build = data like cast.CAST), OUTFITS_EXTRA[(key, outfit)] = builder(h, sit).
A builder dresses h and leaves it in the pose in which the cloth was baked: standing = base_pose() here (arms hanging free), sitting = the pose set by actors.py.
The garments keep their ARMATURE modifier, later poses deform them.  Cloth is cached in cache/*.npz (first bake 2-6 min per variant)."""
import copy, math, os
import numpy as np, bpy
from mathutils import Vector, Matrix
import cast, wardrobe as W

def _arm(s, dz=0.): return dict(target=(s*.125, -.070, -.500+dz), pole=(s*.35, 1, 0), hand=dict(dir=(.0, -.26, -1), palm=(-s, -.05, .0), curl=(17, 23, 28, 33), thumb=(8, 12, 14), thumb_in=8))
def base_pose(k=1.):
    """neutral standing pose, arms hanging free of the body; k = body size relative to an adult of 1.70 m"""
    def sc(a): a['target'] = tuple(x*k for x in a['target']); return a
    return dict(stance='L', hip_roll=1.5, hip_yaw=0, chest=(1, 0, 0), neck=(2, 0, 0), head=(-1, 0, 0), eyes=(0, 0), over=.03*k, foot_L=(.095*k, 0, 9), foot_R=(-.10*k, -.015, -11), clav_L=(0, 3, 0), clav_R=(0, -3, 0), arm_L=sc(_arm(1)), arm_R=sc(_arm(-1)))
def _spec(h, outfit, sit, k=1.):
    """standing: neutral pose of this module; sitting: the pose actors.py has already put into h.spec"""
    h.spec = dict(h.spec, outfit=copy.deepcopy(outfit), pose=h.spec['pose'] if sit else base_pose(k)); return h.spec
def _knit(key, sit, drop=('coat', 'bag', 'cup', 'scarf'), **over):
    O = {k: copy.deepcopy(v) for k, v in cast.OUTFITS[key].items() if k not in drop}
    for k, v in over.items(): O.setdefault(k, {}); O[k] = dict(O[k], **v)
    if sit:                                                                                # the lap pushes the cloth: slower move, a little longer settling
        for k in ('top',): O[k]['sim'] = dict(O[k].get('sim', {}), f_pose=34, f_end=66)
    return O
def _finish(h, G=None): cast.pose_member(h); return h

# ------------------------------------------------------------------ generic layered outfit (trousers, top, open or closed outer layer)
def _put(h, ob, mat): W.set_mat(ob, mat); return ob
def _bv(h, *names): return [W.bvh_posed(h, h.parts[n]) for n in names if n in h.parts]
def dress(h, O):
    """O: shoes, trousers=dict(fabric, spec, mat), top=dict(kind 'knit'|'shirt'|'sweat', spec, mat, ...), outer=dict(front, break_, spec, mat, lapel|band|zip, ...)"""
    B = W.Body(h); hz = B.J['upperleg01.L'][2]; N0 = B.J['neck01']; k = h.spec.get('size', 1.); wa = B.arm['.L']+B.arm['.R']; torso = np.clip(1-B.headw-B.hand, 0, 1); G = {}; sit = bool(h.spec['pose'].get('sit')); nm = h.name+'_'+h.spec['outfit_name']
    sho = cast._shoes(h, W, *O['shoes'][:2], **O['shoes'][2]); mk = lambda *a, **q: W.make_garment(h, B, *a, **q); slow = dict(f_pose=34, f_end=66) if sit else {}
    t = O['trousers']; ztop = hz+t['spec'].get('waist', .075)
    G['trousers'] = g = mk('trousers', lambda **q: W.trouser_shell(h, B, 'trousers', h.col, **q), t['spec'], lambda: W.collider(h, B, extra=[sho]), t['fabric'], pin=lambda co, hd: W._ss(ztop-.06, ztop-.03, co[:, 2]), self_col=False, margin=.003, inner=[], fabric_over=t.get('over'))
    co = g.rest0; f1 = W._ss(.13, .02, np.abs(co[:, 2]-(hz-.17)))*(co[:, 1] < -.02); f2 = W._ss(.09, .0, np.abs(co[:, 2]-B.J['lowerleg01.L'][2]))*(co[:, 1] < -.04)*.7; W._attr(g.ob.data, 'fade', np.maximum(f1, f2)*.45); W.finish_cloth(h, g.ob, .0014, .022); _put(h, g.ob, W.fabric_mat(nm+'_trousers', **t['mat']))
    # --- top
    t = O['top']; body0 = W._body_bvh(h, B)[0]; kind = t.get('kind', 'knit'); rib = t.get('rib', .045); hemz = hz-t['spec']['length']; elb = abs(B.J['lowerarm01.L'][0]); sleeve = lambda co: np.abs(co[:, 0]) > elb; hemk = t.get('hem_shrink', 1.)
    G['top'] = g = mk('top', lambda **q: W.top_shell(h, B, 'top', h.col, **q), t['spec'], lambda: W.collider(h, B, inflate=.007*(B.leg > .3)), t.get('fabric', 'fine'), pin=lambda co, hd: W._ss(.035, .008, hd)*(co[:, 2] > N0[2]-.09)*(np.abs(co[:, 0]) < .14*k),
        shrink=lambda co, hd: W._ss(rib+.012, rib-.004, hd)*np.where(sleeve(co), 1., hemk*(co[:, 2] < hemz+.1)), self_col='outer' not in O and not sit, shrink_max=t.get('shrink', .16), grow=t.get('grow', .03), inner=[body0, G['trousers'].bvh], margin=.0045 if kind != 'shirt' else .0035, limit=(.0016, .0045, 12) if kind != 'shirt' else (.0011, .0032, 14), spread=25, fabric_over=t.get('over'), **dict(slow, **t.get('sim', {})), tag=[hemk] if hemk != 1 else None)
    W.finish_cloth(h, g.ob, t.get('thick', .0030), .0, hem_factor=1.01); mt = W.fabric_mat(nm+'_top', **(dict(rib_w=rib) if kind != 'shirt' else {}), **t['mat']); _put(h, g.ob, mt)
    if 'collar' in t: _put(h, W.neckband(h, g, B, body_bvh=body0, thick=t.get('thick', .0034), **t['collar']), W.fabric_mat(nm+'_band', **dict(t['mat'], kind=t.get('band_kind', 'rib'))))
    if 'shirt' in O:                                                                       # only a collar that shows above the jumper
        q = dict(O['shirt']['spec']); tk = q.pop('tuck', False); un = _bv(h, 'collar')+[g.bvh]; _put(h, W.shirt_collar(h, g, B, body0, under=un if tk else None, over=None if tk else un, **q), W.fabric_mat(nm+'_shirt', **O['shirt']['mat']))
    if kind == 'shirt':
        _put(h, W.shirt_collar(h, g, B, body0, over=[g.bvh], **t['leaf']), mt); _put(h, W.placket(h, g, B, x=.016, width=.032, thick=.0009, z_top=t['spec']['neck'][0]-.028, **t.get('placket', {})), mt)
        z0 = N0[2]+t['spec']['neck'][0]-.075; n = int((z0-hemz-.05)/.082)+1; _put(h, W.buttons(h, g, 'shirtbuttons', [(0, -.16, z0-.082*i) for i in range(n)], r=.0056, off=.0055), W.horn_mat(nm+'_btn', t.get('btn', (.75, .73, .68))))
    if 'pocket' in t: _put(h, _kangaroo(h, g, B, **t['pocket']), mt)
    # --- outer layer
    top = G['top']; h.garments = G; h.body_info = B; outer = top
    if 'outer' in O:
        t = O['outer']; fr = t['front']; zb = N0[2]-t['break_']; infl = .006*torso*(1-B.leg)+.010*(B.leg > .3)+t.get('arm_infl', .006)*np.clip(wa, 0, 1); sp = dict(t['spec']); hem = hz-sp.pop('below'); sk = (hz+.05, hem, sp.pop('flare', .012), sp.pop('extra', .016))
        def front(z, sg): z = np.asarray(z); z1 = N0[2]-.03; return fr[0]+fr[1]*W._ss(zb+.05, hz-.1, z)+(fr[2]-fr[0])*np.clip((z-zb)/(z1-zb), 0, 1)**.9+.004*sg
        wt = lambda co: np.array([wa[[j for _, j, _ in B.kd.find_n(p, 3)]].mean() for p in co]); legk = .55 if sit else .2
        def wfix(co, w):
            z = W._ss(hz+.02, hz-.10, co[:, 2])*(np.abs(co[:, 0]) < .34*k)*(co[:, 2] < hz+.05); r = np.zeros_like(w); l = W._ss(-.08, .08, co[:, 0]); r[:, B.ix['root']] = 1-legk; r[:, B.ix['upperleg01.L']] = legk*l; r[:, B.ix['upperleg01.R']] = legk*(1-l); return w*(1-z[:, None])+r*z[:, None]
        def col(): tc = W.trunk_copy(h, top); c = W.collider(h, B, inflate=infl, thick=.004, extra=[tc], friction=4.); bpy.data.objects.remove(tc); return c
        cuffk = t.get('cuff_shrink', 0.); sl = t.get('sleeve_pin', (.15, .60)); ed = t.get('edge_pin', 0.)
        G['coat'] = g = mk('coat', lambda **q: W.top_shell(h, B, 'coat', h.col, skirt=sk, front=front, **q), sp, col, t.get('fabric', 'coat'), pin=lambda co, hd: np.maximum.reduce([W._ss(.05, .015, hd)*(co[:, 2] > N0[2]-.055)*(np.abs(co[:, 0]) < .15*k)*(co[:, 1] > N0[1]-.035), sleeve(co)*(sl[0]+sl[1]*W._ss(.07, .03, hd)), (wt(co) > .5)*t.get('arm_pin', .06)]), pin_k=8.,
            shrink=(lambda co, hd: W._ss(rib+.012, rib-.004, hd)*(sleeve(co) | (co[:, 2] < hem+.07)*(np.abs(co[:, 0]) > .06))) if cuffk else None, shrink_max=cuffk, inner=[top.trunk, body0, G['trousers'].bvh], margin=t.get('margin', .0060), fabric_over=dict(dict(bend=12., damp=10, friction=4.), **t.get('over', {})), smooth=3, limit=t.get('limit', (.0009, .0026, 50)), spread=60, wfix=wfix, tag=['b1', sk, fr, t['break_'], legk, sl], **dict(slow, f_end=74 if sit else 62, **t.get('sim', {})))
        ta = top.W[:, [B.ix[b+S] for S in ('.L', '.R') for b in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist')]].sum(1); tr = top.rest0; back = (ta < .6) & (tr[:, 2] < N0[2]-.09) & (tr[:, 1] > .02) & (tr[:, 2] > hem+.03); wd = np.min([np.linalg.norm(tr-B.J['wrist'+S_], axis=1) for S_ in ('.L', '.R')], 0)
        rd = W._get(top.ob.data, 'rib_d'); show = t.get('cuff_show', .012); poke = W.poking(top.posed, top.E, g, edge=.05, grow=1) & (rd > .036); W.mask_part(top.ob, ((ta > .6) & ((rd > show) | (wd > .10))) | back | poke)
        W.finish_cloth(h, g.ob, t.get('thick', .0026), .030, hem_factor=1.3); mc = W.fabric_mat(nm+'_outer', **(dict(rib_w=rib) if t.get('rib') else {}), **t['mat']); _put(h, g.ob, mc); outer = g
        if 'lapel' in t: _put(h, W.tailored_collar(h, g, B, front, zb, N0[2], [body0]+_bv(h, 'collar', 'shirtcollar'), **t['lapel']), mc)
        if 'band' in t: _put(h, _edge_band(h, g, B, front, **t['band']), W.fabric_mat(nm+'_oband', **dict(t['mat'], kind='rib', seams=False)))
        for i, q in enumerate(t.get('pockets', ())): _put(h, W.patch(h, g, f'pocket{i}', (q[0], -.16, hz+q[1]), q[2], q[3], tilt=q[4], thick=.0024, off=.003, flap=q[5] if len(q) > 5 else .001), mc)
        if 'buttons' in t: x, z0, dz, n, r = t['buttons']; _put(h, W.buttons(h, g, 'buttons', [(x, -.16, z0+hz-dz*i) for i in range(n)], r=r, off=t.get('button_off', .0045)), W.horn_mat(nm+'_horn', t.get('horn', (.035, .02, .012))))
    if 'hood' in O: _put(h, _hood(h, outer, B, body0, inner=[o.bvh for o in G.values() if o is not G['trousers']], **O['hood']), mt)
    if 'cords' in O: _cords(h, top, B, nm, **O['cords'])
    cast._hide_body(h, B, wrist=O.get('wrist_hide', .055)); return G

def _edge_band(h, g, B, front, width=.030, name='lapels', thick=.0032, off=.0022, n=260, m=7):
    """ribbed front band of a cardigan / zip facing: runs along the whole open edge (hem - neck - hem) and covers it"""
    b = g.rest0[:, 2].min()+.004; ch = W._chain(g, B, front, b); P = W._smooth1(g.posed[ch], 6); P, t = W._resample(P, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; kd = W._kd(g.posed); d0 = W._get(g.ob.data, 'hem_d'); V = np.zeros((n, m, 3)); c = np.array([g.posed[[j for _, j, _ in kd.find_n(p, 60)]].mean(0) for p in P]); D = c-P; D -= T*np.einsum('ij,ij->i', D, T)[:, None]; D /= np.linalg.norm(D, axis=1)[:, None]; D = W._smooth1(D, 15); D /= np.linalg.norm(D, axis=1)[:, None]
    nn = W._smooth1(np.array([W._snap(g.bvh, p+d*.006, 0)[1] for p, d in zip(P, D)]), 12); nn /= np.linalg.norm(nn, axis=1)[:, None]
    for i in range(n):
        for j in range(m):
            u = j/(m-1); q = P[i]+D[i]*(u*width-.003); r = g.bvh.find_nearest(Vector(q)); V[i, j] = np.array(r[0])*.7+q*.3 if j else q; dd = (V[i, j]-np.array(r[0])) @ nn[i]; V[i, j] += nn[i]*(off+.0012*math.sin(u*math.pi)-dd)
    V[1:-1] = V[1:-1]*.4+.3*(V[2:]+V[:-2]); uv = np.stack([np.repeat(t, m), np.tile(np.linspace(0, width, m), n)], 1); hd = np.tile(np.minimum(np.linspace(0, width, m), width-np.linspace(0, width, m)), n)
    return W._attach(h, g, name, V.reshape(-1, 3), W._grid_faces(n, m), uv, attrs=dict(hem_d=hd*0+.02, seam_d=hd*0+9), sub=1, solid=thick)

def _kangaroo(h, g, B, w=.24, l=.15, z=.05):
    """front pocket of a hoodie: trapezoid with slanted hand openings"""
    hz = B.J['upperleg01.L'][2]; p, x, up, n = g.at((0, -.16, hz+z)); nx, ny = 26, 14; V = []; uv = []; hd = []
    for i in range(nx):
        for j in range(ny):
            u, v = i/(nx-1)*2-1, j/(ny-1); ww = w/2*(1-.34*W._ss(.30, 1, v)); q, nr = W._snap(g.trunk, p+x*u*ww+up*(v-.5)*l, .0035); V.append(q+nr*.004*(1-u*u)*math.sin(v*math.pi)); uv.append((u*ww+17, v*l)); hd.append(min((1-abs(u))*ww, (1-v)*l, v*l))
    V = np.array(V).reshape(nx, ny, 3)
    for _ in range(4): V[1:-1] = V[1:-1]*.5+.25*(V[2:]+V[:-2]); V[:, 1:-1] = V[:, 1:-1]*.5+.25*(V[:, 2:]+V[:, :-2])
    V = np.array([W._out(g.trunk, q, .0025) for q in V.reshape(-1, 3)]); return W._attach(h, g, 'kangaroo', V, W._grid_faces(nx, ny), uv, attrs=dict(hem_d=hd, seam_d=np.array(hd)*0+9), sub=1, solid=.0024)

def _hood(h, g, B, body0, inner=(), size=1., name='hood', n=110, gap=.006):
    """hood lying on the back: a soft double roll that starts at the neckline, stands a little at the sides and hangs down behind"""
    a, b = W.neck_axis(h); ax = (b-a)/np.linalg.norm(b-a); loop = W.neck_loop(h.garments['top'], B); P = W._smooth1(h.garments['top'].posed[loop], 8, True); c = P.mean(0); mw = np.array(h.rig.matrix_world)[:3, :3]; fr = mw @ [0, -1., 0]; fr -= ax*(fr @ ax); fr /= np.linalg.norm(fr); si = np.cross(ax, fr)
    ang = np.array([math.atan2((p-c) @ si, (p-c) @ fr) for p in P]) % (2*np.pi); o = np.argsort(ang); th = np.linspace(.10, 2*np.pi-.10, n); Q = np.stack([np.interp(th, ang[o], P[o][:, j], period=2*np.pi) for j in range(3)], 1); rng = np.random.default_rng(5); ph = rng.random(12)*6.28; m = 34; V = np.zeros((n, m, 3)); s = size
    for i, p in enumerate(Q):
        e = min(th[i], 2*np.pi-th[i])/np.pi; f = W._ss(.05, .85, e); r = p-c; r -= ax*(r @ ax); r /= np.linalg.norm(r); wob = 1+.10*math.sin(3*th[i]+ph[0])+.07*math.sin(7*th[i]+ph[1])
        up, out, low, back = s*(.026+.022*W._ss(.1, .55, e))*wob, s*(.016+.060*f)*wob, s*(.030+.100*W._ss(.45, 1, e)), s*(.010+.030*f)
        K = np.array([[.004, -.008], [.003, up*.45], [.010, up*.95], [.010+out*.35, up*1.10], [.010+out*.80, up*.72], [.012+out*1.05, up*.10], [.012+out*1.0, -low*.55], [.010+out*.75, -low*.95], [.008+out*.35, -low*.92], [.006+out*.10, -low*.5]]); u = np.linspace(0, 1, len(K)); uu = np.linspace(0, 1, m); x = np.interp(uu, u, K[:, 0]); y = np.interp(uu, u, K[:, 1])
        for _ in range(3): x[1:-1] = x[1:-1]*.5+.25*(x[2:]+x[:-2]); y[1:-1] = y[1:-1]*.5+.25*(y[2:]+y[:-2])
        for j in range(m): w = .0035*math.sin(9*th[i]+uu[j]*7+ph[2])*f+.0028*math.sin(17*th[i]-uu[j]*11+ph[3]); V[i, j] = p+r*(x[j]+w*uu[j])+ax*y[j]*(1-.45*uu[j])+np.array([0, 0, 1.])*y[j]*.45*uu[j]
    F = W._grid_faces(n, m); E = np.unique(np.sort(np.array([[f_[a_], f_[(a_+1) % 4]] for f_ in F for a_ in range(4)]), 1), axis=0); V = V.reshape(-1, 3); V = W.push_out(V, E, [body0], gap, 3); V = W.soft_push(V, E, list(inner), .004, it=5, spread=14); V = W.laplace(V, E, 3, .5); V = W.push_out(V, E, list(inner)+[body0], .003, 2)
    G = V.reshape(n, m, 3); dl = np.linalg.norm(np.diff(G, axis=1), axis=2).mean(0); tv = np.concatenate([[0], np.cumsum(dl)]); L = np.linalg.norm(np.diff(G[:, m//2], axis=0), axis=1); tu = np.concatenate([[0], np.cumsum(L)]); uv = np.stack([np.repeat(tu, m), np.tile(tv, n)], 1); hd = np.minimum(np.repeat(tu, m), tu[-1]-np.repeat(tu, m))
    return W._attach(h, g, name, V, F, uv, attrs=dict(hem_d=hd, seam_d=hd*0+9), sub=1, solid=.0028)

def _tube(P, r, R=8):
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; V = []
    for p, t in zip(P, T): X = np.cross(t, [.3, 1, .1]); X /= np.linalg.norm(X); Y = np.cross(t, X); V += [p+(X*math.cos(2*math.pi*q/R)+Y*math.sin(2*math.pi*q/R))*r for q in range(R)]
    n = len(P); return V, W._grid_faces(n, R)+[(q*R+R-1, q*R, (q+1)*R, (q+1)*R+R-1) for q in range(n-1)], np.zeros((len(V), 2))
def _cords(h, g, B, nm, color=(.75, .74, .70), x=.030, z=-.045, l=(.125, .105), r=.0021):
    N0 = B.J['neck01']; par = []
    for s, L in zip((1, -1), l):
        P = [];
        for i in range(24): t = i/23; p, X, up, n = g.at((s*(x+.010*t+.003*math.sin(t*5+s)), -.16, N0[2]+z-L*t)); q, n = W._snap(g.trunk, p, .0035); P.append(q)
        P = W._smooth1(P, 4); par.append(_tube(P, r)); par.append(_tube(P[-1]+np.outer(np.linspace(0, 1, 5), P[-1]-P[-4])*.9, r*1.35))
    V, F, uv = W._join(par); return _put(h, W._attach(h, g, 'cords', V, F, uv, attrs=dict(hem_d=np.full(len(V), .05), seam_d=np.full(len(V), 9.)), sub=1), W.fabric_mat(nm+'_cord', 'poplin', color, tile=.006, seams=False))

def _wear(h, name, O, sit, k=1.):
    _spec(h, O, sit, k=k); h.spec['outfit_name'] = name; h.spec['size'] = k; dress(h, h.spec['outfit']); return _finish(h)
_T = lambda key: copy.deepcopy(cast.OUTFITS[key]['trousers'])
def _mat(d, **k): d = copy.deepcopy(d); d['mat'].update(k); return d

# ------------------------------------------------------------------ lena
def lena_drinnen(h, sit=False):
    _spec(h, _knit('lena', sit), sit); cast.dress(h, fuzz=0); return _finish(h)
# ------------------------------------------------------------------ karim
def karim_drinnen(h, sit=False):
    _spec(h, _knit('karim', sit), sit, k=1.05); cast.dress(h, fuzz=0); return _finish(h)

# ------------------------------------------------------------------ ruth: long knitted cardigan over a light fine-knit top
RUTH_IN = dict(shoes=cast.OUTFITS['ruth']['shoes'], trousers=_T('ruth'),
   top=dict(kind='knit', fabric='fine', rib=.030, shrink=.10, spec=dict(length=.055, cuff=-.02, ease_t=.014, ease_a=.009, neck=(.002, .55), voxel=.0095), collar=dict(height=.016, gap=.006), mat=dict(kind='knit', color=(.60, .55, .47), tile=.018, depth=.0006, sheen=.3)),
   outer=dict(front=(.016, .012, .070), break_=.30, fabric='knit', over=dict(bend=2.0, damp=8), rib=True, cuff_shrink=.14, sleeve_pin=(.10, .30), spec=dict(below=.16, flare=.012, extra=.012, ease_t=.030, ease_a=.018, cuff=.004, neck=(.012, .55), voxel=.0098), band=dict(width=.030),
     mat=dict(kind='knit', color=(.115, .150, .135), color2=(.17, .21, .19), tile=.036, melange=.35, sheen=.4), buttons=(.004, .20, .085, 4, .0105), button_off=.0085, horn=(.10, .055, .025), pockets=((.115, -.035, .115, .120, 0), (-.115, -.035, .115, .120, 0))))
def ruth_drinnen(h, sit=False): return _wear(h, 'drinnen', RUTH_IN, sit, k=.96)

# ------------------------------------------------------------------ emil, 10 years, 1.40 m
EMIL = dict(age=10, sex='male', height=1.40,
    macro=dict(child=True, gender=.85, age=.215, muscle=.42, weight=.47, height=.50, proportions=.50, race=dict(caucasian=1.)),
    detail={'head/head-oval': .20, 'head/head-round': .22, 'head/head-fat': .10, 'chin/chin-width': -.10, 'chin/chin-height': -.10, 'cheek/l-cheek-volume': .25, 'cheek/r-cheek-volume': .30, 'cheek/l-cheek-bones': .05,
      'nose/nose-point': .12, 'nose/nose-scale-vert': -.05, 'nose/nose-width3': .05, 'nose/nose-hump': -.10, 'eyes/l-eye-scale': .05, 'eyes/r-eye-scale': .07, 'eyes/r-eye-height2': .05, 'mouth/mouth-scale-horiz': .10, 'mouth/mouth-upperlip-volume': .05,
      'ears/l-ear-wing': .25, 'ears/r-ear-wing': .35, 'ears/l-ear-scale': .05, 'ears/r-ear-scale': .05},
    expression={'mouth-corner-puller': .55, 'mouth-parling': .15, 'eye-left-slit': .08, 'eye-right-slit': .10, 'eyebrows-left-inner-up': .15, 'eyebrows-right-inner-up': .20},
    skin='young_caucasian_male', eyes='blue', brows='eyebrow002', lashes='eyelashes01', skin_notes='fair child skin, few freckles, no beard shadow')
EMIL_LOOK = dict(skin=dict(tone='fair', freckles=.35, redness=.55, oiliness=.22, stubble=0., scalp_stubble=.2, age_wrinkles=0., under_eye=.12, pores=.12, moles=.2, blotches=.3, bump=.6, seed=21),
    hair=dict(style='short_side', color=(.70, .08), seed=9, top=.070, side=.030, fade=0., back=-.35, tex=1.9, vol=1.25, hairline='female'), brows=dict(color='brown', density=.6, thickness=.6), lashes=dict(length=.85), fuzz=0)
_E = 1.40/1.70
EMIL['pose'] = base_pose(_E)
EMIL['pose_sit'] = dict(foot_L=(.105, -.39, 10), foot_R=(-.105, -.36, -12), arm_L=dict(target=(-.030, -.265, -.275), pole=(.75, .8, -.25), hand=dict(dir=(-.22, -.96, -.16), palm=(-.10, .0, -1), curl=(14, 18, 22, 26), thumb=(8, 10, 12), thumb_in=6)),
   arm_R=dict(target=(.035, -.245, -.280), pole=(-.75, .8, -.25), hand=dict(dir=(.26, -.95, -.16), palm=(.10, .0, -1), curl=(16, 20, 24, 28), thumb=(8, 10, 12), thumb_in=6)))
EMIL_IN = dict(shoes=('shoes04', (.62, .62, .60), dict(rough=.5)), wrist_hide=.040,
   trousers=dict(fabric='denim', spec=dict(hem=.026, hem_r=.066, ease_t=.013, ease_w=.008, waist=.07, voxel=.0085), mat=dict(kind='denim', color=(.030, .058, .125), color2=(.18, .22, .29), wash=.42, stitch=(.012, .018), stitch_color=(.42, .22, .07), sheen=.12)),
   top=dict(kind='sweat', fabric='fine', rib=.040, shrink=.20, grow=.05, over=dict(bend=1.0), spec=dict(length=.075, cuff=.012, ease_t=.026, ease_a=.018, neck=(.004, .50), voxel=.0082), mat=dict(kind='knit', color=(.42, .115, .040), color2=(.50, .17, .07), tile=.011, depth=.00035, melange=.25, sheen=.45),
     pocket=dict(w=.21, l=.125, z=.040)),
   hood=dict(size=.86), cords=dict())
def emil_drinnen(h, sit=False): return _wear(h, 'drinnen', EMIL_IN, sit, k=_E)

OUTFITS_EXTRA = {('ruth', 'drinnen'): ruth_drinnen, ('emil', 'drinnen'): emil_drinnen, ('lena', 'drinnen'): lena_drinnen, ('karim', 'drinnen'): karim_drinnen}
CAST_EXTRA = {'emil': dict(build=EMIL, look=EMIL_LOOK, default='drinnen')}

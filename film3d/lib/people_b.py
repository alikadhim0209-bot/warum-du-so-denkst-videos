"""Indoor / work outfits of lena, karim, ruth and the schoolboy emil (10).
Registry of actors.py: CAST_EXTRA['emil'] (build = data like cast.CAST), OUTFITS_EXTRA[(key, outfit)] = builder(h, sit).
A builder dresses h and leaves it in the pose in which the cloth was baked: standing = base_pose() here (arms hanging free), sitting = the pose set by actors.py.
The garments keep their ARMATURE modifier, later poses deform them.  Cloth is cached in cache/*.npz (first bake 2-6 min per variant)."""
import copy, math, os
import numpy as np, bpy
from mathutils import Vector, Matrix
import cast, people_a, wardrobe as W

def _arm(s, dz=0., x=.125): return dict(target=(s*x, -.070, -.500+dz), pole=(s*.35, 1, 0), hand=dict(dir=(.0, -.26, -1), palm=(-s, -.05, .0), curl=(17, 23, 28, 33), thumb=(8, 12, 14), thumb_in=8))
def base_pose(k=1., x=.125):
    """neutral standing pose, arms hanging free of the body; k = body size relative to an adult of 1.70 m"""
    def sc(a): a['target'] = tuple(x*k for x in a['target']); return a
    return dict(stance='L', hip_roll=1.5, hip_yaw=0, chest=(1, 0, 0), neck=(2, 0, 0), head=(-1, 0, 0), eyes=(0, 0), over=.03*k, foot_L=(.095*k, 0, 9), foot_R=(-.10*k, -.015, -11), clav_L=(0, 3, 0), clav_R=(0, -3, 0), arm_L=sc(_arm(1, x=x)), arm_R=sc(_arm(-1, x=x)))
def _spec(h, outfit, sit, k=1.):
    """standing: neutral pose of this module; sitting: the pose actors.py has already put into h.spec"""
    h.spec = dict(h.spec, outfit=copy.deepcopy(outfit), pose=h.spec['pose'] if sit else base_pose(k, .100 if k < .9 else .125)); return h.spec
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
def _sit_hem(h, B, g, z):
    """seated: a trouser leg that caught on the thigh and hangs too high is pulled down along the shin until its hem is at height z"""
    q = g.posed.copy(); r = g.rest0; J = W.deform(h, np.eye(len(h.bones))[[B.ix['lowerleg01'+s] for s in ('.L', '.R')]+[B.ix['foot'+s] for s in ('.L', '.R')]], np.array([B.J[b+s] for b in ('lowerleg01', 'foot') for s in ('.L', '.R')]))
    for i, s in enumerate((1, -1)):
        leg = r[:, 0]*s > .01; zk = B.J['lowerleg01.L'][2]; zh = r[leg][:, 2].min(); hem = leg & (r[:, 2] < zh+.012); ax = J[i+2]-J[i]; ax /= np.linalg.norm(ax); d = (q[hem][:, 2].mean()-z)/max(-ax[2], .5)
        if d > .012: u = np.clip((zk-r[:, 2])/(zk-zh), 0, 1)*leg; q += np.outer(u*d, ax); print(f'  hem {"LR"[i]} {d*100:.1f} cm down')
    q = W.push_out(q, g.E, [W._body_bvh(h, B)[0]], .004); W._set(g.ob.data, W.undeform(h, g.W, q)); g.posed = q; g._rebvh()
def dress(h, O):
    """O: shoes, trousers=dict(fabric, spec, mat), top=dict(kind 'knit'|'shirt'|'sweat', spec, mat, ...), outer=dict(front, break_, spec, mat, lapel|band|zip, ...)"""
    B = W.Body(h); hz = B.J['upperleg01.L'][2]; N0 = B.J['neck01']; k = h.spec.get('size', 1.); wa = B.arm['.L']+B.arm['.R']; torso = np.clip(1-B.headw-B.hand, 0, 1); G = {}; sit = bool(h.spec['pose'].get('sit')); nm = h.name+'_'+h.spec['outfit_name']
    sho = cast._shoes(h, W, *O['shoes'][:2], **O['shoes'][2]); mk = lambda *a, **q: W.make_garment(h, B, *a, **q); slow = dict(f_pose=34, f_end=66) if sit else {}
    t = O['trousers']; ztop = hz+t['spec'].get('waist', .075)
    G['trousers'] = g = mk('trousers', lambda **q: W.trouser_shell(h, B, 'trousers', h.col, **q), t['spec'], lambda: W.collider(h, B, extra=[sho]), t['fabric'], pin=lambda co, hd: W._ss(ztop-.06, ztop-.03, co[:, 2]), self_col=False, margin=.003, inner=[], fabric_over=t.get('over'))
    if sit and t.get('sit_hem'): _sit_hem(h, B, g, t['sit_hem'])
    co = g.rest0; f1 = W._ss(.13, .02, np.abs(co[:, 2]-(hz-.17)))*(co[:, 1] < -.02); f2 = W._ss(.09, .0, np.abs(co[:, 2]-B.J['lowerleg01.L'][2]))*(co[:, 1] < -.04)*.7; W._attr(g.ob.data, 'fade', np.maximum(f1, f2)*.45); W.finish_cloth(h, g.ob, .0014, .022); _put(h, g.ob, W.fabric_mat(nm+'_trousers', **t['mat']))
    # --- top
    t = O['top']; body0 = W._body_bvh(h, B)[0]; kind = t.get('kind', 'knit'); rib = t.get('rib', .045); hemz = hz-t['spec']['length']; elb = abs(B.J['lowerarm01.L'][0]); sleeve = lambda co: np.abs(co[:, 0]) > elb; hemk = t.get('hem_shrink', 1.); csl = t.get('sleeve_pin', (.05, .55))
    G['top'] = g = mk('top', lambda **q: W.top_shell(h, B, 'top', h.col, **q), t['spec'], lambda: W.collider(h, B, inflate=.007*(B.leg > .3)), t.get('fabric', 'fine'), pin=lambda co, hd: np.maximum(W._ss(.035, .008, hd)*(co[:, 2] > N0[2]-.09)*(np.abs(co[:, 0]) < .14*k), sleeve(co)*(csl[0]+csl[1]*W._ss(.06, .02, hd))), pin_k=4.,      # cuffs stay at the wrist
        shrink=lambda co, hd: W._ss(rib+.012, rib-.004, hd)*np.where(sleeve(co), 1., hemk*(co[:, 2] < hemz+.1)), self_col=t.get('self_col', False), shrink_max=t.get('shrink', .16), grow=t.get('grow', .03), inner=[body0, G['trousers'].bvh], margin=.0045 if kind != 'shirt' else .0035, limit=(.0016, .0045, 12) if kind != 'shirt' else (.0011, .0032, 14), spread=25, fabric_over=t.get('over'), **dict(t.get('sim', {}), **slow), tag=['s1', hemk, csl])
    W.finish_cloth(h, g.ob, t.get('thick', .0030), .0, hem_factor=1.01); mt = W.fabric_mat(nm+'_top', **(dict(rib_w=rib) if kind != 'shirt' else {}), **t['mat']); _put(h, g.ob, mt); mp = W.fabric_mat(nm+'_plain', **t['mat'])
    if 'collar' in t: _put(h, W.neckband(h, g, B, body_bvh=body0, thick=t.get('thick', .0034), **t['collar']), W.fabric_mat(nm+'_band', **dict(t['mat'], kind=t.get('band_kind', 'rib'))))
    if 'shirt' in O:                                                                       # only a collar that shows above the jumper
        q = dict(O['shirt']['spec']); tk = q.pop('tuck', False); un = _bv(h, 'collar')+[g.bvh]; _put(h, W.shirt_collar(h, g, B, body0, under=un if tk else None, over=None if tk else un, **q), W.fabric_mat(nm+'_shirt', **O['shirt']['mat']))
    if kind == 'shirt':
        _put(h, W.shirt_collar(h, g, B, body0, over=[g.bvh], **t['leaf']), mt); _put(h, W.placket(h, g, B, x=.016, width=.032, thick=.0009, z_top=t['spec']['neck'][0]-.042, **t.get('placket', {})), mt)
        if 'plk_low' in t: q = h.parts['placket']; W.mask_part(q, W._co(q.data)[:, 2] < N0[2]+t['plk_low'])            # ends under the apron bib
        z0 = N0[2]+t['spec']['neck'][0]-.075; n = t.get('nbtn') or int((z0-hemz-.05)/.082)+1; _put(h, W.buttons(h, g, 'shirtbuttons', [(0, -.16, z0-.082*i) for i in range(n)], r=.0056, off=.0055), W.horn_mat(nm+'_btn', t.get('btn', (.75, .73, .68))))
    if 'pocket' in t: _put(h, _kangaroo(h, g, B, **t['pocket']), mp)
    # --- outer layer
    top = G['top']; h.garments = G; h.body_info = B; outer = top
    if 'outer' in O:
        t = O['outer']; fr = t['front']; zb = N0[2]-t['break_']; infl = .006*torso*(1-B.leg)+.010*(B.leg > .3)+t.get('arm_infl', .006)*np.clip(wa, 0, 1); sp = dict(t['spec']); hem = hz-sp.pop('below'); sk = (hz+.05, hem, sp.pop('flare', .012), sp.pop('extra', .016))
        def front(z, sg): z = np.asarray(z); z1 = N0[2]-.03; return fr[0]+fr[1]*W._ss(zb+.05, hz-.1, z)+(fr[2]-fr[0])*np.clip((z-zb)/(z1-zb), 0, 1)**.9+.004*sg
        wt = lambda co: np.array([wa[[j for _, j, _ in B.kd.find_n(p, 3)]].mean() for p in co]); legk = .55 if sit else .2
        def wfix(co, w):
            z = W._ss(hz+.02, hz-.10, co[:, 2])*(np.abs(co[:, 0]) < .34*k)*(co[:, 2] < hz+.05); r = np.zeros_like(w); l = W._ss(-.08, .08, co[:, 0]); r[:, B.ix['root']] = 1-legk; r[:, B.ix['upperleg01.L']] = legk*l; r[:, B.ix['upperleg01.R']] = legk*(1-l); return w*(1-z[:, None])+r*z[:, None]
        def col():
            if t.get('free_hem'): return W.collider(h, B, inflate=infl+.013*torso*(1-B.leg)+.004*(B.leg > .3), thick=.004, friction=3., drop=B.hand > .3, smooth=40)       # one smooth inner body: the hem of the layer below would catch the skirt of the jacket
            tc = W.trunk_copy(h, top); c = W.collider(h, B, inflate=infl, thick=.004, extra=[tc], friction=4.); bpy.data.objects.remove(tc); return c
        cuffk = t.get('cuff_shrink', 0.); sl = t.get('sleeve_pin', (.35, .50)); ap = t.get('arm_pin', .30); hp = t.get('hem_pin', .08 if sit else .25); ed = t.get('edge_pin', .35); bp = t.get('btn_pin', 0)
        G['coat'] = g = mk('coat', lambda **q: W.top_shell(h, B, 'coat', h.col, skirt=sk, front=front, **q), sp, col, t.get('fabric', 'coat'), pin=lambda co, hd: np.maximum.reduce([W._ss(.05, .015, hd)*(co[:, 2] > N0[2]-.055)*(np.abs(co[:, 0]) < .15*k)*(co[:, 1] > N0[1]-.035), sleeve(co)*(sl[0]+sl[1]*W._ss(.07, .03, hd)), (wt(co) > .5)*ap, hp*W._ss(hz+.12, hem+.02, co[:, 2])*(np.abs(co[:, 0]) < .34*k)*(wt(co) < .3), bp*np.exp(-((co[:, 2]-zb)/.022)**2)*(np.abs(co[:, 0]) < .045)*(co[:, 1] < N0[1]), ed*W._ss(.035, .0, hd)*(co[:, 1] < -.03)*(np.abs(co[:, 0]) < .11*k)*(co[:, 2] < N0[2]-.08)]), pin_k=8.,
            shrink=(lambda co, hd: W._ss(rib+.012, rib-.004, hd)*(sleeve(co) | ((co[:, 2] < hem+.07)*(np.abs(co[:, 0]) > .06) & (not t.get('hem_free'))))) if cuffk else None, shrink_max=cuffk, inner=[top.trunk, body0, G['trousers'].bvh], margin=t.get('margin', .0060), fabric_over=dict(dict(bend=12., damp=10, friction=4.), **t.get('over', {})), smooth=3, self_col=t.get('self_col', False), limit=t.get('limit', (.0009, .0026, 50)), spread=60, wfix=wfix, tag=['b1', sk, fr, t['break_'], legk, sl, ed, ap, hp, bool(t.get('hem_free')), *([bp] if bp else []), *(['fh2'] if t.get('free_hem') else [])], **{**slow, 'f_end': 64 if sit else 62, **t.get('sim', {})})
        _shoulders(h, g, B, N0, elb, [body0])
        if t.get('press'):                                                                 # tailored jackets are pressed: no belt-like fold where the hips hold the cloth, no bell-shaped forearm
            r = g.rest0; w = W._ss(hz-.08, hz-.02, r[:, 2])*W._ss(hz+.24, hz+.16, r[:, 2])*(np.abs(r[:, 0]) < .34*k); hd = W._get(g.ob.data, 'hem_d'); w = np.maximum(w*W._ss(.0, .03, hd), t.get('press_arm', 0)*W._ss(elb-.06, elb+.03, np.abs(r[:, 0]))*W._ss(.0, .14, hd)); q = W.laplace(g.posed, g.E, t['press'], .5, w); people_a._move(h, W, g, W.push_out(q, g.E, [body0, G['trousers'].bvh], .010, 3, mask=w > .02))
        ta = top.W[:, [B.ix[b+S] for S in ('.L', '.R') for b in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist')]].sum(1); tr = top.rest0; back = (ta < .6) & (tr[:, 2] < N0[2]-.09) & (tr[:, 1] > .02) & (tr[:, 2] > hem+.03); wd = np.min([np.linalg.norm(tr-B.J['wrist'+S_], axis=1) for S_ in ('.L', '.R')], 0)
        rd = W._get(top.ob.data, 'rib_d'); show = t.get('cuff_show', .012); poke = W.poking(top.posed, top.E, g, edge=.05, grow=1) & (rd > .036) & ((ta > .3) | (np.abs(tr[:, 0]) > fr[2]+.045*k) | (tr[:, 1] > 0)); pad = (np.abs(tr[:, 0]) > t.get('pad', 9.)) & (tr[:, 2] > N0[2]-.24) & (wd > .07); W.mask_part(top.ob, pad | ((ta > .6) & ((rd > show) | (wd > .10))) | back | poke | (np.abs(tr[:, 0]) > fr[0]+fr[1]+.035) & (tr[:, 2] < hz+.07) & (tr[:, 2] < zb-.05))
        W.finish_cloth(h, g.ob, t.get('thick', .0026), .030, hem_factor=1.3); mc = W.fabric_mat(nm+'_outer', **(dict(rib_w=rib) if t.get('rib') else {}), **t['mat']); _put(h, g.ob, mc); outer = g
        if 'lapel' in t: _put(h, W.tailored_collar(h, g, B, front, zb, N0[2], [body0]+_bv(h, 'collar', 'shirtcollar'), **t['lapel']), mc)
        if 'band' in t: _put(h, _edge_band(h, g, B, front, **t['band']), W.fabric_mat(nm+'_oband', **dict(t['mat'], kind='rib', seams=False)))
        for i, q in enumerate(t.get('pockets', ())): _put(h, W.patch(h, g, f'pocket{i}', (q[0], -.16, hz+q[1]), q[2], q[3], tilt=q[4], thick=.0024, off=.003, flap=q[5] if len(q) > 5 else .001), mc)
        if 'buttons' in t: x, z0, dz, n, r = t['buttons']; _put(h, W.buttons(h, g, 'buttons', [(x, -.16, z0+hz-dz*i) for i in range(n)], r=r, off=t.get('button_off', .0045)), W.horn_mat(nm+'_horn', t.get('horn', (.035, .02, .012))))
    if 'hood' in O: _put(h, _hood(h, outer, B, body0, inner=[o.bvh for o in G.values() if o is not G['trousers']], **O['hood']), mp)
    if 'cords' in O: _cords(h, top, B, nm, **O['cords'])
    cast._hide_body(h, B, wrist=O.get('wrist_hide', .055)); return G

def _shoulders(h, g, B, N0, el, inner):
    """shoulder pads and canvas: no pinched armhole seams, no steps on the upper sleeve (same recipe as people_a.jacket)"""
    k = h.spec.get('size', 1.); r = g.rest0; ax = np.abs(r[:, 0]); sd = W._get(g.ob.data, 'seam_d'); hd = W._get(g.ob.data, 'hem_d'); up = W._ss(N0[2]-.34*k, N0[2]-.24*k, r[:, 2])*W._ss(.10*k, .14*k, ax)*W._ss(.03, .07, hd)
    w = up*np.maximum(W._ss(.07, .015, sd), .5*W._ss(.17*k, .22*k, ax)*W._ss(el+.06, el-.02, ax)); q = W.laplace(g.posed, g.E, 40, .5, w); people_a._move(h, W, g, W.push_out(q, g.E, inner, .009, 3, mask=w > .02))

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

def _hood(h, g, B, body0, inner=(), size=1., name='hood', n=110, gap=.006, opening=.04):
    """hood lying on the back: a soft double roll that starts at the neckline, stands a little at the sides and hangs down behind"""
    a, b = W.neck_axis(h); ax = (b-a)/np.linalg.norm(b-a); loop = W.neck_loop(h.garments['top'], B); P = W._smooth1(h.garments['top'].posed[loop], 8, True); c = P.mean(0); mw = np.array(h.rig.matrix_world)[:3, :3]; fr = mw @ [0, -1., 0]; fr -= ax*(fr @ ax); fr /= np.linalg.norm(fr); si = np.cross(ax, fr)
    ang = np.array([math.atan2((p-c) @ si, (p-c) @ fr) for p in P]) % (2*np.pi); o = np.argsort(ang); th = np.linspace(opening, 2*np.pi-opening, n); Q = np.stack([np.interp(th, ang[o], P[o][:, j], period=2*np.pi) for j in range(3)], 1); rng = np.random.default_rng(5); ph = rng.random(12)*6.28; m = 34; V = np.zeros((n, m, 3)); s = size
    for i, p in enumerate(Q):
        e = (min(th[i], 2*np.pi-th[i])-opening*.9)/(np.pi-opening*.9); f = W._ss(.05, .85, e); r = p-c; r -= ax*(r @ ax); r /= np.linalg.norm(r); wob = 1+.13*math.sin(3*th[i]+ph[0])+.10*math.sin(7*th[i]+ph[1])
        q_ = .30+.70*W._ss(.02, .30, e); up, out, low = s*(.018+.016*W._ss(.12, .6, e))*wob*q_, s*(.010+.010*W._ss(.05, .45, e)+.030*W._ss(.5, 1, e))*wob*q_, s*(.022+.018*W._ss(.1, .5, e)+.085*W._ss(.55, 1, e))*q_
        K = np.array([[.004, -.008], [.003, up*.45], [.010, up*.95], [.010+out*.35, up*1.10], [.010+out*.80, up*.72], [.012+out*1.05, up*.10], [.012+out*1.0, -low*.55], [.010+out*.75, -low*.95], [.008+out*.35, -low*.92], [.006+out*.10, -low*.5]]); u = np.linspace(0, 1, len(K)); uu = np.linspace(0, 1, m); x = np.interp(uu, u, K[:, 0]); y = np.interp(uu, u, K[:, 1])
        for _ in range(3): x[1:-1] = x[1:-1]*.5+.25*(x[2:]+x[:-2]); y[1:-1] = y[1:-1]*.5+.25*(y[2:]+y[:-2])
        for j in range(m): w = .0050*math.sin(9*th[i]+uu[j]*9+ph[2])*f+.0036*math.sin(16*th[i]-uu[j]*13+ph[3])*f+.0022*math.sin(27*th[i]+uu[j]*17+ph[4]); V[i, j] = p+r*(x[j]+w*uu[j])+ax*y[j]*(1-.45*uu[j])+np.array([0, 0, 1.])*y[j]*.45*uu[j]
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

def _surf_ribbon(h, g, P, w, off, name, mat, bvs, m=5, thick=.0018, uvx=0., it=10, fit=True):
    """flat strap that runs over the posed points P and lies on the surfaces bvs"""
    P, t = W._resample(P, max(24, int(sum(np.linalg.norm(np.diff(np.asarray(P), axis=0), axis=1))/.008))); c = P.mean(0)
    def normals(P): N = np.array([min((bv.find_nearest(Vector(p)) for bv in bvs), key=lambda r: r[3] if r[0] is not None else 9)[1] for p in P]); N = W._smooth1(N, 20); return N/np.linalg.norm(N, axis=1)[:, None]
    def lay(q, n, o, only_up=False):                                                   # seen from outside: first surface along the normal
        d = [x[3] for x in (bv.ray_cast(Vector(q+n*.07), Vector(-n), .13) for bv in bvs) if x[0] is not None]; return q if not d or (only_up and .07-min(d)+o <= 0) else q+n*(.07-min(d)+o)
    for _ in range(4 if fit else 0): P = W._smooth1(P, it); N = normals(P); P = np.array([lay(p, n, off) for p, n in zip(P, N)])
    if fit: P = W._smooth1(P, 3)
    N = normals(P); N = W._smooth1(N, 12); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N -= T*np.einsum('ij,ij->i', N, T)[:, None]; N /= np.linalg.norm(N, axis=1)[:, None]; S = np.cross(N, T); V = []; uv = []; hd = []
    for i in range(len(P)):
        for j in range(m): u = (j/(m-1)-.5)*w; q = P[i]+S[i]*u; V.append(q); uv.append((u+uvx, t[i])); hd.append(w/2-abs(u))
    V = np.array(V)
    V = np.array([lay(q, N[i//m], off*.8, True) for i, q in enumerate(V)])
    G = V.reshape(-1, m, 3); G[1:-1] = G[1:-1]*.5+.25*(G[2:]+G[:-2]); return _put(h, W._attach(h, g, name, G.reshape(-1, 3), W._grid_faces(len(P), m), uv, attrs=dict(hem_d=hd, seam_d=np.array(hd)*0+9), sub=1, solid=thick), mat)

def _apron(h, B, nm, sit, mat, bib=.115, top_z=-.185, waist=.115, low=-.34, side=.235, vox=.0105):
    """bib apron: one flat cut panel (bib + skirt) that is laid around the front, simulated, plus neck strap and waist ties.  z values relative to neck01 / hip joint"""
    G = h.garments; g = G['top']; tr = G['trousers']; N0 = B.J['neck01']; hz = B.J['upperleg01.L'][2]; zt, zw, zl = N0[2]+top_z, hz+waist, hz+low; wa = B.arm['.L']+B.arm['.R']+B.hand
    sm = g.sleeve_v; src = np.concatenate([g.rest0[~sm], tr.rest0]); nz = int((zt-zl)/vox)+1; zs = np.linspace(zt, zl, nz); th = np.linspace(-math.pi*.62, math.pi*.62, 181); d = np.stack([np.sin(th), -np.cos(th)], 1); R = []
    for z in zs: q = src[(np.abs(src[:, 2]-max(z, hz-.06)) < .018) & (np.abs(src[:, 0]) < .24)][:, :2]; c = np.array([0, q[:, 1].mean()]); sup = ((q-c) @ d.T).max(0)+.010; R.append((c[1], sup))
    cy = np.convolve(np.pad([a for a, _ in R], 6, 'edge'), np.ones(13)/13, 'valid'); S_ = np.array([s for _, s in R]); S_ = np.stack([np.convolve(np.pad(S_[:, k], 5, 'edge'), np.ones(11)/11, 'valid') for k in range(S_.shape[1])], 1)
    nx = 2*int(side/vox)+1; V = np.zeros((nz, nx, 3)); half = np.interp(zs, [zl, zw-.02, zw+.02, zw+.10, zt], [side*1.02, side, side*.97, bib+.022, bib]); U = np.zeros((nz, nx, 2))
    for i, z in enumerate(zs):
        r = S_[i]; dr = np.gradient(r, th); X = r*np.sin(th)+dr*np.cos(th); Y = -r*np.cos(th)+dr*np.sin(th); s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(X), np.diff(Y)))]); s -= s[90]; u = np.linspace(-1, 1, nx)*half[i]; V[i, :, 0] = np.interp(u, s, X); V[i, :, 1] = np.interp(u, s, Y)+cy[i]; V[i, :, 2] = z; U[i] = np.stack([u, np.full(nx, z)], 1)
    def shell(**q):
        me = bpy.data.meshes.new('apron'); F = W._grid_faces(nz, nx); me.from_pydata(V.reshape(-1, 3).tolist(), [], F); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); lv = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', lv); me.uv_layers.new(name='UVMap').data.foreach_set('uv', U.reshape(-1, 2)[lv].astype('f4').ravel()); me.attributes.new('panel', 'INT', 'FACE')
        u, z = U[..., 0], U[..., 1]; hd = np.minimum(half[:, None]-np.abs(u), np.minimum(zt-z, z-zl)); W._attr(me, 'hem_d', hd.ravel()); W._attr(me, 'seam_d', np.full(nz*nx, 9.)); ob = W._obj('apron', me, h.col)
        me.update(); n = W._no(me)
        if (n[:, 1]*(np.abs(V.reshape(-1, 3)[:, 0]) < .05)).sum() > 0: me.flip_normals()
        return ob
    def pin(co, hd): x = np.abs(U[..., 0]).ravel(); z = co[:, 2]; hw = np.repeat(half, nx); return np.maximum.reduce([W._ss(.020, .006, np.abs(z-zw))*(.25+.75*W._ss(.05, .0, hw-x)), W._ss(.03, .008, zt-z)*W._ss(.035, .01, hw-x), .35*W._ss(.03, .0, zt-z), (.45 if sit else 0)*W._ss(zw-.03, zw-.12, z)])            # sitting: the skirt is carried along by the thighs
    def wfix(co, w):
        z = W._ss(hz+.04, hz-.10, co[:, 2]); r = np.zeros_like(w); l = W._ss(-.09, .09, co[:, 0]); lk = .92 if sit else .35; r[:, B.ix['root']] = 1-lk; r[:, B.ix['upperleg01.L']] = lk*l; r[:, B.ix['upperleg01.R']] = lk*(1-l); return w*(1-z[:, None])+r*z[:, None]
    def col(): t1 = W.trunk_copy(h, g); c = W.collider(h, B, inflate=.004*(B.leg > .3), thick=.004, extra=[t1, tr.ob], friction=2. if sit else 8., drop=(B.hand > .3) if sit else None); bpy.data.objects.remove(t1); return c
    G['apron'] = a = W.make_garment(h, B, 'apron', shell, dict(v=3, bib=bib, top_z=top_z, waist=waist, low=low, side=side, vox=vox), col, 'twill', pin=pin, pin_k=6., self_col=False, inner=[g.trunk, tr.bvh], margin=.0060, spread=20, limit=(.0010, .0030, 12), wfix=wfix, hem_smooth=12, tag=[sit, round(float(g.posed.sum()), 0)]+(['lap'] if sit else []), f_pose=34 if sit else 22, f_end=62 if sit else 44, fabric_over=dict(bend=2.2))
    W.finish_cloth(h, a.ob, .0011, .016); _put(h, a.ob, mat); P = a.posed.reshape(nz, nx, 3); iw = int(np.argmin(np.abs(zs-zw))); A = lambda x, y, z: g.at((x, y, z))[0]
    # neck strap: from the bib corners over the shoulders, under the collar; ties around the waist
    st = [P[0, nx-3], P[0, nx-4]+[0, 0, .02]]+[A(s*x, y, N0[2]+z) for s, x, y, z in ((1, .098, N0[1]-.10, -.075), (1, .078, N0[1]-.04, -.022), (1, .062, N0[1]+.03, .004), (0, 0, N0[1]+.075, -.004), (-1, .062, N0[1]+.03, .004), (-1, .078, N0[1]-.04, -.022), (-1, .098, N0[1]-.10, -.075))]+[P[0, 3]+[0, 0, .02], P[0, 2]]
    if P[0, -1][0] < P[0, 0][0]: st = [P[0, 2], P[0, 3]+[0, 0, .02]]+st[2:-2]+[P[0, nx-4]+[0, 0, .02], P[0, nx-3]]
    _surf_ribbon(h, g, np.array(st), .022, .0032, 'apron_neck', mat, [g.trunk], it=4)
    e0, e1 = P[iw, nx-3], P[iw, 2]; c = (e0+e1)/2; pel = np.array(h.rig.matrix_world @ h.rig.pose.bones['spine04'].head); c = np.array([pel[0], pel[1], 0]); a0, a1 = (math.atan2(e[0]-c[0], -(e[1]-c[1])) % (2*math.pi) for e in (e0, e1)); path = [e0]
    for u in np.linspace(.05, .95, 40):
        x = a0+(a1-a0)*u; z = e0[2]*(1-u)+e1[2]*u+.010*math.sin(u*math.pi); o = np.array([math.sin(x), -math.cos(x), 0]); hit = [bv.ray_cast(Vector((c[0], c[1], z)+o*.45), Vector(-o), .45) for bv in (g.trunk, tr.bvh)]; hit = [x_ for x_ in hit if x_[0] is not None]
        if hit: path.append(np.array(min(hit, key=lambda x_: x_[3])[0])+o*.0065)
    _surf_ribbon(h, g, W._smooth1(np.array(path+[e1]), 6), .024, .0055, 'apron_tie', mat, [g.trunk], fit=False); return a

def _wear(h, name, O, sit, k=1.):
    _spec(h, O, sit, k=k); h.spec['outfit_name'] = name; h.spec['size'] = k; dress(h, h.spec['outfit']); return _finish(h)
_T = lambda key: copy.deepcopy(cast.OUTFITS[key]['trousers'])
def _mat(d, **k): d = copy.deepcopy(d); d['mat'].update(k); return d

# ------------------------------------------------------------------ lena
def _soften(h, dz=.40):
    """chest relief must not print through soft cloth (same idea as actors._soften_chest, in rest coordinates so that it also works sitting)"""
    ob = h.parts['top']; co = W._co(ob.data); b = h.rig.data.bones; zc = b['eye.L'].head_local.z-dz; w = np.clip(1-np.abs(co[:, 2]-zc)/.15, 0, 1)**.5*(co[:, 1] < np.median(co[:, 1]))*np.clip((.17-np.abs(co[:, 0]))/.05, 0, 1); W._vg(ob, 'soft', w)
    m = ob.modifiers.new('soft', 'SMOOTH'); m.factor = .5; m.iterations = 60; m.vertex_group = 'soft'
    with bpy.context.temp_override(object=ob): bpy.ops.object.modifier_move_to_index(modifier='soft', index=0)
def lena_drinnen(h, sit=False):
    _spec(h, _knit('lena', sit), sit); cast.dress(h, fuzz=getattr(h, 'cloth_fuzz', 0)); _soften(h); return _finish(h)
# ------------------------------------------------------------------ karim
KARIM_IN = dict({k: copy.deepcopy(cast.OUTFITS['karim'][k]) for k in ('shoes', 'trousers', 'top', 'shirt')}); KARIM_IN['top'].update(shrink=.14, sim=dict(f_pose=24, f_end=52)); KARIM_IN['top']['spec']['length'] = .080
def karim_drinnen(h, sit=False): return _wear(h, 'drinnen', KARIM_IN, sit, k=1.05)
# crew neck jumper without a shirt, band close to the neck (outfit 'pulli')
KARIM_PULLI = dict(shoes=cast.OUTFITS['karim']['shoes'], trousers=_T('karim'),
   top=dict(fabric='fine', rib=.045, shrink=.13, grow=.02, over=dict(bend=.5), sim=dict(f_pose=24, f_end=54), spec=dict(length=.080, cuff=.006, ease_t=.020, ease_a=.013, neck=(.004, .55), voxel=.0095), collar=dict(height=.022, gap=.0075), mat=dict(kind='knit', color=(.115, .026, .028), color2=(.17, .045, .042), tile=.026, depth=.0009, melange=.35, sheen=.35)))
KARIM_PULLI['trousers']['sit_hem'] = .110                                                  # seated: right leg stayed 7 cm too high
KARIM_PULLI['trousers']['spec']['waist'] = .108                                            # closes the gap under the jumper when seated
def karim_pulli(h, sit=False): return _wear(h, 'pulli', KARIM_PULLI, sit, k=1.05)

# ------------------------------------------------------------------ ruth: long knitted cardigan over a light fine-knit top
RUTH_IN = dict(shoes=cast.OUTFITS['ruth']['shoes'], trousers=_T('ruth'),
   top=dict(kind='knit', fabric='fine', rib=.030, shrink=.10, spec=dict(length=.055, cuff=-.02, ease_t=.019, ease_a=.009, neck=(.002, .55), voxel=.0095), collar=dict(height=.016, gap=.006), mat=dict(kind='knit', color=(.60, .55, .47), tile=.018, depth=.0006, sheen=.3)),
   outer=dict(pad=.105, front=(.010, .010, .064), break_=.30, fabric='coat', over=dict(bend=8.), rib=True, cuff_shrink=.10, hem_free=True, free_hem=True, press=60, edge_pin=.35, sleeve_pin=(.10, .50), arm_pin=.05, hem_pin=0, sim=dict(f_pose=36, f_end=68, quality=8), spec=dict(below=.15, flare=.020, extra=.014, ease_t=.026, ease_a=.022, cuff=.004, neck=(.016, .52), voxel=.0100), band=dict(width=.030),
     mat=dict(kind='knit', color=(.115, .150, .135), color2=(.17, .21, .19), tile=.036, melange=.35, sheen=.4), buttons=(.004, .20, .085, 4, .0105), button_off=.0085, horn=(.10, .055, .025)))
def ruth_drinnen(h, sit=False): _wear(h, 'drinnen', RUTH_IN, sit, k=.96); _soften(h, .43); return _finish(h)
def ruth_drinnen_glatt(h, sit=False, r=.20):
    """like 'drinnen'; the shoulders of the cardigan are smoothed after the pose (arms forward on a table: no edge behind the shoulder, no crumpled knit relief)"""
    ruth_drinnen(h, sit); ob = h.parts['coat']; co = W._co(ob.data); b = h.rig.data.bones; w = np.zeros(len(co))
    for S in 'LR':
        c = np.array(b['upperarm01.'+S].head_local)*[1.06, 1, 1]-[0, 0, .015]; d = np.linalg.norm(co-c, axis=1)/r; w = np.maximum(w, np.clip((1.-d)/.45, 0, 1))
    w = w*w*(3-2*w); W._vg(ob, 'schulter', w); W._attr(ob.data, 'schulter_g', w)
    m = ob.modifiers.new('schulter', 'SMOOTH'); m.factor = .5; m.iterations = 160; m.vertex_group = 'schulter'
    with bpy.context.temp_override(object=ob): bpy.ops.object.modifier_move_to_index(modifier='schulter', index=1)
    for mt in ob.data.materials:
        nt = mt and mt.node_tree
        for q in [n for n in nt.nodes if n.type == 'BUMP'] if nt else []:
            at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'schulter_g'; k = nt.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY_ADD'; nt.links.new(at.outputs['Fac'], k.inputs[0]); k.inputs[1].default_value = -.9; k.inputs[2].default_value = 1.; nt.links.new(k.outputs[0], q.inputs['Strength'])
            for p in [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED' and n.inputs['Base Color'].is_linked]:      # knit pattern (stretched there) fades into one tone
                src = p.inputs['Base Color'].links[0].from_socket; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; f = nt.nodes.new('ShaderNodeMath'); f.operation = 'MULTIPLY'; nt.links.new(at.outputs['Fac'], f.inputs[0]); f.inputs[1].default_value = .85
                nt.links.new(f.outputs[0], mx.inputs[0]); nt.links.new(src, mx.inputs[6]); mx.inputs[7].default_value = (*[x*.84 for x in RUTH_IN['outer']['mat']['color']], 1); nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    return h

# ------------------------------------------------------------------ emil, 10 years, 1.40 m
EMIL = dict(age=10, sex='male', height=1.40,
    macro=dict(child=True, gender=.85, age=.215, muscle=.42, weight=.47, height=.50, proportions=.50, race=dict(caucasian=1.)),
    detail={'head/head-oval': .20, 'head/head-round': .22, 'head/head-fat': .10, 'chin/chin-width': -.10, 'chin/chin-height': -.10, 'cheek/l-cheek-volume': .25, 'cheek/r-cheek-volume': .30, 'cheek/l-cheek-bones': .05,
      'nose/nose-point': .12, 'nose/nose-scale-vert': -.05, 'nose/nose-width3': .05, 'nose/nose-hump': -.10, 'eyes/l-eye-scale': .05, 'eyes/r-eye-scale': .07, 'eyes/r-eye-height2': .05, 'mouth/mouth-scale-horiz': .10, 'mouth/mouth-upperlip-volume': .05,
      'ears/l-ear-wing': -.46, 'ears/r-ear-wing': -.38, 'ears/l-ear-scale': .05, 'ears/r-ear-scale': .05},
    expression={'mouth-corner-puller': .55, 'mouth-parling': .15, 'eye-left-slit': .08, 'eye-right-slit': .10, 'eyebrows-left-inner-up': .30, 'eyebrows-right-inner-up': .35, 'eyebrows-left-up': .15, 'eyebrows-right-up': .15},
    skin='young_caucasian_male', eyes='blue', brows='eyebrow002', lashes='eyelashes01', skin_notes='fair child skin, few freckles, no beard shadow')
EMIL_LOOK = dict(skin=dict(tone='fair', freckles=.35, redness=.55, oiliness=.22, stubble=0., scalp_stubble=2.6, age_wrinkles=0., under_eye=.12, pores=.12, moles=.2, blotches=.3, bump=.6, seed=21),
    hair=dict(style='short_side', color=(.62, .09), density=1.6, seed=5, sweep=1, top=.058, side=.028, fade=0., back=-.7, tex=1.3, vol=1.0, crown=4., hairline='female', radius=1.25), brows=dict(color=(.60, .10), density=.6, thickness=.6), lashes=dict(length=.85), fuzz=0)
_E = 1.40/1.70
EMIL['pose'] = base_pose(_E, .100)
EMIL['pose_sit'] = dict(foot_L=(.105, -.39, 10), foot_R=(-.105, -.36, -12), arm_L=dict(target=(-.030, -.265, -.275), pole=(.75, .8, -.25), hand=dict(dir=(-.22, -.96, -.16), palm=(-.10, .0, -1), curl=(14, 18, 22, 26), thumb=(8, 10, 12), thumb_in=6)),
   arm_R=dict(target=(.035, -.245, -.280), pole=(-.75, .8, -.25), hand=dict(dir=(.26, -.95, -.16), palm=(.10, .0, -1), curl=(16, 20, 24, 28), thumb=(8, 10, 12), thumb_in=6)))
EMIL_IN = dict(shoes=('shoes05', (.62, .64, .68), dict(rough=.55)), wrist_hide=.040,
   trousers=dict(fabric='denim', spec=dict(hem=.026, hem_r=.066, ease_t=.013, ease_w=.008, waist=.07, voxel=.0085), mat=dict(kind='denim', color=(.030, .058, .125), color2=(.18, .22, .29), wash=.42, stitch=(.012, .018), stitch_color=(.42, .22, .07), sheen=.12)),
   top=dict(kind='sweat', fabric='fine', rib=.040, shrink=.20, grow=.05, over=dict(bend=1.0), spec=dict(length=.075, cuff=.012, ease_t=.021, ease_a=.013, neck=(.004, .50), voxel=.0082), mat=dict(kind='knit', color=(.265, .085, .045), color2=(.36, .15, .09), tile=.011, depth=.00035, melange=.25, sheen=.45),
     pocket=dict(w=.21, l=.125, z=.040)),
   hood=dict(size=.86), cords=dict())
def emil_drinnen(h, sit=False): return _wear(h, 'drinnen', EMIL_IN, sit, k=_E)

def emil_strasse(h, sit=False):
    _wear(h, 'strasse', EMIL_OUT, sit, k=_E)
    if not sit: _school_bag(h)
    return _finish(h)
def emil_strasse_glatt(h, sit=False):
    """like 'strasse', plain jumper without the hood: clean neckline in close-ups"""
    _wear(h, 'strasse_glatt', {k: v for k, v in EMIL_OUT.items() if k != 'hood'}, sit, k=_E)
    if not sit: _school_bag(h)
    return _finish(h)
EMIL_OUT = dict(copy.deepcopy(EMIL_IN), outer=dict(front=(.050, .010, .078), break_=.20, fabric='twill', over=dict(bend=6., damp=8), rib=False, cuff_shrink=0., cuff_show=.030, spec=dict(below=.085, flare=.010, extra=.014, ease_t=.040, ease_a=.028, cuff=-.004, neck=(.010, .52), voxel=.0092), thick=.0040,
     band=dict(width=.022, thick=.0018), mat=dict(kind='twill', color=(.030, .075, .085), color2=(.022, .055, .065), tile=.012, stitch=(.006, .024), sheen=.10, rough=.72), pockets=((.105, .010, .105, .020, 62), (-.105, .010, .105, .020, -62))))
del EMIL_OUT['cords']; del EMIL_OUT['top']['pocket']
EMIL_OUT['hood'] = dict(size=.92, opening=.62); EMIL_OUT['top']['collar'] = dict(height=.014, gap=.006)
def _school_bag(h):
    """boxy school satchel on the back with two padded straps, side pocket, flap, reflective stripes"""
    B = h.body_info; g = h.garments.get('coat', h.garments['top']); N0 = B.J['neck01']; hz = B.J['upperleg01.L'][2]; blue, red, grey = (.018, .045, .16), (.50, .085, .02), (.10, .10, .11); f = lambda n, c, **k: W.fabric_mat(h.name+'_'+n, 'twill', c, tile=.010, seams=False, sheen=.12, **k)
    M = f('bag', blue); M2 = f('bag2', red); strap = f('strap', (.030, .032, .038)); refl = W.metal_mat(h.name+'_refl', (.72, .74, .74), .38); back = g.posed[~g.sleeve_v]; zc = (N0[2]-.045+hz+.02)/2; yb = back[(np.abs(back[:, 2]-zc) < .16) & (np.abs(back[:, 0]) < .10)][:, 1].max(); zt = N0[2]-.030; H, X, Y = .345, .285, .165; obs = []
    def box(n, sx, sy, sz, c, r, mt, sag=.0): o = W.rounded_box(f'{h.name}_{n}', sx, sy, sz, r, sag, h.col); o.location = c; _put(h, o, mt); W._attr(o.data, 'hem_d', np.full(len(o.data.vertices), .05)); W._attr(o.data, 'seam_d', np.full(len(o.data.vertices), 9.)); s_ = o.modifiers.new('subsurf', 'SUBSURF'); s_.levels = 0; s_.render_levels = 1; W.relax_uv; obs.append((n, o)); return o
    yc = yb+.012+Y/2; box('ranzen', X, Y, H, (0, yc, zt), .030, M); box('ranzen_flap', X*1.03, Y*1.02, H*.60, (0, yc+.006, zt+.004), .028, M2); box('ranzen_front', X*.74, .050, H*.34, (0, yc+Y*.46, zt-H*.63), .016, M2); box('ranzen_refl1', X*.80, .006, .020, (0, yc+Y*.565, zt-H*.44), .0025, refl); box('ranzen_refl2', X*.60, .006, .014, (0, yc+Y*.46+.0265, zt-H*.80), .002, refl); box('ranzen_lock', .034, .012, .046, (0, yc+Y*.565, zt-H*.53), .004, f('lock', grey))
    for s in (1, -1): box('ranzen_side'+'RL'[s > 0], .030, Y*.62, H*.36, (s*X*.50, yc, zt-H*.58), .012, M2)
    bpy.context.view_layer.update()
    for n, o in obs: W.follow(h, o, 'spine02'); h.parts[n] = o
    A = lambda x, y, z: g.at((x, y, z))[0]; bv = [g.trunk]
    for s, n in ((1, 'L'), (-1, 'R')):
        xs = abs(B.J['upperarm01.L'][0]); P = [np.array([s*.070, yb+.010, zt-.030])]+[A(s*x, y, N0[2]+z) for x, y, z in ((xs*.62, .06, -.030), (xs*.66, .0, -.018), (xs*.69, -.06, -.045), (xs*.71, -.10, -.090), (xs*.74, -.12, -.140), (xs*.82, -.10, -.200), (xs*.95, -.04, -.245))]+[np.array([s*.125, yb+.004, zt-H*.80])]
        _surf_ribbon(h, g, np.array(P), .040, .0085, 'strap'+n, strap, bv, m=7, thick=.0070, it=2)

# ------------------------------------------------------------------ lena: waitress and office
_DARK = dict(fabric='twill', spec=dict(hem=.030, hem_r=.074, knee_r=.070, ease_t=.014, ease_w=.007, waist=.085, voxel=.0095), mat=dict(kind='twill', color=(.022, .022, .026), color2=(.014, .014, .017), stitch=(.028,), sheen=.14))
_SHIRT = dict(kind='shirt', fabric='fine', rib=.055, shrink=.10, grow=.02, thick=.0011, over=dict(bend=.9, tension=30), leaf=dict(on_neck=True, raise_=.004, stand=.028, fall=.042, spread=.026, lean=.22, thick=.0010, close=.005), spec=dict(length=.030, cuff=.004, ease_t=.016, ease_a=.016, neck=(.032, .50), voxel=.0088))
LENA_WAIT = dict(shoes=cast.OUTFITS['lena']['shoes'], trousers=_DARK, top=dict(_SHIRT, mat=dict(kind='poplin', color=(.020, .021, .026), color2=(.030, .031, .037), stitch=(.005,), sheen=.12), btn=(.03, .03, .035), nbtn=2, plk_low=-.205))
def lena_kellnerin(h, sit=False):
    _wear(h, 'kellnerin', LENA_WAIT, sit); _soften(h); nm = 'lena_kellnerin'
    _apron(h, h.body_info, nm, sit, W.fabric_mat(nm+'_apron', 'denim', (.110, .062, .040), (.165, .105, .075), stitch=(.008, .013), stitch_color=(.45, .30, .18), wash=.10, sheen=.12)); return _finish(h)
_TAILOR = dict(free_hem=True, sleeve_pin=(.10, .50), arm_pin=.05, hem_pin=0, sim=dict(f_pose=36, f_end=68, quality=8))
_JACKET = dict(_TAILOR, press=60, edge_pin=0, btn_pin=.55, break_=.33, front=(.010, .010, .068), cuff_show=.014, over=dict(bend=14.))
LENA_OFF = dict(shoes=cast.OUTFITS['lena']['shoes'], trousers=_DARK, top=dict(kind='knit', fabric='fine', rib=.020, shrink=.08, spec=dict(length=.03, cuff=-.03, ease_t=.012, ease_a=.007, neck=(.001, .62), voxel=.0092), collar=dict(height=.012, gap=.005), thick=.0014, mat=dict(kind='poplin', color=(.70, .67, .62), color2=(.76, .73, .68), sheen=.25), band_kind='poplin'),
   outer=dict(_JACKET, spec=dict(below=.115, flare=.022, extra=.018, ease_t=.024, ease_a=.017, cuff=-.004, neck=(.014, .50), voxel=.0096), lapel=dict(lapel=.074, gorge=.044, tip=.028, fall=.050, stand=.026, thick=.0022), mat=dict(kind='twill', color=(.032, .045, .085), color2=(.024, .033, .062), tile=.020, stitch=(.006,), sheen=.16),
     pockets=((.118, -.005, .120, .042, 4, .0015), (-.118, -.005, .120, .042, -4, .0015)), buttons=(.018, .155, .09, 1, .0105), horn=(.02, .02, .03)))
def lena_buero(h, sit=False): _wear(h, 'buero', dict(LENA_OFF, outer=dict(LENA_OFF['outer'], sleeve_pin=(.45, .35), arm_pin=.35)) if sit else LENA_OFF, sit); _soften(h); return _finish(h)
# ------------------------------------------------------------------ karim: office
KARIM_OFF = dict(shoes=cast.OUTFITS['karim']['shoes'], trousers=_mat(_T('karim'), color=(.055, .058, .066), color2=(.038, .040, .046)), top=dict(_SHIRT, spec=dict(length=.030, cuff=.012, ease_t=.016, ease_a=.015, neck=(.032, .50), voxel=.0095), leaf=dict(on_neck=True, raise_=.006, stand=.032, fall=.045, spread=.024, lean=.18, thick=.0011, close=.005), mat=dict(kind='poplin', color=(.52, .60, .74), color2=(.78, .81, .85), stitch=(.005,), sheen=.05)),
   outer=dict(_JACKET, press=150, press_arm=.8, break_=.35, front=(.012, .012, .072), spec=dict(below=.135, flare=.022, extra=.018, ease_t=.028, ease_a=.020, cuff=-.004, neck=(.014, .50), voxel=.0102), lapel=dict(lapel=.084, fall=.058, thick=.0024), mat=dict(kind='twill', color=(.055, .058, .066), color2=(.038, .040, .046), tile=.022, stitch=(.006,), sheen=.12),
     pockets=((.135, -.010, .145, .046, 4, .0015), (-.135, -.010, .145, .046, -4, .0015)), buttons=(-.020, .175, .10, 2, .0110)))
def karim_buero(h, sit=False): return _wear(h, 'buero', KARIM_OFF, sit, k=1.05)

OUTFITS_EXTRA = {('ruth', 'drinnen'): ruth_drinnen, ('ruth', 'drinnen_glatt'): ruth_drinnen_glatt, ('emil', 'drinnen'): emil_drinnen, ('emil', 'strasse'): emil_strasse, ('emil', 'strasse_glatt'): emil_strasse_glatt, ('lena', 'kellnerin'): lena_kellnerin, ('lena', 'buero'): lena_buero, ('karim', 'buero'): karim_buero,
    ('lena', 'drinnen'): lena_drinnen, ('karim', 'drinnen'): karim_drinnen, ('karim', 'pulli'): karim_pulli}
CAST_EXTRA = {'emil': dict(build=EMIL, look=EMIL_LOOK, default='drinnen')}

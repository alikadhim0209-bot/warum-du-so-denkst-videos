"""Warum es an der Ladentür piept"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from teile import *
def s3(t):          # the sticker comes apart: paper, spiral, film
    studio(s=3.4, mitte=(0, 0, 0), key=.9); netz_licht((0, 0, 0), 3.4); a, w, bt, N = t.wort('steckt'), t.wort('Metallspirale'), t.wort('Batterie'), t.N; O = t.wort('ohne'); m = alumat()
    p = papier(.06); form(p, 'rolle', rolle(1, .6, -.35, 1.5)); form(p, 'ecke', rolle(1, 1, 1.4, .9)); sp = spirale(); fo = folie(-.06); G = gruppe([gruppe([p], name='P')]+sp+[gruppe(fo, name='F')]); P, F = p.parent, fo[0].parent
    key(P, 'location', [(1, (0, 0, .10)), (a-3, (0, 0, .25)), (a+12, (0, .75, 2.45)), (N, (0, .85, 2.6))], 'weich'); K = p.data.shape_keys.key_blocks; key(K['ecke'], 'value', [(1, .25), (a, 1.), (a+9, 0)]); key(K['rolle'], 'value', [(1, 0), (a, 0.), (a+6, .55), (a+16, .16), (N, .10)]); key(P, 'rotation_euler', [(1, (0, 0, 0)), (a, (0, 0, 0)), (a+14, (.18, -.10, 0)), (N, (.22, -.04, 0))])
    key(F, 'location', [(1, (0, 0, 0)), (a, (0, 0, 0)), (a+13, (0, -.35, -1.75)), (N, (0, -.4, -1.85))]); regle(m, 'reflex', [(1, -.2), (w-2, -.12), (w+24, 1.1), (w+25, -.3), (N, -.3)], 'linear')
    key(G, 'rotation_euler', [(1, (0, 0, .62)), (N, (0, 0, .18))])
    b = gruppe([zyl(.42, 1.5, (0, 0, -.25), mat('bat1', '#22262c', .3, lack=.6), kante=.05), zyl(.421, .62, (0, 0, .80), mat('bat2', '#e8a33a', .25, .8, lack=.6), kante=.05), zyl(.15, .14, (0, 0, 1.17), 'stahl', kante=.03), zyl(.36, .06, (0, 0, -1.01), 'stahl', kante=.02)]); q = (.30, -1.75, .85)
    key(b, 'scale', [(1, (0, 0, 0)), (O-3, (0, 0, 0)), (O+3, (1.05,)*3), (N, (1.05,)*3)], 'federnd'); key(b, 'location', [(1, q), (bt+3, q), (bt+13, (4.6, -3.6, 4.2))], 'rein'); key(b, 'rotation_euler', [(1, (.35, .5, 0)), (bt+3, (.35, .7, .2)), (bt+13, (3, 6, 1))], 'rein')
    kamera([(1, (.3, -8.2, 6.8), (0, 0, .1)), (a+14, (.2, -12.2, 8.6), (0, .1, .0)), (N, (-.1, -11.2, 7.9), (0, .05, -.05))], 58)
HELL = lambda: wellenmat('hell', '#5fe6ff', '#e6fdff', .07, 1.25)
ANTW = lambda: wellenmat('antwort', '#ff7a10', '#ffb040', .10, 1.0)
XA, XB = -.50, .50
def tore(offen=True): podest(.92); return schranke(XA, 0, 0, 1 if offen else 0, 'a'), schranke(XB, 0, 0, 0, 'b')
def grund(oben='#1377c4', unten='#7ccaf2', s=1.1, mitte=(0, 0, .8), **k): return studio(oben, unten, s=s, mitte=mitte, **k)
def funkwellen(f0, f1, takt=8, dauer=22): return wellenzug(wellenform(.52, 1.40, .25, .17, HELL()), (XA+.03, 0, .82), (XB-.06, 0, .82), f0, f1, dauer, takt, .78, 1.)
def s4(t):          # two gates, left one opened, waves
    grund(); A, B = tore(); e, s, w, N = t.wort('Schranken'), t.wort('senden'), t.wort('Funkwellen'), t.N
    key(A['deckel'], 'location', [(1, (.05, -.05, 0)), (15, (.12, -.95, .10)), (22, (.15, -2.6, .3))], 'rein'); regle(A['kupfer'], 'glut', [(1, 0), (e+4, 0), (e+10, .9), (e+17, .35), (s-3, .4), (s, 1.), (N, .9)])
    P = ring(.39, .075, 1.57, .05, .13); strom([(XA+.034, q[0], q[1]) for q in P[::2]]+[(XA+.034, *P[0])], 26, .0085, mat('strompunkt', '#ffe14a', .5, leucht=1.), e+3, N, 40)
    funkwellen(s-2, N); kamera([(1, (1.75, -2.55, 1.45), (-.06, 0, .78)), (s, (2.0, -2.45, 1.40), (0, 0, .74)), (N, (1.72, -2.22, 1.25), (0, 0, .76))], 47)
def spirale_gross(sk=.092): m = alumat(); G = gruppe(spirale(.05)+folie(-.045)); G.scale = (sk,)*3; H = gruppe([G]); return H, m
def s5(t):          # the spiral glides into the field and answers
    grund(); A, B = tore(); k, fu, N = t.wort('dazwischen'), t.wort('funkt'), t.N; A['deckel'].hide_render = True; regle(A['kupfer'], 'glut', [(1, .8)]); H, m = spirale_gross(.105); u = lambda f: 1-ss((f+10)/(k+10))
    bahn(H, 'location', lambda f: (.0+.75*u(f), -1.15*u(f), .90+.012*sin(f*.25)), N); bahn(H, 'rotation_euler', lambda f: (pi/2, .07*sin(f*.2), math.radians(47+35*u(f))), N)
    St = funkwellen(-24, N, 10); hit = [q+11 for q in St if q+11 >= fu-2]; zug_glut(m, hit, 1.15, 17, N); r = wellenform(.36, .36, .18, .07, ANTW())
    for q in hit: wellenzug(r, (.04, 0, .90), (.62, 0, .90), q+1, q+1, 15, 99, .55, 1.5, ende=.3)
    li = lampe((.12, -.25, .95), '#ff7010', None, .05); bahn(li.data, 'energy', lambda f: 2.5*sum(exp(-(f-q)/5) for q in hit if f >= q), N)
    kamera([(1, (1.95, -2.35, 1.35), (.12, -.15, .84)), (k, (1.50, -1.70, 1.10), (.03, -.02, .86)), (N, (1.40, -1.52, 1.05), (.07, 0, .87))], 47)
def s6(t):          # the right gate notices it
    grund(mitte=(.5, 0, 1.2), s=.8); B = schranke(.60, 0, 0, 0, 'b'); mk, al, N = t.wort('merkt'), t.wort('Alarm'), t.N; wellenzug(wellenform(.36, .36, .18, .07, ANTW()), (-.15, 0, .95), (.575, 0, .95), -8, al-14, 15, 8, .8, 1.35, ende=.05)
    regle(B['rahmen'], 'hoehe', [(1, .92), (mk+6, .97), (al-2, 1.58)]); regle(B['rahmen'], 'glut', [(1, .2), (mk, .5), (mk+3, 1.), (al-1, 1.), (al+3, 0)]); L = lampe((.46, -.34, 1.50), '#ff1408', None, .05); L['e'] = 4.; alarm([B], al, N, 6, L); ro = wellenform(.30, .30, .15, .0, wellenmat('schall', '#ff1a10', '#ff3a22', .0, .85)); wellenzug(ro, (.70, .13, 1.65), (.70, .13, 1.65), al, N, 12, 6, .35, 1.7, dreh_=(0, 0, -2.34), ende=.6)
    bahn(B['g'], 'location', lambda f: (.60+(.006*sin(f*2.7) if f >= al else .003*sin(f*2.4)*(mk <= f < mk+7)), 0, 0), N)
    kamera([(1, (-.45, -1.45, 1.10), (.42, 0, 1.0)), (mk+7, (-.42, -1.30, 1.15), (.46, 0, 1.08)), (al-2, (-.18, -.85, 1.62), (.59, 0, 1.52)), (N, (-.10, -.72, 1.66), (.60, 0, 1.55))], 47)
def s2(t):          # pack turns round, the sticker comes close
    studio(s=8, mitte=(0, 0, 0), key=.95); d, a, w, N = t.wort('Daran'), t.wort('Aufkleber'), t.wort('Packung'), t.N; g, p = packung(mitte=(3.2, 0)); G = gruppe([g]); p.rotation_euler = (pi, 0, pi); form(p, 'ecke', rolle(1, 1, 1.15, .75)); K = p.data.shape_keys.key_blocks
    g.rotation_euler = (pi/2, 0, 0); bahn(G, 'rotation_euler', lambda f: (-.10+.02*sin(f*.2), -.42-.16*f/N+.10*(1-ss((f-10)/16)), pi*ss((f+4)/(a-2))+.10*sin(f*.12)), N)
    bahn(K['ecke'], 'value', lambda f: (.0 if f < a-2 else (1.05*(1-exp(-(f-a+2)/2.5))*(1+.5*exp(-(f-a)/9)*sin((f-a)*.95))-.55*ss((f-w-2)/9)*(1-.6*abs(sin((f-w)*.35))))), N)
    kamera([(1, (1.0, -44, 7), (0, 0, 0)), (a-3, (-1.2, -38, 4), (-1.0, 0, 1.2)), (w, (-3.2, -17., 2.4), (-2.9, 0, 1.0)), (N, (-3.7, -15.2, 1.4), (-3.0, 0, .9))], 47)
def tisch(b=3.2, th=1.1):
    """bright counter with scanner window and grey pad; z = 0 is the top. metres"""
    T = box((b, th, .06), (0, .08, -.030), mat('platte_hell', '#7fa3bb', .42, lack=.25), .012, 'tisch'); F = box((b, .04, .8), (0, -.42, -.46), mat('front', '#54788f', .5), .008, 'front')
    r = box((.17, .21, .010), (-.235, 0, .003), mat('scanrahmen', '#30363d', .35, .4), .006, 'scan'); gl = box((.135, .175, .004), (-.235, 0, .0085), mat('scanglas', '#0b1116', .05, lack=1.), .003, 'glas'); lm = mat('laser', '#ff1a10', .5); g = regler(lm, 'an', .15); lm.node_tree.links.new(g.outputs[0], pb(lm).inputs['Emission Strength'])
    L = [box((.115, .0022, .0012), (-.235, 0, .0112), lm, 0, 'laser') for _ in range(3)]
    for o, a in zip(L, (0, 55, -55)): o.rotation_euler = (0, 0, math.radians(a))
    p = box((.25, .25, .020), (.10, 0, .010), mat('pad', '#7b8691', .5, lack=.15), .007, 'pad'); q = [rohr(ra, ra-.0035, .002, (.10, 0, .0205), mat('padring', '#dfe6ec', .4)) for ra in (.095, .060, .025)]; return dict(laser=lm, pad=p)
IMPULS = lambda: wellenmat('impuls', '#1238ff', '#7fb2ff', .30, 1.15)
def impuls(f0, f1, takt=6, hoch=.20, dauer=17, s1_=1.25, x=.10, voll=1.): return wellenzug(wellenform(.24, .24, .12, .035, IMPULS()), (x, 0, .025), (x, 0, hoch), f0, f1, dauer, takt, .55, s1_, voll, dreh_=(0, -pi/2, 0), ende=.35)
def s8(t):          # cut through the two plates, spark; then the whole spiral goes dark
    studio(s=3.4, mitte=(0, 0, 0), key=.9); netz_licht((0, 0, 0), 3.4); la, C, st_, N = t.wort('lahm'), t.wort('der', 1)-1, t.wort('stumm'), t.N; m = alumat('alu_schnitt'); pb(m).inputs['Metallic'].default_value = .35; regle(m, 'glut', [(1, .85), (la-6, .95), (la, 1.), (la+3, 0), (N, 0)])
    def lage(z0, z1, a0, a1, mm, se, n=60):          # slab with slightly wavy faces, cut face at y = 0
        h = lambda x, y, k: .025*sin(1.3*x+se+k)+.018*sin(2.9*x+y*1.7+se*2+k); V = []; F = []; X = [(a0+(a1-a0)*i/(n-1), 3.4*j/19) for j in range(20) for i in range(n)]; k = len(X); V = [(x, y, z1+h(x, y, 0)) for x, y in X]+[(x, y, z0+h(x, y, 2)) for x, y in X]
        for j in range(19):
            for i in range(n-1): q = j*n+i; F += [(q, q+1, q+n+1, q+n), (k+q, k+q+n, k+q+n+1, k+q+1)]
        R = list(range(n))+[j*n+n-1 for j in range(1, 20)]+[19*n+i for i in range(n-2, -1, -1)]+[j*n for j in range(18, 0, -1)]; F += [(a, k+a, k+b, b) for a, b in zip(R, R[1:]+R[:1])]; o = kern._mesh('lage', V, F, mm); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = .7; w = o.modifiers.new('b', 'BEVEL'); w.width = .03; w.segments = 2; w.angle_limit = .7; return o
    fo = mat('folie_schnitt', '#52b8ef', .18, lack=.6, alpha=.62); A = [lage(.42, 1.05, -1.75, 2.15, m, .3), lage(-1.05, -.42, -2.15, 1.75, m, 1.7), lage(-.40, .40, -2.5, 2.5, fo, 0)]; xs = .35
    brand = mat('brand', '#14100e', .8); d = kugel(1, (xs, -.02, 0), brand, (.17, .10, .40), 4); hof = kugel(1, (xs, -.005, 0), mat('hof', '#4a2a18', .8), (.30, .03, .33), 4); kn = [schlauch([(xs+.01, -.10, .47), (xs, -.12, .15), (xs, -.12, -.15), (xs-.01, -.10, -.47)], .06, 'schnittmetall', [2.0, .85, .85, 2.0])]
    for o, g in ((d, (.17, .10, .40)), (hof, (.30, .03, .33))): key(o, 'scale', [(1, (0, 0, 0)), (la, (0, 0, 0)), (la+5, g)], 'raus')
    sichtbar(kn, [(1, False), (la+4, True), (C, False)]); bl = mat('blitz', '#fff2a0', .5, leucht=2.2); Z = []
    for q in range(4):
        rg = random.Random(q+3); P = [(xs+(-1)**(i+q)*rg.uniform(.07, .17)*(0 < i < 7), -.20-rg.uniform(0, .05), .46-.92*i/7) for i in range(8)]; o = schlauch(P, .024, bl, [1.2, .8, 1.1, .8, 1, .9, .8, 1.2]); [setattr(b, x, 'VECTOR') for b in o.data.splines[0].bezier_points for x in ('handle_left_type', 'handle_right_type')]; Z.append(o); sichtbar([o], [(1, False), (la-1+q*2, True), (la+1+q*2, False)])
    fk = mat('funken', '#ffd040', .5, leucht=1.6); F = []; rg = random.Random(1)
    for q in range(22):
        o = kugel(rg.uniform(.018, .04), (xs, -.1, 0), fk, sub=2); a = rg.uniform(0, 2*pi); v = rg.uniform(.06, .16); F.append(o); sichtbar([o], [(1, False), (la, True), (la+11, False)]); bahn(o, 'location', lambda f, a=a, v=v: (xs+v*cos(a)*max(0, f-la), -.12-.05*max(0, f-la), v*sin(a)*max(0, f-la)-.004*max(0, f-la)**2), min(N, la+13))
    li = lampe((xs, -.7, 0), '#ffe08a', [(1, 0), (la-2, 0), (la, 160), (la+2, 50), (la+4, 120), (la+8, 0)], .2)
    pu = wellenform(5.2, 5.2, 2.6, .8, IMPULS()); wellenzug(pu, (0, .6, -4.2), (0, .6, .6), 1, la-10, 15, 7, .7, 1.1, dreh_=(0, -pi/2, 0), ende=.2); PU = [o for o in bpy.data.objects if o != pu and o.data == pu.data]
    m2 = alumat('alu_ganz'); regle(m2, 'glut', [(1, .9), (C, .9), (C+9, .75), (C+14, 1.), (st_-2, .9), (st_+5, 0), (N, 0)]); B = [gruppe(spirale(.05, m2)+folie(-.045, m2))]; B[0].rotation_euler = (pi/2, 0, .0); H = gruppe(B); bahn(H, 'rotation_euler', lambda f: (0, .05*sin(f*.15), .62+.004*(f-C)-.10*ss((f-st_)/8)*exp(-(f-st_)/12)), N)
    v = wellenform(4.6, 5.6, 2.2, 1.0, HELL()); n0 = set(bpy.data.objects); wellenzug(v, (-5.5, 0, 0), (5.5, 0, 0), C-18, N, 28, 10, .8, 1., voll=.75); W2 = [o for o in bpy.data.objects if o not in n0]
    sichtbar(A+[d, hof], [(1, True), (C, False)]); sichtbar(B, [(1, False), (C, True)]); sichtbar(PU, [(1, True), (C, False)]); sichtbar(W2, [(1, False), (C, True)])
    kamera([(1, (2.0, -11.5, 4.2), (0, .2, -.35)), (la, (1.0, -9.6, 2.6), (.10, .1, -.25)), (C-1, (.6, -6.4, 1.3), (.30, 0, -.35)), (C, (3.2, -9.0, 1.6), (0, 0, -.25)), (N, (3.6, -11.2, 1.9), (0, 0, -.45))], 50)
def s9(t):          # too fast past the pad: still alive
    studio(s=.30, mitte=(.1, 0, .05), key=.95, oben='#cfe9f8', unten='#f3fafe'); tisch(); fu, ni, N = t.wort('funkt'), t.wort('nicht'), t.N; g, p = packung(mitte=(-3, 0)); g.rotation_euler = (pi, 0, 0); G = gruppe([g]); G.scale = (.01,)*3; m = kern._M['etikettdruck']
    X = lambda f: -.40+.86*(1-(1-min(1, (f+3)/(fu+2)))**2.0); bahn(G, 'location', lambda f: (X(f), -.215-.02*ss(f/fu), .0112), N); bahn(G, 'rotation_euler', lambda f: (0, 0, .10+.45*ss((f-4)/(fu-2))), N); impuls(-6, 14, 6, .16, 15)
    beat = [fu, fu+9, fu+18]; zug_glut(m, beat, 1.1, 10, N); K = 1
    v = wellenform(.26, .26, .13, .03, HELL()); d_ = Vector((.62, -.78, 0)); [wellenzug(v, Vector((.45, -.22, .15))-d_*.42, Vector((.45, -.22, .15))+d_*.16, q-13, q-13, 19, 99, .8, 1., .8, dreh_=(0, 0, math.atan2(-.78, .62)), ende=.3) for q in beat]
    li = lampe((.40, -.27, .07), '#ff7a10', None, .02); bahn(li.data, 'energy', lambda f: .12*sum(exp(-(f-q)/4) for q in beat if f >= q), N)
    kamera([(1, (-.16, -.92, .42), (-.14, -.13, -.03)), (fu-4, (.36, -.62, .30), (.40, -.215, -.01)), (N, (.40, -.485, .235), (.432, -.225, -.006))], 47)
def s10(t):         # the sticker as a small figure in front of the receipt
    studio(s=5, mitte=(0, 0, 2.5), key=.9); we, ni, be, N = t.wort('weiß'), t.wort('nicht'), t.wort('bezahlt'), t.N; zyl(9.5, .5, (0, 1.5, -.25), mat('podest', '#d7ecf8', .45, lack=.2), kante=.1, n=160)
    p = papier(0, .10); form(p, 'bieg', lambda x, y, z: rolle(0, 1, -1.6, 3.2)(x, y, z)); form(p, 'dreh', lambda x, y, z: (x*cos(.32*(y+2))+0*z, y, z+x*sin(.32*(y+2)))); K = p.data.shape_keys.key_blocks; p.rotation_euler = (pi/2, 0, 0); p.location = (0, 0, 2.02); F = gruppe([p]); F.location = (-1.55, -1.0, 0); m = kern._M['etikettdruck']; zug_glut(m, [1+12*i for i in range(-1, 6)], .9, 12, N, .10)
    sh = lambda f: ss((f-ni+1)/3)*(1-ss((f-ni-13)/4))*sin((f-ni)*.95); bahn(K['bieg'], 'value', lambda f: .10*sin(f*.3)+.55*ss((f-we+3)/8)*(1-ss((f-ni+3)/5)), N); bahn(K['dreh'], 'value', lambda f: 1.0*sh(f), N); bahn(F, 'rotation_euler', lambda f: (0, .02*sin(f*.3), .30+.42*sh(f-1)-.25*ss((f-be)/8)), N); bahn(F, 'location', lambda f: (-1.55, -1.0, .10*abs(sin((f-ni)*.47))*(ni <= f <= ni+14)), N); bahn(F, 'scale', lambda f: (1-.03*sin(f*.3), 1, 1+.03*sin(f*.3)), N)
    b = bon(.6); flattern(b, N, .30, .5); b.rotation_euler = (pi/2, 0, 0); b.location = (0, 0, 0); B = gruppe([b]); B.scale = (.52,)*3; w = lambda f: ss((f-be+2)/13)
    bahn(B, 'location', lambda f: (1.75+.08*sin(f*.2)+13*w(f)**1.6, 1.4-3.0*w(f), 5.35+.12*sin(f*.25)+1.6*w(f)), N); bahn(B, 'rotation_euler', lambda f: (.04*sin(f*.2), .05*sin(f*.17)-1.1*w(f), -.22+.05*sin(f*.21)+1.2*w(f)), N)
    kamera([(1, (-1.2, -18.5, 3.6), (.05, 0, 2.55)), (be, (.0, -16.8, 3.1), (.10, 0, 2.3)), (N, (.6, -13.6, 2.6), (-1.0, 0, 1.35))], 47)
def s7(t):          # over the scanner and over the pad: the strong pulse
    import props_hand; studio(s=.30, mitte=(.1, 0, .08), key=.95, oben='#cfe9f8', unten='#f3fafe'); T = tisch(); ka, au, sta, N = t.wort('Kasse'), t.wort('Aufkleber'), t.wort('starken'), t.N; g, p = packung(mitte=(-2.6, 0)); g.scale = (.01,)*3; m = kern._M['etikettdruck']
    vor = set(bpy.data.objects); z = .0185; K = {1: (.050, -.020, -.020), 2: (.012, -.022, z), 3: (.004, -.002, z), 4: (.012, .016, z), 5: (.032, .031, z)}
    props_hand.hand(K, (.165, .030, .045), (-.95, -.25, -.25), (-.2, -.15, -1), side='R', who='frau', sleeve='#d9503f', wander=True); neu = [o for o in bpy.data.objects if o not in vor and o.parent is None]; H = gruppe(neu); dq = Vector((-.1838, -.3560, .2074)); D_ = Matrix.Rotation(dq.length, 4, dq.normalized()); c0 = Vector((-.026, 0, 0)); H.matrix_world = Matrix.Translation(c0) @ D_.inverted() @ Matrix.Translation(-c0-Vector((-.0048, -.0044, -.0146))); G = gruppe([g, H])   # grip solved numerically: thumb in front, fingers behind, every tip within 1 mm
    x = lambda f: np.interp(f, [0, ka+2, au-4, au+12, N+2], [.10, -.20, -.16, .13, .125]); bahn(G, 'location', lambda f: (sum(x(f+q) for q in range(-4, 5))/9, -.02, .103+.006*sin(f*.18)+.008*(f >= sta)*exp(-(f-sta)/8)*sin((f-sta)*.9)), N); bahn(G, 'rotation_euler', lambda f: (-.92+.03*sin(f*.21), .03*sin(f*.15), 0), N)
    regle(T['laser'], 'an', [(1, .35), (ka-1, .35), (ka+1, 1.), (ka+5, .35), (N, .3)], 'linear'); zl = lampe((-.235, 0, .05), '#ff2010', [(1, .1), (ka-1, .1), (ka+1, 1.2), (ka+6, .1)], .03)
    impuls(sta-3, N, 6, .27, 17, 1.7); bl = lampe((.10, -.08, .05), '#2040ff', [(1, 0), (sta-2, 0), (sta+3, 3.), (N, 2.2)], .06); zug_glut(m, [au+6, sta, sta+7, sta+14, sta+21, sta+28], .8, 14, N, .2)
    kamera([(1, (-.02, -.80, .24), (-.015, 0, .028)), (ka+4, (-.12, -.74, .22), (-.135, 0, .028)), (au, (-.08, -.74, .22), (-.09, 0, .028)), (sta, (.07, -.74, .22), (.09, 0, .036)), (N, (.09, -.66, .20), (.115, 0, .050))], 47)
def faerben(h, teil, farbe):
    """multiplies the colour of a garment"""
    for m in h.parts[teil].data.materials:
        if not m or not m.use_nodes: continue
        nt = m.node_tree
        for p in [q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED']:
            i = p.inputs['Base Color']; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*rgb(farbe), 1)
            if i.is_linked: nt.links.new(i.links[0].from_socket, x.inputs[6])
            else: x.inputs[6].default_value = i.default_value
            nt.links.new(x.outputs[2], i)
# ------------------------------------------------------------------ shop exit
def laden():
    """bright shop behind the gates: floor, wall, shelves with plain coloured goods, aluminium door frame"""
    studio(s=1.1, mitte=(0, 0, 1.4), key=.75, fuell=.85, oben='#dff1fb', unten='#f3f7fa'); box((12, 12, .1), (0, 3, -.05), mat('boden', '#c7d3dc', .35, lack=.2), 0); box((12, .1, 5), (0, 5.2, 2.5), mat('wand', '#7fc0ea', .8), 0); rg = random.Random(4)
    F = ['#ff6b57', '#ffc93c', '#2f9fe0', '#35b98a', '#ffffff', '#8a63d2', '#ff9ec0']; W_ = [mat('ware'+c, c, .45, lack=.2) for c in F]; rw = mat('regal', '#f4f7f9', .4)
    for x0 in (-1.75, 1.75):
        box((2.3, .04, 2.3), (x0, 4.32, 1.15), rw, .01); [box((.05, .5, 2.3), (x0+q, 4.1, 1.15), rw, .01) for q in (-1.15, 1.15)]
        for k in range(6):
            z = .12+k*.40; box((2.3, .48, .035), (x0, 4.1, z), rw, .006); x = x0-1.08; w_ = W_[rg.randrange(7)]; n = 0
            while x < x0+1.0: b = rg.uniform(.10, .19) if n == 0 else b; n = n or rg.randint(2, 5); h = .20+.10*((b*100) % 1); box((b*.92, .22, h), (x+b/2, 3.98, z+.018+h/2), w_, .012); x += b; n -= 1; w_ = W_[rg.randrange(7)] if n == 0 else w_
    al = mat('tuerrahmen', '#aab6c0', .3, .8); [box((.07, .10, 2.5), (s*1.25, .75, 1.25), al, .012) for s in (-1, 1)]; box((2.6, .12, .16), (0, .75, 2.45), al, .012)
    return schranke(-.48, .62, 30, 0, 'a'), schranke(.48, .62, -30, 0, 'b')
def griffsitz(o, dreh_, weg):
    """numerically solved seat of a prop in the hand (rotation vector, metres): every fingertip touches within 1 mm, nothing sinks in"""
    bpy.context.view_layer.update(); v = Vector(dreh_); M = Matrix.Translation(weg) @ Matrix.Rotation(v.length, 4, v.normalized()) @ o.matrix_basis; o.rotation_mode = 'QUATERNION'; o.matrix_basis = M
def packung_hand():
    """pack upright for a hand: origin = grip point near the lower end, front -y (metres)"""
    g, p = packung(); g.rotation_mode = 'QUATERNION'; g.matrix_world = Matrix(((0, -1, 0, 0), (0, 0, -1, 0), (1, 0, 0, 7.6), (0, 0, 0, 1))); bpy.context.view_layer.update(); a = box((.056, .016, .05), (0, 0, 0), mat('karton'), 0, 'griffkern'); a.hide_render = True; g.scale = (.01,)*3; g.location = (0, 0, .062); g.parent = a; griffsitz(g, (0.0532, 0.007, -0.4676), (0.0124, 0.0166, -0.0022)); return a
def bon_hand():
    b = bon(.5); b.rotation_euler = (pi/2, 0, 0); b.scale = (.01,)*3; b.location = (0, 0, .058); a = box((.03, .0004, .03), (0, 0, 0), mat('bonrueck'), 0, 'bonkern'); a.hide_render = True; b.parent = a; griffsitz(b, (-0.0499, 0.32, -0.0871), (-0.0007, 0.012, -0.0303)); return a, b
def jonas(t):
    import motion as Mo, _poses as Q; from actors import eyes; h = mensch('jonas', 'drinnen'); a = packung_hand(); c, b = bon_hand(); G = Q._h((40, 40, 40, 40), (4, 6, 8), 44, (.8, 1.1, .8)); K = Q.GRIPS['schein']
    pa = lambda at, **k: dict(dict(space='sh', at=at, dir=(-.62, -.62, .30), palm=(-.60, .62, .20), pole=(.6, .35, -1), **G), **k); bo = lambda at, d=(-.18, -.42, .90): dict(space='sh', at=at, dir=d, palm=(-.40, .80, .25), pole=(.55, .35, -1), **Q._h((56, 62, 68, 74), (4, 6, 8), 14, (.8, 1.1, .8)))
    Mo.attach(h, a, 'R', 'becher', rot=(0, 0, 165), fingers=False); Mo.attach(h, c, 'L', 'karte', rot=(0, 0, 180), fingers=False); flattern(b, t.N, .55, .7); return h, Mo, pa, bo, eyes(h)
def s1(t):          # he walks out, waves the receipt, the gates go off
    A, B = laden(); h, Mo, pa, bo, e = jonas(t); be, ti, pi_, N = t.wort('bezahlt'), t.wort('Ladentür'), t.wort('piept'), t.N
    with Mo.batch(h):
        Mo.idle(h, 0, N, seed=2); Mo.emotion(h, 'schmunzelt', 0); Mo.emotion(h, 'strahlt', be); Mo.emotion(h, 'geschockt', pi_, .95, blend=3); R = pa((-.05, -.33, -.12)); Mo.set_pose(h, 'steht_frei', 0, arm_R=R, arm_L=bo((-.03, -.33, -.05)))
        for i in range(8): f = 2+i*5; Mo.set_pose(h, 'steht_frei', f, blend=5, arm_R=R, arm_L=bo((-.05+(.05 if i % 2 else -.045), -.33, -.06+.03*(i % 2)), (-.18+(.5 if i % 2 else -.35), -.42, .90)))
        Mo.set_pose(h, 'steht_frei', pi_, blend=4, clav=(0, -7, -2), chest=(-5, 0, 0), head=(-3, 0, 0), arm_R=pa((-.05, -.32, -.03)), arm_L=bo((-.02, -.31, -.05)))
        Mo.look(h, (e[0]+.05, -3, e[2]), 0); Mo.look(h, (.8, -1.4, 1.60), pi_+3, head=.45, blend=5); Mo.look(h, (-.8, -1.3, 1.48), pi_+16, head=.5, blend=6)
    bahn(h.rig, 'location', lambda f: (0, .34*(1-ss((f+6)/(pi_+6))), .012*abs(sin(f*.27))*(f < pi_)), N); L = [lampe((s*.33, .06, 1.63), '#ff1408', None, .06) for s in (-1, 1)]
    schall(pi_, N, 8)
    for l in L: l['e'] = 5.; alarm([A, B], pi_, N, 8, l)
    gesichtslicht((e[0], e[1], e[2]), .55); kamera([(1, (.14, -1.78, 1.50), (.01, 0, 1.42)), (pi_-2, (.05, -2.25, 1.50), (.0, 0, 1.36)), (pi_+5, (.02, -1.80, 1.56), (0, 0, 1.43)), (N, (-.02, -1.70, 1.56), (0, 0, 1.44))], 47, fstop=5, scharf=(0, -.08, 1.6))
def schall(f0, N, takt):
    ro = wellenform(.30, .30, .15, .0, wellenmat('schall', '#ff1a10', '#ff3a22', .0, .85)); [wellenzug(ro, (x, .58, 1.65), (x, .58, 1.65), f0, N, 13, takt, .35, 1.9, dreh_=(0, 0, -pi/2), ende=.6) for x in (-.48, .48)]
def s11(t):         # standing there like a thief
    A, B = laden(); h, Mo, pa, bo, e = jonas(t); di, za, N = t.wort('Dieb'), t.wort('Zahnbürste'), t.N; we = t.wort('Wegen'); L_ = mensch('lena', 'drinnen', loc=(.42, 1.20), dreh=-30, seed=3); faerben(L_, 'top', '#ff4a3a'); from actors import eyes; el = eyes(L_)
    with Mo.batch(h, L_):
        Mo.idle(h, 0, N, seed=4); Mo.emotion(h, 'geschockt', 0, .8); Mo.emotion(h, 'verlegen', di, 1.2); Mo.emotion(h, 'strahlt', za, 1.1); Mo.set_pose(h, 'steht_frei', 0, arm_R=pa((-.05, -.32, -.18)), arm_L=bo((-.05, -.32, -.24)))
        Mo.set_pose(h, 'steht_frei', 14, blend=20, clav=(0, -10, 0), arm_R=pa((-.01, -.30, -.02)), arm_L=bo((-.03, -.30, -.12))); Mo.set_pose(h, 'steht_frei', we+4, blend=14, clav=(0, -5, 0), chest=(3, 0, 5), arm_R=pa((-.10, -.38, .02)), arm_L=bo((-.03, -.33, -.06)))
        Mo.look(h, (-.7, -1.1, 1.6), 0, head=.4); Mo.look(h, (1.2, -.75, 1.6), di-8, head=.55); Mo.look(h, (0, -3, 1.6), we+4)
        Mo.idle(L_, 0, N, seed=7); Mo.set_pose(L_, 'steht', 0); Mo.set_pose(L_, 'steht_arme_verschraenkt', 3, blend=12); Mo.emotion(L_, 'neutral', 0); Mo.look(L_, (1.4, -2, 1.5), 0); Mo.look(L_, tuple(e), di-6, head=.7, blend=8); Mo.emotion(L_, 'ueberheblich', di-2, 1.5)
    L = [lampe((s*.33, .06, 1.63), '#ff1408', None, .06) for s in (-1, 1)]
    schall(1, N, 12)
    for l in L: l['e'] = 6.; alarm([A, B], 1, N, 12, l)
    gesichtslicht(e, .55); kamera([(1, (.10, -2.50, 1.54), (.08, 0, 1.37)), (di+8, (.08, -2.3, 1.54), (.09, 0, 1.39)), (we+16, (.10, -1.95, 1.52), (.01, 0, 1.41)), (N, (.14, -1.78, 1.50), (.01, 0, 1.42))], 47, fstop=4.5, scharf=(0, -.08, 1.6))

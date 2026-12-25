"""Example of the way of working: technical cutaway, tissue cross-section, person reacts."""
from kern import *
import math, random
def s1(t):          # valve in a pipe, cut open; water presses from above, the piston gives way on "oben"
    studio(s=1.3)
    koerper = dreh([(.42, -1), (.62, -1), (.62, -.2), (.75, -.1), (.75, .35), (.62, .45), (.62, 1.1), (.42, 1.1), (.42, .3), (.30, .2), (.30, 0), (.42, -.1)], 'messing')
    schnitt(koerper, (0, 0, 0), (0, -1, 0), M('schnittmetall', farbe='#f0c860'))
    kolben = dreh([(0, -.12), (.26, -.12), (.40, .22), (.40, .34), (0, .34)], 'plastik_rot'); stange = zyl(.05, .9, (0, 0, -.5), 'stahl')
    g = gruppe([kolben, stange]); key(g, 'location', [(1, (0, 0, 0)), (t.wort('oben'), (0, 0, 0)), (t.wort('oben')+8, (0, 0, .30))], 'federnd')
    schlauch([(.17*math.cos(a), .17*math.sin(a), -.95+.75*a/(12*math.pi)) for a in [q*math.pi/6 for q in range(73)]], .028, 'stahl')
    w = zyl(.415, .74, (0, .0, .72), 'wasser'); schnitt(w, (0, .02, 0), (0, -1, 0), 'wasser')
    strom([(-.2, -.1, 1.5), (-.15, -.1, .9), (-.1, -.1, .45)], 22, .035, 'luft', 1, t.N, 20, .12)
    p = pfeil((.2, -.35, 1.05), (.2, -.35, .5), .035); key(p, 'scale', [(1, (1, 1, .05)), (t.wort('drückt'), (1, 1, .05)), (t.wort('drückt')+6, (1, 1, 1))], 'federnd')
    kamera([(1, (1.1, -6.2, 1.1), (0, 0, .15)), (t.N, (.5, -4.9, .7), (0, 0, .2))], 62)
def s2(t):          # block of skin: the three layers move apart
    studio(s=1.2); rng = random.Random(2)
    def schicht(z0, z1, m, a0, a1, f0, f1, n=70):       # closed block with wavy top and bottom
        h = lambda x, y, a, f: a*(math.sin(f*x+1)*math.cos(f*.8*y)+.5*math.sin(2.3*f*x+y*3))
        V = []; F = []; X = [(-1+2*i/(n-1), -.6+1.2*j/(n-1)) for j in range(n) for i in range(n)]
        V = [(x, y, z1+h(x, y, a1, f1)) for x, y in X]+[(x, y, z0+h(x, y, a0, f0)) for x, y in X]; k = n*n
        for j in range(n-1):
            for i in range(n-1): q = j*n+i; F += [(q, q+1, q+n+1, q+n), (k+q, k+q+n, k+q+n+1, k+q+1)]
        R = [i for i in range(n)]+[j*n+n-1 for j in range(1, n)]+[(n-1)*n+i for i in range(n-2, -1, -1)]+[j*n for j in range(n-2, 0, -1)]
        F += [(a, k+a, k+b, b) for a, b in zip(R, R[1:]+R[:1])]; import kern; o = kern._mesh('schicht', V, F, m); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = .8; return o
    a = schicht(.42, .60, 'oberhaut', .035, .010, 9, 14); b = schicht(-.15, .42, 'lederhaut', .03, .035, 5, 9); c = schicht(-.75, -.15, 'fett', .02, .03, 3, 5)
    fett = [kugel(rng.uniform(.07, .11), (rng.uniform(-.95, .95), -.6+rng.uniform(-.03, .02), rng.uniform(-.7, -.22)), 'fett', (1, .5, 1), 3) for _ in range(70)]
    ad = [schlauch([(x, -.62+.03*math.sin(i*2+x), -.1+.09*math.sin(i*1.3+x*4)+dz) for i, x in enumerate([-1+.2*q for q in range(11)])], .022, m) for dz, m in ((0, 'ader_rot'), (.07, 'ader_blau'))]
    haare = [schlauch([(x, y, -.05), (x+.02, y, .4), (x+.12, y-.05, .95)], .012, mat('haar', '#3a2618', .4), [1.6, 1, .25]) for x in (-.7, -.25, .2, .65) for y in (-.45, .0, .4)]
    f = t.wort('drei'); G = gruppe([a]+haare); H = gruppe([c]+fett); key(G, 'location', [(1, (0, 0, 0)), (f, (0, 0, 0)), (f+10, (0, 0, .22))], 'federnd'); key(H, 'location', [(1, (0, 0, 0)), (f, (0, 0, 0)), (f+10, (0, 0, -.22))], 'federnd')
    kamera([(1, (.9, -5.4, 1.9), (0, 0, .0)), (t.N, (.3, -4.4, 1.3), (0, 0, .02))], 58)
def s3(t):          # the reaction
    studio(s=1.2, mitte=(0, 0, 1.4)); import motion as Mo; from actors import eyes
    h = mensch('jonas', 'drinnen'); Mo.idle(h, 0, t.N, seed=2); Mo.emotion(h, 'neutral', 0); Mo.emotion(h, 'geschockt', t.wort('so')); Mo.set_pose(h, 'steht', 0); Mo.set_pose(h, 'achselzucken', t.wort('guckst'))
    e = eyes(h); gesichtslicht(e); Mo.look(h, (e[0]+.1, -3, e[2]), 0); kamera([(1, (.25, e[1]-2.3, e[2]+.05), (0, 0, e[2]-.10)), (t.N, (.1, e[1]-1.7, e[2]+.02), (0, 0, e[2]-.06))], 62)

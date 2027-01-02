"""Orte zu Zeiten: Kamera, Held, Klingen, Drachenkopf"""
import sys; sys.path.insert(0,'.')
import bpy, j_tanz as T
r=lambda v: [round(float(x),2) for x in v]
import inspect; print([n for n in dir(T) if 'am' in n.lower()])
for t in map(float,sys.argv[1].split(',')):
    print(f'{t:.2f} held {r(T.GH.wurzel(t))} kl {r(T.klinge("l",t).translation)} {r(T.klinge("l",t).to_3x3()@T.V(0,0,1))} kr {r(T.klinge("r",t).translation)} kopf {r(T.kopf_M(t).translation)} gr {r(T.GR(t))}')

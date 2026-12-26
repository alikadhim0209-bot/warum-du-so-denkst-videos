"""Ersatz fuer kampf_lib ohne Blender: nur was die look-Funktionen und Zeitplaene brauchen"""
import math, numpy as np, os
WD=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
def ez(t): t=max(0.,min(1.,t)); return t*t*(3-2*t)
class _V(list):
    def normalized(s): return s
    def __add__(s,o): return s
    __sub__=__add__
def V(*a): return _V(a)
class Keys:
    def __init__(s,*a,**k): pass
class _D(dict):
    def __missing__(s,k): return 0
RUHE=UNTEN=OBEN=SCHILD=WEIT=_D()

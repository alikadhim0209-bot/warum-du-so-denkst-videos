"""Vier Handy-Tafeln: Gesichtsnarben und Koerpernarben, je 1-10 und 11-20"""
import sys; sys.argv=['x','-']
from tafel2 import *; import narben2 as N, os
os.makedirs(f'{W}/abgabe7',exist_ok=True)
def quad(p,q):
    im=Image.open(p).convert('RGB'); w,h=im.size; im.crop((0,(h-w)//4,w,(h-w)//4+w)).save(q,quality=95); return q
for art_,L,t,k in (('g',N.GES,'GESICHTSNARBEN','gesichtsnarben'),('k',N.KOE,'KÖRPERNARBEN','koerpernarben')):
    for a in(0,10):
        f=[(quad(f'{W}/out/n{art_}{x[0]}g.jpg',f'/dev/shm/q{art_}{x[0]}.jpg'),str(x[0]),x[1],x[2]) for x in L[a:a+10]]; z={'g':1,'k':3}[art_]+(a>0); tafel(f'{W}/abgabe7/{z}_{k}_{a+1}_bis_{a+10}.jpg',f'{t}: {a+1} BIS {a+10}',f)

#!/usr/bin/env python3
"""Prueft fertige Hochformat-Teile: Liegt ein Untertitel auf einem leuchtenden Zaehler (gruen/rot)?
python3 engine/untertitel_deckt.py <folge> <uebergabe/epNN/fokus_f.json> <ordner mit teil1..3.mp4>
Gibt die Nummern der Einstellungen aus, die besser auf "ganz" stehen."""
import subprocess,numpy as np,json,sys,glob
EP,F,Z=sys.argv[1:4];Q=json.load(open(F));T=json.load(open(EP+'/timeline.json'));teil=[];a=0.
for n,f in enumerate(sorted(glob.glob(Z+'/teil[0-9].mp4')),1):
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]));teil.append((a,a+d,n));a+=d
W=[w for l in T['lines'] for w in l['words']]
aus=[]
for i,q in enumerate(Q):
    if q.get('ganz'): continue
    mx=0
    for w in W:
        t=(w[1]+w[2])/2
        if not q['t0']+.05<t<q['t1']-.05: continue
        v=[z for z in teil if z[0]<=t<z[1]]
        if not v: continue
        a,b,n=v[0]
        r=subprocess.run(['ffmpeg','-nostdin','-v','error','-ss',f'{t-a:.3f}','-i',Z+f'/teil{n}.mp4','-frames:v','1','-vf','crop=1080:150:0:1345','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
        im=np.frombuffer(r,np.uint8).reshape(150,1080,3).astype(int);R,G,B=im[...,0],im[...,1],im[...,2]
        wh=(R>235)&(G>235)&(B>235);xs=np.where(wh.sum(0)>3)[0]
        g=((abs(R-141)<25)&(G>235)&(abs(B-176)<25))|((R>235)&(abs(G-85)<25)&(abs(B-69)<25))
        if len(xs)>20: g=g[:,xs.min():xs.max()]
        mx=max(mx,int(g.sum()))
    if mx>250: aus.append(i);print(i,q['kap'],mx)
print(','.join(map(str,aus)))

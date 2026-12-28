#!/usr/bin/env python3
"""Bilder in einer fertigen kleinen Datei tauschen, Rest bleibt Bit fuer Bit. tausch.py KLEIN MASTER NEU CRF start:ordner ... | von-bis (nur feiner rechnen)"""
import subprocess as S,sys,glob,os
klein,master,neu,crf=sys.argv[1:5]; T=[(int(x.split(':')[0]),sorted(glob.glob(x.split(':')[1]+'/*.png'))) for x in sys.argv[5:] if ':' in x]; NUR=[tuple(map(int,x.split('-'))) for x in sys.argv[5:] if '-' in x and ':' not in x]
r=lambda c:S.run(c,shell=True,check=True,capture_output=True,text=True).stdout
P=[l.split(',') for l in r(f'ffprobe -v error -select_streams v -show_entries packet=pts,flags -of csv=p=0 {klein}').split()]
o=sorted((int(p[0]),'K' in p[1]) for p in P); N=len(o); k=[i for i,x in enumerate(o) if x[1]]; tb=o[1][0]-o[0][0]
a=min([t for t,_ in T]+[x for x,_ in NUR]); b=max([t+len(f) for t,f in T]+[y for _,y in NUR]); k1=max(x for x in k if x<=a); k2=min([x for x in k if x>=b]+[N]); print('Block',k1,k2,'Bilder',N,'Schritt',tb)
D=os.path.dirname(os.path.abspath(neu))+'/tt'; r(f'rm -rf {D}; mkdir {D}')
r(f"ffmpeg -nostdin -v error -ss {max(0,k1/30-.004)} -i {master} -frames:v {k2-k1} -start_number 0 {D}/%05d.png")
assert len(glob.glob(D+'/*.png'))==k2-k1
for t,f in T:
    for i,x in enumerate(f): r(f'cp {x} {D}/{t+i-k1:05d}.png')
C='-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709'
r(f'ffmpeg -nostdin -v error -y -framerate 30 -start_number 0 -i {D}/%05d.png -vf "scale=in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -video_track_timescale {tb*30} -c:v libx264 -preset slower -profile:v high -level 5.0 -crf {crf} -x264-params aq-mode=3:rc-lookahead=60:bframes=6:ref=5:keyint=300 {C} {D}/m.mp4')
r(f'ffmpeg -nostdin -v error -y -i {klein} -an -c copy -frames:v {k1} {D}/v.mp4'); r(f'ffmpeg -nostdin -v error -y -ss {k2/30+.001} -i {klein} -an -c copy {D}/h.mp4')
open(D+'/l.txt','w').write(f"file 'v.mp4'\nduration {k1/30:.6f}\nfile 'm.mp4'\nduration {(k2-k1)/30:.6f}\nfile 'h.mp4'\n")
def lage(f): p=sorted(int(x.strip(',')) for x in r(f'ffprobe -v error -select_streams v -show_entries packet=pts -of csv=p=0 {f}').split()); return len(p),[(i,y-x) for i,(x,y) in enumerate(zip(p,p[1:])) if y-x!=tb]
r(f'ffmpeg -nostdin -v error -y -f concat -safe 0 -i {D}/l.txt -i {klein} -map 0:v -map 1:a -c copy -video_track_timescale {tb*30} -movflags +faststart {D}/g.mp4'); n,l=lage(D+'/g.mp4'); print(n,l[:4])
if l:
    assert l==[(k2-1,0)] and n==N,(n,l[:4])
    r(f"ffmpeg -nostdin -v error -y -i {D}/g.mp4 -c copy -bsf:v 'setts=pts=PTS+{tb}*gte(N\\,{k2}):dts=DTS+{tb}*gte(N\\,{k2})' -video_track_timescale {tb*30} -movflags +faststart {neu}")
else: os.replace(D+'/g.mp4',neu)
n,l=lage(neu); assert n==N and not l,(n,l[:4]); print('Block neu',os.path.getsize(D+'/m.mp4')); r(f'rm -rf {D}'); print('gut',n,os.path.getsize(neu))

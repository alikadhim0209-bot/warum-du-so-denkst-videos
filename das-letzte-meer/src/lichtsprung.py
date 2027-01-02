"""findet einzelne Bilder mit fehlendem oder falschem Licht:  lichtsprung.py ordner von bis [blatt.jpg] [schwelle]
Je Bildfeld (6x10) wird die Helligkeit mit dem Mittel der Nachbarbilder verglichen; gezaehlt wird, was vorher und nachher gleich ist und nur in diesem einen Bild abweicht."""
import cv2,numpy as np,os,sys
o,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); S=float(sys.argv[5]) if len(sys.argv)>5 else 5
P=lambda i:f'{o}/{i:04d}.jpg'; H={}
for i in range(a,b):
    if os.path.exists(P(i)): H[i]=cv2.resize(cv2.imread(P(i),cv2.IMREAD_REDUCED_COLOR_4),(6,10),interpolation=cv2.INTER_AREA).astype(float).mean(-1)
R=[]
for i in sorted(H):
    if i-1 in H and i+1 in H:
        d=H[i]-(H[i-1]+H[i+1])/2; n=np.abs(H[i+1]-H[i-1]); g=np.clip(np.abs(d)-n*.6,0,None)
        R.append((i,(g>4).mean()*100,float(d.mean()),g.max()))
R.sort(key=lambda r:-r[3]*(r[1]+2)); T=[r for r in R if r[3]>S]
print(len(H),'Bilder,',len(T),'verdaechtig'); print([(r[0],round(r[1]),round(r[2],1),round(r[3],1)) for r in T[:24]])
if len(sys.argv)>4 and T: cv2.imwrite(sys.argv[4],np.hstack([np.vstack([cv2.resize(cv2.imread(P(r[0]+e)),(270,480),interpolation=3) for e in(-1,0,1)]) for r in T[:7]]),[1,88])

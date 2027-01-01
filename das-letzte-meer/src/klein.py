"""fertige EXR-Bilder kleiner ablegen (Normalen und ID in halber Genauigkeit); laeuft nebenher:  klein.py ordner [endlos]"""
import OpenEXR,os,sys,time,numpy as np
def klein(p):
    f=OpenEXR.File(p,separate_channels=True); ch=f.parts[0].channels; H=dict(f.parts[0].header); C={}
    if all(c.pixels.dtype==np.float16 or 'Depth' in n for n,c in ch.items()): return False
    for n,c in ch.items():
        x=np.ascontiguousarray(c.pixels)
        if 'Normal' in n: x=(np.round(x*256)/256).astype(np.float16)
        elif 'Combined' in n: x=(np.round(x.astype(np.float32)*1024)/1024).astype(np.float16)
        elif 'Depth' in n: x=x.copy(); i=x.view(np.uint32); i&=np.uint32(0xFFFFFE00)
        else: x=x.astype(np.float16)
        C[n]=x
    K={k:v for k,v in H.items() if k in('type',)}; K['compression']=OpenEXR.ZIP_COMPRESSION; K.setdefault('type',OpenEXR.scanlineimage); q=p+'.neu'; OpenEXR.File(K,C).write(q); os.replace(q,p); return True
if __name__=='__main__':
    d=sys.argv[1]; fertig=set()
    while True:
        for n in sorted(os.listdir(d)):
            if n.endswith('.json') and n not in fertig and n[:4].isdigit():
                p=f'{d}/{n[:-5]}.exr'; time.sleep(.05); klein(p); fertig.add(n)
        if 'endlos' not in sys.argv: break
        time.sleep(20)

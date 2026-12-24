"""Gemeinsames für die Umwandlung: Pfade, Binärformat (Kopf-JSON + Felder, gzip)."""
import gzip,json,os,struct,numpy as np
S=os.environ.get('ROHDATEN','/tmp/claude-0/s/456509403387/scratchpad')
MPFB=f'{S}/anny/anny/data/mpfb2'; MIMIK=f'{S}/anny/anny/data/faceunits01/targets/faceunits'; MHD=f'{S}/mhd/package/public/data'
ZIEL=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','daten','mensch'))
TYP={'uint8':'Uint8Array','int8':'Int8Array','uint16':'Uint16Array','int16':'Int16Array','uint32':'Uint32Array','float32':'Float32Array'}
class Paket:
    """Felder sammeln; schreiben() -> <pfad>: gzip( u32 Länge | Kopf-JSON | Felder, 4-Byte-ausgerichtet )"""
    def __init__(s,**meta): s.meta=meta; s.f={}; s.b=[]; s.n=0
    def feld(s,name,a):
        a=np.ascontiguousarray(a); s.f[name]=[TYP[a.dtype.name],s.n,a.size]; b=a.tobytes(); b+=b'\0'*(-len(b)%4); s.b.append(b); s.n+=len(b)
    def schreiben(s,pfad):
        k=json.dumps({**s.meta,'felder':s.f},separators=(',',':'),ensure_ascii=False).encode(); k+=b' '*(-len(k)%4)
        os.makedirs(os.path.dirname(pfad),exist_ok=True)
        with open(pfad,'wb') as f: f.write(gzip.compress(struct.pack('<I',len(k))+k+b''.join(s.b),9,mtime=0))
        print(os.path.relpath(pfad,ZIEL),round(os.path.getsize(pfad)/1024),'KB (roh',round(s.n/1024),'KB)')

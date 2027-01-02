"""Ton-Liste aus m_ton.py / d_ton.py ziehen, ohne zu mischen:  ton_liste.py m_ton|d_ton ziel.md 'Titel'"""
import sys,os,re,types
n,ziel,titel=sys.argv[1:4]; WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); q=open(f'{WD}/src/{n}.py').read(); a=q.index("# ============================================================ "); b=q.index('# ============================================================ Stimme'); kopf=q[:q.index("if __name__=='__main__':")]
g={'__file__':f'{WD}/src/{n}.py','__name__':'liste'}; sys.path.insert(0,WD+'/src'); exec(compile(kopf,n,'exec'),g); E=[]
import numpy as np
if n in('s_ton','l_ton'): T_=__import__(n[0]+'_tanz'); g.update({k:getattr(T_,k) for k in dir(T_) if k not in g and k[0]!='_'})
F=lambda t: f'{int(t//60)}:{t%60:04.1f}'.replace('.',',')
def an(name,t,*r,**k): E.append((t,None,name,'Geräusch'))
def bis(name,t,d,*r,**k): E.append((t-d,t,name,'Anstieg, endet genau bei '+F(t)))
def flaeche(name,a,b,*r,**k): E.append((a,b,name,'liegt'))
def mus(name,a,b,*r,**k): E.append((a,b,'musik: '+name,'Musik'))
def ein(t,*r,**k): E.append((t,None,'einschlag + monster_faellt + treffer','großer Einschlag'))
class Null:
    def __getattr__(s,x): return s
    def __call__(s,*a,**k): return s
    def __mul__(s,o): return s
    def __rmul__(s,o): return s
    def __getitem__(s,i): return s
    def __len__(s): return 1
o=types.SimpleNamespace(path=types.SimpleNamespace(exists=lambda p: True))
def wind(*a,**k): E.append((0,g.get('DF',0),'sturmwind','Wind, wechselt mit dem Ort')); return np.zeros((48000,2))
zk=f'{WD}/{n[0]}_kamera.npz'; g.update(Z=dict(np.load(zk)) if os.path.exists(zk) else {},pan=lambda *a:0.,nah=lambda *a:1.) if 'Z' not in g else None
g.update(an=an,bis=bis,flaeche=flaeche,mus=mus,musik=mus,ein=ein,np=np,put=lambda *a,**k:None,wind=wind,kl=lambda name,*a,**k: E.append((-1,None,name,'')) or np.zeros(10),_z=lambda *a:1.,AMB=None,FX=None,MU=None,sr=48000,E=g.get('DAUER',g.get('DF')),ft=g.get('ft',lambda t:t)); src=q[a:b]; src='\n'.join(l[4:] if l.startswith('    ') else l for l in src.split('\n')); exec(compile(src,'setzen','exec'),g)
E=[e for e in E if e[0]>=-.5]; E.sort(key=lambda e:(e[0],e[1] or 0)); Z=[]; last=None
for a_,b_,nm,w in E:
    if last and last[2]==nm and w=='Geräusch' and last[3]==w and a_-last[0]<3.2: last[1]=a_; last[4]+=1; continue
    last=[a_,b_,nm,w,1]; Z.append(last)
nam=sorted({x for z in Z for x in z[2].replace('musik: ','').split(' + ')})
with open(ziel,'w') as f:
    f.write(f'# Ton-Liste: {titel}\n\nAlle Klänge und die Musik kommen aus der gemeinsamen ElevenLabs-Sammlung. Nichts anderes ist verwendet. Die Zeiten sind Filmzeit ohne Stimme; die Mischung liegt fertig in `src/{n}.py`.\n\n| Zeit | Klang | Art |\n|---|---|---|\n')
    for a_,b_,nm,w,k in Z: f.write(f'| {F(max(0,a_))}{" bis "+F(b_) if b_ and b_>a_ else ""} | {nm} | {w+(f", {k} mal" if k>1 else "")} |\n')
    f.write(f'\n## Verwendete Dateien ({len(nam)})\n\n'+', '.join(nam)+'\n')
print(ziel,len(Z),'Zeilen',len(nam),'Dateien')

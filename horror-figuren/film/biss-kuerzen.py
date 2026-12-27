# Kuerzt "Biss oder Schnitt?": python3 film/biss-kuerzen.py <langer Build aus film/biss.py> <neuer Build>. Schnitt = (von, bis) in alter Zeit, Zeilen darin fallen weg; Stimmspuren gehen mit
import sys,json,glob,os,numpy as np,soundfile as sf
Q,Z_=sys.argv[1:3];os.makedirs(Z_,exist_ok=True);p=json.load(open(Q+'/plan.json'));Z=p['zeilen']
for k in('L0','R1'): Z.pop(k)
h2=Z['H2']['a'];CUT=[(2.68,3.419),(Z['L1']['b']+.35,h2),(68.6,69.4),(88.5,89.1),(99.0,99.8)]
def sh(t):
    o=0
    for a,b in CUT:
        if t>=b-1e-6:o+=b-a
        elif t>a:o+=t-a
    return round(t-o,3)
TOT={'Ich auch nicht.'};al=json.load(open(Q+'/plan.json'))['zeilen']['R1'];p['unter']=[u for u in p['unter'] if u['t'] not in TOT and not al['a']-.1<=u['a']<al['b']]
for z in Z.values():
    z['a'],z['b']=sh(z['a']),sh(z['b'])
    for w in z.get('w',[]):
        w['a'],w['b']=sh(w['a']),sh(w['b'])
        for q in w.get('p',[]): q[1],q[2]=sh(q[1]),sh(q[2])
for u in p['unter']: u['a'],u['b']=sh(u['a']),sh(u['b'])
G=sum(b-a for a,b in CUT)
for k in('ende','dauer'): p[k]=round(p[k]-G,3)
json.dump(p,open(Z_+'/plan.json','w'),ensure_ascii=False)
alt=json.load(open(Q+'/plan.json'))['zeilen']
for f in glob.glob(Q+'/spur_*.wav'):
    x,sr=sf.read(f);n=os.path.basename(f)
    for k,w in(('L0','levin'),('R1','romy')):
        if w in n: x[int((alt[k]['a']-.02)*sr):int((alt[k]['b']+.05)*sr)]=0
    for a,b in reversed(CUT):
        i,j=int(a*sr),int(b*sr);print(n,round(a,2),'%.4f %.4f'%(np.abs(x[i-200:i+200]).max(),np.abs(x[j-200:j+200]).max()));x=np.concatenate([x[:i],x[j:]])
    sf.write(Z_+'/'+n,x,sr)
print(p['dauer'],[(u['t'],u['a'],u['b']) for u in p['unter'][:14]]);print({k:z['a'] for k,z in Z.items()})

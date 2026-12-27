from mix import *
from ut import TAG,H0,O2,CUT
F1=4832+189;F2=186+7553-4832
vo=load('vo.wav');bett=load('bett.wav');ref=lufs(vo[int(120*SR):int(130*SR)])
def st(p):
    v=load(p,AF);return fade(v*db(ref-lufs(v)),.02,.08)
tag,hook=st('vo/tag1.mp3'),st('vo/hook2.mp3');print(len(tag)/SR,len(hook)/SR)
def bau(n,film,stimme,bett2,einzel,musik,ofs):
    N=int(n/30*SR);v=np.zeros((N,2));B=np.zeros((N,2))
    for a,b,t in film:
        i,j,k=int(a*SR),int(b*SR),int(t*SR);x=fade(vo[i:j],.005,.01);m=min(len(x),N-k);v[k:k+m]+=x[:m];y=fade(bett[i:j],.12 if a else 0,.12);B[k:k+m]+=y[:m]
    i=int(stimme[1]*SR);x=stimme[0][:N-i];v[i:i+len(x)]+=x
    mu,fx,_,_=mische(v,n/30,bett2,einzel,musik);return master(v+B+mu+fx)
E0=F1/30
t1=bau(F1,[(0,CUT,0)],(tag,TAG),[(A+'amb_wohnung',CUT,162.77,-46,0),('raum-regen_draussen',162.77,E0,-34,2)],[(A+'tuerklingel',161.4,-25),(A+'tuer_auf',162.8,-27)],[('musik-spannung_1',CUT-.1,E0,-26,.2,.9)],0)
s=4832/30
t2=bau(F2,[(s-.02,7553/30,186/30-.02)],(hook,H0),[(A+'regen_fenster',0,6.2,-40,0),(A+'amb_wohnung',0,6.2,-46,0)],[(M+'mann_schluchzer',3.3,-30),('effekt-whoosh_sanft',5.9,-36,{'d':1.0,'aus':.3})],[('musik-traurig_1',0,6.5,-26,.05,.6)],0)
for i,x,n in((1,t1,F1),(2,t2,F2)):
    print(i,len(x)/SR,n/30,'LUFS',lufs(x),'Spitze',20*np.log10(np.abs(x).max()));sf.write(f'ton{i}.wav',x.astype(np.float32),SR,subtype='FLOAT')

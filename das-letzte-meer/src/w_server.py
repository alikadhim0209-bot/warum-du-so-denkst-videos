"""haelt die gebaute Szene im Speicher; Auftraege in /dev/shm/w_auftrag: 'art name T,T [7 Zahlen Kamera]' (art: grob|grobl|nah|test|fein|py)"""
import sys,os,time,traceback; sys.path.insert(0,'.'); import w_film as N
s=N.Film(); print('SERVER BEREIT',flush=True); A='/dev/shm/w_auftrag'; AN='/dev/shm/w_antwort'
def sag(x): open(AN,'w').write(x)
while True:
    if not os.path.exists(A): time.sleep(.3); continue
    time.sleep(.05); z=open(A).read().split(); os.remove(A)
    if z[0]=='ende': os._exit(0)
    try:
        src=open('w_film.py').read(); N.__dict__['__name__']='w_film'; exec(compile(src,'w_film.py','exec'),N.__dict__); s.__class__=N.Film
        if z[0]=='py': import io; f_=io.StringIO(); exec(compile(open(z[2]).read(),z[2],'exec'),dict(N.__dict__,s=s,N=N,print=lambda *a:f_.write(' '.join(map(str,a))+'\n'))); sag(f_.getvalue()+'OK '+z[1]+'\n'); continue
        if z[0]=='tanz':                                                                        # Bewegung neu laden, ohne alles neu zu bauen
            import w_tanz; exec(compile(open('w_tanz.py').read(),'w_tanz.py','exec'),w_tanz.__dict__); W=w_tanz; N.Vx=1; s.A=W.ablauf(s.p,'h'); s.B=s.A.film(N.FV); s.B.bein=s.A.bein; s.B.dropd={}; s.AN=W.ablauf(s.m.p,'n'); s.BN=s.AN.film(N.FV); s.BN.bein=s.AN.bein; s.BN.dropd={}; s.BN.ziel=W.blickziel; np=N.np
            O=np.array([np.array(N.Matrix(r.tolist())@N.V(0,0,1))-np.array((0,0,1.)) for r in s.A.rig]); x=N.FV*N.HZ; j=np.clip(x.astype(int),0,s.A.n-2); u=np.clip(x-j,0,1)[:,None]; s.O=O[j]*(1-u)+O[j+1]*u; s.OA=O; s.ON=np.array([np.array(N.Matrix(r.tolist())@N.V(0,0,1))-np.array((0,0,.88)) for r in s.AN.rig]); s.K=W.KameraW(s.A,s.AN); hasattr(s,'kb') and delattr(s,'kb'); sag('OK '+z[1]+'\n'); continue
        N.FREI=[float(x) for x in z[3].split(',')] if len(z)>3 else None
        if z[0] in('fein','test'): d=N.EX+('/g' if z[0]=='fein' else '/t'); os.makedirs(d,exist_ok=True); N.render(N.I_(z[2]),N.RES if z[0]=='fein' else (540,960),N.SMP if z[0]=='fein' else 2,d,s); sag('OK '+z[1]+'\n'); continue
        N.grob([float(x) for x in z[2].split(',')],'../out/'+z[1]+'.jpg',dict(grob=(216,384),grobl=(324,576),nah=(594,1056))[z[0]],s); sag('OK '+z[1]+'\n')
    except Exception: sag(traceback.format_exc()[-1100:])

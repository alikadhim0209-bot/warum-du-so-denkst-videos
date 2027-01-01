"""haelt die gebaute Szene im Speicher; Auftraege in /dev/shm/n_auftrag: 'art name T,T' (art: grob|grobl|nah)"""
import sys,os,time,traceback; sys.path.insert(0,'.'); import n_film as N
s=N.Film(); print('SERVER BEREIT',flush=True); A='/dev/shm/n_auftrag'
while True:
    if not os.path.exists(A): time.sleep(.3); continue
    time.sleep(.05); z=open(A).read().split(); os.remove(A)
    if z[0]=='ende': os._exit(0)
    try:
        import n_schatten; exec(compile(open('n_schatten.py').read(),'n_schatten.py','exec'),n_schatten.__dict__); src=open('n_film.py').read(); N.__dict__['__name__']='n_film'; exec(compile(src,'n_film.py','exec'),N.__dict__); s.__class__=N.Film; s.dreh_=None; s.punkte_bau()
        if z[0]=='py': import io,contextlib; f_=io.StringIO(); exec(compile(open(z[2]).read(),z[2],'exec'),dict(s=s,N=N,print=lambda *a:f_.write(' '.join(map(str,a))+'\n'),**{k:v for k,v in N.__dict__.items() if k in('np','Vector','math','bpy','Matrix')})); open('/dev/shm/n_antwort','w').write(f_.getvalue()+'OK '+z[1]+'\n'); continue
        if z[0]=='reich': open('/dev/shm/n_antwort','w').write(N.reich(s)+'\nOK '+z[1]+'\n'); continue
        N.FREI=None
        if z[0]=='fein': os.makedirs(N.EX+'/g',exist_ok=True); N.render(N.I_(z[2]),N.RES,N.SMP,N.EX+'/g',s); open('/dev/shm/n_antwort','w').write('OK '+z[1]+'\n'); continue
        if z[0]=='test': N.FREI=[float(x) for x in z[3].split(',')] if len(z)>3 else None; os.makedirs(N.EX+'/t',exist_ok=True); N.render(N.I_(z[2]),(540,960),3,N.EX+'/t',s); open('/dev/shm/n_antwort','w').write('OK '+z[1]+'\n'); continue
        N.FREI=[float(x) for x in z[3].split(',')] if len(z)>3 else None; N.grob([float(x) for x in z[2].split(',')],'../out/'+z[1]+'.jpg',dict(grob=(216,384),grobl=(324,576),nah=(594,1056))[z[0]],s); open('/dev/shm/n_antwort','w').write('OK '+z[1]+'\n')
    except Exception: open('/dev/shm/n_antwort','w').write(traceback.format_exc()[-900:])

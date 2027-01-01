from m_film import *
import time
if __name__=='__main__':
    s=Film(True); p=s.p
    def kopf(T):
        i=min(NB-1,int(round(T*30))); M,D,A=s.B.pose(p,i); return M@(p.P['head']+p.D['head']@V(0,0,.12)),s.K.held(float(F[i])),s.B.dropd.get(i,float(s.B.C['drop'][i,0]))
    for T in(0,1.,2.,20.,46.5,49.5,51.2,62.4,64.,66.,71.7,72.6,73.4,74.0,74.33): k,P,d=kopf(T); print('KOPF',T,[round(x,2) for x in k-P],'P',[round(x,2) for x in P],'drop',round(d,3),flush=True)
    # Schaedel grob als Roehre: liegt der Held beim Hieb im Kopf?
    X=(-8.2,-7.7,-6.6,-5.,-3.4,-2.); R=(.5,1.25,1.75,2.1,2.55,3.)
    for T in np.arange(41.94,42.8,.06):
        t=h(float(T)); Mi=mon(t).inverted(); P=s.K.held(t)+V(0,0,1.); q=Mi@P; o=s.K.film(float(T))[0]; c=Mi@o; print(f'HIEB {T:.2f} Held im Kopfraum {q.x:.2f} {q.y:.2f} {q.z:.2f} halbe Breite {np.interp(q.y,X,R):.2f} | Kamera {c.x:.2f} {c.y:.2f} {c.z:.2f} Abstand {(P-o).length:.1f} Held {tuple(round(v,1) for v in P)}',flush=True)
    os._exit(0)

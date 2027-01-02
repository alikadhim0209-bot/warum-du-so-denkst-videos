from l_tanz import *
K=np.load(KF)['x']; d=np.linalg.norm(np.diff(K,axis=1),axis=2).max(1)/DL; v=np.abs(np.diff(K,axis=0)).max((1,2))
print('lang',[(round(st(i/FPS),2),round(float(d[i]),2)) for i in range(len(d)) if d[i]>1.2][::3]); print('schnell',[(round(st(i/FPS),2),round(float(v[i]),2)) for i in range(len(v)) if v[i]>.35])

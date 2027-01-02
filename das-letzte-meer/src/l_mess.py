from s_figuren import *; import time
t0=time.time(); H=held_arena(); D=H.D
for q in 'rl':
    o=D.teil[q]; P=np.array([tuple(v.co) for v in o.data.vertices]); print('TEIL',q,P.min(0).round(3),P.max(0).round(3)); 
    for z in np.arange(-.45,1.5,.15):
        m=np.abs(P[:,2]-z)<.03
        if m.any(): print('  z',round(z,2),P[m].min(0).round(2)[:2],P[m].max(0).round(2)[:2])
print('OESE',D.oese,'LEN',D.LEN,'mitte',D.mitte); p=H.p
for b in('pelvis','thigh_l','calf_l','foot_l','ball_l','head','upperarm_l','lowerarm_l','hand_l'): print(b,[round(x,3) for x in p.b[b]['h']])
print(time.time()-t0); os._exit(0)

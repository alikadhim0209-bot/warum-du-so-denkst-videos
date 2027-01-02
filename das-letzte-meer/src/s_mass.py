from s_film import *
s=Film(False); s.setze(0.)
for t,f,fn in((2.5,s.H,s.held_),(51.,s.M,s.lia_),(64.1,s.H,s.held_),(67.7,s.H,s.held_),(56.8,s.R,s.richter_),(15.2,s.B,s.baecker_)):
    fn(t); print('MASS',t,f.zus.round(3),{k:v.round(3).tolist() for k,v in f.err.items()},f.kurz,'Schulter r',tuple(round(x,2) for x in f.w('upperarm_r')),'Hand r',tuple(round(x,2) for x in f.w('hand_r')),'Klinge',tuple(round(x,2) for x in klinge_M(t).translation))
quit_()

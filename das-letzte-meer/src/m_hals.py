from m_tanz import *
G=Monster(MK)
for T in(2.,22.,26.,48.,58.,66.,67.2):
    t=h(T); H_,R_,j=mon_teile(t); G.stelle(H_,R_,j,basis(t)); C=G.C; i=int(np.argmax(C[:,2])); print(T,'Hals',[tuple(round(float(x),1) for x in C[k]) for k in range(0,45,5)],'Gipfel',[round(float(x),1) for x in C[i]])
quit_()

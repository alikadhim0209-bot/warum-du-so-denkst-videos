"""Zusatzdaten fuer die Nachbearbeitung: Lage des Ungeheuers je Bild, Bahn der geworfenen Mondklinge -> m_extra.npz"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); sys.argv=['m_film.py','nix']
import numpy as np, m_film as MF, m_tanz as MT
from m_tanz import h,mon,kiefM
s=MF.Film(True); N=MF.NB; A=np.array([np.array(mon(h(i/30))) for i in range(N)]); K=np.array([np.array(kiefM(h(i/30))) for i in range(N)])
TT=np.arange(53.70,56.40,1/120); S=np.array([[tuple(s.spitze('r',h(t),.98)),tuple(s.spitze('r',h(t),.60,-1.)),tuple(MT.ebbe_ort(s.A,h(t)))] for t in TT])
np.savez(MF.WD+'/m_extra.npz',mon=A,kief=K,TT=TT,S=S,x=MT._X,y=MT._Y); print('EXTRA',A.shape,S.shape,A[432],MT._X[[0,-1]],MT._Y[[0,-1]],flush=True); MF.quit_()

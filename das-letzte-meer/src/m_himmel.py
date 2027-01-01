"""Himmel fuer „Im Maul“: Sonne tief im Sueden hinter dem Dorf"""
import numpy as np,cv2,sys,k2_himmel as H
S=np.array((.10,-1,.25)); H.LICHT=S/np.linalg.norm(S)
if __name__=='__main__': v,_=H.dom(int(sys.argv[1]),47); cv2.imwrite(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/sky/dom_wert_m.png',(v*65535).astype(np.uint16))

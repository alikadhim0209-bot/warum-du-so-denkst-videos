"""Pegel von Geraeuschen, Musik und Stimme je Einstellung (dB), um die Mischung zu pruefen"""
q=open('ton_kampf.py').read(); i=q.index("# Hall und Mischung"); exec(compile(q[:i],'t','exec'))
D=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-6)
z=list(s.items())+[('E',DAUER)]
for (k,a),(_,b) in zip(z[:-1],z[1:]): j=slice(int(a*sr),int(b*sr)); print(k,'FX %.0f  MU %.0f  VO %.0f  Spitze FX %.2f MU %.2f'%(D(FX[j]),D(MU[j]),D(VO[j]),np.abs(FX[j]).max(),np.abs(MU[j]).max()))

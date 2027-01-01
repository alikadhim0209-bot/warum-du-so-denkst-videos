"""Narben und dunkle Augen am fertigen Helden (blend geladen): gesicht(nr), koerper(nr); 0 = keine"""
from anime_kopf import *
import narben2 as N, figuren as FI
SP={k:v for k,v in [g for g in FI.G if g['nr']==81][0].items()}; SP={**SP,'auge':{**SP['auge'],'farbe':N.AUGEN}}; _B={}
STARK=1.35                                              # Leuchtkraft der gluehenden Narben
def leucht(m,im,vec_fn):
    """Leuchtbild auf ein Hautmaterial legen"""
    n=NT(m.node_tree); out=[q for q in n.n if q.type=='OUTPUT_MATERIAL'][0]; l=out.inputs[0].links[0]; ziel=out.inputs[0]; sh=l.from_socket
    if sh.node.type=='MIX_SHADER': ziel=sh.node.inputs[1]; sh=ziel.links[0].from_socket
    v,maske=vec_fn(n); t=tex(n,bpy.data.images[im],v); k=n.math('MULTIPLY',n.math('MULTIPLY',t.outputs[1],maske),STARK); wert=n.add('ShaderNodeValue'); wert.name='NarbeGlut'; wert.outputs[0].default_value=1.; e=n.add('ShaderNodeEmission',i={'Color':t.outputs[0]}); n.l.new(n.math('MULTIPLY',k,wert.outputs[0]),e.inputs[1]); a=n.add('ShaderNodeAddShader',i={0:sh,1:e.outputs[0]}); n.l.new(a.outputs[0],ziel)
EXTRA=[]      # weitere Zeichnungen auf dem Gesicht (Blut, Wasser)
def gesicht(nr,luecke=True,**k):
    F0=N.Blatt(); g=N.neu(F0); x=[y for y in N.GES if y[0]==nr]; zeichne({**SP,'nachher':([lambda F: x[0][3](F)] if x else [])+list(EXTRA)},**k); bild('GesichtGlut',g.c,g.a,False)
    if not _B.get('leucht'): leucht(bpy.data.objects['Kopf'].data.materials[0],'GesichtGlut',uv); _B['leucht']=1
    if luecke: bart_luecke([c for y in x for c in y[4]])
def bart_luecke(K,w=.021):
    """Bartstraehnen auf der Narbe verschwinden (in den Kopf geschoben)"""
    o=bpy.data.objects['Bart']; n=len(o.data.vertices)
    if 'co' not in _B:
        c=np.empty(n*3,np.float32); o.data.vertices.foreach_get('co',c); r=np.empty(n*3,np.float32); o.data.attributes['rest'].data.foreach_get('vector',r); h=np.empty(n,np.float32); o.data.attributes['haart'].data.foreach_get('value',h); q=h.reshape(-1,8)[:,0]; s=np.where(np.diff(np.r_[2.,q])<0)[0]; _B.update(co=c.reshape(-1,3),rest=(r.reshape(-1,3)-np.array(NULL))/HOCH,start=np.r_[s,len(q)])
    c=_B['co'].copy()
    if K:
        P=np.concatenate([Z.weich(k,60) for k in K]); R=_B['rest']
        for a,b in zip(_B['start'][:-1],_B['start'][1:]):
            m=R[a*8:b*8].reshape(-1,8,3).mean(1); m=m[:max(2,int(len(m)*.8))]
            if m[:,1].mean()<.05 and np.sqrt(((m[:,None,[0,2]]-P[None])**2).sum(-1)).min(1).mean()<w: c[a*8:b*8]=np.array(NULL)+np.array([0,.02,.35])*HOCH
    o.data.vertices.foreach_set('co',c.astype(np.float32).ravel()); o.data.update()
def koerper_uv(n):
    at=n.add('ShaderNodeAttribute',attribute_name='rest'); x,y,z=n.add('ShaderNodeSeparateXYZ',i={0:at.outputs['Vector']}).outputs
    return n.add('ShaderNodeCombineXYZ',i={0:n.math('DIVIDE',n.math('SUBTRACT',x,N.KX0),N.KX1-N.KX0),1:n.math('DIVIDE',n.math('SUBTRACT',z,N.KZ0),N.KZ1-N.KZ0)}).outputs[0],n.add('ShaderNodeAttribute',attribute_name='narbvorn').outputs['Fac']
def haut_mit_narben():
    """Koerperhaut mit Narbenbild (von vorn auf die Ruhehaltung gelegt)"""
    o=bpy.data.objects['Koerper']; n_=len(o.data.vertices); cols=SP['haut']
    if 'narbvorn' not in o.data.attributes: v=np.empty(n_*3,np.float32); o.data.vertices.foreach_get('normal',v); v=v.reshape(-1,3); at=o.data.attributes.new('narbvorn','FLOAT','POINT'); at.data.foreach_set('value',np.clip((np.abs(v[:,1])-.10)/.25,0,1).astype(np.float32))
    for q in('NarbenBild','NarbenGlut'): bild(q,np.zeros((N.KH,N.KW,3),np.float32),np.zeros((N.KH,N.KW),np.float32),False)
    def base(n):
        f=n.add('ShaderNodeAttribute',attribute_name='furche').outputs['Fac']; b=n.mix(n.step(f,.25,.60,0,.80),hexc(cols[0]),hexc(cols[1])); v,m=koerper_uv(n); t=tex(n,bpy.data.images['NarbenBild'],v); return n.mix(n.math('MULTIPLY',t.outputs[1],m),b,t.outputs[0])
    m=toon('HautNarben',*cols,t1=.34,t2=.05,soft=.018,brush=0,rim=.35,base_fn=base,line_id=.15); leucht(m,'NarbenGlut',koerper_uv); o.data.materials[0]=m
def koerper(nr):
    if 'NarbenBild' not in bpy.data.images: haut_mit_narben()
    F=N.KBlatt(); g=N.neu(F)
    for x in N.KOE:
        if x[0]==nr: x[3](F)
    bild('NarbenBild',F.c,F.a,False); bild('NarbenGlut',g.c,g.a,False)

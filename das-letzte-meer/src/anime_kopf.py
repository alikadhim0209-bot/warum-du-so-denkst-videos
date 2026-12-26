"""3D-Kopf + gezeichnetes Gesicht zusammenbauen"""
from kopf import *
import gesicht as Z
def bild(name,rgb,a,neu=True):
    h,w=a.shape; im=bpy.data.images.get(name)
    if not im: im=bpy.data.images.new(name,w,h,alpha=True); im.alpha_mode='CHANNEL_PACKED'; im.colorspace_settings.name='sRGB'
    px=np.dstack([rgb,a])[::-1].astype(np.float32); im.pixels.foreach_set(px.ravel()); im.update(); im.pack() if neu else None; return im
def lochbild(name,m,neu=True):
    h,w=m.shape; im=bpy.data.images.get(name)
    if not im: im=bpy.data.images.new(name,w,h,alpha=False); im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(np.dstack([m,m,m,np.ones_like(m)])[::-1].astype(np.float32).ravel()); im.update(); im.pack() if neu else None; return im
def zeichne(sp,neu=False,**k):
    c,a,e,ir,l=Z.male(sp,**k); return bild('GesichtBild',c,a,neu),bild('AugenBild',e,ir,neu),lochbild('LochBild',l,neu)
def uv(n):
    at=n.add('ShaderNodeAttribute',attribute_name='rest'); xyz=n.add('ShaderNodeSeparateXYZ',i={0:at.outputs['Vector']}); x,y,z=xyz.outputs
    u=n.math('DIVIDE',n.math('SUBTRACT',n.math('DIVIDE',n.math('SUBTRACT',x,NULL[0]),HOCH),Z.X0),Z.X1-Z.X0); v=n.math('DIVIDE',n.math('SUBTRACT',n.math('DIVIDE',n.math('SUBTRACT',z,NULL[2]),HOCH),Z.Z0),Z.Z1-Z.Z0)
    return n.add('ShaderNodeCombineXYZ',i={0:u,1:v}).outputs[0],n.step(y,NULL[1]-.10*HOCH,NULL[1]-.13*HOCH)
def tex(n,im,vec): t=n.add('ShaderNodeTexImage',image=im,extension='CLIP',interpolation='Cubic'); n.l.new(vec,t.inputs[0]); return t
HAUT=('#e2ab84','#a4604f','#55293a')
def gesicht_haut(name,cols,haarfarbe=None):
    def base(n):
        v,vorn=uv(n); t=tex(n,bpy.data.images['GesichtBild'],v); c=n.mix(n.math('MULTIPLY',t.outputs[1],vorn),hexc(cols[0]),t.outputs[0])
        if haarfarbe: h=n.add('ShaderNodeAttribute',attribute_name='haarfeld'); c=n.mix(n.step(h.outputs['Fac'],-.004,.004),c,hexc(haarfarbe))
        return c
    def nor(n):   # weichere Normalen: ruhige Schattenflaechen
        g=n.add('ShaderNodeAttribute',attribute_name='weichnormal'); return n.add('ShaderNodeVectorTransform',vector_type='NORMAL',convert_from='OBJECT',convert_to='WORLD',i={0:g.outputs['Vector']}).outputs[0]
    m=toon(name,*cols,t1=0.34,t2=0.05,soft=0.018,brush=0.0,rim=0.35,base_fn=base,line_id=0.15)
    n=NT(m.node_tree); out=[q for q in n.n if q.type=='OUTPUT_MATERIAL'][0]; sh=out.inputs[0].links[0].from_socket; v,vorn=uv(n); L=tex(n,bpy.data.images['LochBild'],v); tr=n.add('ShaderNodeBsdfTransparent')
    k=n.math('GREATER_THAN',n.math('MULTIPLY',L.outputs[0],vorn),0.5); mx=n.add('ShaderNodeMixShader',i={0:k,1:sh,2:tr.outputs[0]}); n.l.new(mx.outputs[0],out.inputs[0]); m.surface_render_method='DITHERED'; return m
def augen_mat():
    m=mat_new('Auge'); n=NT(m.node_tree); v,_=uv(n); t=tex(n,bpy.data.images['AugenBild'],v); glow=n.add('ShaderNodeValue'); glow.name='Glut'; glow.outputs[0].default_value=0
    dif=n.add('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1)}); s2r=n.add('ShaderNodeShaderToRGB',i={0:dif.outputs[0]}); bw=n.add('ShaderNodeRGBToBW',i={0:s2r.outputs[0]}).outputs[0]; dim=n.step(bw,0.0,0.30,0.72,1.0)
    em=n.add('ShaderNodeEmission',i={'Color':t.outputs[0]}); n.l.new(n.math('ADD',dim,n.math('MULTIPLY',n.math('MULTIPLY',t.outputs[1],glow.outputs[0]),3.0)),em.inputs[1]); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); aov=n.add('ShaderNodeOutputAOV'); aov.aov_name='ID'; aov.inputs[1].default_value=0.15; return m
def baue_kopf(sp,hoehe=None):
    form={k:(dict(v) if isinstance(v,dict) else v) for k,v in FORM.items()}
    for k,v in sp.get('form',{}).items():
        if isinstance(v,dict): form[k]={**form[k],**v} if not v.get('neu') else {a:b for a,b in v.items() if a!='neu'}
        else: form[k]=v
    Vl,F=kopf_netz(form); S=Schaedel(Vl,F); zeichne(sp,True); ob=mesh_ob('Kopf',welt(Vl),F); store_rest(ob)
    cols=sp.get('haut',HAUT); hl=sp.get('haaransatz'); hf=np.full(len(Vl),-1.0) if not hl else haarfeld(Vl,hl); a=ob.data.attributes.new('haarfeld','FLOAT','POINT'); a.data.foreach_set('value',hf.astype(np.float32))
    ob.data.materials.append(gesicht_haut('Gesichtshaut',cols,sp.get('kappe') if hl else None)); eyes=[]
    em=augen_mat()
    for q,nm in((1,'Auge_l'),(-1,'Auge_r')): V,f=augen_platte(S,q); o=mesh_ob(nm,welt(V),f); store_rest(o); o.data.materials.append(em); eyes.append(o)
    return ob,eyes,S
def haarfeld(V,hl):
    """hl: Winkel (0 vorn .. 180 hinten) -> Hoehe des Haaransatzes"""
    az=np.degrees(np.arctan2(np.abs(V[:,0]),-(V[:,1]-.0))); f=curve(hl); return V[:,2]-f(np.clip(az,0,180))

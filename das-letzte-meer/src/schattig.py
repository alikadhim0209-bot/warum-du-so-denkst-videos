"""Schatten-Doppel: feine Figuren werfen den Schatten nicht selbst, sondern ueber eine grobe, unsichtbare, minimal kleinere Kopie (spart rund 3/4 der Rechenzeit)"""
import bpy,numpy as np
_MAT=None
def _mat():
    global _MAT
    if _MAT is None: _MAT=bpy.data.materials.new('SchattenM'); _MAT.use_backface_culling_shadow=False
    return _MAT
def doppel(o,ziel=3500,ein=.0025,fein_ab=0):
    """grobe Kopie von o, folgt demselben Skelett; gibt das neue Objekt zurueck"""
    q=o.copy(); q.data=o.data.copy(); bpy.context.scene.collection.objects.link(q); q.animation_data_clear()
    if q.data.shape_keys: q.shape_key_clear()
    for m in list(q.modifiers):
        if m.name.startswith('Kontur'): q.modifiers.remove(m)          # die Umrisslinie wirft keinen Schatten
    n=len(q.data.polygons); glatt=any(m.type=='SUBSURF' for m in q.modifiers); r=1. if glatt else min(1.,ziel/max(n,1))
    if r<.6:                                                              # nur grosse, glatte Koerper vergroebern und dabei leicht nach innen setzen
        A=[(m.object,m.use_deform_preserve_volume) for m in q.modifiers if m.type=='ARMATURE']; q.modifiers.clear(); m=q.modifiers.new('d','DECIMATE'); m.ratio=r; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(q.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); q.modifiers.clear(); alt=q.data; q.data=me; bpy.data.meshes.remove(alt)
        k=len(me.vertices); c=np.empty(k*3,np.float32); me.vertices.foreach_get('co',c); nn=np.empty(k*3,np.float32); me.vertex_normals.foreach_get('vector',nn); me.vertices.foreach_set('co',c-nn*ein)
        for a,pv in A: m=q.modifiers.new('A','ARMATURE'); m.object=a; m.use_deform_preserve_volume=pv
    me=q.data; me.materials.clear(); me.materials.append(_mat()); me.update()
    q.name='Schatten_'+o.name; q.visible_camera=False; q.visible_shadow=True; o.visible_shadow=False; return q
class Doppel:
    def __init__(s,ab=4000,ziel=3500,ausser=(),haar=('Haare','Bart'),nur=None):
        s.P=[]; da={}; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); v=w=0
        for o in list(bpy.data.objects):
            if o.type!='MESH' or not o.visible_shadow or o.name.startswith('Schatten_') or any(o.name.startswith(x) for x in ausser) or (nur and not any(o.name.startswith(x) for x in nur)): continue
            n=len(o.evaluated_get(dg).data.polygons)
            if n<ab: continue
            h=any(x in o.name for x in haar); k=o.data.name
            if k in da and not o.find_armature(): q=da[k].copy(); bpy.context.scene.collection.objects.link(q); q.parent=o.parent; q.name='Schatten_'+o.name; o.visible_shadow=False; s.P.append((o,q)); v+=n; w+=len(q.data.polygons); continue
            q=da[k]=doppel(o,10**9 if h else ziel,.003 if o.find_armature() else .0005); s.P.append((o,q)); v+=n; w+=len(q.data.polygons)
        print('SCHATTEN-DOPPEL',len(s.P),'Flaechen',v,'->',w,flush=True)
    def folgen(s):
        for o,q in s.P:
            q.hide_render=o.hide_render; q.hide_viewport=o.hide_viewport
            if q.matrix_world!=o.matrix_world: q.matrix_world=o.matrix_world

from d_figuren import *
def mass(d):
    src=make_body({**MT,**d},{'hands/*-hand-scale-incr':.30}); TargetService.bake_targets(src); rig=HumanService.add_builtin_rig(src,'game_engine'); b=rig.data.bones; z=lambda n: b[n].head_local; r=(round(z('head').z,3),round(z('neck_01').z,3),round(z('pelvis').z,3),round(z('upperarm_l').x,3),round(z('upperarm_l').z,3),round(z('head').y,3)); bpy.data.objects.remove(src); bpy.data.objects.remove(rig); return r
for d in (dict(),dict(weight=.36,muscle=.42,height=.60),dict(weight=.45,muscle=.3,height=.75,age=.35),dict(weight=.45,muscle=.3,height=.85,age=.30),dict(weight=.45,muscle=.3,height=.75,age=.30),dict(weight=.45,muscle=.3,height=.95,age=.25)):
    print('MASS',d,mass(d),flush=True)
print('FERTIG'); import os; os._exit(0)

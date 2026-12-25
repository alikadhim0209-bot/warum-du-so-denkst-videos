import bpy, sys, os, math, importlib
from mathutils import Vector
import numpy as np
W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
from bl_ext.user_default.mpfb.services.locationservice import LocationService
TD='/home/user/makehumancommunity/mpfb2/src/mpfb/data/targets'

def make_body(macro, targets):
    m={"gender":1.0,"age":0.5,"muscle":0.85,"weight":0.5,"proportions":0.9,"height":0.62,"cupsize":0.5,"firmness":0.5,
       "race":{"asian":0.4,"caucasian":0.6,"african":0.0}}
    m.update(macro)
    ob=HumanService.create_human(mask_helpers=False,detailed_helpers=True,extra_vertex_groups=True,macro_detail_dict=m)
    for t,v in targets.items():
        d,n=t.split('/')
        names=[n]
        if n.startswith('*'): names=['l'+n[1:],'r'+n[1:]]
        for nn in names:
            p=f'{TD}/{d}/{nn}.target.gz'
            TargetService.load_target(ob,p,weight=v,name=nn)
    return ob

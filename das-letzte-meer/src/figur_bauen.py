from hero import *
clear(); s=setup((430,860),6); h=build_all(); h['anchor'].location=(0.95,0.1,0.38)
sun((55,0,40),3.2)
bpy.ops.wm.save_as_mainfile(filepath=W+'/blend/hero_raw.blend')
if len(sys.argv)>1: sys.stdout.flush(); os._exit(0)
c=Vector((0.15,-0.05,1.0))
for i,(a,e,l) in enumerate(((0,3,62),(45,3,62),(180,8,62),(-60,3,62))):
    a=math.radians(a); e=math.radians(e); dd=5.2; q=c+Vector((math.sin(a)*math.cos(e)*dd,-math.cos(a)*math.cos(e)*dd,math.sin(e)*dd)); cam(q,c,lens=l+18); shot(f'{W}/out/all{i}.png')
sys.stdout.flush(); os._exit(0)

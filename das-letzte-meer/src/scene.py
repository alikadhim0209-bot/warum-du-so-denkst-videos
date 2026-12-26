import sys,os,time,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
WD=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import post,traceback
def _aus(a,b,c): traceback.print_exception(a,b,c); sys.stderr.flush(); sys.stdout.flush(); os._exit(1)
sys.excepthook=_aus   # Fehler: sofort beenden statt haengen
def render_setup(res,samples=8):
    s=bpy.context.scene; s.render.engine='BLENDER_EEVEE_NEXT'; s.render.resolution_x,s.render.resolution_y=res; s.render.resolution_percentage=100; s.eevee.taa_render_samples=samples; s.eevee.use_raytracing=False
    s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.look='None'; vl=s.view_layers[0]; vl.use_pass_z=True; vl.use_pass_normal=True; vl.use_pass_combined=True
    if 'ID' not in [a.name for a in vl.aovs]: a=vl.aovs.add(); a.name='ID'; a.type='VALUE'
    f=s.render.image_settings; f.file_format='OPEN_EXR_MULTILAYER'; f.color_depth='16'; f.exr_codec='ZIP'; s.render.use_file_extension=False
    if not s.world: w=bpy.data.worlds.new('W'); s.world=w; w.use_nodes=True
    return s
def cam_info(cam,s):
    cam_m=cam.matrix_world; R=np.array(cam_m.to_3x3().normalized()); w,h=s.render.resolution_x,s.render.resolution_y; f=cam.data.lens/cam.data.sensor_width*max(w,h); return (R,f),np.array(cam_m.translation)
def frame(out,P,t,cam=None):
    s=bpy.context.scene; cam=cam or s.camera; tmp=f'/dev/shm/a_{os.getpid()}.exr'; s.render.filepath=tmp; bpy.context.view_layer.update(); t0=time.time(); bpy.ops.render.render(write_still=True); t1=time.time()
    c,p=cam_info(cam,s); im=post.finish(tmp,WD,(c[0],c[1]/s.render.resolution_y),p,P,t); post.cv2.imwrite(out,im,[post.cv2.IMWRITE_JPEG_QUALITY,97]); os.remove(tmp); print(f'FRAME {os.path.basename(out)} render {t1-t0:.1f}s post {time.time()-t1:.1f}s',flush=True)
def quit_(): sys.stdout.flush(); os._exit(0)

"""Einzelteile ansehen: m_wprobe.py teil ziel.jpg"""
import sys
from m_welt import *
import post,cv2
from sets import amb
def probe(O,cams,ziel,res=(540,960),smp=6):
    sc=render_setup(res,smp); amb('#3a3c66',.5); sun((56,0,-40),2.6,'#ffe0b8',name='Haupt'); sun((-62,0,-28),2.4,'#ffb060',name='Kante').data.use_shadow=False; R=[]
    for o,b,l in cams:
        c=kamera(V(*o),V(*b),l); q=(V(*b)-V(*o)); az=math.degrees(math.atan2(-q.x,q.y)); bpy.data.objects['Haupt'].rotation_euler=(rad(56),0,rad(-40+az)); bpy.data.objects['Kante'].rotation_euler=(rad(-62),0,rad(-28+az)); sc.render.filepath='/dev/shm/wp.exr'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); (R_,f),cp=cam_info(c,sc); im=post.finish('/dev/shm/wp.exr',WD,(R_,f/res[1]),cp,dict(bg=(.35,.28,.26),fog=900,line=.9,bloom=.5,vig=.2,res=res),0.); R.append(im)
    cv2.imwrite(ziel,np.hstack(R),[1,90]); print('PROBE',ziel,flush=True)
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); w=sys.argv[1]
    if w=='kind': K_=Kind((0,0,0),0.); K_.setze(12.3); probe(0,[((.5,-1.6,1.15),(0,0,.78),40),((-.15,-.75,1.0),(0,0,.92),50)],sys.argv[2])
    if w=='kind2': K_=Kind((0,0,0),0.); K_.setze(13.0); probe(0,[((.9,-1.6,1.05),(0,0,.72),40)],sys.argv[2][:-4]+'a.jpg'); K_.setze(13.9); probe(0,[((-.3,-.9,1.1),(0,0,.95),45)],sys.argv[2])
    if w=='leute':
        for i,(a,b) in enumerate(leute(3)):
            for o in(a,b): o.location=(-.8+.8*i,0,0)
        probe(0,[((.3,-3.6,1.5),(0,0,.95),40),((0,-1.3,1.5),(0,0,1.45),45)],sys.argv[2])
    if w=='brunnen':
        W_=brunnen(); W_[-1].location=(0,0,-.75); probe(0,[((.4,3.6,3.1),(0,0,.7),27),((-.2,2.1,2.7),(0,-.1,.2),25)],sys.argv[2])
    if w=='schwert':
        r=random.Random(21)
        for i in range(5): o,L=schwert(i,r); o.location=(-.5+.25*i,0,.7)
        probe(0,[((0,-2.2,1.0),(0,0,.9),40)],sys.argv[2])
    if w=='welle':
        W_=Welle('Welle'); W_.setze((0,0,0),(0,1),9.,.75,1.); [z.__setattr__('default_value',1.) for z in ZEIT]; probe(0,[((4,26,2.2),(0,0,5.),26),((1.,4.6,1.6),(0,0,4.5),24)],sys.argv[2])
    quit_()

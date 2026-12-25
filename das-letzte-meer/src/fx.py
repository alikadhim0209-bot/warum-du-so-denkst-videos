import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post
from post import sm,blur
WD=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
def ez(t): t=max(0,min(1,t)); return t*t*(3-2*t)
DUR=dict(S1=(4.0,2),S2=(3.6,2),S3=(4.0,2),S4=(2.8,2),S5=(2.4,2),S6=(4.2,2),S7=(1.3,2),S8=(2.1,1),S10=(6.0,2))
ash=dict(wind=(2.4,0.5,0.15),n=240,col=(0.62,0.70,0.60),size=0.0035)
def shake(t,a,f=17): return a*(math.sin(t*f)+0.6*math.sin(t*f*1.9+1)),a*(math.sin(t*f*1.3+2)+0.6*math.sin(t*f*2.3))
def P(name,t):
    """Look je Einstellung; dazu 2D-Kamera (zoom, dx, dy)"""
    z2=(1.0,0,0)
    if name=='S1': p=dict(sky='tag',skyp=dict(yaw0=-0.63,hspan=1.05,vh=0.615,vspan=1.28),fog=260,fog0=25,fogmax=0.9,line=0.7,bloom=0.45,vig=0.25,grade=dict(sat=1.12,con=1.04,br=0.01),sun=dict(dir=(0.25,1,0.95),col=(0.75,0.9,1.0),rays=0.5,halo=0.30))
    if name in('S2','S3','S4'):
        b=dict(S2=(0.55-0.63,0.25),S3=(0.03,0.2),S4=(math.pi+0.1,0.18))[name]
        p=dict(sky='tot',skyp=dict(yaw0=b[0]-0.05 if name!='S4' else -0.05,hspan=1.25,vh=0.665,vspan=1.38,spin=-0.035*t,center=(0.55,0.60),zoom=1.0+0.01*t),fog=46 if name!='S4' else 34,fog0=6,bloom=0.75,parts=[ash],mist=dict(h=0.9,amt=0.75,d=14,mul=1.35),grade=dict(sh=(0.030,0.014,0.0),hi=(-0.02,0.015,0.0),sat=1.12),sun=dict(dir=(0.02,1,0.10),col=(0.72,0.95,0.80),rays=0.55,halo=0.18))
        if name=='S2': p['skyp']['yaw0']=-0.56; p['sun']['dir']=(-0.56,1,0.10); p['flash']=max(0,1-t/0.35)*1.0; p['flashcol']=(0.9,1.0,0.9); p['mist'].update(h=1.3,d=34,near=10,amt=0.42,mul=1.15); p['fog']=150; p['fog0']=12; p['line']=1.0; p['grade'].update(con=1.10,br=0.015); p['bloom']=0.55
        if name=='S4': p['mist'].update(near=3); p['dof']=(2.6,1.2)
    if name in('S5','S7'): p=dict(sky='rot',skyp=dict(yaw0=0.12,hspan=1.7,vh=0.50,vspan=1.6,spin=0.05*t,center=(0.5,0.55)),fog=200,fog0=30,bloom=1.0,parts=[dict(wind=(3.0,0.6,0.5),n=170,col=(0.12,0.42,1.0),size=0.003)],grade=dict(sh=(0.03,0.0,0.02),hi=(0.0,0.0,0.02),sat=1.1),vig=0.75)
    if name=='S5': s=shake(t,0.0022*(1+2.2*ez((t-0.9)/0.1)*(1-ez((t-1.4)/0.5)))); z2=(1.02,)+s; p['flash']=0.9*max(0,1-abs(t-1.10)/0.14)
    if name=='S7': s=shake(t,0.002); z2=(1.03+0.02*ez((t-0.3)/0.12),)+s
    if name=='S6':
        f=max(0,1-abs(t-1.55)/0.12)+max(0,1-abs(t-1.80)/0.10)*0.7+max(0,1-abs(t-3.02)/0.16)*1.2; p=dict(sky='rot',skyp=dict(yaw0=0.02,hspan=1.3,vh=0.66,vspan=1.30,spin=0.05*t,center=(0.5,0.55)),fog=62,fog0=9,fogmax=0.80,fogmul=0.72,bloom=0.95,flash=f*0.8,flashcol=(0.55,0.35,0.6),parts=[dict(wind=(-3.0,-1.0,0.7),n=300,col=(0.12,0.42,1.0),size=0.004)],mist=dict(h=3.2*ez(t/2.5)+1.0,amt=0.9,d=22,near=6,v=-6,mul=1.15,add=(0.0,0.02,0.05)),grade=dict(sh=(0.03,0.0,0.015),sat=1.1),sun=dict(dir=(0.0,1,0.22),col=(0.30,0.55,1.0),rays=0.6,halo=0.16),line=0.9)
        for (a,b,q) in ((1.47,1.68,dict(x0=0.12,y0=-0.02,x1=0.26,y1=0.52,seed=3)),(1.75,1.90,dict(x0=0.95,y0=-0.02,x1=0.80,y1=0.50,seed=8)),(2.94,3.20,dict(x0=0.70,y0=-0.02,x1=0.12,y1=0.55,seed=12))):
            if a<=t<b: p['bolt']=dict(q,amt=1-0.6*(t-a)/(b-a))
        z2=(1.03,)+shake(t,0.0028*ez(t/0.8)*(1+1.5*ez((t-2.4)/0.4)))
    if name=='S8': p=dict(sky='rot',skyp=dict(yaw0=-0.45,hspan=1.7,vh=0.60,vspan=1.6,spin=0.25*t,center=(0.5,0.55),zoom=1.0+0.10*t),fog=70,fog0=10,fogmul=0.8,bloom=1.0,speed=(0.5,0.45,0.35+0.55*ez((t-1.3)/0.3),int(t*24)//2,(0.75,0.88,1.0)),parts=[dict(wind=(0.5,4.0,-6.0),n=150,col=(0.12,0.42,1.0),size=0.004)],grade=dict(sh=(0.03,0.0,0.02),sat=1.12),vig=0.6); z2=(1.04+0.05*ez((t-1.5)/0.25),)+shake(t,0.003*(1+2*ez((t-1.5)/0.1)))
    if name=='S10': p=dict(pad=150,sky='gold',skyp=dict(yaw0=0.0,hspan=1.15,vh=0.60,vspan=1.30,spin=0.02*t,center=(0.46,0.42)),fog=55,fog0=6,sun=dict(dir=(-0.05,1,0.33),col=(0.50,0.78,1.0),rays=0.70),bloom=0.8,mist=dict(h=0.7,amt=0.6,d=12,mul=1.2),parts=[dict(wind=(1.4,0.3,0.25),n=260,col=(0.25,0.6,1.0),size=0.0035)],grade=dict(sh=(0.035,0.0,0.01),hi=(-0.02,0.01,0.03)),flash=1.2*max(0,1-t/0.5),flashcol=(0.7,0.9,1.0))
    return p,z2
def do(name,i,out,res=(1080,1920),d=WD+'/exr'):
    """i = Bildnummer bei 24 B/s"""
    dur,hold=DUR[name]; t=i/24; b=f'{d}/{name}_{min(i//hold,int(round(dur*24/hold))-1):04d}'; J=json.load(open(b+'.json')); p,(z,dx,dy)=P(name,t); p['res']=res; p['haar']=name in ('S3','S6','S8'); im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),p,t); w,h=res
    pad=int(p.get('pad',0)*h/1920); sy=S10Y(t)*h/1920 if name=='S10' else 0
    if z!=1 or pad:
        H2=h+2*pad; M=np.float32([[z,0,w/2*(1-z)+dx*w],[0,z,H2/2*(1-z)+dy*h-pad+sy]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
        if name=='S10': m=cv2.warpAffine(p['_figur'].astype(np.float32),M,(w,h),flags=cv2.INTER_LINEAR); m[int(1150*h/1920):]=0; cv2.imwrite(out[:-4]+'_m.png',(np.clip(m,0,1)*255).astype(np.uint8))
    cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
def S10Y(t): return 70+62*min(1,t/6)
if __name__=='__main__':
    m=sys.argv[1]
    if m=='test':
        for a in sys.argv[2:]: n,i=a.split(':'); do(n,int(i)*DUR[n][1],f'{WD}/out/f_{n}_{i}.jpg',(540,960),WD+'/exr/t')
    if m=='gross':
        for a in sys.argv[2:]: n,i=a.split(':'); do(n,int(i)*DUR[n][1],f'{WD}/out/g_{n}_{i}.jpg',(1080,1920),WD+'/exr/t')
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3]); L=[(nm,i) for nm in sys.argv[4:] for i in range(int(round(DUR[nm][0]*24)))]
        for nm,i in L[k::n]: do(nm,i,f'{WD}/fr/{nm}_{i:04d}.jpg')

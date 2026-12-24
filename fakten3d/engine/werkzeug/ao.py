"""Hohlraum-Verschattung (AO) je Körperpunkt einmalig ausrechnen -> daten/mensch/ao.bin.gz (uint8 je Punkt, 255 = offen).
Eigenes kleines C-Programm (Strahlen gegen Gitter), Augen-Hilfskugeln zählen als Verdecker."""
import subprocess,tempfile,numpy as np
from gemeinsam import *
import gzip,struct,json
b=gzip.open(f'{ZIEL}/koerper.bin.gz').read();n=struct.unpack('<I',b[:4])[0];k=json.loads(b[4:4+n]);T={'Uint8Array':np.uint8,'Uint16Array':np.uint16,'Float32Array':np.float32}
F=lambda f:np.frombuffer(b,T[k['felder'][f][0]],k['felder'][f][2],4+n+k['felder'][f][1])
V=F('pos').reshape(-1,3);Q=F('quads').reshape(-1,4).astype(np.int32);G=F('quadGruppe');gn=k['gruppen'];ok=np.isin(G,[gn.index(x) for x in('body','helper-l-eye','helper-r-eye')]);body=Q[G==gn.index('body')];Q=Q[ok]
C=r'''
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}v3;static v3 S(v3 a,v3 b){v3 r={a.x-b.x,a.y-b.y,a.z-b.z};return r;}static float D(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}static v3 X(v3 a,v3 b){v3 r={a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};return r;}
int main(int c,char**a){int nv,nt;FILE*f=fopen(a[1],"rb");fread(&nv,4,1,f);fread(&nt,4,1,f);v3*V=malloc(nv*12),*N=malloc(nv*12);int*T=malloc(nt*12);fread(V,12,nv,f);fread(N,12,nv,f);fread(T,12,nt,f);fclose(f);
float R=1.2,h=.12;v3 mi={1e9,1e9,1e9},ma={-1e9,-1e9,-1e9};for(int i=0;i<nv;i++){mi.x=fminf(mi.x,V[i].x);mi.y=fminf(mi.y,V[i].y);mi.z=fminf(mi.z,V[i].z);ma.x=fmaxf(ma.x,V[i].x);ma.y=fmaxf(ma.y,V[i].y);ma.z=fmaxf(ma.z,V[i].z);}
int nx=(ma.x-mi.x)/h+2,ny=(ma.y-mi.y)/h+2,nz=(ma.z-mi.z)/h+2;int*H=calloc((size_t)nx*ny*nz+1,4);int*L=0;for(int p=0;p<2;p++){if(p){int s=0;for(size_t i=0;i<=(size_t)nx*ny*nz;i++){int q=H[i];H[i]=s;s+=q;}L=malloc(s*4);}
for(int t=0;t<nt;t++){v3 A=V[T[t*3]],B=V[T[t*3+1]],C=V[T[t*3+2]];int x0=(fminf(A.x,fminf(B.x,C.x))-mi.x)/h,x1=(fmaxf(A.x,fmaxf(B.x,C.x))-mi.x)/h,y0=(fminf(A.y,fminf(B.y,C.y))-mi.y)/h,y1=(fmaxf(A.y,fmaxf(B.y,C.y))-mi.y)/h,z0=(fminf(A.z,fminf(B.z,C.z))-mi.z)/h,z1=(fmaxf(A.z,fmaxf(B.z,C.z))-mi.z)/h;
for(int x=x0;x<=x1;x++)for(int y=y0;y<=y1;y++)for(int z=z0;z<=z1;z++){size_t i=((size_t)x*ny+y)*nz+z;if(p)L[H[i]++]=t;else H[i]++;}}}
for(size_t i=(size_t)nx*ny*nz;i>0;i--)H[i]=H[i-1];H[0]=0;
unsigned char*O=malloc(nv);int M=160;
for(int i=0;i<nv;i++){v3 n=N[i];if(D(n,n)<.5){O[i]=255;continue;}v3 u=fabsf(n.x)>.7?(v3){0,1,0}:(v3){1,0,0};v3 t=X(n,u);float l=sqrtf(D(t,t));t.x/=l;t.y/=l;t.z/=l;v3 bt=X(n,t);float s=0;
for(int k=0;k<M;k++){float r=sqrtf((k+.5f)/M),ph=k*2.39996f,cz=sqrtf(1-r*r),cx=r*cosf(ph),cy=r*sinf(ph);v3 d={t.x*cx+bt.x*cy+n.x*cz,t.y*cx+bt.y*cy+n.y*cz,t.z*cx+bt.z*cy+n.z*cz};v3 o={V[i].x+n.x*.006f,V[i].y+n.y*.006f,V[i].z+n.z*.006f};float best=R;int lx=-1,ly=-1,lz=-1;
for(float q=0;q<best+h;q+=h*.45f){int x=(o.x+d.x*q-mi.x)/h,y=(o.y+d.y*q-mi.y)/h,z=(o.z+d.z*q-mi.z)/h;if(x<0||y<0||z<0||x>=nx||y>=ny||z>=nz)break;if(x==lx&&y==ly&&z==lz)continue;lx=x;ly=y;lz=z;size_t g=((size_t)x*ny+y)*nz+z;
for(int e=H[g];e<H[g+1];e++){int*w=T+L[e]*3;v3 A=V[w[0]],E1=S(V[w[1]],A),E2=S(V[w[2]],A),P=X(d,E2);float dt=D(E1,P);if(fabsf(dt)<1e-9)continue;v3 q0=S(o,A);float uu=D(q0,P)/dt;if(uu<0||uu>1)continue;v3 Q=X(q0,E1);float vv=D(d,Q)/dt;if(vv<0||uu+vv>1)continue;float tt=D(E2,Q)/dt;if(tt>1e-4&&tt<best)best=tt;}}
s+=best>=R?1:powf(best/R,.6f);}
O[i]=(unsigned char)(255*s/M+.5);}
fwrite(O,1,nv,stdout);return 0;}'''
tri=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]);tb=np.concatenate([body[:,[0,1,2]],body[:,[0,2,3]]]);n_=np.cross(V[tb[:,1]]-V[tb[:,0]],V[tb[:,2]]-V[tb[:,0]]);NN=np.zeros_like(V)
for i in range(3):np.add.at(NN,tb[:,i],n_)
NN/=np.maximum(np.linalg.norm(NN,axis=1,keepdims=True),1e-9)
with tempfile.TemporaryDirectory() as d:
    open(d+'/a.c','w').write(C);subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-o',d+'/a',d+'/a.c','-lm'],stderr=subprocess.DEVNULL)
    open(d+'/i','wb').write(np.array([len(V),len(tri)],np.int32).tobytes()+V.astype(np.float32).tobytes()+NN.astype(np.float32).tobytes()+tri.astype(np.int32).tobytes());o=np.frombuffer(subprocess.check_output([d+'/a',d+'/i']),np.uint8)
print('AO Kopf/Körper Mittel',o[:13380].mean(),np.percentile(o[:13380],[1,10,50,90]));P=Paket(quelle='selbst berechnet');P.feld('ao',o);P.schreiben(f'{ZIEL}/ao.bin.gz')

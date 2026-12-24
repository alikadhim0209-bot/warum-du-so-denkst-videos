// Skelett der Figuren: starre Knochenbewegungen als Dual-Quaternionen (kein Bonbon-Effekt beim Verdrehen, kein Einknicken beim Beugen),
// zur Hälfte mit linearer Mischung gemittelt (reine Dual-Quaternionen beulen Schulter und Ellenbogen aus).
// Erkennung im Shader: Figuren-Knochentextur ist nicht quadratisch. Normale three-Skelette laufen unverändert weiter; gilt für ALLE Materialien und Schattenkarten.
import * as T from 'three';
const C=T.ShaderChunk;
if(!C.skinning_pars_vertex.includes('dqLies')){
C.skinning_pars_vertex=C.skinning_pars_vertex.replace(/#endif\s*$/,`
	void dqLies(in float i,in ivec2 s,out vec4 r,out vec4 d){int j=int(i)*2;ivec2 p=ivec2(j%s.x,(s.y/3)*2+j/s.x);r=texelFetch(boneTexture,p,0);d=texelFetch(boneTexture,p+ivec2(1,0),0);}
	vec3 dqWeg(in vec4 r,in vec4 d){return 2.*(r.w*d.xyz-d.w*r.xyz+cross(r.xyz,d.xyz));}
	vec3 dqDreh(in vec4 q,in vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#endif
`);
C.skinbase_vertex=`
#ifdef USE_SKINNING
	ivec2 dqS=textureSize(boneTexture,0);bool istDQ=dqS.x!=dqS.y&&texelFetch(boneTexture,dqS-1,0).x<.5;
	mat4 boneMatX,boneMatY,boneMatZ,boneMatW;vec4 dqR=vec4(0.,0.,0.,1.),dqD=vec4(0.);vec4 lbR[4];vec3 lbT[4];
	if(istDQ){vec4 r,d;dqLies(skinIndex.x,dqS,r,d);vec4 r0=r;dqR=r*skinWeight.x;dqD=d*skinWeight.x;lbR[0]=r;lbT[0]=dqWeg(r,d);
		if(skinWeight.y>0.){dqLies(skinIndex.y,dqS,r,d);lbR[1]=r;lbT[1]=dqWeg(r,d);float w=skinWeight.y*(dot(r0,r)<0.?-1.:1.);dqR+=r*w;dqD+=d*w;}
		if(skinWeight.z>0.){dqLies(skinIndex.z,dqS,r,d);lbR[2]=r;lbT[2]=dqWeg(r,d);float w=skinWeight.z*(dot(r0,r)<0.?-1.:1.);dqR+=r*w;dqD+=d*w;}
		if(skinWeight.w>0.){dqLies(skinIndex.w,dqS,r,d);lbR[3]=r;lbT[3]=dqWeg(r,d);float w=skinWeight.w*(dot(r0,r)<0.?-1.:1.);dqR+=r*w;dqD+=d*w;}
		float l=length(dqR);dqR/=l;dqD/=l;
	}else{boneMatX=getBoneMatrix(skinIndex.x);boneMatY=getBoneMatrix(skinIndex.y);boneMatZ=getBoneMatrix(skinIndex.z);boneMatW=getBoneMatrix(skinIndex.w);}
#endif
`;
C.skinnormal_vertex=C.skinnormal_vertex.replace('mat4 skinMatrix = mat4( 0.0 );','if(istDQ){objectNormal=dqDreh(dqR,objectNormal);\n#ifdef USE_TANGENT\nobjectTangent=dqDreh(dqR,objectTangent);\n#endif\n}else{\nmat4 skinMatrix = mat4( 0.0 );').replace(/#endif\s*$/,'}\n#endif\n');
C.skinning_vertex=C.skinning_vertex.replace('vec4 skinVertex','if(istDQ){vec3 dqP=dqDreh(dqR,transformed)+dqWeg(dqR,dqD);if(skinWeight.y>.002){vec3 l=(dqDreh(lbR[0],transformed)+lbT[0])*skinWeight.x+(dqDreh(lbR[1],transformed)+lbT[1])*skinWeight.y;float w=skinWeight.x+skinWeight.y;if(skinWeight.z>0.){l+=(dqDreh(lbR[2],transformed)+lbT[2])*skinWeight.z;w+=skinWeight.z;}if(skinWeight.w>0.){l+=(dqDreh(lbR[3],transformed)+lbT[3])*skinWeight.w;w+=skinWeight.w;}dqP=mix(dqP,l/w,.85);}transformed=dqP;}else{\nvec4 skinVertex').replace(/#endif\s*$/,'}\n#endif\n');
}
const M=new T.Matrix4(),I=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();
export class FigurSkelett extends T.Skeleton{
  constructor(knochen,ruhe,figur){super(knochen,ruhe.map(r=>new T.Matrix4().makeTranslation(-r[0],-r[1],-r[2])));this.figur=figur;const B=32,k=Math.ceil(Math.max(knochen.length*4/(2*B),(knochen.length*2+1)/B)),h=3*k;this.B=B;this.ab=2*k*B*4;this.boneMatrices=new Float32Array(B*h*4);this.hoehe=h}
  update(){const m=this.boneMatrices;if(!this.figur)return;I.copy(this.figur.matrixWorld).invert();let skala=0;for(let i=0;i<this.bones.length;i++){M.multiplyMatrices(I,this.bones[i].matrixWorld).multiply(this.boneInverses[i]);M.toArray(m,i*16);M.decompose(p,q,s);if(Math.abs(s.x-1)>.002||Math.abs(s.y-1)>.002||Math.abs(s.z-1)>.002)skala=1;const o=this.ab+i*8;m[o]=q.x;m[o+1]=q.y;m[o+2]=q.z;m[o+3]=q.w;
      m[o+4]=.5*(p.x*q.w+p.y*q.z-p.z*q.y);m[o+5]=.5*(-p.x*q.z+p.y*q.w+p.z*q.x);m[o+6]=.5*(p.x*q.y-p.y*q.x+p.z*q.w);m[o+7]=-.5*(p.x*q.x+p.y*q.y+p.z*q.z)}
    m[m.length-4]=skala;if(this.boneTexture)this.boneTexture.needsUpdate=true}
  computeBoneTexture(){this.boneTexture=new T.DataTexture(this.boneMatrices,this.B,this.hoehe,T.RGBAFormat,T.FloatType);this.boneTexture.needsUpdate=true;return this}
}

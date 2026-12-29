import {T,V,sin,cos,PI,S,Q} from './platz.js';import {Affe} from './affe.js';import * as LA from './labor.js';
export const portraet=b=>{const v=LA.versuch(b,{art:'affe',zeichen:false}),a=new Affe(b);b.s.add(a);a.scale.setScalar(1.15);
  return t0=>{const n=Math.floor((t0-2.24)/.1+1e-6),t=n/8,w=t*2*PI;a.position.set(.42,0,-.30);a.rotation.y=.10;a.haltung({dreh:.05*sin(w),nick:.05+.02*cos(w),neig:.05*sin(w),atem:sin(w)});a.gesicht({lid:.82,blick:[-.05,.02],kiefer:.10+.55*(.5-.5*cos(w*2))});
    const P=a.p(-.062,.425,.185);v.g.updateMatrixWorld(true);v.obst.position.copy(v.g.worldToLocal(P.clone()));v.obst.rotation.set(0,.6,.15);a.arm('r',P.clone().add(a.r(-.012,-.022,-.004)),{finger:a.r(.65,.45,.15),flaeche:a.r(.45,.35,.6),ell:a.r(-.9,-.55,-.1)});a.ruh('l');
    const K=a.p(-.005,.548,.10),C=K.clone().add(V(.02,.03,.80));b.kamera(C.toArray(),K.clone().add(V(0,-.062,0)).toArray(),32,{t:0,wackeln:0});b.fokus(a.kopf,{blende:.3})}};

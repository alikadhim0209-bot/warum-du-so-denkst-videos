// Haus mit Fenstern, Tür, Dach (Vorderseite z=0, Blick +z)
import {lerp} from 'fakten3d';const {PI,sin,cos,abs}=Math;const ST={grau:'#a9a59b',warm:'#bdb3a0',weiss:'#efebe0',creme:'#e6d9bd',rosa:'#dcb0a0',salbei:'#b9c4ac'};
export function haus(B,o){const {b,h,t=6,stein='warm',dach='#5a626d',F=[],tuer,laden='#2f6f8a',schnee=0,schaufenster,schornstein=[-1,1],nah=true,giebel=2.0}=o,m=stein==='weiss'||stein==='creme'||stein==='rosa'||stein==='salbei'?'putz:'+ST[stein]:'stein:'+ST[stein],d=.36,R={};
  const L=[...F.map(f=>[f.x,f.y,f.w,f.h])];if(tuer)L.push([tuer.x,-.02,tuer.w,tuer.h+.02]);if(schaufenster)L.push([schaufenster.x,schaufenster.y,schaufenster.w,schaufenster.h]);
  const loch=L.map(([x,y,w,q])=>[[x-w/2,Math.max(.0,y)],[x+w/2,Math.max(.0,y)],[x+w/2,y+q],[x-w/2,y+q]].map(p=>[p[0],p[1]===0?.001:p[1]]));
  B.form([[-b/2,0],[b/2,0],[b/2,h],[-b/2,h]],d,m,[0,0,-d],null,{loecher:loch,fase:0});
  for(const s of [-1,1]){B.form([[-t/2,0],[t/2,0],[t/2,h],[0,h+giebel],[-t/2,h]],.3,m,[s*(b/2)-(s>0?.3:0),0,-t/2],[0,PI/2,0],{fase:0})}
  B.q(b,h,.3,m,[0,0,-t+.15]);const mw=B.q.bind(B);
  // Ecksteine
  if(m.startsWith('stein')||1)for(const s of [-1,1])for(let i=0;i<Math.floor(h/.42);i++)B.q(i%2?.42:.26,.36,.05,'fels:#c9c2b2',[s*(b/2-(i%2?.21:.13)),i*.42+.02,.012],null,{r:.018});
  // Dach
  const l=Math.hypot(t/2+.32,giebel*(t/2+.32)/(t/2)),a=Math.atan2(giebel,t/2);for(const s of [1,-1])B.in([0,h+giebel+.05,-t/2],[s>0?a:PI-a,0,0],1,()=>{});
  for(const s of [1,-1]){const cy=h+giebel/2+.02,cz=-t/2+s*(t/4+.08);B.q(b+.34,.10,l,schnee?'schnee:#ffffff':'stein:'+dach,[0,cy-.02*0,cz],[s*a,0,0],{mitte:true,r:.02})}
  B.rohr([[-b/2-.17,h+giebel+.05,-t/2],[b/2+.17,h+giebel+.05,-t/2]],.09,schnee?'schnee:#fff':'fels:#6a6f76',{seg:2});
  // Dachrinne, Fallrohr
  B.rohr([[-b/2-.1,h-.06,.34],[b/2+.1,h-.06,.34]],.055,'lack:#3b4147',{seg:2});B.rohr([[b/2-.16,h-.08,.34],[b/2-.16,h-.35,.10],[b/2-.16,.15,.10]],.035,'lack:#3b4147',{seg:8});
  for(const s of schornstein){B.q(.75,1.35,.6,m,[s*(b/2-.6),h+giebel-.55,-t/2],null,{r:.02});for(const q of [-.17,.17])B.zyl(.10,.34,'ziegel:#b86a4a',[s*(b/2-.6)+q,h+giebel+.80,-t/2],null,{oben:.085})}
  // Fenster
  F.forEach((f,i)=>{const {x,y,w,h:q}=f,W2='seide:#f4f1e8';B.q(w+.26,.09,.52,schnee?'schnee:#fff':'fels:#cfc9ba',[x,y-.09,-.10],null,{r:.015});B.q(w+.34,.20,.40,'fels:#c4bcaa',[x,y+q,-.17],null,{r:.02});if(schnee)B.polster(w+.30,.10,.30,'schnee:#fff',[x,y-.01,.02],null,{r:.05,n:4});
    const z=-.20;for(const s of [-1,1])B.q(.055,q,.09,W2,[x+s*(w/2-.0275),y,z]);B.q(w,.06,.09,W2,[x,y+q-.06,z]);B.q(w,.05,.09,W2,[x,y,z]);
    if(!f.offen){B.q(w,.045,.07,W2,[x,y+q/2-.02,z+.01]);for(const k of [-1,1])B.q(.022,q,.05,W2,[x+k*w/6,y,z]);B.scheibe(w,q,[x,y,z-.02],null,{nacht:f.an})}
    else{/* Zimmer dahinter */const tw=f.tapete||'#b9a98c';B.q(w+1.6,2.6,.06,'wand:'+tw,[x,y-1.05,-2.6]);for(const s of [-1,1])B.q(.06,2.6,2.3,'wand:'+tw,[x+s*(w/2+.75),y-1.05,-1.45]);B.q(w+1.6,.05,2.4,'dielen:#8a6a48',[x,y-1.08,-1.45]);B.q(w+1.6,.05,2.4,'wand:#e6dfd0',[x,y+1.5,-1.45]);B.q(.5,.6,.03,'holz:#7a5636',[x+.32,y+.35,-2.55]);B.q(.42,.52,.035,'wand:#7fa0a8',[x+.32,y+.39,-2.548]);for(const s of [-1,1])B.polster(.16,q-.02,.10,'stoff:'+(f.gardine||'#d9cbb0'),[x+s*(w/2-.02),y,z-.13],null,{r:.04,n:4})}
    if(f.laden!==0){const G=[-1,1].map(s=>{const g=B.teil('laden_'+(f.name||i)+s,[x+s*(w/2+.02),y,.035],0,Q=>{const lw=w/2+.01,c='lack:'+(f.farbe||laden);Q.q(lw,q,.035,c,[-s*lw/2,0,0],null,{r:.006});for(let k=0;k<9;k++)Q.q(lw-.12,.018,.05,c,[-s*lw/2,q*(.10+k*.095),0],null,{r:.004});Q.q(lw-.05,.05,.05,c,[-s*lw/2,q*.5,0])});return{g,s}});const setze=k=>G.forEach(({g,s})=>g.rotation.y=s*lerp(0,PI-.12,k));setze(f.zu?0:1);R['laden_'+(f.name||i)]=setze}
    if(f.blumen)B.in([x,y-.02,.16],0,1,()=>{B.q(w*.9,.16,.16,'holz:#7a4a2a',[0,-.02,0],null,{r:.01});for(let k=0;k<26;k++){const c=['#d8344a','#f2b632','#e86aa0','#ffffff'][k%4];B.kug(.032+B.zf(0,.018),'matt:'+c,[B.zf(-.42,.42)*w,.20+B.zf(0,.12),B.zf(-.07,.09)],{ringe:4,seg:7});B.kug(.05,'matt:#3f7a30',[B.zf(-.42,.42)*w,.13+B.zf(0,.07),B.zf(-.07,.08)],{ringe:4,seg:6})}})});
  if(tuer){const {x,w,h:q}=tuer;B.q(w+.36,.24,.42,'fels:#c4bcaa',[x,q,-.17],null,{r:.02});B.q(w+.3,.12,.7,'fels:#bdb6a6',[x,-.02,.05],null,{r:.02});for(const s of [-1,1])B.q(.07,q,.12,'seide:#f4f1e8',[x+s*(w/2-.035),0,-.2]);
    R.tuer=B.teil('tuer_'+(o.name||'h'),[x-w/2+.06,.10,-.20],0,Q=>{const c='lack:'+(tuer.farbe||'#a8322c'),W3=w-.13,q2=q-.13;Q.q(W3,q2*.45,.05,c,[W3/2,0,0]);for(const s of [0,1])Q.q(.09,q2,.055,c,[s?W3-.045:.045,0,0]);Q.q(W3,.10,.055,c,[W3/2,q2-.10,0]);Q.q(.04,q2*.5,.05,c,[W3/2,q2*.45,0]);Q.fl(W3-.16,q2*.5,'scheibe:#8fb0b8',[W3/2,q2*.68,0]);Q.kug(.026,'chrom:#d6b25a',[W3-.07,q2*.46,.055])});if(tuer.offen)R.tuer.rotation.y=tuer.offen}
  return R}

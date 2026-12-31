// Zusatz fuer die verbesserten Fassungen (schnitt.py): Einblendungen ueber laufender Szene, Dafuer/Dagegen ueber Bild statt Waage
import{film,foto,quelle,hint,tx,tag,fit,rr,G,INK,W,H,ss,eo,eio,F,wrap}from'/szenen.js';
let Q;
const chips=(g,t,p)=>{const z=p.z||[],n=p.pro.length,alle=[...p.pro.map(x=>[x,0]),...p.con.map(x=>[x,1])];let nr=[0,0];
 alle.forEach(([x,s],i)=>{const a=z[i]??(1+i*2),k=eo((t-a+.25)/.55);const j=nr[s]++;if(k<=0)return;const X=s?W-90:90,y=250+j*96,c=s?'#7fb0d6':G,sz=fit(g,x,560,40,800);g.font=F(800,sz);const w=g.measureText(x).width+62;g.save();g.globalAlpha=k;g.translate((1-k)*(s?70:-70),0);const x0=s?X-w:X;rr(g,x0,y,w,76,8,'rgba(7,12,20,.82)');g.fillStyle=c;g.fillRect(s?x0+w-8:x0,y,8,76);tx(g,x,x0+(s?26:36),y+52,{w:800,s:sz});g.restore()});
 for(const s of[0,1]){const a=z[s?n:0];if(a===undefined)continue;const o=ss(a-.7,a-.2,t);tx(g,(p.h||['DAFÜR','DAGEGEN'])[s],s?W-90:90,222,{a:s?'right':'left',w:900,s:44,c:s?'#7fb0d6':G,o,sh:22})}};
export const reg=(S,C)=>{
 // Dafuer/Dagegen: p.bg (3D) oder p.f (Foto), darueber die Punkte
 S.pc=(g,t,d,p)=>{if(p.bg){film(g,C.O[p.bg[0]](t+(p.bg[3]||0),p.bg[4]||d,p.bg[1],p.bg[2]||{}));tag(g,'NACHGESTELLTE SZENE',W-60,78,{a:'right'})}else{foto(g,p.f,t,d,{voll:true,...(p.fo||{})});g.fillStyle='rgba(5,9,15,.42)';g.fillRect(0,0,W,H);quelle(g,p.f)}{const q=g.createLinearGradient(0,0,0,560);q.addColorStop(0,'rgba(4,7,12,.6)');q.addColorStop(1,'rgba(4,7,12,0)');g.fillStyle=q;g.fillRect(0,0,W,560)}chips(g,t,p)};
 // 3D-Szene mit eigenem Zeitversatz: p.ab Startsekunde, p.dd gedachte Dauer
 const alt=S['3d'];S['3d']=(g,t,d,p)=>p.zo?(g.save(),g.beginPath(),g.rect(0,0,W,H),g.clip(),g.translate(W/2,H/2),g.scale(p.zo[0]+(p.zo[3]||0)*t,p.zo[0]+(p.zo[3]||0)*t),g.translate(-p.zo[1],-p.zo[2]),film(g,C.O[p.f](t+(p.ab||0),p.dd||d,p.m,p)),g.restore(),tag(g,'NACHGESTELLTE SZENE',W-60,78,{a:'right'})):alt(g,t+(p.ab||0),p.dd||d,p.o==='nachgestellt'?{...p,o:''}:p);
 // Einblendungen, liegen im Plan als over:[{a,b,typ,…}]
 C.over=(g,t)=>{for(const o of C.TL.over||[]){if(t<o.a||t>o.b)continue;const u=t-o.a,k=eo(u/.5),aus=1-ss(o.b-.35,o.b,t);g.save();g.globalAlpha=k*aus;
  if(o.typ==='kap'||o.typ==='zeit'){const q=g.createRadialGradient(200,220,0,200,220,860);q.addColorStop(0,'rgba(4,7,12,.62)');q.addColorStop(1,'rgba(4,7,12,0)');g.fillStyle=q;g.fillRect(0,0,1080,1080)}
  if(o.typ==='kap'){const y=o.y||190;g.fillStyle=G;g.fillRect(90,y-58,9*k,78);tx(g,o.t,122-(1-k)*50,y+6,{w:900,s:fit(g,o.t,1100,72),sh:30,ls:-1})}
  else if(o.typ==='titel'){const q=g.createLinearGradient(0,H*.25,0,H*.8);q.addColorStop(0,'rgba(4,7,12,0)');q.addColorStop(.5,'rgba(4,7,12,.55)');q.addColorStop(1,'rgba(4,7,12,0)');g.fillStyle=q;g.fillRect(0,H*.25,W,H*.55);tx(g,o.t,W/2,570-(1-k)*0,{a:'center',w:900,s:fit(g,o.t,1600,200)*(1.06-.06*eo(u/1.6)),c:G,sh:50,ls:2});if(o.u)tx(g,o.u,W/2,660,{a:'center',w:700,s:fit(g,o.u,1500,56,700),sh:26,o:ss(.25,.7,u)})}
  else if(o.typ==='zeit'){const s=fit(g,o.t,1300,o.s||84);tx(g,o.t,92,o.y||215,{w:900,s,c:G,sh:34});if(o.u)tx(g,o.u,94,(o.y||215)+58,{w:700,s:fit(g,o.u,1300,42,700),sh:24})}
  else if(o.typ==='gross'){const q=g.createLinearGradient(0,220,0,680);q.addColorStop(0,'rgba(4,7,12,0)');q.addColorStop(.5,'rgba(4,7,12,.5)');q.addColorStop(1,'rgba(4,7,12,0)');g.fillStyle=q;g.fillRect(0,220,W,460);let s=fit(g,o.t,1600,o.s||140);tx(g,o.t,W/2,(o.y||470)+(1-k)*30,{a:'center',w:900,s,c:o.c||INK,sh:50,ls:-2});if(o.u)tx(g,o.u,W/2,(o.y||470)+90,{a:'center',w:800,s:fit(g,o.u,1500,54,800),c:G,sh:44,o:ss(.3,.8,u)})}
  else if(o.typ==='klein'){tag(g,o.t,60,o.y||126,{c:'rgba(255,255,255,.12)'})}
  else if(o.typ==='haken'){g.globalAlpha=1;const L=o.z,s=o.s||150,x=o.x||96,y=o.y||300,z=1+.07*(1-eo(u/.28));const q=g.createRadialGradient(x+300,y+s*.5,0,x+420,y+s*.5,760);q.addColorStop(0,'rgba(4,7,12,.42)');q.addColorStop(1,'rgba(4,7,12,0)');g.fillStyle=q;g.fillRect(0,0,W,H);g.translate(x,y);g.scale(z,z);g.lineJoin='round';L.forEach((t,i)=>{g.font=F(900,s);g.lineWidth=s*.13;g.strokeStyle='rgba(0,0,0,.92)';g.textAlign='left';g.strokeText(t,0,i*s*1.04);tx(g,t,0,i*s*1.04,{w:900,s,c:i===(o.g??L.length-1)?'#fff75a':'#fff',sh:20})})}
  else throw Error('over '+o.typ);
  g.restore()}}};

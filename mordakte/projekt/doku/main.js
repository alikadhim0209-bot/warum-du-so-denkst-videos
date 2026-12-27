import{init}from'/figur.js';import{W,H,tx,ss,cv,rnd,F,rr,wrap}from'/lib.js';import{S,IMG,C}from'/szenen.js';
const D=new URLSearchParams(location.search).get('d');
const c=document.getElementById('c'),g=c.getContext('2d',{alpha:false}),b=cv(W,H),bg=b.getContext('2d');let TL,CU,gr=[];
const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
window.READY=(async()=>{await Promise.all([500,600,700,800,900].flatMap(w=>[document.fonts.load(`${w} 40px "Inter Display"`),document.fonts.load(`${w} 40px "Inter"`),document.fonts.load(`${w} 40px "JetBrains Mono"`)]));
 TL=await(await fetch(`/${D}/plan.json`)).json();CU=TL.cues;C.TL=TL;C.D=D;C.O=await import(`/${D}/orte.js`);await init(C.O.FIG);await C.O.vor?.();const X=await import(`/${D}/extra.js`).catch(e=>{if(!/fetch/.test(e.message))throw e;return{}});X.reg?.(S,C);
 for(const k of TL.bilder){const i=await img(`/${D}/bilder/${k}.jpg`);if(!i){(window.FEHLT=window.FEHLT||[]).push(k);const c=document.createElement('canvas');c.width=1200;c.height=900;const x=c.getContext('2d');x.fillStyle='#667';x.fillRect(0,0,1200,900);x.fillStyle='#fff';x.font='90px sans-serif';x.fillText('FEHLT '+k,60,450);c.q=TL.quellen[k]||'';IMG[k]=c;continue}i.q=TL.quellen[k]||'';IMG[k]=i}
 for(let n=0;n<6;n++){const q=cv(480,270),x=q.getContext('2d'),d=x.createImageData(480,270);for(let i=0;i<d.data.length;i+=4){const v=rnd(i*.37+n*91)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=17}x.putImageData(d,0,0);gr.push(q)}return TL})();
const vid=createImageBitmap;window.VID={};
window.vor=async t=>{for(const s of TL.T)if(s.s==='video'&&t>=s.t-.1&&t<s.t+s.d+.5){const n=Math.min(s.p.n-1,Math.max(0,((t-s.t)*25|0)));VID[s.p.f]=await img(`/${D}/clips/${s.p.f}/${String(n+1).padStart(5,'0')}.jpg`)}};
const one=(q,i,t)=>{const s=TL.T[i];if(!S[s.s])throw Error('Szene fehlt '+s.s);q.save();q.globalAlpha=1;S[s.s](q,t-s.t,s.d,s.p);q.restore()};
window.draw=(t,sub=true)=>{const A=TL.T;let i=A.findIndex(s=>t<s.t+s.d);if(i<0)i=A.length-1;const s=A[i],l=t-s.t,X=TL.direkt&&i&&A[i-1].k===s.k?0:.4;one(g,i,t);if(i&&l<X&&s.s!=='end'){one(bg,i-1,t);g.save();g.globalAlpha=1-ss(0,X,l);g.drawImage(b,0,0);g.restore()}
 const q=g.createRadialGradient(W/2,H/2,520,W/2,H/2,1180);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.36)');g.fillStyle=q;g.fillRect(0,0,W,H);
 g.save();g.globalCompositeOperation='overlay';g.drawImage(gr[(t*25|0)%6],-rnd(t)*60,-rnd(t+3)*60,W+80,H+80);g.restore();
 if(sub){const u=CU.find(c=>t>=c[0]&&t<c[1]);if(u){g.font=F(600,44,'Inter');const f0=g.measureText(u[2]).width,L=wrap(g,u[2],f0>1400?Math.max(760,f0*.6+60):1500,F(600,44,'Inter'));const w=Math.max(...L.map(x=>g.measureText(x).width))+56,h=L.length*56+22,y=1036-h;rr(g,W/2-w/2,y,w,h,8,'rgba(4,7,12,.74)');L.forEach((x,j)=>tx(g,x,W/2,y+52+j*56,{a:'center',w:600,s:44,f:'Inter',c:'#fff'}))}}
 C.over?.(g,t);if(TL.direkt)return;
 if(t<.8){g.fillStyle=`rgba(0,0,0,${1-t/.8})`;g.fillRect(0,0,W,H)}const e=TL.total-t;if(e<1.2){g.fillStyle=`rgba(0,0,0,${1-Math.max(0,e)/1.2})`;g.fillRect(0,0,W,H)}};

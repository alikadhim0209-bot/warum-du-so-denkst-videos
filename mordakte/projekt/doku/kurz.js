// Kurzvideo im echten Hochformat: volle 3D-Szenen und Fotos, schnelle Schnitte, Wort-Untertitel.
import{init}from'/figur.js';import{W,H,HOCH,tx,ss,cv,rnd,F,rr,cl,mix,eo,eio,G,MONO}from'/lib.js';import{BLICK}from'/bau.js';
if(!HOCH)throw Error('kurz.html braucht ?hoch=1');
const Q=new URLSearchParams(location.search).get('s'),c=document.getElementById('c'),g=c.getContext('2d',{alpha:false});let P,O;const IMG={},gr=[];
const klein=cv(270,480),kg=klein.getContext('2d');
const img=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>x(Error('Bild fehlt '+u));i.src=u});
window.READY=(async()=>{await Promise.all([600,700,800,900].flatMap(w=>[document.fonts.load(`${w} 40px "Inter Display"`),document.fonts.load(`${w} 40px "Inter"`),document.fonts.load(`${w} 40px "JetBrains Mono"`)]));
 P=await(await fetch(`/kurz/${Q}/plan.json`)).json();O=await import(`/${P.film}/orte.js`);await init(O.FIG);window.TLF=P.film;await O.vor?.();
 for(const s of P.shots)if(s.foto&&!IMG[s.foto])IMG[s.foto]=await img(`/${s.film||P.film}/bilder/${s.foto}.jpg`);
 for(let n=0;n<6;n++){const q=cv(270,480),x=q.getContext('2d'),d=x.createImageData(270,480);for(let i=0;i<d.data.length;i+=4){const v=rnd(i*.37+n*91)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=16}x.putImageData(d,0,0);gr.push(q)}return P})();
const glanz=(q,k)=>{kg.filter='blur(4px) brightness(1.1)';kg.drawImage(q,0,0,270,480);g.save();g.globalCompositeOperation='screen';g.globalAlpha=k;g.drawImage(klein,0,0,W,H);g.restore()};
const zug=(s,l,d)=>{const u=l/d,st=1+.07*Math.exp(-l*9);return st*mix(s.z0??1.02,s.z1??1.1,s.weich?eio(u):u)};
function bild3(s,l,d){const L=(s.von||0)+l*(s.tempo||1),D=s.dauer||12;BLICK.f=(cam,T)=>{if(s.fov)cam.fov=mix(s.fov[0],s.fov[1],eio(l/d));if(s.dreh){const u=eio(cl(l/d)),[y,x,y2=y,x2=x]=s.dreh;cam.rotateY(mix(y,y2,u));cam.rotateX(mix(x,x2,u))}if(s.rein)cam.translateZ(-s.rein);if(s.hoch)cam.translateY(s.hoch);cam.updateProjectionMatrix();cam.updateMatrixWorld()};
 const im=O[s.ort](Math.min(L,D),D,s.m,s.p||{}),z=zug(s,l,d);g.save();g.imageSmoothingQuality='high';g.filter=`saturate(.9) contrast(1.08) brightness(${s.hell||1.08})`;const w=W*z,h=H*z;g.drawImage(im,(W-w)*(s.px??.5),(H-h)*(s.py??.5),w,h);g.restore();glanz(im,.14)}
function bildF(s,l,d){const im=IMG[s.foto],z=zug(s,l,d),fx=mix(s.x?.[0]??.5,s.x?.[1]??s.x?.[0]??.5,eio(l/d)),fy=mix(s.y?.[0]??.5,s.y?.[1]??s.y?.[0]??.5,eio(l/d));
 if(s.voll===false){const k0=Math.max(W/im.width,H/im.height)*1.15;kg.filter='blur(7px) brightness(.42) saturate(.8)';kg.drawImage(im,(270-im.width*k0/4)/2,(480-im.height*k0/4)/2,im.width*k0/4,im.height*k0/4);g.imageSmoothingQuality='high';g.drawImage(klein,0,0,W,H);const k=Math.min((s.br||980)/im.width,760/im.height)*z,w=im.width*k,h=im.height*k,cy=850;g.save();g.translate(W/2,cy);g.rotate(s.schief??-.015);g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=60;g.fillStyle='#ece8de';g.fillRect(-w/2-14,-h/2-14,w+28,h+28);g.shadowBlur=0;g.drawImage(im,-w/2,-h/2,w,h);g.restore()}
 else{const k=Math.max(W/im.width,H/im.height)*z;g.save();g.filter=s.filter||'saturate(.9) contrast(1.06)';g.imageSmoothingQuality='high';g.drawImage(im,-(im.width*k-W)*fx,-(im.height*k-H)*fy,im.width*k,im.height*k);g.restore()}}
const strich=(s,x,y,z,c,al='center',lw=.16,w=900)=>{g.font=F(w,z,'Inter Display');g.textAlign=al;g.lineJoin='round';g.strokeStyle='rgba(0,0,0,.92)';g.lineWidth=z*lw;g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
const passt=(s,z,w)=>{g.font=F(900,z,'Inter Display');while(g.measureText(s).width>w){z-=2;g.font=F(900,z,'Inter Display')}return z};
const pille=(s,y,o={})=>{g.save();g.globalAlpha*=o.o??1;g.font=F(o.w||800,o.s||34,o.f||'Inter');const w=g.measureText(s).width+(o.pad||44),h=(o.s||34)*1.75,x=o.x==='l'?48:o.x==='r'?W-48-w:W/2-w/2;rr(g,x,y,w,h,o.r??h/2,o.b||G);g.fillStyle=o.c||'#0b0e13';g.textAlign='left';g.fillText(s,x+(o.pad||44)/2,y+h*.685);g.restore()};
window.draw=t=>{const A=P.shots;let i=A.findIndex(s=>t<s.b);if(i<0)i=A.length-1;const s=A[i],l=t-s.a,d=s.b-s.a;g.fillStyle='#000';g.fillRect(0,0,W,H);s.foto?bildF(s,l,d):bild3(s,l,d);
 let q=g.createLinearGradient(0,0,0,520);q.addColorStop(0,'rgba(3,6,10,.72)');q.addColorStop(1,'rgba(3,6,10,0)');g.fillStyle=q;g.fillRect(0,0,W,520);q=g.createLinearGradient(0,1000,0,H);q.addColorStop(0,'rgba(3,6,10,0)');q.addColorStop(.55,'rgba(3,6,10,.55)');q.addColorStop(1,'rgba(3,6,10,.86)');g.fillStyle=q;g.fillRect(0,1000,W,H-1000);
 g.save();g.globalCompositeOperation='overlay';g.drawImage(gr[(t*25|0)%6],-rnd(t)*60,-rnd(t+3)*60,W+80,H+80);g.restore();
 if(l<.12&&i){g.fillStyle=`rgba(255,250,235,${.1*(1-l/.12)})`;g.fillRect(0,0,W,H)}
 const E=P.ende;
 // oben: Hinweis auf die ganze Doku. "doku":false in plan.json = eigenständiger Film ohne Hinweis und ohne Endkarte
 if(t<E&&P.doku!==false)pille('Ganze Doku auf YouTube – auf meinem Kanal',158,{s:36});
 const lab=s.foto?(s.q||P.quellen[s.foto]||''):(s.o||'NACHGESTELLTE SZENE');if(lab&&t<E)pille(lab,P.doku===false?170:240,{s:24,w:600,f:MONO,b:'rgba(6,10,16,.7)',c:'#d5dde5',r:6,pad:28});
 // Aufhänger: steht ab dem ersten Bild
 const HK=P.haken,he=P.hakenBis;if(t<he){const o=1-ss(he-.25,he,t),k=1+.05*Math.exp(-t*8);g.save();g.globalAlpha=o;g.translate(W/2,430);g.scale(k,k);let y=0;HK.forEach((z,j)=>{const n=passt(z,150,960);y+=j?n*1.06:n*.35;strich(z,0,y,n,j===HK.length-1?G:'#fff')});g.restore()}
 if(s.t&&t>=he){const o=ss(.05,.3,l);g.save();g.globalAlpha=o;const n=passt(s.t,s.tz||92,960);strich(s.t,W/2,s.ty||385,n,G);if(s.t2)strich(s.t2,W/2,(s.ty||385)+n*.9,passt(s.t2,52,940),'#fff',undefined,.16,700);g.restore()}
 // Wort-Untertitel, das gesprochene Wort leuchtet
 const u=P.gruppen.find(x=>t>=x.a&&t<x.b);if(u&&t<E){const Z=u.zeilen;let n=104;for(const z of Z){n=Math.min(n,passt(z.map(x=>x[0]).join(' '),104,950))}const y0=1400-(Z.length-1)*n*.56;Z.forEach((z,j)=>{g.font=F(900,n,'Inter Display');const sp=Math.max(g.measureText(' ').width*1.05,n*.3),B=z.map(x=>g.measureText(x[0]).width),w=B.reduce((a,b)=>a+b,0)+sp*(z.length-1);let x=W/2-w/2;const y=y0+j*n*1.14;z.forEach((v,k)=>{const an=t>=v[1]-.03&&t<v[3],p=an?1+.09*Math.exp(-(t-v[1]+.03)*9):1;g.save();g.translate(x+B[k]/2,y);g.scale(p,p);strich(v[0],0,0,n,an?G:'#fff');g.restore();x+=B[k]+sp})})}
 // Schluss: Endkarte ueber dem laufenden Bild
 if(t>=E&&P.doku!==false){const o=ss(E,E+.2,t),k=1+.08*Math.exp(-(t-E)*8);g.fillStyle=`rgba(3,6,10,${.5*o})`;g.fillRect(0,0,W,H);g.save();g.globalAlpha=o;g.translate(W/2,820);g.scale(k,k);strich('GANZE DOKU',0,-170,passt('GANZE DOKU',170,960),G);strich('auf YouTube – auf meinem Kanal',0,-60,60,'#fff',undefined,.16,800);strich('MORDAKTE',0,60,84,'#fff');g.restore();pille(P.titel,960,{s:36,w:800,o})}};

window.probe=(e)=>{const s=e;g.fillStyle='#000';g.fillRect(0,0,W,H);s.foto?bildF(s,s.L||0,3):bild3({...s,von:s.von||0},0,3)};
window.foto=async(f,u)=>{IMG[u]=await img(`/${f}/bilder/${u}.jpg`)};

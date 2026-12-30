// Der feste Hauptort: Haus mit Veranda (Vorderseite z=0), Vorgarten, Kiesweg, Zaun zur Nachbarin (x=-4,2) mit Tor und Lampe
import {T,V,lerp,clamp,stufe,zufall,rausch} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
const {PI,sin,cos,abs}=Math;
export const DH=.36,ZF=-4.2,WEG=1.35,TUER=.52,BUSCH=[-2.35,-3.05],KUEB=[-1.02,.42],LAMPE=[ZF+.02,1.98,.72],KISTE=[-3.74,.18],TOR=[.80,1.92],BANK=[-1.58,-1.42,.75,.40];
export const stufeY=[0,.12,.24,.36],stufeZ=[.62,.45,.15];// Mitte der untersten Stufe: z=.45
const TAG={morgen:{art:'morgen',sonne:[-.50,.44,.74],st:3.35,sf:'#ffd59a',um:.66,oben:'#5f9fd2',mitte:'#b4cfe0',unten:'#ffe3b8',nebel:.010,nebelfarbe:'#f6e2c0'},
  daemmer:{art:'morgen',sonne:[-.60,.26,.70],st:1.7,sf:'#ffb58c',um:.50,oben:'#4a5f92',mitte:'#a490ae',unten:'#ffc09a',nebel:.014,nebelfarbe:'#c9a9b0'},
  nacht:{art:'nacht',sonne:[.42,.62,.60],st:1.05,sf:'#9db8ff',um:.27,oben:'#081334',mitte:'#152a62',unten:'#2c4486',nebel:.012,nebelfarbe:'#22376a'}};
export function garten(b,{zeit='morgen',gras=2600,blick=[-1,1],weite=5,ziel=[-.6,.8,.4],mitte=[-1.6,0,1.2],kiste=true,kueb=true,tor=1,abdruck=true,matte=true,fuell,um,nah=true,baeume=true,schirm=true}={}){const R={},L={...TAG[zeit]};if(um)L.um=um;const N=zeit==='nacht';
  W.himmelswelt(b,{...L,weite,ziel,fern:18,weich:N?5:3,wolkenArt:'natur',wolken:N?0:6});b.aufheller(fuell??(N?.52:.36),N?'#7f9cf0':'#ffe3c4');
  W.gelaende(b,{weite:60,n:70,stoff:'wiese',ton:(x,z)=>new T.Color(N?'#7f9f78':'#c6d680').multiplyScalar(1+.10*rausch(x*.7,z*.7,3))});
  const G=W.requisit((B,o)=>{// ---- Haus: helle Bretterwand, Sockel, Dachkante
    const wx0=-.95,wx1=5.2,zw=-1.9,Hh=3.35;for(let i=0;i<20;i++){const y=DH+i*.152;const teile=(y<DH+2.16)?[[wx0,TUER-.53],[TUER+.53,1.72+(y>DH+.75&&y<DH+2.0?0:0)],[1.72,wx1]]:[[wx0,wx1]];for(const [a,c] of teile)B.q(c-a,.158,.05,'lack:'+(i%2?'#e9e6da':'#ece9de'),[(a+c)/2,y,zw-.028+.004*(i%2)],[-.035,0,0])}
    B.q(wx1-wx0,DH,.10,'stein:#b9b3a6',[(wx0+wx1)/2,0,zw-.03]);for(const x of [wx0-.01])B.q(.12,Hh,.14,'lack:#f5f2e8',[x,0,zw-.03],null,{r:.008});
    // Seitenwand links, sichtbar aus dem Garten
    for(let i=0;i<20;i++)B.q(.05,.158,4.6,'lack:'+(i%2?'#dfdccf':'#e3e0d3'),[wx0-.03,DH+i*.152,zw-2.36],[0,0,.035]);B.q(.08,DH,4.6,'stein:#aaa496',[wx0-.03,0,zw-2.36]);
    B.q(wx1-wx0+.7,.10,.62,'lack:#f5f2e8',[(wx0+wx1)/2,Hh+.02,zw+.16],null,{r:.01});B.q(wx1-wx0+.8,.10,5.6,'stein:#6b6f7a',[(wx0+wx1)/2,Hh+.75,zw-1.9],[.30,0,0],{mitte:true});B.q(.5,.10,5.4,'lack:#f5f2e8',[wx0-.15,Hh+.02,zw-2.3]);
    // Tür: salbeigrün, Fenster, Messinggriff
    B.q(1.06,.12,.12,'lack:#f5f2e8',[TUER,DH+2.10,zw+.03],null,{r:.008});for(const s of [-1,1])B.q(.09,2.10,.12,'lack:#f5f2e8',[TUER+s*.485,DH,zw+.03],null,{r:.008});const c='lack:#6f9a86';B.q(.88,2.08,.05,c,[TUER,DH+.01,zw-.02]);B.q(.62,.62,.02,'lack:#628a78',[TUER,DH+.18,zw+.012],null,{r:.006});B.q(.62,.86,.02,N?'leucht:#c98a3e':'glatt:#5c7078',[TUER,DH+1.0,zw+.010],null,{r:.004});for(const y of [1.28,1.57])B.q(.62,.03,.03,c,[TUER,DH+y,zw+.016]);B.q(.03,.86,.03,c,[TUER,DH+1.0,zw+.016]);B.kug(.030,'gold:#c9a24e',[TUER+.36,DH+.98,zw+.055]);
    // Fenster rechts
    B.q(1.10,1.20,.06,'lack:#f5f2e8',[2.35,DH+.85,zw+.01],null,{r:.008});B.q(.96,1.06,.02,N?'glatt:#1a2444':'glatt:#7f98a4',[2.35,DH+.92,zw+.036]);B.q(.96,.035,.03,'lack:#f5f2e8',[2.35,DH+1.44,zw+.05]);B.q(.035,1.06,.03,'lack:#f5f2e8',[2.35,DH+.92,zw+.05]);B.q(1.2,.06,.16,'lack:#f5f2e8',[2.35,DH+.80,zw+.06],null,{r:.01});
    // Wandlampe (aus), Schirmständer mit Stiefel wäre verräterisch: stattdessen Bank
    B.q(.10,.16,.05,'matt:#3a3f44',[TUER-.72,DH+1.62,zw+.03],null,{r:.01});B.dreh([[.075,0],[.07,.02],[.03,.10],[.012,.13]],'matt:#3a3f44',[TUER-.72,DH+1.58,zw+.13],null,{seg:22});B.kug(.032,N?'matt:#d8d2c0':'matt:#f3ead2',[TUER-.72,DH+1.585,zw+.13],{seg:14});
    // Deck und Stufen: breite Bohlen
    for(let i=0;i<13;i++)B.q(4.2,.035,.140,'dielen:#c8a67e',[1.15,DH-.035,zw+.075+i*.1465],null,{r:.004});B.q(4.2,DH-.04,.03,'lack:#efece0',[1.15,0,-.015]);B.q(.03,DH-.04,1.88,'lack:#e6e3d6',[-.93,0,-.95]);
    for(const [y,z] of [[.24,.15],[.12,.45]]){for(const d of [-.075,.075])B.q(1.95,.035,.146,'dielen:#c2a07a',[.35,y-.035,z+d],null,{r:.005});B.q(1.93,y-.035,.03,'lack:#efece0',[.35,0,z+.13])}
    // Pfosten mit Geländer rechts
    for(const x of [1.62,3.1]){B.q(.09,.92,.09,'lack:#f5f2e8',[x,DH,-.07],null,{r:.008});B.kug(.05,'lack:#f5f2e8',[x,DH+.95,-.07])}B.q(1.5,.06,.07,'lack:#f5f2e8',[2.36,DH+.80,-.07],null,{r:.01});for(let i=0;i<9;i++)B.q(.035,.74,.035,'lack:#f5f2e8',[1.76+i*.15,DH+.07,-.07]);
    if(matte){B.q(.78,.014,.46,'teppich:#a97f55',[TUER,DH,-1.42],null,{r:.006});B.q(.70,.004,.38,'teppich:#bd9468',[TUER,DH+.013,-1.42],null,{r:.003})}
    // ---- Zaun zur Nachbarin mit Toröffnung
    const latte=(z)=>{B.form([[-.036,0],[.036,0],[.036,.84],[0,.90],[-.036,.84]],.020,'lack:#f3efe2',[ZF+.03,.06,z],[0,PI/2,0],{fase:.003})};for(let z=-6.4;z<6.2;z+=.115){if(z>TOR[0]-.03&&z<TOR[1]+.03)continue;latte(z)}
    for(const [a,c] of [[-6.4,TOR[0]-.04],[TOR[1]+.04,6.2]])for(const y of [.24,.68])B.q(.03,.07,c-a,'lack:#e9e5d6',[ZF,y,(a+c)/2]);for(const z of [-6.3,-4.5,-2.7,-.9,TOR[0]-.07,TOR[1]+.07,3.7,5.5]){const hoch=z===TOR[0]-.07;B.q(.10,hoch?1.86:1.06,.10,'lack:#f5f1e4',[ZF,0,z],null,{r:.008});if(!hoch)B.kug(.058,'lack:#f5f1e4',[ZF,1.10,z])}
    // Torflügel, zur Nachbarin hin offen
    B.in([ZF-.02,0,TOR[1]+.02],[0,PI*.985*tor,0],1,()=>{for(let i=0;i<9;i++)B.form([[-.036,0],[.036,0],[.036,.80],[0,.86],[-.036,.80]],.020,'lack:#f3efe2',[.0,.08,-.09-i*.115],[0,PI/2,0],{fase:.003});for(const y of [.24,.68])B.q(.03,.07,1.04,'lack:#e9e5d6',[-.02,y,-.54])});
    // Lampe auf dem hohen Torpfosten: schwarzes Gehäuse, Milchglas
    B.q(.05,.05,.16,'matt:#25282c',[ZF,1.88,TOR[0]-.07],null,{r:.01});B.q(.16,.02,.16,'matt:#25282c',[ZF,1.90,TOR[0]-.07],null,{r:.004});B.dreh([[.125,0],[.12,.015],[.05,.075],[.018,.10],[0,.11]],'matt:#25282c',[ZF,2.10,TOR[0]-.07],null,{seg:4});for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]])B.q(.012,.19,.012,'matt:#25282c',[ZF+x*.068,1.915,TOR[0]-.07+z*.068]);
    // Straße vorn mit Laterne, Hecken, Haus der Nachbarin fern
    W.hecke(B,{l:16,h:1.35,t:.7,pos:[1.5,0,7.2],farbe:'#4f7a30'});W.hecke(B,{l:14,h:1.9,t:.8,pos:[-7.2,0,-7.4],farbe:'#4f7a30'});W.hecke(B,{l:12,h:1.7,t:.7,pos:[7.0,0,1.0],rot:PI/2,farbe:'#4f7a30'});W.hecke(B,{l:12,h:1.55,t:.7,pos:[-9.6,0,-1.6],rot:PI/2,farbe:'#547f33'});
    B.fern(Q=>{W.haus(Q,{pos:[-15.5,0,-3.6],rot:PI/2,b:9,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#e4c3a4',detail:0,nacht:N});W.haus(Q,{pos:[-7.5,0,-15],b:9,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#d8d2bc',detail:0,nacht:N});W.haus(Q,{pos:[2,0,17],rot:PI,b:10,stock:1,eg:2.9,hs:2.7,art:'altbau',farbe:'#dcc9a8',detail:0,nacht:N})});
    if(N)W.laterne(B,{pos:[-2.0,0,5.9],h:3.4,an:true});
    // Blumen am Haus, Busch hinten links (Versteck der Pointe), Beete
    const F=['#e86aa0','#f2b632','#ffffff','#a66ad0'];for(let i=0;i<4;i++)W.busch(B,{pos:[-1.40-.12*(i%2),0,-2.3-i*.95-.9],hoehe:.55+.1*(i%2),breit:.75,dicht:16,farbe:'#5f8538',bluete:F[i],bluetenzahl:12});
    W.busch(B,{pos:[BUSCH[0]-.55,0,BUSCH[1]-.35],hoehe:1.35,breit:1.5,dicht:42,farbe:'#4c7a34'});W.busch(B,{pos:[BUSCH[0]+.35,0,BUSCH[1]-.95],hoehe:1.15,breit:1.2,dicht:34,farbe:'#5a8a3a'});
    for(let i=0;i<5;i++)W.busch(B,{pos:[ZF-.75-.2*(i%2),0,-5.4+i*1.35-(i>3?.9:0)],hoehe:.6+.15*(i%3),breit:.9,dicht:18,farbe:'#6a8f3e',bluete:F[(i+1)%4],bluetenzahl:14});
    for(let i=0;i<3;i++)W.busch(B,{pos:[2.2+i*1.0,0,.42],hoehe:.62,breit:.85,dicht:18,farbe:'#5f8538',bluete:F[(i+2)%4],bluetenzahl:12});
    // niedrige Gartenbank links neben der Veranda
    B.in([BANK[0],0,BANK[1]],[0,BANK[2],0],1,()=>{for(let i=0;i<3;i++)B.q(.135,.035,1.25,i%2?'altholz:#b89a74':'altholz:#a98a64',[(i-1)*.145,BANK[3]-.035,0],null,{r:.006});for(const z of [-.48,.48]){B.q(.40,.05,.05,'altholz:#8f7452',[0,BANK[3]-.085,z]);for(const x of [-.17,.17])B.q(.055,BANK[3]-.08,.055,'altholz:#8f7452',[x,0,z])}});
    return{plaetze:{}}},{});R.g=G(b,{});
  // Kiesweg vom Tor zu den Stufen
  {const n=90,m=10,g=new T.PlaneGeometry(5.4,1.0,n,m);g.rotateX(-PI/2);const p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i)-2.05,z0=p.getZ(i),v=abs(z0)/.5,z=WEG+z0*(1+.10*sin(x*2.3)),r=rausch(x*5,z*5,2);p.setXYZ(i,x,.016+.010*r*(v<.9?1:0)-(v>.92?.03:0),z);const k=.92+.14*r;C.push(k,k,k)}g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();const mt=b.stoff('asphalt',{meter:.5,farbe:'#e2d2b2',rau:1});mt.vertexColors=true;mt.color.setRGB(2.9,2.5,1.95);b.netz(g,mt).castShadow=false;W.kiesel(b,{n:nah?900:300,weite:2.6,tiefe:.46,mitte:[-2.0,0,WEG],r:[.007,.020]})}
  const aus=(x,z)=>(abs(z-WEG)<.50&&x>-5)||(x>-1.02&&z<.70&&z>-2.4)||(x>-1.0&&x<3.6&&z<.66)||Math.hypot(x-KUEB[0],z-KUEB[1])<.30||(abs(x-KISTE[0])<.36&&abs(z-KISTE[1])<.30)||abs(x-ZF)<.07;
  if(gras)W.gras(b,{weite,tiefe:weite,mitte,hoehe:.060,breite:.0080,anzahl:gras,farbe:N?['#24452f','#5f8a5c']:['#4e7a2a','#a9cb5a'],blick,blumen:N?0:30,bfarben:['#ffffff','#fff3a8'],aus});
  if(baeume)W.baeume(b,[{art:'linde',hoehe:7.5,saat:3},{art:'birke',hoehe:8,saat:4},{art:'ahorn',hoehe:7,saat:6}],[[-5.6,-10.5],[-2.4,-11.5],[-11.5,-7.5],[-12,1.5],[-8.8,-11.5],[1.5,-13],[-11.5,7],[9.6,-6],[10.5,4],[-6,10.5],[5,11.5]].map(([x,z],i)=>({pos:[x,0,z],s:.8+.35*zufall(i,3)})),{nah:1});
  if(kueb){R.kueb=new T.Group();R.kueb.position.set(KUEB[0],0,KUEB[1]);b.s.add(R.kueb);W.requisit(B=>{B.dreh([[0,0],[.19,0],[.20,.01],[.255,.42],[.275,.43],[.275,.50],[.245,.50],[.235,.45]],'matt:#3f6f8f',null,null,{seg:40});B.dreh([[0,.445],[.24,.445]],'erde:#ffffff',null,null,{seg:20});B.rohr([[0,.42,0],[.012,.75,.008],[-.006,1.10,0]],.016,'rinde:#8a6f52',{seg:8})},{})(b,{eltern:R.kueb});const bu=W.busch(b,{pos:[0,.98,0],hoehe:.56,breit:.50,dicht:90,farbe:'#4c8038',eltern:R.kueb});(bu||R.kueb).traverse(o=>{if(o.isMesh&&/rinde|holz|birke/.test(o.material.name||'')&&o.parent!==R.kueb.children[0])o.visible=false})}
  if(kiste){const k=R.kiste=new T.Group();k.position.set(KISTE[0],0,KISTE[1]);W.requisit(B=>{const w=.70,h=.56,t=.56,F='holz:#c99a63',F2='holz:#b98852';B.q(w-.03,h-.02,t-.03,'holz:#8a6238',[0,.01,0]);for(let i=0;i<4;i++){const y=.005+i*.1385;for(const s of [-1,1]){B.q(w,.130,.022,i%2?F:F2,[0,y,s*(t/2-.002)],null,{r:.003});B.q(.022,.130,t-.02,i%2?F2:F,[s*(w/2-.002),y,0],null,{r:.003})}}for(const s of [-1,1])for(const q of [-1,1])B.q(.05,h,.05,F2,[s*(w/2-.0),0,q*(t/2-.0)],null,{r:.004});for(let i=0;i<4;i++)B.q(w+.02,.024,t/4-.006,i%2?F:F2,[0,h,(i-1.5)*t/4],null,{r:.004})},{})(b,{eltern:k});b.s.add(k);R.kisteZ=kistenZeichen(b,R,'z');R.kisteX=kistenZeichen(b,R,'x')}
  R.lampeP=V(ZF,2.0,TOR[0]-.07);{const m=new T.MeshStandardMaterial({color:'#efe6d2',roughness:.5,emissive:'#ffc67a',emissiveIntensity:0});const q=new T.Mesh(new T.BoxGeometry(.115,.17,.115),m);q.position.set(ZF,2.005,TOR[0]-.07);b.s.add(q);R.birne=m}
  if(N){R.laterne=b.punkt([-1.6,3.0,4.7],'#ffb765',7.5,9);R.zaunlicht=b.punkt([ZF+.42,2.05,TOR[0]+.10],'#ffd195',0,6.5);R.lampeAn=u=>{R.zaunlicht.intensity=6.0*u;R.birne.emissiveIntensity=3.2*u};R.lampeAn(0)}
  R.L=L;b.look('warm',{farbtreu:.74,bloom:N?.30:.20,kontrast:1.02,vignette:.18});return R}
// Zeichen auf der Kiste: seite 'z' (Vorderseite zur Straße) oder 'x' (zum Garten)
export function kistenZeichen(b,R,seite='z'){const m=marke('ali-clips',{breite:seite==='z'?.60:.46,stil:'schablone',eltern:R.kiste,pos:seite==='z'?[0,.30,.2905]:[.3605,.30,0],rot:seite==='z'?[0,0,0]:[0,PI/2,0]});return m}

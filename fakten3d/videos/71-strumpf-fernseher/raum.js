// Papas Stube 1962 / 1970. Rückwand z=ZH mit Tür und Fernseher, rechte Wand Fenster und Kommode, hintere Wand z=ZV mit Haken, Jacke, Kalender
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
import {fernseher} from './geraet.js';import * as D from './dinge.js';
const {sin,cos,abs,PI,floor}=Math;
export const XL=-2.3,XR=2.1,ZH=-2.32,ZV=2.62,RH=2.62,TUER={x0:-1.95,x1:-1.05,h:2.05},FE={z0:-.45,z1:.85,y0:.92,y1:2.12};
const NU='holz:#7a4a2a',DU='holz:#4a2c1a',HE='holz:#a9764a',WE='seide:#ece2cb';
const tap62=()=>malTex('tap71a',512,512,(g,w,h)=>{g.fillStyle='#c9c39f';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){g.fillStyle=i%2?'#c2bb95':'#cfc9a8';g.fillRect(i*64,0,64,h);g.fillStyle='rgba(120,112,74,.35)';g.fillRect(i*64,0,2,h)}for(let i=0;i<8;i++)for(let j=0;j<4;j++){const x=i*64+32,y=j*128+(i%2?64:0)+30;g.fillStyle='#8f8a5c';for(const s of [-1,1]){g.beginPath();g.ellipse(x+s*10,y,12,5,s*-.7,0,7);g.fill();g.beginPath();g.ellipse(x+s*8,y+18,10,4,s*-.7,0,7);g.fill()}g.fillRect(x-1,y-12,2,42);g.fillStyle='#a7683f';g.beginPath();g.arc(x,y-14,6,0,7);g.fill()}});
const tap70=()=>malTex('tap71b',512,512,(g,w,h)=>{g.fillStyle='#e6cf9c';g.fillRect(0,0,w,h);const K=(x,y,s)=>{for(const [r,f] of [[118,'#c08a5a'],[96,'#e2b26c'],[70,'#eedbb0'],[46,'#a9714a'],[22,'#e2b26c']]){g.fillStyle=f;g.beginPath();g.roundRect(x-r*s,y-r*s,2*r*s,2*r*s,r*s*.72);g.fill()}};K(128,128,1);K(384,384,1);K(384,128,.62);K(128,384,.62);for(const [x,y] of [[0,256],[256,0],[256,512],[512,256],[256,256],[0,0],[512,0],[0,512],[512,512]])K(x,y,.2)});
// Fensterblick: Dämmerung oder Tag, Häuserzeile gegenüber
export const ausblick=(tag)=>malTex('aus71'+tag,640,600,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);const F=tag==='tag'?['#8fc3ea','#d7ecf5']:['#2c3f73','#b98a86'];l.addColorStop(0,F[0]);l.addColorStop(1,F[1]);g.fillStyle=l;g.fillRect(0,0,w,h);const N=tag==='tag';for(let i=0;i<4;i++){const x=i*180-40,y=h*(.36+.05*(i%2));g.fillStyle=N?['#c98a5e','#dcc48a','#b9694e','#cfd3c4'][i]:['#4b3f52','#53506a','#47384a','#565a70'][i];g.fillRect(x,y,170,h);g.fillStyle=N?'#7a4636':'#2a2536';g.beginPath();g.moveTo(x-10,y);g.lineTo(x+85,y-84);g.lineTo(x+180,y);g.fill();for(let a=0;a<2;a++)for(let c=0;c<3;c++){g.fillStyle=N?'#5d7788':((a+c+i)%3?'#ffcf7a':'#3a4460');g.fillRect(x+24+a*76,y+30+c*110,44,62);g.fillStyle=N?'#f3ede0':'#8d8794';g.fillRect(x+44+a*76,y+30+c*110,4,62)}}});
export function raum(b,o={}){const {jahr=62,licht='abend',tuer=1.25,jacke=true,kal=false,sofa=true,tisch=true,dose='tisch',kommode=true,kiste=true,topf=true,fern=true,sessel=jahr===70,stecker=true,vorne=true,rechts=true,links=true,rueck=true,teppich=true}=o,R={o};const J70=jahr===70,TAG=licht==='tag';b.cam.near=.05;
  const tx=J70?tap70():tap62(),ts=J70?.86:.62;
  const F=new W.Bauer(b,70);F.schatten=false;const br=XR-XL,mx=(XL+XR)/2,ti=ZV-ZH,mz=(ZH+ZV)/2;F.fl(br,ti,'parkett:#8a5c3a',[mx,0,mz],[-PI/2,0,0]);F.fl(br,ti,'putz:#e4d9c0',[mx,RH,mz],[PI/2,0,0]);b.add(F.ende());
  const wm=new T.MeshStandardMaterial({map:tx,roughness:.9});const wand=(eltern,w,h,x,y,u0)=>{const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)*w+u0)/ts,(u.getY(i)*h+y-h/2)/ts);const m=new T.Mesh(g,wm);m.position.set(x,y,0);m.receiveShadow=true;eltern.add(m)};
  const seite=(p,r)=>{const g=new T.Group();g.position.set(...p);g.rotation.y=r;b.s.add(g);return g};
  const leiste=(B,x0,x1)=>{const l=x1-x0,x=(x0+x1)/2;B.q(l,.13,.022,WE,[x,0,.011],null,{r:.006});B.q(l,.07,.05,WE,[x,RH-.07,.025],null,{r:.016})};
  const bau=(g,fn,s)=>{const B=new W.Bauer(b,s);fn(B);g.add(B.ende())};
  if(rueck){const g=R.wH=seite([0,0,ZH],0),Q=TUER;wand(g,Q.x0-XL,RH,(XL+Q.x0)/2,RH/2,XL);wand(g,Q.x1-Q.x0,RH-Q.h,(Q.x0+Q.x1)/2,(RH+Q.h)/2,Q.x0);wand(g,XR-Q.x1,RH,(XR+Q.x1)/2,RH/2,Q.x1);bau(g,B=>{leiste(B,XL,Q.x0-.1);leiste(B,Q.x1+.1,XR);B.q(1.2,.07,.05,WE,[(Q.x0+Q.x1)/2,RH-.07,.025],null,{r:.016});const w=Q.x1-Q.x0,cx=(Q.x0+Q.x1)/2;for(const s of [-1,1])B.q(.10,Q.h+.05,.07,WE,[cx+s*(w/2+.045),0,.02],null,{r:.012});B.q(w+.30,.12,.08,WE,[cx,Q.h,.02],null,{r:.014});
      W.bilderrahmen(B,{pos:[-.62,1.52,.02],b:.30,h:.38,motiv:1,rahmen:'gold:#a98445'});W.bilderrahmen(B,{pos:[.78,1.40,.02],b:.42,h:.32,motiv:2,rahmen:DU});W.bilderrahmen(B,{pos:[.82,1.86,.02],b:.26,h:.30,motiv:0,rahmen:'gold:#a98445'});if(!J70)W.uhr(B,{pos:[-.62,2.16,.02],r:.13,rahmen:'holz:#5b3a26',zeit:19.6});else W.uhr(B,{pos:[-.62,2.16,.02],r:.15,rahmen:'plast:#e07a2a',zeit:16.4});
      if(J70){W.stehlampe(B,{pos:[1.62,0,.42],h:1.62,schirm:'#ff9a3c',metall:'chrom:#d5d8dc'})}else W.stehlampe(B,{pos:[1.62,0,.42],h:1.62,schirm:'#ffdca6'})},71);
    // Flur
    const D_=new W.Bauer(b,72);D_.schatten=false;D_.fl(1.9,1.7,'parkett:#7a5236',[-1.5,-.002,ZH-.85],[-PI/2,0,0]);D_.fl(2.4,2.6,J70?'wand:#d9b684':'wand:#a9a184',[-1.5,1.3,ZH-1.5],0);D_.fl(1.7,2.6,'wand:#968d72',[-2.35,1.3,ZH-.8],[0,PI/2,0]);D_.fl(1.7,2.6,'wand:#968d72',[-.65,1.3,ZH-.8],[0,-PI/2,0]);D_.fl(1.9,1.7,'putz:#a89c80',[-1.5,2.5,ZH-.85],[PI/2,0,0]);W.bilderrahmen(D_,{pos:[-1.5,1.5,ZH-1.48],b:.36,h:.46,motiv:3});b.add(D_.ende());
    const d=seite([Q.x0+.005,0,ZH-.01],0);bau(d,E=>{const w=Q.x1-Q.x0-.01;E.q(w,Q.h-.02,.042,WE,[w/2,.01,0],null,{r:.006});for(const [y,h] of [[.18,.70],[1.02,.86]])for(const s of [-1,1])E.q(w-.26,h,.006,'seide:#dccfb2',[w/2,y,s*.022],null,{r:.004});for(const s of [-1,1]){E.stab([w-.075,1.03,s*.02],[w-.075,1.03,s*.06],.010,'gold:#b08a48');E.stab([w-.075,1.03,s*.058],[w-.185,1.03,s*.058],.009,'gold:#b08a48')}},73);R.tuer=a=>d.rotation.y=a;R.tuer(tuer)}
  if(links){const g=seite([XL,0,0],PI/2);wand(g,ti,RH,-mz,RH/2,0);bau(g,B=>{leiste(B,-ZV,-ZH);W.bilderrahmen(B,{pos:[-1.45,1.42,.02],b:.72,h:.50,motiv:3,rahmen:'gold:#a98445'});W.bilderrahmen(B,{pos:[-.72,1.60,.02],b:.26,h:.34,motiv:4,rahmen:DU});W.regal(B,{pos:[1.05,0,.17],b:1.0,h:1.95,t:.30,n:5,holz:J70?HE:DU})},74)}
  if(rechts){const g=seite([XR,0,0],-PI/2),Q=FE;// lokal x = z der Welt
    const w=(a,c,y0,y1)=>wand(g,c-a,y1-y0,(a+c)/2,(y0+y1)/2,a);w(ZH,Q.z0,0,RH);w(Q.z1,ZV,0,RH);w(Q.z0,Q.z1,0,Q.y0);w(Q.z0,Q.z1,Q.y1,RH);const cx=(Q.z0+Q.z1)/2,fw=Q.z1-Q.z0,fh=Q.y1-Q.y0;
    if(o.scheibe!==false){const s=new T.Mesh(new T.PlaneGeometry(fw,fh),new T.MeshBasicMaterial({map:ausblick(licht),toneMapped:false}));s.position.set(cx,(Q.y0+Q.y1)/2,-.12);g.add(s)}
    bau(g,B=>{leiste(B,ZH,ZV);const m=WE;for(const s of [-1,1])B.q(.07,fh+.12,.12,m,[cx+s*(fw/2+.02),Q.y0-.06,.0],null,{r:.012});for(const y of [Q.y0-.07,Q.y1])B.q(fw+.10,.07,.12,m,[cx,y,.0],null,{r:.012});B.q(.05,fh,.05,m,[cx,Q.y0,-.03],null,{r:.01});for(const s of [-1,1])B.q(fw/2,.028,.04,m,[cx+s*fw/4,Q.y1-.36,-.03],null,{r:.008});B.q(fw+.22,.035,.24,m,[cx,Q.y0-.03,.09],null,{r:.012});
      B.stab([cx-fw/2-.40,2.33,.13],[cx+fw/2+.40,2.33,.13],.014,'gold:#b08a48');for(const s of [-1,1])W.vorhang(B,{pos:[cx+s*(fw/2+.18),.03,.13],b:.42,h:2.28,stoff:J70?'stoff:#d9772b':'stoff:#5f7a6a',tiefe:.055,saat:3+s,stange:false});
      if(!kommode)return;W.bilderrahmen(B,{pos:[1.80,1.52,.02],b:.46,h:.36,motiv:1,rahmen:'gold:#a98445'})},75)}
  if(vorne){const g=seite([0,0,ZV],PI);wand(g,br,RH,-mx,RH/2,0);bau(g,B=>{leiste(B,-XR,-XL);
      // Haken
      B.q(.11,.05,.016,DU,[0,1.955,.008],null,{r:.006});B.rohr([[0,1.975,.012],[0,1.965,.045],[0,1.972,.066],[0,1.995,.070]],.0055,'gold:#c8a562',{seg:16});
      W.kommode(B,{pos:[1.45,0,.24],b:1.05,h:.80,t:.40,holz:J70?HE:DU});W.vase(B,{pos:[1.62,.80,.22],h:.24,farbe:J70?'#e07a2a':'#6f8fa8',blumen:['#f2e6d0','#e0c050','#d9a0a8']});if(o.radio!==false)W.radio(B,{pos:[1.25,.80,.24]});W.bilderrahmen(B,{pos:[1.42,1.46,.02],b:.46,h:.36,motiv:0,rahmen:DU});W.bilderrahmen(B,{pos:[-.98,1.50,.02],b:.34,h:.42,motiv:2,rahmen:'gold:#a98445'});if(o.pflanze!==false)W.topfpflanze(B,{pos:[-1.42,0,.32],art:'monstera',s:1})},76);R.wV=g}
  if(teppich){const B=new W.Bauer(b,77);W.teppich(B,{pos:[.02,0,.25],b:2.1,l:3.0,farbe:J70?'#a5562a':'#7f3b3a',farbe2:J70?'#f0dfb4':'#d9bd8a',farbe3:J70?'#5e3420':'#2f4a5e'});R.tep=b.add(B.ende())}
  {const B=new W.Bauer(b,78);
    if(tisch){const x=D.TX,z=D.TZ,h=D.TY;B.kontakt(1.15,.75,[x,.014,z]);B.q(1.02,.030,.56,J70?HE:NU,[x,h-.030,z],null,{r:.010});B.q(.90,.07,.44,DU,[x,h-.10,z],null,{r:.006});if(dose==='tisch'){B.q(.40,.042,.24,'leder:#2f5a52',[x+.01,h,z+.12],.06,{r:.005});B.q(.37,.034,.22,'karton:#efe6d0',[x+.012,h+.004,z+.122],.06,{r:.003});B.q(.38,.040,.23,'leder:#a9713a',[x-.01,h+.042,z+.12],-.05,{r:.005});B.q(.39,.044,.235,'leder:#3a4a72',[x+.005,h+.082,z+.12],.03,{r:.005})}for(const s of [-1,1])for(const q of [-1,1])B.stab([x+s*.46,0,z+q*.23],[x+s*.42,h-.04,z+q*.19],.013,DU,{oben:.024});}
    if(sofa)W.sofa(B,{pos:[-1.84,0,1.55],rot:PI/2,l:1.55,t:.80,stoff:J70?'stoff:#8a5a2c':'stoff:#5b7568',kissen:[]});
    if(sessel)W.sessel(B,{pos:[...(o.sesselPos||[0,0,.55])],rot:o.sesselRot??PI,stoff:'stoff:#5f7f4a'});
    b.add(B.ende())}
  if(fern){R.tv=fernseher(b,{pos:[0,0,-1.90]});R.dosePos=V(.80,.80,ZH+.0);D.steckdose(b,[.80,.80,ZH]);if(stecker){R.st=D.stecker(b);R.kabEnde=V(.40,.80,-2.23);R.steckt=()=>{R.st.position.set(.80,.80,ZH+.018);R.st.rotation.set(0,0,0);R.st.kabel(R.kabEnde,.24)};R.steckt()}}
  if(dose){R.dose=D.naehdose(b);if(dose==='tisch')R.dose.position.set(D.TX+.0,D.TY,D.TZ+.12);else if(dose==='tv')R.dose.position.set(.12,1.275,-2.06);else R.dose.visible=false}
  if(kommode){R.kom=D.kommode(b,{pos:[XR-.24,0,1.80],rot:-PI/2});if(kiste)R.kiste=D.waeschekiste(b,R.kom,[0,D.KOH,0])}
  if(topf){R.topf=D.topf(b,{pos:[XR-.10,FE.y0+.005,.50]});R.topf.rotation.y=o.topfRot??PI/2}
  if(jacke&&!J70){R.jacke=D.jacke(b);R.jacke.position.set(0,1.93,ZV-.075);}
  if(kal||J70)R.kal=D.kalender(b,{pos:[0,1.50,ZV-.002]});
  // Licht
  b.umgebung('wohnung',{staerke:TAG?.62:.44});b.hintergrund(TAG?'#c9d6dc':'#3a3550');
  const GE=o.gegen;const S=TAG?{sonne:[1.9,2.0,.9],farbe:'#fff0d8',staerke:2.9,umgebung:.55}:{sonne:[1.0,2.1,1.7],farbe:'#ffe0bd',staerke:2.0,umgebung:.36};
  R.sonne=b.licht({...S,...(GE?{sonne:[TAG?1.9:1.0,2.0,-1.5]}:{}),weite:2.5,ziel:[0,1.0,.1],weich:5,kante:.25,...(o.lichtO||{})});R.auf=b.aufheller(TAG?.62:.50,TAG?'#eef3ff':'#ffe9d6',...(o.aufPos||[]));
  R.lampe=b.punkt([1.62,1.50,ZH+.44],'#ffb868',TAG?.7:3.2,4.2);R.kalt=b.punkt([XR-.25,1.6,.2],TAG?'#dcecff':'#7f9cff',TAG?2.4:1.4,3.0);
  // Schimmer des Fernsehers nach vorn
  if(fern)R.schein=b.punkt([0,1.0,-1.45],'#b9cbe6',TAG?.35:1.5,2.4);
  if(o.strahl!==0){for(const z of [-.15,.55])b.strahl([XR-.10,2.0,z],[.35,.05,z+.55],{r1:.20,r2:.42,farbe:TAG?'#ffe6b8':'#8fa6ff',staerke:TAG?.085:.05});b.staub({mitte:[.6,1.4,.2],groesse:[2.6,2.0,2.6],n:46,hell:TAG?.42:.25})}
  b.dunst(TAG?'#d9c9a8':'#7a6a58',{dichte:.005,hoehe:0,abfall:.1,sonne:.2});
  const l0=R.lampe.intensity,s0=R.schein?.intensity;R.tick=t=>{R.lampe.intensity=l0*(1+.008*sin(t*5));if(R.schein)R.schein.intensity=s0*(1+.16*sin(t*11)*sin(t*3.7))*(R.an??1)};R.tick(0);return R}

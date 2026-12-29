// Der Beweisberg auf der Sitzbank: feste Reihenfolge, Wanken, Sturz. Alles Funktion der Zeit
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as D from './dinge.js';import * as ST from './stoff.js';import {sockenFeld} from './socke.js';import * as W from 'welt';
const {PI,sin,cos,abs,exp}=Math;
export const BY=.47,BZ=-1.17,TX=-.10;
// Ruheplätze: [x,y,z,ry]
export const RUHE={kiste:[-.25,BY,BZ,0],sack:[.285,BY,BZ-.01,.3],teller:[.71,BY,BZ+.02,0],dosen:[-.10,BY+D.KIH+.004,BZ,.0],korb1:[-.10,BY+D.KIH+D.DOH+.006,BZ,.06],korb2:[-.075,BY+D.KIH+D.DOH+D.WH+.070,BZ+.005,-.16],tuch1:[-.10,BY+D.KIH+D.DOH+2*D.WH+.150,BZ,.10],tuch2:[-.085,BY+D.KIH+D.DOH+2*D.WH+.180,BZ,-.22]};
export const OBEN=RUHE.tuch2[1]+.02;               // Oberkante des fertigen Bergs
export const FOLGE=['sack','kiste','teller','dosen','korb1','korb2','tuch1','tuch2'];
export function berg(b,{bis='tuch2',still=false}={}){const n=FOLGE.indexOf(bis),I={},Z={};const da=k=>FOLGE.indexOf(k)<=n;const G=k=>{const g=new T.Group();b.s.add(g);I[k]=g;return g};
  if(da('sack'))D.sack(b,{eltern:G('sack')});if(da('kiste'))Z.kiste=D.holzkiste(b,{eltern:G('kiste')}).z;
  if(still)Z.kiste.visible=false;/* halb verdeckt: Zeichen aus */if(da('teller')){const g=G('teller');W.requisit(B=>{for(let i=0;i<7;i++)W.teller(B,{pos:[.004*sin(i*2),i*.0125,.003*cos(i*3)],r:.12,rand:i%2?'#3f6a86':'#c9563c'})})(b,{eltern:g})}
  if(da('dosen'))D.dosen(b,{eltern:G('dosen')});
  const so=(g,L)=>{const f=sockenFeld(b,L.length,g);f.setze(i=>{const [x,y,z,rx,ry,rz,s=1]=L[i];return{p:V(x,y,z),q:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),s}})};
  if(da('korb1')){D.korb(b,{eltern:G('korb1'),saat:1});so(I.korb1,[[-.10,D.WH+.002,.15,1.25,.2,0],[.13,D.WH+.055,.07,.35,2.2,0]])}
  if(da('korb2')){D.korb(b,{eltern:G('korb2'),saat:4,farbe:'#d9c9b2'});/* Zeichen steht bis zum Sturz hinten */so(I.korb2,[[.07,D.WH+.004,.152,1.2,-.35,0],[-.14,D.WH+.05,.05,.3,.8,0],[.17,D.WH+.05,-.02,.2,-1.5,0]])}
  if(da('tuch1'))ST.tuch(b,.36,.72,'#f4efe2',{streif:'#d96a4a',fall:.1,halb:.15,saat:1},G('tuch1'));
  if(da('tuch2'))ST.tuch(b,.32,.62,'#8fc0dd',{streif:'#ffffff',halb:.12,saat:4},G('tuch2'));
  // Neigung: jedes Teil dreht sich um den Fuß des Turms, oben mehr. ax = zur Seite (+ = nach links im Bild?), az = nach vorn
  const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
  const lage=(k,{ax=0,az=0}={})=>{const [x,y,z,ry]=RUHE[k],F=k==='sack'||k==='teller'||k==='kiste'?0:1,h=y-BY-D.KIH,s=F*(h/.9),A=ax*s*1.0,C=az*s;const p=V(x-(h*sin(A)*1.0)*F,y-F*h*(1-cos(A))-F*h*(1-cos(C)),z+F*h*sin(C)),Q=new T.Quaternion().setFromEuler(new T.Euler(C,ry,A,'XZY'));return[p,Q]};
  const setze=(o={})=>{for(const k of FOLGE.slice(0,n+1)){if(o.frei?.includes(k))continue;const [p,Q]=lage(k,o);I[k].position.copy(p);I[k].quaternion.copy(Q);I[k].visible=!(o.ohne?.includes(k))}};setze();return{I,Z,setze,lage}}

// Bruder und Schwester, Augensteuerung, Griffe
import {T,V,kf,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';
import {Mensch,registriereGesicht} from 'mensch';
export const PI=Math.PI,sin=Math.sin,cos=Math.cos,s1=(t,a,b)=>stufe(a,b,t);
registriereGesicht('Bruder48',{'eyes/eye-scale':.55,'eyes/eye-height2':.25,'head/head-round':.25,'nose/nose-point':.45,'nose/nose-scale-horiz':-.1,'nose/nose-scale-vert':-.15,'mouth/mouth-scale-horiz':.18,'mouth/mouth-angles':.3,'cheek/cheek-volume':.15,'chin/chin-width':-.15,'ears/ear-wing':.35,'eyebrows/eyebrows-angle':.2,'mouth/mouth-dimples':.4,'forehead/forehead-scale-vert':-.35});
registriereGesicht('Schwester48',{'eyes/eye-scale':.45,'eyes/eye-height2':.2,'head/head-oval':.35,'nose/nose-point':.5,'nose/nose-scale-horiz':-.2,'nose/nose-scale-vert':-.1,'mouth/mouth-scale-horiz':.25,'mouth/mouth-angles':.4,'mouth/mouth-lowerlip-volume':.15,'cheek/cheek-volume':.05,'chin/chin-width':-.3,'eyebrows/eyebrows-angle':.15,'mouth/mouth-dimples':.5,'cheek/cheek-bones':.2,'forehead/forehead-scale-vert':-.25});
export const junge=(o={})=>new Mensch({gesicht:'Bruder48',alter:10,haut:'hell',haar:'strubbel',haarfarbe:'#8a5c30',auge:'#3f8fa8',sommersprossen:.16,gewicht:.35,groesse:1.38,barfuss:true,teile:[{schnitt:'schlafhose',farbe:'#2f7f86',muster:'streifen',farbe2:'#e9dfc4'},{schnitt:'schlafhemd',farbe:'#2f7f86',muster:'streifen',farbe2:'#e9dfc4'}],...o});
export const schwester=(o={})=>zopfende(new Mensch({gesicht:'Schwester48',alter:13,frau:true,haut:'hell',haar:'zoepfe',haarfarbe:'#7d5129',auge:'#4d8f5f',sommersprossen:.25,gewicht:.32,groesse:1.52,gummi:'#d9463c',barfuss:true,teile:[{schnitt:'schlafhose',farbe:'#e0a048',farbe2:'#fff2d2'},{schnitt:'schlafhemd',farbe:'#e0a048',farbe2:'#fff2d2'}],...o}));
// Die unteren Zopfenden hängen an der Brust (nicht am Kopf): Gummis dort mitführen
function zopfende(m){const S=m.skelett,i=n=>S.bones.indexOf(m.k[n]),B=m.k.brust;m.kopf.updateMatrix();const Rk=S.boneInverses[i('kopf')].clone().invert().multiply(m.kopf.matrix),Rb=S.boneInverses[i('brust')],P=m.teile.haar.geometry.attributes.position.array;
  for(const g of m.kopf.children.filter(x=>x.name==='haargummi'&&x.position.y<-.2)){g.updateMatrix();const M=Rk.clone().multiply(g.matrix),z=V().setFromMatrixPosition(M),q=new T.Quaternion(),sk=V();M.decompose(V(),q,sk);
    // Mitte und Achse des Zopfes an dieser Stelle aus den echten Haarpunkten
    const mitte=(y,h)=>{const c=V();let n=0;for(let k=0;k<P.length;k+=3)if(Math.abs(P[k+1]-y)<h&&Math.abs(P[k]-z.x)<.045&&Math.abs(P[k+2]-z.z)<.05){c.x+=P[k];c.y+=P[k+1];c.z+=P[k+2];n++}return n?c.multiplyScalar(1/n):null};
    const a=mitte(z.y+.012,.006)||z,b=mitte(z.y-.002,.006)||z,ax=a.clone().sub(b);if(ax.length()>.004)q.setFromUnitVectors(V(0,0,1),ax.normalize());
    M.compose(a.clone().add(b).multiplyScalar(.5),q,sk.multiplyScalar(1.08));B.add(g);Rb.clone().multiply(M).decompose(g.position,g.quaternion,g.scale)}return m}
// ---------- Stand vor dem Spiegel: Augenmitte liegt genau auf `auge` (Welt), Füße stehen fest bei fuss=[x,z]
export const augen=m=>{m.updateMatrixWorld(true);return m.augen[0].getWorldPosition(V()).add(m.augen[1].getWorldPosition(V())).multiplyScalar(.5)};
export function stell(m,auge,{beugen=.3,drehen=0,neigen=0,atem=0,kopf=[0,0,0],fuss=[0,.56],breit=.10,ry=PI,becken=[0,0,0],tief=.01,frei=false}={}){m.rotation.y=ry;let T0=tief;m.position.y=0;for(let i=0;i<3;i++){m.pose({beugen,drehen,neigen,atem,kopf,becken,tief:T0});const p=augen(m);m.position.x+=auge.x-p.x;m.position.z+=auge.z-p.z;T0=clamp(T0+(p.y-auge.y),-.004,.30)}
  m.pose({beugen,drehen,neigen,atem,kopf,becken,tief:T0});m.updateMatrixWorld(true);const c=cos(ry),s=sin(ry);if(!frei)for(const [n,k] of [['l',1],['r',-1]])m.fuss(n,V(fuss[0]+k*breit*c,0,fuss[1]-k*breit*s),{knie:m._r_(k*.14,.05,1),drehung:.16});return T0}
// ---------- Augen. fest(): stehen im Kopf still (alles, was man im Spiegel sieht). sprung(): schnelle Sprünge, beide Augen gleich
export const fest=(m,x=0,y=0)=>{m._blick=[x,y];m._dreck=true};
// Folge [[Zeit, x, y], …]: zwischen den Zeiten steht das Auge, der Sprung selbst dauert .045 s mit kleinem Überschwinger
export const lage=(t,F)=>{let a=[F[0][1],F[0][2]||0];for(let i=1;i<F.length;i++){const u=(t-F[i][0])/.045;if(u<=0)break;const e=u>=1?1+.10*Math.exp(-(u-1)*2.6)*cos((u-1)*2.2):u*u*(3-2*u);a=[lerp(F[i-1][1],F[i][1],Math.min(e,1.1)),lerp(F[i-1][2]||0,F[i][2]||0,Math.min(1,e))]}return a};
export const sprung=(m,t,F)=>{const [x,y]=lage(t,F);m._blick=[x,y];m._dreck=true;return[x,y]};
// ---------- Griffe (aus Film 46)
export function kneif(m,n,ziel,op,w={}){const z=ziel.clone(),h=z.clone(),{f=.85,...r}=w;const setz=()=>{m.hand(n,h,op);m.finger(n,f,{zei:.62,mit:.75,dau:.55,...r})};setz();for(let i=0;i<3;i++){m.updateMatrixWorld(true);const a=m.k['zei3_'+n].getWorldPosition(V()),b=m.k['dau3_'+n].getWorldPosition(V());h.add(z.clone().sub(a.add(b).multiplyScalar(.5)));setz()}return h}
export function punktHand(m,n,ziel,op,fi,A=.075,B=.03,C=0){const h=ziel.clone();for(let i=0;i<4;i++){m.hand(n,h,op);m.finger(n,...fi);m.updateMatrixWorld(true);if(i<3)h.add(ziel.clone().sub(m.handpunkt(n,A,B,C)))}return h}
// Hand liegt am Beckenrand/Plattenrand (vordere Kante z=.375, y=.765): Handfläche auf der Kante, Finger nach vorn unten gekrümmt
export function randhand(m,n,x,{z=.345,y=.768,heb=0}={}){const s=n==='l'?1:-1;punktHand(m,n,V(x,y+.010+heb,z),{finger:V(-s*.0+(x>0?-.12:.12),-.10,-1),flaeche:V(0,-1,0),ellbogen:m._r_(s*.9,-.2,-.9)},[.16,{dau:.25,spreiz:.25}],.075,.012)}

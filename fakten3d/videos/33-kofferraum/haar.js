// Eigene Frisur der Frau: volles, locker gescheiteltes Haar, das seitlich im Nacken in einen Flechtzopf über die Schulter läuft
import {STILE} from '../../engine/haare.js';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const F=STILE.flechtzopf,L=STILE.seitlang,[OBEN,NAHT]=L.lagen;
const Z=[.045,-.075,-.095]; // hier läuft das Haar zusammen
STILE.kofferraumzopf={...L,ansatz:{...L.ansatz,stirn:-.24,ecken:-.22},
 lagen:[{...OBEN,vol:.026,rand:.05,randWeich:0,welle:undefined,n:Math.round((OBEN.n||800)*1.2),streuung:.06,buendel:.28,
  lang:r=>{const d=Math.hypot(r.p[0]-Z[0],r.p[1]-Z[1],r.p[2]-Z[2]);return d*(1+.42*ss(.10,.24,d))*1.10},
  kamm:(p,t,r)=>{const a=OBEN.kamm(p,t,r),n=Math.hypot(...a)||1,q=[Z[0]-p[0],Z[1]-p[1],Z[2]-p[2]],m=Math.hypot(...q)||1,w=ss(.03,-.06,p[1]);return[0,1,2].map(i=>a[i]/n*(1-w)+q[i]/m*w*1.5)}},{...NAHT,nur:(p,r)=>NAHT.nur(p,r)&&p[2]<.050}],
 extra:F.extra,hut:undefined};

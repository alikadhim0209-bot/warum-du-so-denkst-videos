// Frisuren des Films 101. Grundlage: voller Bob mit tiefem Ansatz und luftigem Pony, ohne sichtbaren Scheitel. Baut auf den Lagen der Engine auf.
import {STILE} from '/engine/haare.js';
const sg=x=>x<0?-1:1,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mi=(a,b,t)=>a+(b-a)*t;
const [LANGL,NAHTL]=STILE.lang.lagen,PONYL=STILE.langpony.lagen[2];
const ANS={stirn:-.34,ecken:-.24,kotelett:-.02};
const OHNE=p=>!(p[2]>.026&&p[1]>.060);
const voll=(x={})=>({...LANGL,n:1250,vol:r=>.034*ss(0,.035,Math.abs(r.p[0]))+.006,...x});
// ---- Feine Unterlage ohne die losen Einzelhaare der Engine (die ergeben einen Punktekranz um den Kopf)
const zz=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
const flaum=(q,x={})=>({...q,fest:1,n:4200,fen:.46,seg:2,rand:-.018,randWeich:.06,bis:.13,nur:null,schnitt:null,lang:r=>.014+.022*zz(r.i,41),vol:.0012,breite:[.0042,.7],anlegen:.92,haft:.6,buendel:0,streuung:.26,spalten:[7,4,7],welle:null,randFlach:0,tief:.8,tw:.4,ohr:undefined,v0:.35,rund:.1,schwer:.2,duenn:1,einzel:1,...x});
const unter=(q,n=2600,x={})=>({...q,fest:1,grund:1,gl:.85,n,seg:4,rand:-.004,randWeich:.06,schnitt:null,lang:r=>.030+.022*zz(r.i,41),vol:.0032,boden:.0016,breite:[.0095,.5],anlegen:.95,haft:.9,anstieg:.012,buendel:0,streuung:.10,spalten:[2,0,2,1],welle:null,randFlach:0,tief:.80,schicht:r=>.05+.5*zz(r.i,42),ohr:undefined,v0:.2,v1:1.12,tw:.3,rund:.12,rolle:.12,dreh:.1,schwer:.1,...x});
const FRANSE={...PONYL,seg:11,lang:.17,streuung:.07,buendel:.35,buendel_n:40,vol:.012};
// Mittelscheitel, luftiger Pony bis knapp über die Brauen, zu den Schläfen länger; Strähnen über den Wangen
const bobM=voll({nur:OHNE,n:1900,vol:r=>.030*ss(0,.035,Math.abs(r.p[0]))+.006,lang:.30,schnitt:p=>-.112,stufe:.016,abflach:.1,streuung:.08,kamm:(p,t,r)=>{const d=[...LANGL.kamm(p,t,r)],e=ss(.45,1,t);d[0]-=sg(p[0])*1.1*e*ss(0,-.06,p[1]);return d}});
const wange=(x={})=>({...FRANSE,n:2300,lang:.25,seg:14,breite:[.0105,.95],schnitt:p=>mi(-.108,-.072,ss(-.012,.042,p[2])),stufe:.020,vol:.012,haft:.55,streuung:.05,buendel:.15,kamm:(p,t)=>{const s=sg(p[0]);return[s*(.95*ss(.045,.080,p[1])+.10-.45*ss(.0,-.05,p[1])),-1,(.75*ss(.03,.085,p[1])+.10)*ss(-.02,.015,p[2])]},nur:p=>p[2]>-.030&&p[1]>.040&&Math.abs(p[0])>.050&&Math.abs(p[0])<.084,...x});
const luftig=(x={},teil=.006)=>({...FRANSE,n:2300,breite:[.0090,.95],buendel:.16,buendel_n:60,streuung:.07,tief:.74,schnitt:p=>mi(.034,-.020,ss(.026,.070,Math.abs(p[0]))**1.5),stufe:.016,kamm:(p,t,r)=>{const q=(r?r.p[0]:p[0])-teil,a=Math.abs(p[0]);return[Math.max(-1,Math.min(1,q/.022))*(.10+.72*ss(.012,.056,a))+(p[0]-(r?r.p[0]:0))*-.6*ss(.02,.0,a),-.55-.5*ss(.09,.06,p[1]),.9*ss(.03,.085,p[1])+.06]},lang:.26,seg:15,nur:p=>p[2]>mi(-.045,.018,ss(.012,.050,Math.abs(p[0])))&&p[1]>.058&&Math.abs(p[0])<.076,...x});
const grundPony=(x={})=>luftig({n:1050,breite:[.0135,.95],vol:.006,streuung:.03,buendel:.05,tief:.80,...x});

// Lisa: schulterlang, glatt, dichter gerader Pony mit weichem Ansatz
const S0=.158,lang=voll({nur:OHNE,n:2300,vol:r=>.020*ss(0,.035,Math.abs(r.p[0]))+.006,lang:.36,schnitt:p=>-S0,stufe:.003,abflach:.1,streuung:.008,buendel:.04,breite:[.0175,.99],seg:24,kamm:(p,t,r)=>{const d=[...LANGL.kamm(p,t,r)],e=ss(.62,1,t);d[0]-=sg(p[0])*.7*e*ss(-.06,-.12,p[1]);return d}});
const seiteL=(x={})=>wange({nur:p=>p[2]>-.040&&p[1]>.030&&Math.abs(p[0])>.058&&Math.abs(p[0])<.090&&p[2]<.050,kamm:(p,t)=>{const s=sg(p[0]);return[s*(.95*ss(.045,.080,p[1])+.30-.45*ss(-.02,-.08,p[1])),-1,(.45*ss(.03,.085,p[1])-.04)*ss(-.02,.015,p[2])]},lang:.31,schnitt:p=>mi(-S0,-.120,ss(-.012,.042,p[2])),seg:18,...x});
const pony=(x={})=>luftig({n:3000,streuung:.035,buendel:.10,vol:.010,schnitt:p=>.030-.006*ss(.030,.070,Math.abs(p[0])),stufe:.005,kamm:(p,t,r)=>{const a=Math.abs(p[0]);return[sg(p[0])*.16*ss(.02,.06,a)+(p[0]-(r?r.p[0]:0))*-.6*ss(.02,.0,a),-.55-.5*ss(.09,.06,p[1]),.9*ss(.03,.085,p[1])+.06]},...x},0);
const FEINES=[flaum(lang),unter(lang),unter(pony(),1900)];
STILE.lisa101={ansatz:ANS,ohneFlaum:1,mat:{glanz:.9},lagen:[lang,{...NAHTL,n:900,nur:p=>p[2]<-.030&&Math.abs(p[0])<.013&&p[1]>.045},seiteL({n:1900,breite:[.0200,.98],vol:.004,streuung:.01,buendel:.05}),seiteL({n:1700,breite:[.0170,.98],streuung:.015,buendel:.10,vol:.008}),pony({n:1300,breite:[.0135,.95],vol:.006,streuung:.02,buendel:.05,tief:.80}),pony(),...FEINES]};
// Tom: kurze Locken; unter der Mütze schauen sie seitlich und hinten heraus
STILE.tom101={...STILE.locken,ansatz:{...STILE.locken.ansatz,stirn:-.20,ecken:-.26,nacken:.24,kotelett:.10},lagen:STILE.locken.lagen.map(l=>({...l}))};STILE.tomhut101={...STILE.locken};
STILE.aukt101={...STILE.dutt,extra:undefined,mat:{glanz:.6}};
STILE.herr101={...STILE.rueck};

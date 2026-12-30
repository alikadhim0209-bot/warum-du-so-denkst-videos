// Mienen des Films 92. Ihre Gesichter vor dem Plopp (Name mit Z) haben immer geschlossene Lippen: nie jawOpen
import {registriereAusdruck} from 'mimik';const {sin,cos,abs,PI}=Math;
const RR={
// ER: vom riesigen Strahlen über Zweifel bis traurig
strahl:[{mouthSmile:.62,jawOpen:.17,mouthUpperUp:.46,mouthLowerDown:.10,cheekSquint:.62,eyeSquint:.16,browOuterUp:.50,browInnerUp:.40},{rot:.22,blinz:0}],
frage:[{mouthSmile:.60,jawOpen:.20,mouthUpperUp:.42,cheekSquint:.52,eyeSquint:.08,browOuterUp:.72,browInnerUp:.72},{rot:.22,blinz:0,leben:t=>({r:{jawOpen:.07*sin(t*11)},kopf:[0,0,0]})}],
stolz:[{mouthSmile:.62,jawOpen:.07,mouthUpperUp:.44,cheekSquint:.62,eyeSquint:.16,browOuterUp:.46,browInnerUp:.26},{rot:.2,blinz:.1}],
zwinkert:[{mouthSmile:.62,mouthSmileLeft:.10,jawOpen:.08,mouthUpperUp:.38,cheekSquint:.52,eyeBlinkLeft:1.0,cheekSquintLeft:.5,browOuterUpRight:.75,browDownLeft:.35},{rot:.2,blinz:0}],
starrt:[{mouthSmile:.64,jawOpen:.07,mouthUpperUp:.46,mouthLowerDown:.22,mouthStretch:.12,cheekSquint:.20,browOuterUp:.60,browInnerUp:.82,eyeWide:.40},{blinz:0,unruhe:.03}],
starr2:[{mouthSmile:.72,mouthUpperUp:.34,mouthLowerDown:.26,mouthStretch:.42,browInnerUp:1.05,browOuterUp:.40,eyeWide:.50},{blinz:0,unruhe:.05}],
schief:[{mouthSmileRight:.86,mouthSmileLeft:-.10,mouthFrownLeft:.62,mouthUpperUp:.16,mouthStretch:.20,browInnerUp:1.05,browOuterUp:.10,eyeWide:.34},{blinz:0,unruhe:.05}],
sackt:[{browInnerUp:1.15,browOuterUp:-.10,mouthFrown:.92,mouthShrugLower:.40,mouthStretch:.24,eyeWide:.18,jawOpen:.05},{blinz:0,unruhe:.05}],
zweifel:[{browInnerUp:1.05,browOuterUp:-.05,mouthFrown:.52,mouthPress:.12,mouthShrugLower:.34,eyeWide:.26},{blinz:0}],
traurig:[{browInnerUp:1.25,browOuterUp:-.45,mouthFrown:.95,mouthShrugLower:.85,eyeBlink:.26},{blinz:.15,rot:.1}],
traurig2:[{browInnerUp:1.30,browOuterUp:-.45,mouthFrown:.90,mouthShrugLower:1.05,eyeBlink:.40,mouthPucker:.12},{blinz:0,rot:.18,leben:t=>({r:{mouthShrugLower:.20*sin(t*33)},kopf:[0,0,0]})}],
hoffnung:[{browInnerUp:1.0,browOuterUp:.62,eyeWide:.30,mouthSmile:.52,cheekSquint:.25,jawOpen:.10,mouthUpperUp:.24},{blinz:0}],
schluck:[{browInnerUp:1.1,browOuterUp:.1,mouthPress:.50,mouthStretch:.36,mouthFrown:.42,eyeWide:.24},{blinz:0}],
kinn:[{jawOpen:1.0,browInnerUp:.92,browOuterUp:.95,eyeWide:.72,mouthFunnel:.12},{blinz:0,unruhe:.03}],
baff:[{jawOpen:.52,browInnerUp:.88,browOuterUp:.88,eyeWide:.64,mouthFunnel:.14},{blinz:0,unruhe:.03}],
aufgeregt:[{mouthSmile:.60,mouthStretch:.24,jawOpen:.07,mouthLowerDown:.18,mouthUpperUp:.22,cheekSquint:.25,browInnerUp:.92,browOuterUp:.52,eyeWide:.28},{blinz:.1,unruhe:.08,rot:.3}],
ertappt:[{mouthSmile:.66,mouthStretch:.56,mouthPress:.16,browInnerUp:1.1,browOuterUp:.34,eyeWide:.30},{blinz:0,rot:.8}],
lacht:[{mouthSmile:.68,jawOpen:.30,cheekSquint:.66,eyeSquint:.2,browOuterUp:.46,browInnerUp:.40,mouthUpperUp:.42},{rot:.25,blinz:0,leben:t=>({r:{jawOpen:.08*abs(sin(t*12))},kopf:[-.02+.02*abs(sin(t*12)),0,0]})}],
// SIE, Lippen zu
schreckz:[{browInnerUp:1.05,browOuterUp:1.0,eyeWide:.90,mouthPress:.16,mouthPucker:.16},{blinz:0,unruhe:.03}],
freudez:[{browInnerUp:.70,browOuterUp:.80,eyeWide:.34,mouthSmile:.60,mouthPress:.06,cheekSquint:.36},{blinz:0,rot:.35}],
strahlz:[{browInnerUp:.50,browOuterUp:.66,eyeWide:.20,mouthSmile:.64,mouthPress:.06,cheekSquint:.58,eyeSquint:.06},{blinz:0,rot:.4}],
notz:[{browInnerUp:1.15,browOuterUp:.45,eyeWide:.76,mouthPress:.25,mouthStretch:.26,mouthFrown:.12},{blinz:0,unruhe:.05}],
momentz:[{browInnerUp:.62,browOuterUp:.92,eyeWide:.76,mouthPress:.16,mouthPucker:.20},{blinz:0,unruhe:0}],
flehz:[{browInnerUp:1.20,browOuterUp:.25,eyeWide:.60,mouthPress:.14,mouthFrown:.20,mouthShrugLower:.12},{blinz:0,unruhe:.05}],
neinz:[{browInnerUp:1.15,browOuterUp:.60,eyeWide:.80,mouthPress:.20,mouthStretch:.22},{blinz:0,unruhe:0}],
niesz:[{eyeBlink:1.0,eyeSquint:.65,browDown:.70,browInnerUp:.55,noseSneer:.66,mouthPress:.60,mouthStretch:.42,cheekSquint:.55},{blinz:0,unruhe:0,rot:.18}],
bemerktz:[{browInnerUp:.42,browOuterUpLeft:1.0,browOuterUpRight:.35,eyeWide:.44,mouthPress:.42,mouthLeft:.40},{blinz:0}],
// SIE, nach dem Plopp
plopp:[{jawOpen:.70,mouthPucker:.12,browOuterUp:.86,browInnerUp:.62,eyeWide:.60},{blinz:0}],
ruft:[{jawOpen:.72,mouthSmile:.62,mouthUpperUp:.42,cheekSquint:.52,browOuterUp:.74,browInnerUp:.50,eyeWide:.18},{blinz:0,rot:.35}],
selig:[{mouthSmile:.64,jawOpen:.10,mouthUpperUp:.36,cheekSquint:.56,eyeSquint:.08,browOuterUp:.50,browInnerUp:.42},{blinz:.2,rot:.35}],
frech:[{mouthSmile:.78,mouthSmileRight:.26,mouthPress:.10,mouthDimple:.7,browOuterUpLeft:1.05,browOuterUpRight:.20,browDownRight:.30,cheekSquint:.26,eyeSquint:.08},{blinz:0,rot:.1}],
unschuld:[{mouthPucker:.70,mouthSmile:.30,browOuterUp:.80,browInnerUp:.66},{blinz:0,rot:.2}],
gerne:[{mouthSmile:.74,mouthPress:.20,browOuterUp:.50,browInnerUp:.36,cheekSquint:.26},{blinz:.4}],
// Nebenfiguren
froh:[{mouthSmile:.95,jawOpen:.14,mouthUpperUp:.26,cheekSquint:.36,browOuterUp:.52,browInnerUp:.36},{blinz:.4}],
jubel:[{mouthSmile:1.0,jawOpen:.46,cheekSquint:.46,browOuterUp:.70,browInnerUp:.46,mouthUpperUp:.38},{blinz:.1}],
lauscht:[{browInnerUp:.80,browOuterUp:.86,eyeWide:.60,mouthPress:.26,mouthPucker:.20},{blinz:0,unruhe:0}],
peinlich:[{mouthStretch:.82,mouthLowerDown:.36,jawOpen:.08,browInnerUp:1.1,browOuterUp:.24,eyeWide:.38,mouthFrown:.30},{blinz:0,unruhe:.06}],
entsetzt:[{browInnerUp:1.1,browOuterUp:.90,eyeWide:.90,jawOpen:.40,mouthStretch:.50,mouthFrown:.40},{blinz:0,unruhe:.04}],
mitleid:[{browInnerUp:1.15,browOuterUp:-.10,mouthFrown:.60,mouthPress:.24,mouthStretch:.24},{blinz:.1}],
geniesst:[{eyeBlink:.94,mouthSmile:.80,browInnerUp:.62,browOuterUp:.36,cheekSquint:.24},{blinz:0}],
pfeift:[{mouthPucker:1.0,mouthFunnel:.36,browOuterUp:.80,browInnerUp:.62},{blinz:0,rot:.1}],
staunt:[{jawOpen:.44,browInnerUp:.80,browOuterUp:.92,eyeWide:.62,mouthFunnel:.20},{blinz:0,unruhe:.03}],
angewidert:[{noseSneer:.86,browDown:.62,mouthFrown:.80,mouthUpperUp:.40,eyeSquint:.0,mouthLowerDown:.26,mouthStretch:.30},{blinz:0}],
horcht:[{browInnerUp:.50,browOuterUpLeft:.90,browDownRight:.40,mouthPucker:.40,mouthLeft:.36,eyeSquint:.06},{blinz:0}],
rufen:[{jawOpen:.60,mouthSmile:.30,browInnerUp:.90,browOuterUp:.60,eyeWide:.52,mouthStretch:.36},{blinz:0}]};
for(const n in RR){const [r,o]=RR[n];registriereAusdruck(n+'92',{r,rot:.06,blinz:.4,unruhe:.12,...o})}
export const mf=(m,t,l,o={kopf:false,lidschlag:false},v=3.45)=>m.mimikFolge(t+v,l.map(([a,n,...r],i)=>[i?a+v:0,n+'92',...r]),o);

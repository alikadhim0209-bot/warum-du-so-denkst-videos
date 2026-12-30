// Mienen des Films 92. Ihre Gesichter vor dem Plopp (Name mit Z) haben immer geschlossene Lippen: nie jawOpen
import {registriereAusdruck} from 'mimik';const {sin,cos,abs,PI}=Math;
const RR={
// ER: vom riesigen Strahlen über Zweifel bis traurig
strahl:[{mouthSmile:1.0,jawOpen:.30,mouthUpperUp:.42,mouthLowerDown:.10,cheekSquint:.40,browOuterUp:.80,browInnerUp:.52,eyeWide:.32,mouthDimple:.35},{rot:.14,blinz:0}],
frage:[{mouthSmile:1.0,jawOpen:.34,mouthUpperUp:.40,cheekSquint:.36,browOuterUp:.86,browInnerUp:.72,eyeWide:.36},{rot:.14,blinz:0,leben:t=>({r:{jawOpen:.12*sin(t*11)},kopf:[0,0,0]})}],
stolz:[{mouthSmile:1.0,jawOpen:.12,mouthUpperUp:.40,cheekSquint:.44,browOuterUp:.52,browInnerUp:.26,mouthDimple:.6},{rot:.12,blinz:.1}],
zwinkert:[{mouthSmile:1.0,mouthSmileLeft:.18,jawOpen:.14,mouthUpperUp:.36,cheekSquint:.45,eyeBlinkLeft:1.0,cheekSquintLeft:.5,browOuterUpRight:.75,browDownLeft:.35},{rot:.12,blinz:0}],
starrt:[{mouthSmile:1.0,jawOpen:.10,mouthUpperUp:.44,mouthLowerDown:.24,mouthStretch:.20,cheekSquint:.20,browOuterUp:.66,browInnerUp:.82,eyeWide:.46},{blinz:0,unruhe:.03}],
starr2:[{mouthSmile:.72,mouthUpperUp:.34,mouthLowerDown:.26,mouthStretch:.42,browInnerUp:1.05,browOuterUp:.40,eyeWide:.50},{blinz:0,unruhe:.05}],
schief:[{mouthSmileRight:.86,mouthSmileLeft:-.10,mouthFrownLeft:.62,mouthUpperUp:.16,mouthStretch:.20,browInnerUp:1.05,browOuterUp:.10,eyeWide:.34},{blinz:0,unruhe:.05}],
sackt:[{browInnerUp:1.15,browOuterUp:-.10,mouthFrown:.92,mouthShrugLower:.40,mouthStretch:.24,eyeWide:.18,jawOpen:.05},{blinz:0,unruhe:.05}],
zweifel:[{browInnerUp:1.05,browOuterUp:-.05,mouthFrown:.52,mouthPress:.12,mouthShrugLower:.34,eyeWide:.26},{blinz:0}],
traurig:[{browInnerUp:1.25,browOuterUp:-.45,mouthFrown:.95,mouthShrugLower:.85,eyeBlink:.26},{blinz:.15,rot:.1}],
traurig2:[{browInnerUp:1.30,browOuterUp:-.45,mouthFrown:.90,mouthShrugLower:1.05,eyeBlink:.40,mouthPucker:.12},{blinz:0,rot:.18,leben:t=>({r:{mouthShrugLower:.20*sin(t*33)},kopf:[0,0,0]})}],
hoffnung:[{browInnerUp:1.0,browOuterUp:.62,eyeWide:.40,mouthSmile:.72,jawOpen:.12,mouthUpperUp:.18},{blinz:0}],
schluck:[{browInnerUp:1.1,browOuterUp:.1,mouthPress:.50,mouthStretch:.36,mouthFrown:.42,eyeWide:.24},{blinz:0}],
kinn:[{jawOpen:1.0,browInnerUp:.92,browOuterUp:.95,eyeWide:.72,mouthFunnel:.12},{blinz:0,unruhe:.03}],
baff:[{jawOpen:.52,browInnerUp:.88,browOuterUp:.88,eyeWide:.64,mouthFunnel:.14},{blinz:0,unruhe:.03}],
aufgeregt:[{mouthSmile:.86,mouthStretch:.40,jawOpen:.08,mouthLowerDown:.22,browInnerUp:.92,browOuterUp:.52,eyeWide:.36},{blinz:.1,unruhe:.08,rot:.3}],
ertappt:[{mouthSmile:.66,mouthStretch:.56,mouthPress:.16,browInnerUp:1.1,browOuterUp:.34,eyeWide:.30},{blinz:0,rot:.8}],
lacht:[{mouthSmile:1.0,jawOpen:.40,cheekSquint:.52,browOuterUp:.56,browInnerUp:.40,mouthUpperUp:.38},{rot:.18,blinz:0,leben:t=>({r:{jawOpen:.10*abs(sin(t*12))},kopf:[-.02+.02*abs(sin(t*12)),0,0]})}],
// SIE, Lippen zu
schreckz:[{browInnerUp:1.05,browOuterUp:1.0,eyeWide:.90,mouthPress:.42,mouthStretch:.20},{blinz:0,unruhe:.03}],
freudez:[{browInnerUp:.75,browOuterUp:.86,eyeWide:.58,mouthSmile:1.05,mouthPress:.30,cheekSquint:.24,mouthDimple:1.0},{blinz:0,rot:.12}],
strahlz:[{browInnerUp:.55,browOuterUp:.72,eyeWide:.30,mouthSmile:1.10,mouthPress:.26,cheekSquint:.44,mouthDimple:1.1},{blinz:0,rot:.14}],
notz:[{browInnerUp:1.25,browOuterUp:.30,eyeWide:.76,mouthPress:.55,mouthStretch:.55,mouthFrown:.28},{blinz:0,unruhe:.05}],
momentz:[{browInnerUp:.62,browOuterUp:.92,eyeWide:.76,mouthPress:.50,mouthPucker:.24},{blinz:0,unruhe:0}],
flehz:[{browInnerUp:1.30,browOuterUp:-.05,eyeWide:.56,mouthPress:.42,mouthFrown:.40,mouthShrugLower:.25},{blinz:0,unruhe:.05}],
neinz:[{browInnerUp:1.10,browOuterUp:.66,eyeWide:.80,mouthPress:.50,mouthStretch:.42},{blinz:0,unruhe:0}],
niesz:[{eyeBlink:1.0,eyeSquint:.65,browDown:.70,browInnerUp:.55,noseSneer:.66,mouthPress:.60,mouthStretch:.42,cheekSquint:.55},{blinz:0,unruhe:0,rot:.18}],
bemerktz:[{browInnerUp:.42,browOuterUpLeft:1.0,browOuterUpRight:.35,eyeWide:.44,mouthPress:.42,mouthLeft:.40},{blinz:0}],
// SIE, nach dem Plopp
plopp:[{jawOpen:.86,mouthFunnel:.46,browOuterUp:.86,browInnerUp:.62,eyeWide:.60},{blinz:0}],
ruft:[{jawOpen:.96,mouthSmile:.86,mouthUpperUp:.42,cheekSquint:.44,browOuterUp:.80,browInnerUp:.50,eyeWide:.26},{blinz:0,rot:.12}],
selig:[{mouthSmile:1.05,jawOpen:.12,mouthUpperUp:.36,cheekSquint:.46,browOuterUp:.56,browInnerUp:.42},{blinz:.2,rot:.14}],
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

import {Mensch} from 'mensch';
// Fahrer der drei Wagen, die nicht anhalten
const FAHRER=[{gesicht:22,hut:{form:'hut',farbe:'#5b5348'},teile:[{schnitt:'schnuerstiefel',farbe:'#2a2420'},{schnitt:'stoffhose',farbe:'#3a3d42'},{schnitt:'hemdarbeit',farbe:'#e4e0d4',rein:true},{schnitt:'strickjacke',farbe:'#59636e'}]},
  {gesicht:8,teile:[{schnitt:'schnuerstiefel',farbe:'#2a2420'},{schnitt:'stoffhose',farbe:'#4a4238'},{schnitt:'hemdarbeit',farbe:'#c9b98e',rein:true},{schnitt:'strickjacke',farbe:'#7a3b2c'}]},
  {gesicht:26,hut:{form:'schiebermuetze',farbe:'#4a4a40'},teile:[{schnitt:'schnuerstiefel',farbe:'#2a2420'},{schnitt:'stoffhose',farbe:'#3c3a36'},{schnitt:'hemdarbeit',farbe:'#6f8496',rein:true}]}];
export const fahrer=(b,i)=>{const m=new Mensch(FAHRER[i]);b.add(m);return m};
export const vater=b=>{const m=new Mensch({gesicht:36,bart:'schnauz',haar:'scheitel',alter:38,haarfarbe:'#7a4526',teile:[{schnitt:'schnuerstiefel',farbe:'#3a2a1e'},{schnitt:'stoffhose',farbe:'#3c3a36'},{schnitt:'hemdarbeit',farbe:'#b9c4cc',rein:true},{schnitt:'strickjacke',farbe:'#5a4632'}]});b.add(m);return m};
export const junge=b=>{const m=new Mensch({gesicht:'Emil',teile:[{schnitt:'schnuerstiefel',farbe:'#4a3424'},{schnitt:'jeans',farbe:'#33465e'},{schnitt:'hemd',farbe:{farbe:'#c9412f',muster:'karo',farbe2:'#efe4cd'}}]});b.add(m);return m};

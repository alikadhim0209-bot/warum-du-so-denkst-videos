import {Mensch} from 'mensch';
export const vater=b=>{const m=new Mensch({gesicht:36,bart:'schnauz',haar:'scheitel',alter:38,haarfarbe:'#7a4526',teile:[{schnitt:'schnuerstiefel',farbe:'#3a2a1e'},{schnitt:'stoffhose',farbe:'#3c3a36'},{schnitt:'hemdarbeit',farbe:'#b9c4cc',rein:true},{schnitt:'strickjacke',farbe:'#5a4632'}]});b.add(m);return m};
export const junge=b=>{const m=new Mensch({gesicht:'Emil',teile:[{schnitt:'schnuerstiefel',farbe:'#4a3424'},{schnitt:'jeans',farbe:'#33465e'},{schnitt:'hemd',farbe:{farbe:'#c9412f',muster:'karo',farbe2:'#efe4cd'}}]});b.add(m);return m};

// Alle Personen dieses Films: eigene Gesichter (Formmischungen), nicht aus anderen Filmen
const ME=[.75,.1,.15],AF=[0,0,1],AS=[.05,.95,0],LA=[.6,.2,.2];
const G=(...a)=>Object.fromEntries(a.map(([k,w])=>[k,w]));
export const P={
 held:{gesicht:G(['head/head-oval',.35],['head/head-square',.12],['nose/nose-hump',.15],['nose/nose-scale-vert',.08],['nose/nose-scale-horiz',-.12],['chin/chin-prominent',.12],['cheek/cheek-bones',.3],['mouth/mouth-scale-horiz',.18],['eyes/eye-scale',.2],['ears/ear-wing',.12],['mouth/mouth-lowerlip-volume',.12]),alter:30,groesse:1.80,haut:'hell',haar:'strubbel',haarfarbe:'#4a3020',auge:'#4f7a8a',stoppel:.12,brauen:4,muskel:.55,gewicht:.46,
   teile:['socken',{schnitt:'jogginghose',farbe:'#8b929c'},{schnitt:'pullover',farbe:'#2f5d9a'}]},
 // Freunde / Party
 lena:{frau:true,gesicht:G(['head/head-oval',.3],['cheek/cheek-bones',.45],['nose/nose-point',.3],['nose/nose-scale-vert',.12],['chin/chin-width',-.25],['mouth/mouth-scale-horiz',.35],['eyes/eye-scale',.25],['mouth/mouth-lowerlip-volume',.25]),alter:29,groesse:1.70,haut:'rosig',haar:'wellen',haarfarbe:'#8a4a26',auge:'#5f8a5a',sommersprossen:.25,teile:['ballerinas',{schnitt:'jeans',farbe:'#2c3a52'},{schnitt:'pullover',farbe:'#1f7a55'}]},
 kwame:{gesicht:G(['head/head-oval',.4],['head/head-rectangular',.2],['cheek/cheek-bones',.35],['mouth/mouth-scale-horiz',.3],['chin/chin-prominent',.2],['eyes/eye-scale',.15]),alter:31,groesse:1.84,haut:'tiefbraun',herkunft:AF,haar:'kraus',haarfarbe:'#15100e',auge:'#3a2415',muskel:.68,teile:['sneaker',{schnitt:'jeans',farbe:'#39424f'},{schnitt:'pullover',farbe:'#e6dcc4'}]},
 aylin:{frau:true,gesicht:G(['head/head-diamond',.35],['nose/nose-hump',.3],['nose/nose-scale-vert',.2],['mouth/mouth-lowerlip-volume',.35],['mouth/mouth-upperlip-volume',.2],['eyes/eye-scale',.25],['chin/chin-width',-.2]),alter:33,groesse:1.66,haut:'oliv',herkunft:ME,haar:'schulter',haarfarbe:'#1d1411',auge:'#5a3b20',brauen:5,teile:['halbschuh',{schnitt:'stoffhose',farbe:'#23262e'},{schnitt:'bluse',farbe:'#b4344a'}]},
 jan:{gesicht:G(['head/head-square',.4],['head/head-fat',.25],['nose/nose-volume',.3],['chin/chin-width',.3],['cheek/cheek-volume',.25],['mouth/mouth-scale-horiz',.2]),alter:37,groesse:1.78,haut:'rosig',haar:'rueck',haarfarbe:'#b07a44',auge:'#6a93b0',bart:'kurz',gewicht:.66,bauch:.2,teile:['halbschuh',{schnitt:'jeans',farbe:'#2f3e55'},{schnitt:'hemd',farbe:{farbe:'#a43a2c',muster:'karo',farbe2:'#22283a'}}]},
 mei:{frau:true,gesicht:G(['head/head-round',.3],['cheek/cheek-volume',.2],['nose/nose-scale-vert',-.12],['chin/chin-width',-.35],['mouth/mouth-scale-horiz',.15]),alter:27,groesse:1.62,haut:'beige',herkunft:AS,haar:'bob',haarfarbe:'#17120f',auge:'#352216',teile:['sneaker',{schnitt:'jeans',farbe:'#4a5a70'},{schnitt:'tshirt',farbe:'#efeae0'},{schnitt:'strickjacke',farbe:'#d9a63a'}]},
 rosa:{frau:true,gesicht:G(['head/head-round',.35],['head/head-fat',.35],['cheek/cheek-volume',.35],['nose/nose-volume',.2],['mouth/mouth-scale-horiz',.25]),alter:58,groesse:1.64,haut:'hell',haar:'pixie',haarfarbe:'#8d857a',graue:.5,auge:'#5c7690',gewicht:.72,brille:'rund',teile:['halbschuh',{schnitt:'stoffhose',farbe:'#3a3d48'},{schnitt:'pullover',farbe:'#8a4a78'}]},
 // Forschung
 forscherin:{frau:true,gesicht:G(['head/head-rectangular',.3],['cheek/cheek-bones',.4],['nose/nose-scale-vert',.18],['nose/nose-hump',.12],['chin/chin-prominent',.15],['mouth/mouth-scale-horiz',.1]),alter:44,groesse:1.72,haut:'hell',haar:'bobpony',haarfarbe:'#5b3b26',auge:'#6d7a55',brille:'eckig',teile:['halbschuh',{schnitt:'stoffhose',farbe:'#2d3340'},{schnitt:'rolli',farbe:'#5d7f8f'},{schnitt:'laborkittel',farbe:'#f1f1ec'}]},
 proband:{gesicht:G(['head/head-triangular',.25],['head/head-oval',.2],['nose/nose-scale-vert',.25],['nose/nose-point',.2],['chin/chin-width',-.2],['ears/ear-wing',.35],['mouth/mouth-scale-horiz',.12],['eyes/eye-scale',.2]),alter:26,groesse:1.77,haut:'warm',herkunft:LA,haar:'locken',haarfarbe:'#2a1b13',auge:'#5a3a20',teile:['sneaker',{schnitt:'jeans',farbe:'#31405a'},{schnitt:'tshirt',farbe:'#c98b2e'}]},
 // Familie
 mama:{frau:true,gesicht:G(['head/head-oval',.4],['cheek/cheek-bones',.3],['nose/nose-scale-vert',.08],['mouth/mouth-scale-horiz',.25],['chin/chin-width',-.15],['eyes/eye-scale',.15]),alter:38,groesse:1.69,haut:'hell',haar:'seitlang',haarfarbe:'#5a3a24',auge:'#4f7a8a',teile:['ballerinas',{schnitt:'jeans',farbe:'#50627a'},{schnitt:'bluse',farbe:'#7f9fbe'}]},
 kind:{gesicht:G(['head/head-round',.35],['cheek/cheek-volume',.3],['nose/nose-scale-vert',-.1],['ears/ear-wing',.25],['eyes/eye-scale',.15]),alter:8,groesse:1.30,haut:'hell',haar:'strubbel',haarfarbe:'#5a3a24',auge:'#4f7a8a',sommersprossen:.15,teile:['socken',{schnitt:'jeans',farbe:'#4a6484'},{schnitt:'pullover',farbe:'#e0a02a'}]},
 opa:{gesicht:G(['head/head-square',.2],['nose/nose-volume',.45],['nose/nose-scale-vert',.25],['ears/ear-scale',.4],['cheek/cheek-volume',-.15]),alter:74,groesse:1.74,haut:'rosig',haar:'geheimrat',haarfarbe:'#dcd8d0',auge:'#6a8aa5',bart:'voll',gewicht:.6,teile:['halbschuh',{schnitt:'stoffhose',farbe:'#4a443c'},{schnitt:'hemd',farbe:'#d9d3c3',rein:true},{schnitt:'weste',farbe:'#4f6a48'}]},
 maedchen:{frau:true,gesicht:G(['head/head-round',.4],['cheek/cheek-volume',.35],['nose/nose-scale-horiz',-.1],['mouth/mouth-scale-horiz',.1]),alter:7,groesse:1.22,haut:'rosig',haar:'zoepfe',haarfarbe:'#d2aa66',auge:'#5b8fb0',teile:['sneaker',{schnitt:'leggings',farbe:'#4a5f86'},{schnitt:'pullover',farbe:'#e07a3a'}]},
 aylinX:null,
};
delete P.aylinX;
const mit=(q,x)=>({...q,...x});
const winter=(q,j,m,s2)=>mit(q,{teile:undefined,outfit:'winter',farben:{jacke:j,hose:'#2b3140',schuhe:'#3a2f28',muetze:m,schal:s2,handschuhe:'#2a2d33'}});
P.heldParty=mit(P.held,{teile:['sneaker',{schnitt:'jeans',farbe:'#2b3548'},{schnitt:'pullover',farbe:'#2f5d9a'}]});
P.heldW=winter(P.held,'#2c4a78','#8b929c','#d9a63a');
P.lenaW=winter(P.lena,'#1f7a55','#efe6d6','#c9553f');
P.kwameW=winter(P.kwame,'#8a5a2c','#2b3140','#e6dcc4');
P.janW=winter(P.jan,'#a43a2c','#39424f','#39424f');
P.meiW=winter(P.mei,'#d9a63a','#7a3b52','#7a3b52');
P.probandW=winter(P.proband,'#4b5a66','#6a4a3a','#8b929c');
P.beraterin={frau:true,gesicht:G(['head/head-oval',.25],['head/head-round',.2],['cheek/cheek-bones',.2],['nose/nose-volume',.15],['mouth/mouth-scale-horiz',.2],['mouth/mouth-lowerlip-volume',.2]),alter:52,groesse:1.68,haut:'braun',herkunft:AF,haar:'kraus',haarfarbe:'#2b211d',graue:.35,auge:'#3d2718',brille:'rund',teile:['halbschuh',{schnitt:'stoffhose',farbe:'#3b4250'},{schnitt:'bluse',farbe:'#7fa39a'}]};

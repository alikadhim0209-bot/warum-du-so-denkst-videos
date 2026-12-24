// Fertige Zusammenstellungen: outfit:'name', Farben über farben:{rolle:'#hex' | {farbe,gewebe,muster,...}}.
// Jedes Outfit: {r:{rolle:Vorgabefarbe}, t:(c,o)=>[Teile von innen nach außen], hut?, brille?, kopfhoerer?}
// Bilder und Rollen: ../KATALOG_KLEIDUNG.md
const dunkler=(h,f=.72)=>{const n=parseInt(String(h).slice(1),16);if(!/^#[0-9a-f]{6}$/i.test(h))return h;return'#'+[n>>16,n>>8&255,n&255].map(x=>Math.round(Math.min(255,x*f)).toString(16).padStart(2,'0')).join('')};
const blau=h=>{const n=parseInt(String(h).slice(1),16),r=n>>16,b=n&255;return b>r+14&&b<190};
const KN={farbe:'#e9e6dc',gewebe:'knopf'},DK={farbe:'#1d1b1a',gewebe:'knopf'},ME={farbe:'#b9bcc2',gewebe:'metall'},MG={farbe:'#b08d57',gewebe:'metall'},FU={farbe:'#2a2a2e',gewebe:'seide'};
// ======================================================================= Grundstoffe je Schnitt: f = Farbe (0), z = Zweitfarbe
export const STOFFE={
 tshirt:(f,z)=>({0:{farbe:f,gewebe:'jersey'},1:{farbe:z||dunkler(f,.9),gewebe:'rippe'}}),tanktop:(f,z)=>({0:{farbe:f,gewebe:'jersey'},1:{farbe:z||dunkler(f,.88),gewebe:'rippe'}}),
 polo:(f,z)=>({0:{farbe:f,gewebe:'feinstrick'},1:{farbe:z||f,gewebe:'rippe'},3:KN}),pullover:(f,z)=>({0:{farbe:f,gewebe:'strick'},1:{farbe:z||f,gewebe:'rippe'}}),rolli:(f,z)=>({0:{farbe:f,gewebe:'feinstrick'},1:{farbe:z||f,gewebe:'rippe'}}),
 hoodie:(f,z)=>({0:{farbe:f,gewebe:'fleece',relief:.5},1:{farbe:z||dunkler(f,.93),gewebe:'rippe'},2:{farbe:z||'#e8e4da',gewebe:'jersey'},4:ME}),strickjacke:(f,z)=>({0:{farbe:f,gewebe:'strick'},1:{farbe:z||f,gewebe:'rippe'},3:DK}),
 sakko:(f,z)=>({0:{farbe:f,gewebe:'tuch'},1:{farbe:z||f,gewebe:'tuch'},2:FU,3:DK}),zweireiher:(f,z)=>({0:{farbe:f,gewebe:'tuch'},1:{farbe:f,gewebe:'tuch'},2:{farbe:z||'#c8a24a',gewebe:'seide'},3:{farbe:'#c8a24a',gewebe:'metall'}}),gehrock:(f,z)=>({0:{farbe:f,gewebe:'wolle',relief:.5},1:{farbe:z||f,gewebe:'seide'},2:FU,3:DK}),
 mantel:(f,z)=>({0:{farbe:f,gewebe:'wolle'},1:{farbe:z||f,gewebe:'wolle'},2:FU,3:DK}),weste:(f,z)=>({0:{farbe:f,gewebe:'tuch'},1:{farbe:z||f,gewebe:'tuch'},2:FU,3:DK}),
 jacke:(f,z)=>({0:{farbe:f,gewebe:'nylon'},1:{farbe:z||dunkler(f,.8),gewebe:'rippe'},4:ME}),parka:(f,z)=>({0:{farbe:f,gewebe:'baumwolle',naht:1},1:{farbe:z||f,gewebe:'baumwolle'},2:{farbe:'#4c3f33',gewebe:'fleece'},3:DK,4:ME}),daunenjacke:(f,z)=>({0:{farbe:f,gewebe:'nylon'},1:{farbe:z||dunkler(f,.8),gewebe:'rippe'},4:ME}),
 arbeitsjacke:(f,z)=>({0:{farbe:f,gewebe:'baumwolle',naht:2},1:{farbe:z||f,gewebe:'baumwolle',naht:1},3:DK,4:ME}),laborkittel:(f,z)=>({0:{farbe:f,gewebe:'baumwolle',naht:1},1:{farbe:z||f,gewebe:'baumwolle'},3:KN}),
 warnweste:(f,z)=>({0:{farbe:f,gewebe:'nylon'},1:{farbe:z||dunkler(f,.8),gewebe:'nylon'},2:{farbe:'#2b2d30',gewebe:'nylon'},4:ME,5:{farbe:'#d5d8dc',gewebe:'reflex'}}),
 jeans:(f,z)=>({0:{farbe:f,gewebe:'denim',naht:2,saum:.012,steppfarbe:z||'#b98a4a',verwaschen:.35},4:MG,6:{farbe:'#7a5232',gewebe:'leder'}}),schlaghose:(f,z)=>({0:{farbe:f,gewebe:'denim',naht:2,saum:.012,steppfarbe:z||'#b98a4a',verwaschen:.12},4:MG}),
 shorts:(f,z)=>({0:{farbe:f,gewebe:'baumwolle',naht:2,saum:.014},4:MG,3:DK}),stoffhose:(f,z)=>({0:{farbe:f,gewebe:'tuch'},3:DK}),arbeitshose:(f,z)=>({0:{farbe:f,gewebe:'baumwolle',naht:2},1:{farbe:z||'#24262b',gewebe:'nylon',naht:1},4:ME}),
 jogginghose:(f,z)=>({0:{farbe:f,gewebe:'jersey'},1:{farbe:z||dunkler(f,.92),gewebe:'rippe'},2:{farbe:'#e8e4da',gewebe:'jersey'}}),badehose:(f,z)=>({0:{farbe:f,gewebe:'nylon'},1:{farbe:z||f,gewebe:'nylon'},2:{farbe:z||'#f1efe8',gewebe:'jersey'}}),
 schlafhose:(f,z)=>({0:{farbe:f,gewebe:'baumwolle'},2:{farbe:z||dunkler(f,.7),gewebe:'jersey'}}),schlafhemd:(f,z)=>({0:{farbe:f,gewebe:'baumwolle'},1:{farbe:z||f,gewebe:'baumwolle'},3:KN}),latzhose:(f,z)=>({0:{farbe:f,gewebe:'denim',naht:2,steppfarbe:z||dunkler(f,1.5),verwaschen:.12},1:{farbe:z||dunkler(f,.75),gewebe:'nylon',naht:1},4:MG}),
 leggings:(f,z)=>({0:{farbe:f,gewebe:'nylon',relief:.3,rau:.7},1:{farbe:z||f,gewebe:'nylon',relief:.3}}),strumpfhose:(f,z)=>({0:{farbe:f,gewebe:'jersey',relief:.3,rau:.6}}),socken:(f,z)=>({0:{farbe:f,gewebe:'feinstrick'},1:{farbe:z||f,gewebe:'rippe'}}),kniestruempfe:(f,z)=>({0:{farbe:f,gewebe:'feinstrick'},1:{farbe:z||f,gewebe:'rippe'}}),
 badeanzug:(f,z)=>({0:{farbe:f,gewebe:'nylon',relief:.4,rau:.68},1:{farbe:z||dunkler(f,.75),gewebe:'nylon'}}),rock:(f,z)=>({0:{farbe:f,gewebe:'tuch'},1:{farbe:z||f,gewebe:'tuch'}}),minirock:(f,z)=>({0:{farbe:f,gewebe:'cord',naht:1},1:{farbe:z||f,gewebe:'cord'},3:MG}),langrock:(f,z)=>({0:{farbe:f,gewebe:'wolle',relief:.5},1:{farbe:z||f,gewebe:'wolle'}}),
 kleid:(f,z)=>({0:{farbe:f,gewebe:'baumwolle',relief:.5},1:{farbe:z||f,gewebe:'baumwolle'}}),abendkleid:(f,z)=>({0:{farbe:f,gewebe:'seide'},1:{farbe:z||f,gewebe:'seide'}}),kittelschuerze:(f,z)=>({0:{farbe:f,gewebe:'nylon',muster:'blumen',farbe2:'#f2e6d0'},1:{farbe:z||dunkler(f,.7),gewebe:'nylon'},3:KN}),
 guertel:(f,z)=>({0:{farbe:f,gewebe:'leder'},4:{farbe:z||'#b9bcc2',gewebe:'metall'},6:{farbe:f,gewebe:'leder'}}),hosentraeger:(f,z)=>({0:{farbe:f,gewebe:'nylon'},4:{farbe:z||'#b9bcc2',gewebe:'metall'}}),krawatte:(f,z)=>({0:{farbe:f,gewebe:'seide',relief:.5,rau:.5,...(z?{muster:'streifen',farbe2:z}:{})}}),fliege:f=>({0:{farbe:f,gewebe:'seide',relief:.5,rau:.5}}),halstuch:(f,z)=>({0:{farbe:f,gewebe:'seide',relief:.5,rau:.5,...(z?{muster:'punkte',farbe2:z}:{})}}),
 schal:(f,z)=>({0:{farbe:f,gewebe:'strick'},1:{farbe:z||f,gewebe:'strick'}}),uhr:(f,z)=>({0:{farbe:f,gewebe:'leder'},6:{farbe:f,gewebe:'leder'},1:{farbe:z||'#f3f1ea',gewebe:'glatt',rau:.3},2:{farbe:'#15161a',gewebe:'glatt'},4:{farbe:'#c9ccd2',gewebe:'metall'}}),handschuhe:(f,z)=>({0:{farbe:f,gewebe:'strick'},1:{farbe:z||f,gewebe:'rippe'}}),arbeitshandschuhe:(f,z)=>({0:{farbe:f,gewebe:'leder',rau:.75,relief:1.2},1:{farbe:z||dunkler(f,.6),gewebe:'rippe'}}),
 rucksack:(f,z)=>({0:{farbe:f,gewebe:'nylon',relief:1.4},1:{farbe:z||dunkler(f,.75),gewebe:'nylon',relief:1.4},2:{farbe:'#1d1f24',gewebe:'nylon'},4:{farbe:'#2a2c31',gewebe:'gummi'}}),
 // Schuhe: 0 Schaft, 1 Kappe/Ferse, 2 Zunge/Futter, 3 Schnürsenkel, 4 Ösen, 5 Zwischensohle/Rahmen, 7 Laufsohle
 sneaker:(f,z)=>({0:{farbe:f,gewebe:'baumwolle',naht:1},1:{farbe:f,gewebe:'leder',rau:.6},2:{farbe:dunkler(f,.9),gewebe:'jersey'},3:{farbe:'#f0eee8',gewebe:'rippe'},4:ME,5:{farbe:z||'#f1efe9',gewebe:'gummi',relief:.4},7:{farbe:dunkler(z||'#8c8a85',.75),gewebe:'sohle'}}),
 halbschuh:(f,z)=>leder(f,z,.30),stiefel:(f,z)=>leder(f,z,.40),schnuerstiefel:(f,z)=>leder(f,z,.36),gummistiefel:(f,z)=>({0:{farbe:f,gewebe:'gummi',rau:.32},1:{farbe:f,gewebe:'gummi',rau:.32},2:{farbe:'#d8d0bc',gewebe:'jersey'},5:{farbe:z||'#c9b98c',gewebe:'gummi'},7:{farbe:z||'#c9b98c',gewebe:'sohle'}}),
 sandalen:(f,z)=>({0:{farbe:f,gewebe:'leder',naht:1},2:{farbe:'#b08a5e',gewebe:'leder',rau:.7},4:MG,5:{farbe:z||'#8a6a45',gewebe:'leder',rau:.8},7:{farbe:'#2a2420',gewebe:'sohle'}}),badelatschen:(f,z)=>({0:{farbe:f,gewebe:'gummi'},2:{farbe:z||f,gewebe:'gummi'},5:{farbe:z||f,gewebe:'gummi'},7:{farbe:z||f,gewebe:'sohle'}}),ballerinas:(f,z)=>({0:{farbe:f,gewebe:'leder',rau:.36},1:{farbe:f,gewebe:'leder',rau:.36},2:{farbe:'#c9a988',gewebe:'leder'},7:{farbe:z||'#2a2420',gewebe:'sohle'}})};
const leder=(f,z,rau)=>({0:{farbe:f,gewebe:'leder',rau,naht:2},1:{farbe:f,gewebe:'leder',rau:rau*.85,naht:2},2:{farbe:dunkler(f,.8),gewebe:'leder',rau:.6},3:{farbe:dunkler(f,.45),gewebe:'rippe'},4:MG,5:{farbe:z||dunkler(f,.62),gewebe:'leder',rau:.6},7:{farbe:z?dunkler(z,.7):'#1a1614',gewebe:'sohle'}});
for(const n of ['hemd','hemdkurz','hemdzu','hemdarbeit','hemdstehkragen','bluse'])STOFFE[n]=(f,z)=>({0:{farbe:f,gewebe:n==='hemdarbeit'?'baumwolle':n==='bluse'?'seide':'hemdstoff',naht:1,relief:n==='bluse'?.3:1},1:{farbe:z||f,gewebe:'hemdstoff',naht:1},3:KN});
export const SCHUHNAMEN=['sneaker','halbschuh','stiefel','schnuerstiefel','gummistiefel','sandalen','badelatschen','ballerinas'];
// ======================================================================= Outfits
const T=(schnitt,c,x={})=>({schnitt,farbe:c,...x}),REIN={rein:true};
const S=(m,w)=>o=>o.frau?w:m;
export const OUTFITS={
 // ---- Alltag heute
 alltag:{r:{oben:'#c8553d',hose:'#3d5674',schuhe:'#e9e6e0'},t:c=>[T('sneaker',c.schuhe),T('jeans',c.hose),T('tshirt',c.oben)]},
 hemd:{r:{hemd:'#7fa3c7',hose:'#3a4a60',schuhe:'#6b4a32',guertel:'#5a3a24'},t:c=>[T('halbschuh',c.schuhe),T('hemd',c.hemd,REIN),T('jeans',c.hose),T('guertel',c.guertel)]},
 holzfaeller:{r:{hemd:{farbe:'#a8322a',muster:'karo',farbe2:'#1c2130'},shirt:'#e6e2d8',hose:'#33465e',schuhe:'#7a5534'},t:c=>[T('schnuerstiefel',c.schuhe),T('jeans',c.hose),T('hemd',c.hemd)]},
 hoodie:{r:{oben:'#4f6f64',hose:'#2e3440',schuhe:'#e9e6e0'},t:c=>[T('sneaker',c.schuhe),T('jeans',c.hose),T('hoodie',c.oben)]},
 pullover:{r:{oben:'#7a2f3a',hose:'#46505f',schuhe:'#5b3d28'},t:c=>[T('halbschuh',c.schuhe),T('jeans',c.hose),T('pullover',c.oben)]},
 rolli:{r:{oben:'#22252c',hose:'#4a4f58',schuhe:'#1d1a19'},t:c=>[T('halbschuh',c.schuhe),T('rolli',c.oben,REIN),T('stoffhose',c.hose)]},
 polo:{r:{oben:'#2f6f5b',hose:'#b8a583',schuhe:'#6b4a32'},t:c=>[T('halbschuh',c.schuhe),T('stoffhose',c.hose),T('polo',c.oben)]},
 bluse:{r:{oben:'#e9d9cf',hose:'#2c3648',schuhe:'#2a2224'},t:c=>[T('ballerinas',c.schuhe),T('bluse',c.oben,REIN),T('stoffhose',c.hose)]},
 strickjacke:{r:{jacke:'#8a7355',hemd:'#e6e2d6',hose:'#4b4a4d',schuhe:'#5b3d28'},t:c=>[T('halbschuh',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.hose),T('strickjacke',c.jacke)]},
 jacke:{r:{jacke:'#35506b',shirt:'#e8e6e0',hose:'#2f3947',schuhe:'#e9e6e0'},t:c=>[T('sneaker',c.schuhe),T('jeans',c.hose),T('tshirt',c.shirt),T('jacke',c.jacke)]},
 sommer:{r:{oben:{farbe:'#e8c04a'},hose:'#c9b48c',schuhe:'#7a5534'},t:c=>[T('sandalen',c.schuhe),T('shorts',c.hose),T('tshirt',c.oben)]},
 urlaub:{r:{hemd:{farbe:'#1f7a86',muster:'blumen',farbe2:'#f3d9a4'},hose:'#e4dccb',schuhe:'#8a6238'},t:c=>[T('sandalen',c.schuhe),T('shorts',c.hose),T('hemdkurz',c.hemd)],hut:'strohhut'},
 kleid:{r:{kleid:{farbe:'#c33d52',muster:'punkte',farbe2:'#fbf3ea'},schuhe:'#a82f42'},t:c=>[T('ballerinas',c.schuhe),T('kleid',c.kleid)]},
 rock:{r:{oben:'#efe7da',rock:'#3f5d78',schuhe:'#2a2a30'},t:c=>[T('ballerinas',c.schuhe),T('bluse',c.oben,{rein:'rock'}),T('rock',c.rock)]},
 // ---- Büro, festlich
 anzug:{r:{anzug:'#2b3a55',hemd:'#eef1f5',krawatte:'#8a2430',schuhe:'#2a1d16',guertel:'#2a1d16'},t:c=>[T('halbschuh',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.anzug),T('krawatte',c.krawatte),T('sakko',c.anzug)]},
 anzug_weste:{r:{anzug:{farbe:'#4a4d55',muster:'nadelstreifen',farbe2:'#9aa0ab'},hemd:'#f1efe9',krawatte:'#253a63',schuhe:'#1d1614'},t:c=>[T('halbschuh',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.anzug),T('krawatte',c.krawatte),T('weste',c.anzug),T('sakko',c.anzug)]},
 sakko:{r:{sakko:'#6d7f74',hemd:'#f1efe9',hose:'#2f3947',schuhe:'#5b3d28'},t:c=>[T('halbschuh',c.schuhe),T('hemd',c.hemd,REIN),T('jeans',c.hose),T('sakko',c.sakko)]},
 kostuem:{r:{jacke:'#3b4a63',rock:'#3b4a63',bluse:'#f3ece2',schuhe:'#20242e'},t:c=>[T('strumpfhose','#b98f76'),T('ballerinas',c.schuhe),T('bluse',c.bluse,{rein:'rock'}),T('rock',c.rock),T('sakko',c.jacke)]},
 smoking:{r:{anzug:'#131418',hemd:'#f6f5f1',fliege:'#0d0d10',schuhe:'#0f0e10'},t:c=>[T('halbschuh',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.anzug),T('fliege',c.fliege),T('sakko',c.anzug)]},
 abendkleid:{r:{kleid:'#1d4f57',schuhe:'#16353a'},t:c=>[T('ballerinas',c.schuhe),T('abendkleid',c.kleid)]},
 mantel:{r:{mantel:'#8a6a45',oben:'#2a2c33',hose:'#3a3f4a',schuhe:'#3a2618',schal:'#b9b2a2'},t:c=>[T('halbschuh',c.schuhe),T('stoffhose',c.hose),T('rolli',c.oben),T('mantel',c.mantel),T('schal',c.schal)]},
 // ---- Arbeit
 bauarbeiter:{r:{weste:'#ff6a1a',oben:'#39424f',hose:'#4d5a45',schuhe:'#6b4a2c',helm:'#f2c230'},t:c=>[T('schnuerstiefel',c.schuhe),T('arbeitshose',c.hose),T('arbeitshandschuhe','#b08a4e'),T('hemdarbeit',c.oben),T('warnweste',c.weste)],hut:c=>({form:'bauhelm',farbe:c.helm})},
 warnweste:{r:{weste:'#e6f02a',oben:'#2f5d8c',hose:'#33465e',schuhe:'#5a4330'},t:c=>[T('schnuerstiefel',c.schuhe),T('jeans',c.hose),T('tshirt',c.oben),T('warnweste',c.weste)]},
 handwerker:{r:{latzhose:'#2f5a86',oben:'#d9d4c6',schuhe:'#5a4330'},t:c=>[T('schnuerstiefel',c.schuhe),T('tshirt',c.oben,REIN),T('latzhose',c.latzhose)],hut:c=>({form:'cap',farbe:c.latzhose})},
 arbeiter:{r:{jacke:'#3d5a78',hose:'#33465e',shirt:'#d9d4c6',schuhe:'#4a3626'},t:c=>[T('schnuerstiefel',c.schuhe),T('arbeitshose',c.hose),T('tshirt',c.shirt),T('arbeitsjacke',c.jacke)]},
 kanalarbeiter:{r:{weste:'#ff6a1a',oben:'#2f3a46',hose:'#3a4552',stiefel:'#2f5a3a',helm:'#f1f1ec'},t:c=>[T('jeans',c.hose,{rein:'gummistiefel'}),T('gummistiefel',c.stiefel),T('arbeitshandschuhe','#2c5fa0'),T('hemdarbeit',c.oben),T('warnweste',c.weste)],hut:c=>({form:'bauhelm',farbe:c.helm})},
 labor:{r:{kittel:'#f4f5f4',oben:'#8fb0c9',hose:'#4a5260',schuhe:'#efece5'},t:c=>[T('sneaker',c.schuhe),T('hemd',c.oben,REIN),T('stoffhose',c.hose),T('laborkittel',c.kittel)]},
 forscher:{r:{kittel:'#f4f5f4',oben:'#5c7a6a',hose:'#3a4150',schuhe:'#4a3424'},t:c=>[T('halbschuh',c.schuhe),T('rolli',c.oben,REIN),T('stoffhose',c.hose),T('laborkittel',c.kittel)],brille:'schutzbrille'},
 pflege:{r:{oben:'#4fa3a0',hose:'#4fa3a0',schuhe:'#f1efe9'},t:c=>[T('sneaker',c.schuhe),T('schlafhose',c.hose),T('hemdkurz',c.oben)]},
 landwirt:{r:{hemd:{farbe:'#4a6a86',muster:'vichy',farbe2:'#e9e6dc'},latzhose:'#5b6a4a',stiefel:'#3b4a35'},t:c=>[T('hemd',c.hemd,REIN),T('latzhose',c.latzhose,{rein:'gummistiefel'}),T('gummistiefel',c.stiefel)],hut:'strohhut'},
 // ---- Flug, Marine (ohne Hoheits- und Rangzeichen)
 pilot:{r:{anzug:'#1d2740',hemd:'#f4f5f6',krawatte:'#12151f',schuhe:'#121214',streifen:'#c8a24a'},t:c=>[T('halbschuh',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.anzug),T('krawatte',c.krawatte),T('zweireiher',c.anzug,{farbe_z:c.streifen})],hut:c=>({form:'schirmmuetze',farbe:c.anzug})},
 pilot_hemd:{r:{hemd:'#f4f5f6',hose:'#1d2740',krawatte:'#12151f',schuhe:'#121214'},t:c=>[T('halbschuh',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.hose),T('guertel','#17181c'),T('krawatte',c.krawatte)],kopfhoerer:'#2a2d33'},
 kabine:{r:{jacke:'#27407a',rock:'#27407a',bluse:'#f6f4ef',tuch:'#c23b3b',schuhe:'#1b2338'},t:(c,o)=>o.frau?[T('strumpfhose','#b98f76'),T('ballerinas',c.schuhe),T('bluse',c.bluse,{rein:'rock'}),T('rock',c.rock),T('halstuch',c.tuch),T('sakko',c.jacke)]:[T('halbschuh',c.schuhe),T('hemdzu',c.bluse,REIN),T('stoffhose',c.rock),T('krawatte',c.tuch),T('weste',c.jacke)],hut:(c,o)=>o.frau?{form:'schiffchen',farbe:c.jacke,band:c.tuch}:null},
 marine1945:{r:{hemd:'#7f97ad',hose:'#2b3447',schuhe:'#17151a',muetze:'#eceae2'},t:c=>[T('halbschuh',c.schuhe),T('hemdarbeit',c.hemd,REIN),T('schlaghose',c.hose),T('guertel','#1b1b1e')],hut:c=>({form:'matrosenmuetze',farbe:c.muetze})},
 marineoffizier1945:{r:{uniform:'#b3a179',krawatte:'#16171a',schuhe:'#4a2f1d'},t:c=>[T('halbschuh',c.schuhe),T('hemdarbeit',{farbe:c.uniform,schnittkragen:1},REIN),T('stoffhose',c.uniform),T('guertel','#8f7d58')],hut:c=>({form:'schirmmuetze',farbe:c.uniform,band:'#2a2622'})},
 // ---- Um 1904 / 1919
 buerger1904:{r:{rock:'#25262b',weste:'#7d7566',hose:{farbe:'#5a5a5f',muster:'nadelstreifen',farbe2:'#8d8d92'},hemd:'#f1ece0',fliege:'#2a1a20',schuhe:'#161214'},t:c=>[T('stiefel',c.schuhe),T('hemdstehkragen',c.hemd,REIN),T('stoffhose',c.hose),T('fliege',c.fliege),T('weste',c.weste),T('gehrock',c.rock)],hut:'zylinder'},
 arbeiter1904:{r:{hemd:{farbe:'#d8cfba',muster:'streifen',farbe2:'#8a8878'},hose:'#4b4037',traeger:'#3a2a1e',schuhe:'#3a281c',muetze:'#5b5348'},t:c=>[T('stiefel',c.schuhe),T('hemdstehkragen',c.hemd,REIN),T('stoffhose',{farbe:c.hose,gewebe:'wolle'}),T('hosentraeger',c.traeger)],hut:c=>({form:'schiebermuetze',farbe:c.muetze})},
 dame1904:{r:{bluse:'#f1ead9',rock:'#4a3b4e',schuhe:'#1f1a1c'},t:c=>[T('stiefel',c.schuhe),T('hemdstehkragen',c.bluse,{rein:'rock'}),T('langrock',c.rock)],hut:{form:'strohhut',krempe:.085,band:'#4a3b4e'}},
 laeufer1904:{r:{hemd:'#ece5d3',hose:'#e2d8c0',schuhe:'#4a3222'},t:c=>[T('kniestruempfe','#2a2624'),T('stiefel',c.schuhe),T('shorts',c.hose),T('tanktop',c.hemd)]},
 buerger1919:{r:{anzug:{farbe:'#5c4a38',muster:'fischgrat',farbe2:'#3a2d20'},hemd:'#efe9da',krawatte:'#3a4a3a',schuhe:'#2e1d13',hut:'#4a3c30'},t:c=>[T('stiefel',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.anzug),T('krawatte',c.krawatte),T('weste',c.anzug),T('sakko',c.anzug)],hut:c=>({form:'melone',farbe:c.hut})},
 arbeiter1919:{r:{hemd:'#c9bfa8',weste:'#3f3a36',hose:'#4c4a4a',schuhe:'#33241a',muetze:'#46423e'},t:c=>[T('stiefel',c.schuhe),T('hemdstehkragen',c.hemd,REIN),T('stoffhose',{farbe:c.hose,gewebe:'wolle'}),T('weste',{farbe:c.weste,gewebe:'wolle'})],hut:c=>({form:'schiebermuetze',farbe:c.muetze})},
 dame1919:{r:{mantel:'#6a5648',bluse:'#efe6d4',rock:'#3b3a40',schuhe:'#1f1a1c',hut:'#3b2f2a'},t:c=>[T('stiefel',c.schuhe),T('hemdstehkragen',c.bluse||'#efe6d4',{rein:'rock'}),T('langrock',c.rock),T('mantel',c.mantel)],hut:c=>({form:'hut',farbe:c.hut,krempe:.060})},
 detektiv:{r:{mantel:'#a08c68',anzug:'#4a4d55',hemd:'#efece4',krawatte:'#2a2c33',schuhe:'#2a1d16',hut:'#5a4c3c'},t:c=>[T('halbschuh',c.schuhe),T('hemdzu',c.hemd,REIN),T('stoffhose',c.anzug),T('krawatte',c.krawatte),T('mantel',c.mantel)],hut:c=>({form:'hut',farbe:c.hut})},
 // ---- DDR, 1970er
 ddr1970:{r:{oben:{farbe:'#c98a2e',muster:'quer',farbe2:'#6b3a1c'},hose:'#5a4632',schuhe:'#5b3d28'},t:c=>[T('halbschuh',c.schuhe),T('schlaghose',{farbe:c.hose,gewebe:'cord',verwaschen:0,steppfarbe:null}),T('rolli',c.oben)]},
 ddr_hemd:{r:{hemd:{farbe:'#c9b07a',muster:'streifen',farbe2:'#7d5a36'},hose:'#454b57',jacke:'#6a6f63',schuhe:'#4a3424'},t:c=>[T('halbschuh',c.schuhe),T('hemd',c.hemd,REIN),T('schlaghose',{farbe:c.hose,gewebe:'tuch',verwaschen:0,steppfarbe:null}),T('strickjacke',c.jacke)]},
 ddr_kittel:{r:{kittel:{farbe:'#3f6fa8',muster:'blumen',farbe2:'#f2d8c0'},schuhe:'#e8e0d0',pulli:'#d9cdb8'},t:c=>[T('strumpfhose','#a98468'),T('badelatschen',c.schuhe),T('kittelschuerze',c.kittel)]},
 ddr_mini:{r:{oben:'#d8a03a',rock:'#7a3b22',schuhe:'#5a3320'},t:c=>[T('strumpfhose','#5a3a2a'),T('halbschuh',c.schuhe),T('rolli',c.oben,{rein:'rock'}),T('minirock',c.rock)]},
 ddr_arbeiter:{r:{jacke:'#3b5f8a',hose:'#3b5f8a',shirt:'#cfc8b8',schuhe:'#3a2a1e'},t:c=>[T('schnuerstiefel',c.schuhe),T('arbeitshose',{farbe:c.hose,farbe_z:c.hose}),T('tshirt',c.shirt),T('arbeitsjacke',c.jacke)],hut:c=>({form:'schiebermuetze',farbe:'#4a5568'})},
 // ---- Zuhause, Sport, Wasser, Winter
 schlafanzug:{r:{stoff:{farbe:'#8fa9c9',muster:'streifen',farbe2:'#eef1f5'},schuhe:'#7a4a3a'},t:c=>[T('badelatschen',c.schuhe),T('schlafhose',c.stoff),T('schlafhemd',c.stoff)]},
 jogger:{r:{oben:'#7d8590',hose:'#5a616b',schuhe:'#e9e6e0'},t:c=>[T('sneaker',c.schuhe),T('jogginghose',c.hose),T('hoodie',c.oben)]},
 sport:{r:{oben:'#e2562f',hose:'#22262e',schuhe:'#f1efe9'},t:(c,o)=>o.frau?[T('socken','#f1efe9'),T('sneaker',c.schuhe),T('leggings',c.hose),T('tanktop',c.oben)]:[T('socken','#f1efe9'),T('sneaker',c.schuhe),T('shorts',{farbe:c.hose,gewebe:'nylon'}),T('tanktop',c.oben)]},
 baden:{r:{bad:'#1f6f8c'},t:(c,o)=>o.frau?[T('badeanzug',c.bad)]:[T('badehose',c.bad)]},
 strand:{r:{bad:{farbe:'#e4682a',muster:'blumen',farbe2:'#fff0d8'},schuhe:'#2f5d8c'},t:(c,o)=>o.frau?[T('badelatschen',c.schuhe),T('badeanzug',c.bad)]:[T('badelatschen',c.schuhe),T('badehose',c.bad)],hut:'strohhut',brille:'sonnenbrille'},
 winter:{r:{jacke:'#b23a34',hose:'#33465e',schuhe:'#4a3626',muetze:'#e6dfd0',schal:'#e6dfd0',handschuhe:'#2a2c33'},t:c=>[T('schnuerstiefel',c.schuhe),T('jeans',c.hose),T('handschuhe',c.handschuhe),T('daunenjacke',c.jacke),T('schal',c.schal)],hut:c=>({form:'muetze',farbe:c.muetze,bommel:true})},
 parka:{r:{jacke:'#5a6248',hose:'#2f3947',schuhe:'#4a3626',oben:'#c9c2b2'},t:c=>[T('schnuerstiefel',c.schuhe),T('jeans',c.hose),T('pullover',c.oben),T('parka',c.jacke)]},
 regen:{r:{jacke:'#e8b93a',hose:'#33465e',schuhe:'#e8b93a'},t:c=>[T('jeans',c.hose,{rein:'gummistiefel'}),T('gummistiefel',c.schuhe),T('parka',{farbe:c.jacke,gewebe:'lack',rau:.4,farbe_z:c.jacke})]},
 wandern:{r:{oben:{farbe:'#3f7a6a',muster:'karo',farbe2:'#e2d6b8'},hose:'#8a7a5a',schuhe:'#6b4a2c',rucksack:'#c9562f'},t:c=>[T('schnuerstiefel',c.schuhe),T('arbeitshose',c.hose),T('hemd',c.oben),T('rucksack',c.rucksack)],hut:'cap'},
 schule:{r:{oben:'#4f8ac9',hose:'#33465e',schuhe:'#e9e6e0',rucksack:'#d1453b'},t:c=>[T('sneaker',c.schuhe),T('jeans',c.hose),T('hoodie',c.oben),T('rucksack',c.rucksack)]}
};
export const OUTFITNAMEN=Object.keys(OUTFITS);
// Kurzform -> volle Angabe: 'jeans' | {schnitt,farbe | farbe:{farbe,gewebe,…},farbe_z,stoffe}
// Grundfarbe, wenn keine genannt ist
const GRUNDFARBE={halbschuh:'#4a2f1d',stiefel:'#2b1f17',schnuerstiefel:'#5c3a22',gummistiefel:'#2f6b3a',sandalen:'#8a5a34',badelatschen:'#2f6fa8',ballerinas:'#2a2430',sneaker:'#e9e9e4',jeans:'#33507a',latzhose:'#2d5f96',warnweste:'#d8f020',laborkittel:'#f4f5f6',krawatte:'#8a2430',fliege:'#1d1d22',halstuch:'#c23b3b',schal:'#d9d0bd',uhr:'#3a2a20',handschuhe:'#2b2d33',arbeitshandschuhe:'#c79a4b',rucksack:'#3f5f7c',guertel:'#5a3a24',hosentraeger:'#3a2a20',hemd:'#a9c4e2',hemdzu:'#eef1f5',sakko:'#34435f',mantel:'#8d6a42'};
export function stueck(e){if(typeof e==='string')e={schnitt:e};const {schnitt,name,dick,rein}=e;if(e.stoffe&&!e.farbe&&!STOFFE[schnitt])return e;let f=e.farbe??GRUNDFARBE[schnitt]??'#8a8f98',mix={};while(typeof f==='object'&&f){mix={...f,...mix};delete mix.farbe;f=f.farbe}const {farbe_z,schnittkragen,...m}=mix,z=e.farbe_z??farbe_z;const B=STOFFE[schnitt]?.(f,z)||{0:{farbe:f}};const S={};for(const k in B)S[k]={...B[k]};
  for(const q of ['gewebe','muster','farbe2','mass','rau','relief','naht','saum','verwaschen','steppfarbe'])if(e[q]!==undefined)m[q]=e[q];if(Object.keys(m).length){S[0]={...S[0],...m};if(S[1]&&m.muster&&S[1].farbe===f&&S[1].gewebe!=='rippe')S[1]={...S[1],...m}}
  for(const k in e.stoffe||{})S[k]={...S[k],...(typeof e.stoffe[k]==='string'?{farbe:e.stoffe[k]}:e.stoffe[k])};return{schnitt,name,dick,rein,stoffe:S}}
const VOR={oben:'#3f78c4',unten:'#2c3442',schuhe:'#e9e6e0'};   // Vorgaben aus mensch.js: nur abweichende Werte zählen als Wunsch
// Alle Kleidungsangaben einer Figur -> {teile, hut, brille, kopfhoerer}
export function auswahl(o){let teile,X={};
  if(o.teile)teile=o.teile;
  else if(o.outfit){const w=typeof o.outfit==='string'?{name:o.outfit}:o.outfit,O=OUTFITS[w.name];if(!O)throw new Error(`Unbekanntes Outfit "${w.name}". Vorhanden: ${OUTFITNAMEN.join(' ')}`);const c={...O.r},f={...w.farben,...o.farben};for(const k in f){if(!(k in c))throw new Error(`Outfit "${w.name}" kennt die Farbrolle "${k}" nicht. Rollen: ${Object.keys(c).join(' ')}`);c[k]=typeof f[k]==='object'&&typeof c[k]==='object'?{...c[k],...f[k]}:typeof c[k]==='object'&&typeof f[k]==='string'?{...c[k],farbe:f[k]}:f[k]}
    // Kurzwege oben/unten/schuhe auch beim Outfit
    const setz=(k,l)=>{if(o[k]&&typeof o[k]==='string'&&o[k]!==VOR[k])for(const r of l)if(r in c&&!(r in f)){c[r]=typeof c[r]==='object'?{...c[r],farbe:o[k]}:o[k];return}};setz('oben',['oben','anzug','jacke','weste','kittel','hemd','kleid','mantel','uniform','stoff']);setz('unten',['hose','rock','latzhose']);setz('schuhe',['schuhe','stiefel']);
    teile=O.t(c,o);const fl=k=>typeof O[k]==='function'?O[k](c,o):O[k];X={hut:fl('hut'),brille:fl('brille'),kopfhoerer:fl('kopfhoerer')};if(o.schuhe===false||o.barfuss)teile=teile.filter(e=>!SCHUHNAMEN.includes(e.schnitt)&&e.schnitt!=='socken')}
  else{teile=[];const a=o.aermel??'kurz',H=o.hose??'lang';if(!o.barfuss&&o.schuhe!==false)teile.push({schnitt:'sneaker',farbe:o.schuhe,farbe_z:o.sohle});
    const u=o.unten,un=o.rock?{schnitt:'rock',farbe:u}:H==='kurz'||H==='knie'?{schnitt:'shorts',farbe:u}:{schnitt:'jeans',farbe:u,...(blau(u)?{}:{gewebe:'baumwolle',steppfarbe:dunkler(u,.7),verwaschen:0})};teile.push(un);
    teile.push(o.jacke?{schnitt:'tshirt',farbe:'#e8e6e0'}:{schnitt:a==='ohne'?'tanktop':a==='lang'||a==='dreiviertel'?'pullover':'tshirt',farbe:o.oben,...(a==='lang'||a==='dreiviertel'?{gewebe:'feinstrick'}:{})});if(o.jacke)teile.push({schnitt:'jacke',farbe:o.oben})}
  if(o.zusatz)teile=[...teile,...(Array.isArray(o.zusatz)?o.zusatz:[o.zusatz])];
  const w=k=>o[k]===false?null:(o[k]??X[k]??null);return{teile:teile.map(stueck),hut:o.kopfbedeckung===false?null:o.kopfbedeckung??(typeof o.hut==='string'||o.hut&&typeof o.hut==='object'?o.hut:o.hut===false?null:X.hut)??null,brille:w('brille'),kopfhoerer:w('kopfhoerer')}}

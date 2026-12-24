// 60 erfundene Menschen (Nummern 0–59, mit Namen). Reine Daten, keine Abhängigkeit von mensch.js.
// new Mensch({gesicht:17}) oder new Mensch({gesicht:'Mirela'}); jede weitere Option überschreibt die der Person.
// Ohne gesicht wählt waehle() aus den übrigen Optionen fest ein passendes Gesicht (gleiche Optionen = gleicher Mensch).

// Kurzname -> Form (siehe FORMEN() in mensch.js), Werte -1…1
const F={oval:'head/head-oval',rund:'head/head-round',eckig:'head/head-square',lang:'head/head-rectangular',birne:'head/head-triangular',diamant:'head/head-diamond',herz:'head/head-invertedtriangular',voll:'head/head-fat',breit:'head/head-scale-horiz',hoch:'head/head-scale-vert',hinter:'head/head-back-scale-depth',reif:'head/head-age',
 stirn:'forehead/forehead-scale-vert',stirnV:'forehead/forehead-trans',schlaefe:'forehead/forehead-temple',stirnR:'forehead/forehead-nubian',
 augG:'eyes/eye-scale',augAb:'eyes/eye-trans',augIn:'eyes/eye-corner1',augAus:'eyes/eye-corner2',lid:'eyes/eye-eyefold',lidW:'eyes/eye-eyefold-angle',epi:'eyes/eye-epicanthus',aug1:'eyes/eye-height1',aug2:'eyes/eye-height2',aug3:'eyes/eye-height3',sack:'eyes/eye-bag',tief:'eyes/eye-push1',
 braueW:'eyebrows/eyebrows-angle',braueH:'eyebrows/eyebrows-trans',
 nL:'nose/nose-scale-vert',nB:'nose/nose-scale-horiz',nT:'nose/nose-scale-depth',nH:'nose/nose-hump',nK:'nose/nose-curve',nG:'nose/nose-greek',nS:'nose/nose-point',nSb:'nose/nose-point-width',nV:'nose/nose-volume',nF:'nose/nose-flaring',nW1:'nose/nose-width1',nW2:'nose/nose-width2',nW3:'nose/nose-width3',nBa:'nose/nose-base',nY:'nose/nose-trans',
 mB:'mouth/mouth-scale-horiz',mY:'mouth/mouth-trans',oL:'mouth/mouth-upperlip-volume',uL:'mouth/mouth-lowerlip-volume',oH:'mouth/mouth-upperlip-height',uH:'mouth/mouth-lowerlip-height',amor:'mouth/mouth-cupidsbow',mW:'mouth/mouth-angles',lach:'mouth/mouth-laugh-lines',grueb:'mouth/mouth-dimples',mT:'mouth/mouth-scale-depth',
 kB:'chin/chin-width',kH:'chin/chin-height',kV:'chin/chin-prominent',kG:'chin/chin-prognathism',kSp:'chin/chin-cleft',kK:'chin/chin-bones',
 wK:'cheek/cheek-bones',wV:'cheek/cheek-volume',wI:'cheek/cheek-inner',wY:'cheek/cheek-trans',
 oA:'ears/ear-wing',oG:'ears/ear-scale',oL2:'ears/ear-lobe',oS:'ears/ear-shape',oY:'ears/ear-trans',oR:'ears/ear-rot'};
const EU=[1,0,0],AS=[.08,.92,0],SAS=[.55,.25,.2],AF=[.03,0,.97],ME=[.9,.1,0],LA=[.55,.35,.10],MIX=[.5,0,.5],PAZ=[.2,.45,.35],NA=[.35,.65,0];
// [Name, kurze Beschreibung, Optionen, Formen]
const P=[
['Jonas','junger Mann, ovales Gesicht, wacher Blick',{alter:27,haut:'hell',haar:'kurz',haarfarbe:'#4a3120',auge:'#4d7ea3',oben:'#3f78c4'},{oval:.35,nH:.15,nL:.15,kB:.15,wK:.2,mB:.15}],
['Mirela','Frau mit Herzgesicht und langen Wellen',{frau:1,alter:29,haut:'rosig',haar:'wellen',haarfarbe:'#7a4322',auge:'#4f7f52',sommersprossen:0.21,oben:'#2f7d6b'},{herz:.55,wK:.4,kB:-.35,kH:-.1,nS:.3,nB:-.2,oL:.25,uL:.3,augAus:.25}],
['Kofi','kräftiger Mann, eckiger Kiefer, offenes Lächeln',{alter:34,haut:'dunkel',herkunft:AF,haar:'stoppeln',haarfarbe:'#120d0b',auge:'#3a2414',muskel:.85,gewicht:.6,groesse:1.88,oben:'#d9a441'},{eckig:.45,kB:.4,nW3:.25,mB:.35,mW:.3,wK:.25,stirnR:.3,oA:-.2}],
['Hanami','junge Frau, rundes Gesicht, Pony',{frau:1,alter:23,haut:'porzellan',herkunft:AS,haar:'langpony',haarfarbe:'#17120f',auge:'#3a2517',groesse:1.6,oben:'#e0899a'},{rund:.5,wV:.35,kH:-.25,nL:-.25,nT:-.25,mB:-.15,uL:.2,augG:.1}],
['Emil','Junge mit Segelohren und Sommersprossen',{alter:8,groesse:1.28,haut:'hell',haar:'strubbel',haarfarbe:'#9a5c36',auge:'#5e8fb0',sommersprossen:0.48,oben:'#e2b13c'},{oA:.75,oG:.25,nS:.20,nB:.25,kB:.35,wV:-.15,mB:.25,lang:.30,augAb:.30}],
['Ingrid','alte Dame, feine Züge, Dutt',{frau:1,alter:76,haut:'porzellan',haar:'dutt',haarfarbe:'#d8d6d0',auge:'#6d8fa6',gewicht:.35,groesse:1.6,oben:'#7c6a9c'},{lang:.25,wK:.35,nL:.2,nB:-.3,oL:-.2,kB:-.3,oval:.25}],
['Tariq','Mann mit markanter Nase und Vollbart',{alter:36,haut:'oliv',herkunft:ME,haar:'rueck',haarfarbe:'#17110e',auge:'#4a2f1a',bart:'kurz',brauen:8,oben:'#44505e'},{lang:.3,nH:.55,nL:.35,nT:.25,wK:.2,tief:-.2,braueW:-.1}],
['Amara','Frau mit Afro und hohen Wangenknochen',{frau:1,alter:28,haut:'dunkel',herkunft:AF,haar:'afro',haarfarbe:'#130e0c',auge:'#3b2415',oben:'#d9622b'},{diamant:.45,wK:.6,wI:-.2,oL:.15,kB:-.3,nW3:-.1,stirn:.15,augAus:.3}],
['Bruno','rundlicher Mann mit Schnauzbart und Haarkranz',{alter:55,haut:'rosig',haar:'kranz',haarfarbe:'#6a5644',graue:.4,auge:'#5a7d92',bart:'schnauz',gewicht:.85,muskel:.45,bauch:.7,groesse:1.74,oben:'#8c3b2f'},{rund:.5,voll:.55,nV:.5,nB:.3,wV:.4,kH:-.2,sack:.3}],
['Lina','Mädchen mit geflochtenen Zöpfen',{frau:1,alter:7,groesse:1.22,haut:'hell',haar:'zoepfe',haarfarbe:'#c08a4a',auge:'#5c8f73',sommersprossen:0.24,oben:'#f2a65a'},{rund:.35,nS:.55,nB:-.25,mW:.3,wV:.2,kB:-.45,augAb:-.10}],
['Wei','Mann mit breitem Gesicht und Bürstenschnitt',{alter:41,haut:'beige',herkunft:AS,haar:'igel',haarfarbe:'#14110f',auge:'#352216',groesse:1.73,muskel:.65,oben:'#2d5a7b'},{breit:.35,eckig:.35,wK:.35,nT:-.2,nB:.15,mB:.15,kB:.25}],
['Saskia','Frau mit langem Gesicht und glattem Bob',{frau:1,alter:38,haut:'hell',haar:'bob',haarfarbe:'#1d1614',auge:'#7a8b99',groesse:1.76,gewicht:.35,oben:'#1f2b3a'},{lang:.55,nL:.35,nB:-.2,nH:.15,kH:.25,oL:-.1,mB:.1,wV:-.25,hoch:.2}],
['Mateo','junger Mann mit Locken und Grübchen',{alter:22,haut:'warm',herkunft:LA,haar:'locken',haarfarbe:'#1f1511',auge:'#5b3a1f',oben:'#b9482f'},{oval:.25,grueb:.6,mB:.3,mW:.3,kSp:.3,nB:.05,aug2:.1}],
['Priya','Frau mit großen Augen und langem Zopf',{frau:1,alter:31,haut:'warm',herkunft:SAS,haar:'flechtzopf',haarfarbe:'#15100e',auge:'#3f2615',oben:'#a62c5b'},{oval:.4,braueW:.2,augG:.35,nH:.15,oL:.2,uL:.3,kB:-.25,lid:.3}],
['Oskar','alter Mann, hohe Stirn, weißer Vollbart',{alter:72,haut:'rosig',haar:'geheimrat',haarfarbe:'#d6d2ca',auge:'#5b86a8',bart:'voll',gewicht:.6,oben:'#4d5a3a'},{stirn:.12,nV:.4,nL:.3,nS:-.3,sack:.3,oG:.4,wV:.1}],
['Zuri','kleines Mädchen mit Puffdutt',{frau:1,alter:6,groesse:1.16,haut:'braun',herkunft:AF,haar:'afrodutt',haarfarbe:'#140f0d',auge:'#3a2415',oben:'#8bc34a'},{rund:.45,stirnR:.3,wV:.4,uL:.15}],
['Finn','schlaksiger Teenager, schmales Gesicht',{alter:16,groesse:1.78,haut:'hell',haar:'pilz',haarfarbe:'#a9834f',auge:'#6a93a8',gewicht:.18,muskel:.4,oben:'#5f7f9e'},{lang:.4,breit:-.3,nL:.25,wV:-.3,kB:-.15,oA:.35,mB:.1}],
['Valentina','Frau mit vollen Lippen und dunklen Locken',{frau:1,alter:33,haut:'mittel',herkunft:LA,haar:'langlocken',haarfarbe:'#2a1710',auge:'#5a3a1e',gewicht:.6,oben:'#c23b4b'},{oval:.2,rund:.2,oL:.45,uL:.5,wK:.35,amor:.3,nS:.1,lid:-.2}],
['Henrik','großer Mann mit rotem Rauschebart',{alter:44,haut:'rosig',haar:'maennerdutt',haarfarbe:'#84462a',auge:'#5f8a6a',bart:'lang',groesse:1.92,muskel:.8,gewicht:.62,sommersprossen:0.18,oben:'#3b4a3d'},{lang:.2,eckig:.35,nL:.2,nB:.25,braueH:-.2,wK:.2}],
['Yuna','Frau mit Dutt, Mandelaugen, schmalem Kinn',{frau:1,alter:35,haut:'beige',herkunft:AS,haar:'dutttief',haarfarbe:'#1b1412',auge:'#36241a',gewicht:.35,oben:'#6b7f93'},{herz:.35,oval:.3,wK:.4,kB:-.4,augAus:.4,nL:.05,oL:-.05,wV:-.1}],
['Samuel','Mann mit Brille und Kinnbart',{alter:39,haut:'tiefbraun',herkunft:AF,haar:'kraus',haarfarbe:'#161110',auge:'#3a2516',bart:'henri',brille:true,groesse:1.79,oben:'#e8e2d4'},{oval:.45,lang:.2,nW3:.15,wV:-.1,stirn:.2,oL:-.1}],
['Rosalie','rundliche Frau mit Sommersprossen',{frau:1,alter:26,haut:'rosig',haar:'schulter',haarfarbe:'#8f4527',auge:'#6d9a5c',sommersprossen:0.54,gewicht:.78,groesse:1.63,oben:'#476a4e'},{rund:.55,voll:.4,wV:.45,nS:.35,nL:-.2,kH:-.15,grueb:.4}],
['Anton','Mann mit kräftigem Kinn und Tolle',{alter:31,haut:'hell',haar:'tolle',haarfarbe:'#2b1c13',auge:'#5a4a30',muskel:.75,oben:'#20242c'},{eckig:.55,kB:.45,kSp:.6,kV:.3,wK:.25,braueH:-.15,nT:.1}],
['Noor','junge Frau mit Mittelscheitel',{frau:1,alter:24,haut:'oliv',herkunft:ME,haar:'lang',haarfarbe:'#1c1310',auge:'#6a4a24',brauen:5,oben:'#d8c3a5'},{oval:.35,nH:.3,nL:.2,oL:.25,uL:.2,braueW:.2,wK:.25,kB:-.15}],
['Takeshi','älterer Mann, schmal, graue Schläfen',{alter:63,haut:'beige',herkunft:AS,haar:'scheitel',haarfarbe:'#4a4744',graue:.6,auge:'#33241a',gewicht:.25,groesse:1.69,oben:'#54606e'},{lang:.35,wK:.45,wV:-.4,nL:.15,oL:-.3,uL:-.2,sack:.25,schlaefe:-.3}],
['Ella','Teenagerin mit Pferdeschwanz',{frau:1,alter:15,groesse:1.65,haut:'hell',haar:'zopf',haarfarbe:'#c9a165',auge:'#5b8fc0',gewicht:.35,oben:'#7bb6c9'},{oval:.3,nS:.3,nB:-.15,wV:.1,mB:.15,augG:.1}],
['Dimitri','breiter Mann mit gebrochener Nase',{alter:48,haut:'beige',haar:'stoppeln',haarfarbe:'#4b3b2e',auge:'#7b8a8f',muskel:.9,gewicht:.7,groesse:1.83,bart:'dreitage',oben:'#6e2f33'},{eckig:.5,breit:.3,nB:.4,nH:.35,nS:-.2,nW1:.3,kB:.35,braueH:-.35,voll:.15}],
['Chidera','Frau mit Rastas und ruhigem Blick',{frau:1,alter:37,haut:'tiefbraun',herkunft:AF,haar:'rastas',haarfarbe:'#1b120e',auge:'#3f2817',oben:'#c98b2b'},{oval:.5,lang:.15,nB:-.1,wK:.3,lid:-.35,uL:.15,kH:.15}],
['Leo','Kleiner Junge mit dunklen Locken',{alter:5,groesse:1.1,haut:'mittel',herkunft:LA,haar:'locken',haarfarbe:'#24170f',auge:'#4a2f1b',oben:'#4fa3a5'},{rund:.5,wV:.45,nS:.25,kH:-.2}],
['Margarete','kräftige alte Frau mit kurzem grauem Haar',{frau:1,alter:68,haut:'hell',haar:'pixie',haarfarbe:'#a9a6a1',auge:'#5f7a5e',gewicht:.8,groesse:1.62,brille:true,oben:'#9a5b7a'},{rund:.3,voll:.45,birne:.3,nV:.25,sack:.25,kH:-.15,mB:.15}],
['Rafael','Mann mit Zwirbelbart',{alter:42,haut:'mittel',haar:'rueck',haarfarbe:'#241812',auge:'#4d3a22',bart:'zwirbel',gewicht:.38,oben:'#7a2433'},{lang:.45,herz:.2,nL:.3,nH:.2,kB:-.25,wK:.35,braueW:.35}],
['Meilin','Mädchen mit Bob und Pony',{frau:1,alter:9,groesse:1.33,haut:'beige',herkunft:AS,haar:'bobpony',haarfarbe:'#15110f',auge:'#38251a',oben:'#d95f5f'},{rund:.35,oval:.2,nL:-.1,mB:-.1}],
['Gustav','hagerer Alter mit großer Nase und Glatze',{alter:81,haut:'hell',haar:'kranz',haarfarbe:'#e2dfd9',auge:'#7592a5',gewicht:.15,muskel:.3,groesse:1.72,oben:'#5e6b52'},{lang:.35,nL:.4,nT:.2,nS:-.15,nV:.15,nBa:0,wV:-.55,oG:.6,oL2:.4,oL:-.3,kV:.2,schlaefe:-.35}],
['Imani','junge Frau mit kurzem Kraushaar',{frau:1,alter:25,haut:'ebenholz',herkunft:AF,haar:'kraus',haarfarbe:'#100c0b',auge:'#33200f',gewicht:.35,groesse:1.74,oben:'#f0e6d2'},{diamant:.3,oval:.35,wK:.5,wV:-.2,kB:-.25,stirnR:.35,hinter:.3,augAus:.35}],
['Lukas','Mann mit Dreitagebart und Seitenscheitel',{alter:33,haut:'hell',haar:'scheitel',haarfarbe:'#8d6a42',auge:'#4f86ad',bart:'dreitage',oben:'#9fb4c4'},{eckig:.2,oval:.2,nG:.3,kB:.2,kSp:.2,mB:.1,aug3:-.15}],
['Farida','Frau um die Fünfzig, warme Augen',{frau:1,alter:52,haut:'oliv',herkunft:ME,haar:'seitlang',haarfarbe:'#2c1b14',graue:.12,auge:'#5a3b1f',gewicht:.62,oben:'#3f6f7c'},{oval:.15,rund:.2,nH:.35,nL:.25,nS:-.15,sack:.2,uL:.15,lach:.4}],
['Tomasz','kräftiger Mann mit Koteletten',{alter:50,haut:'rosig',haar:'geheimrat',haarfarbe:'#7c5a3a',auge:'#66809a',bart:'kotelett',gewicht:.72,muskel:.6,oben:'#7d6b4a'},{birne:.45,voll:.3,nV:.35,nS:.15,kB:.2,wV:.25,braueH:.1}],
['Leilani','Frau mit breitem Lächeln und Naturlocken',{frau:1,alter:30,haut:'bronze',herkunft:PAZ,haar:'naturlang',haarfarbe:'#1a110d',auge:'#4b2f19',gewicht:.6,muskel:.6,oben:'#e5674f'},{breit:.25,rund:.25,mB:.45,mW:.3,nB:.2,wK:.3,oL:.2,uL:.25}],
['Arjun','junger Mann, dichte Brauen, schmales Gesicht',{alter:26,haut:'bronze',herkunft:SAS,haar:'undercut',haarfarbe:'#130e0c',auge:'#40291a',bart:'dreitage',brauen:9,gewicht:.35,oben:'#33658a'},{lang:.3,oval:.3,nL:.25,nT:.15,kB:-.1,augG:.15,braueH:-.25}],
['Clara','Frau mit Pixie-Schnitt und spitzer Nase',{frau:1,alter:32,haut:'porzellan',haar:'pixie',haarfarbe:'#d9bf8a',auge:'#5f93b5',gewicht:.3,oben:'#2b2d42'},{herz:.5,nS:.5,nB:-.35,nSb:-.3,kB:-.45,wK:.45,mB:-.15,oH:-.1,oA:.2}],
['Musa','alter Mann mit weißem Bart und ruhiger Würde',{alter:70,haut:'dunkel',herkunft:AF,haar:'stoppeln',haarfarbe:'#cfcac2',auge:'#38251a',bart:'kurz',oben:'#e4ddca'},{oval:.25,lang:.25,nW3:.2,wK:.3,sack:.2,stirn:.25,lach:.3}],
['Greta','Mädchen mit Pippi-Schwänzchen',{frau:1,alter:4,groesse:1.03,haut:'rosig',haar:'schwaenzchen',haarfarbe:'#d8b26c',auge:'#6fa0c4',oben:'#e86f8a'},{rund:.45,wV:.4,kH:-.1,nS:.35}],
['Pablo','Mann mit rundem Gesicht und Brille',{alter:29,haut:'warm',herkunft:LA,haar:'strubbel',haarfarbe:'#231712',auge:'#49301c',brille:true,gewicht:.75,bauch:.3,groesse:1.7,oben:'#5a7d3a'},{rund:.55,voll:.35,nB:.2,wV:.35,kH:-.1,aug2:.1}],
['Birgit','Frau um die Sechzig, sportlich, Kurzhaar',{frau:1,alter:59,haut:'hell',haar:'kurz',haarfarbe:'#c4bdb1',auge:'#4d7f9b',gewicht:.35,muskel:.6,groesse:1.72,oben:'#2e6a8e'},{lang:.3,eckig:.2,kB:.1,wK:.35,wV:-.25,nL:.2,mB:.25,oL:-.25,lach:.35}],
['Kenji','Teenager mit Strubbelkopf',{alter:14,groesse:1.62,haut:'beige',herkunft:AS,haar:'strubbel',haarfarbe:'#181311',auge:'#3a271a',gewicht:.3,oben:'#e07b39'},{oval:.35,nT:-.1,wK:.15,kB:-.2,mB:.05}],
['Nadia','Frau mit kantigem Gesicht und Bob',{frau:1,alter:41,haut:'mittel',haar:'bobpony',haarfarbe:'#5a2a1a',auge:'#6b6a4a',muskel:.6,oben:'#343a40'},{eckig:.5,kB:.35,wK:.4,nG:.25,oL:.1,mB:.2,braueH:-.1}],
['Elias','Mann mit langem Haar im Nacken gebunden',{alter:35,haut:'beige',herkunft:ME,haar:'zopftief',haarfarbe:'#2f1f16',auge:'#6d7a4a',bart:'voll',gewicht:.38,oben:'#8a7a5f'},{lang:.3,diamant:.25,nL:.3,nB:-.1,tief:-.25,wK:.3}],
['Thandiwe','ältere Frau mit rundem Gesicht und Krauslocken',{frau:1,alter:61,haut:'braun',herkunft:AF,haar:'locken',haarfarbe:'#4b4541',graue:.45,auge:'#3e2818',gewicht:.75,groesse:1.6,oben:'#b0476b'},{rund:.45,voll:.3,wV:.3,nB:.15,grueb:.4,lach:.3,mB:.2}],
['Milan','Mann mit tiefliegenden Augen, kahl rasiert',{alter:38,haut:'hell',haar:'glatze',haarfarbe:'#3a2a1f',auge:'#8a9aa0',stoppel:.35,muskel:.7,oben:'#262a30'},{diamant:.25,eckig:.2,schlaefe:-.2,wK:.45,tief:-.4,braueH:-.4,kB:.05,nL:.1,wV:-.3}],
['Soraya','Frau mit Adlernase und Pferdeschwanz',{frau:1,alter:34,haut:'mittel',herkunft:ME,haar:'zopf',haarfarbe:'#5a301e',auge:'#4c5b36',oben:'#e9d8a6'},{lang:.25,diamant:.25,nH:.65,nL:.35,nB:-.2,wK:.35,oL:.1,uL:.25,braueW:.3}],
['Ben','kräftiger Junge mit Bürstenschnitt',{alter:11,groesse:1.46,haut:'hell',haar:'igel',haarfarbe:'#8a6234',auge:'#6f8f5a',gewicht:.8,sommersprossen:0.15,oben:'#3d6fa5'},{rund:.4,voll:.4,eckig:.2,nV:.15,wV:.3}],
['Aiyana','Frau mit hohen Wangen und langem glattem Haar',{frau:1,alter:45,haut:'warm',herkunft:NA,haar:'lang',haarfarbe:'#191211',auge:'#3a2618',oben:'#4a7a6d'},{breit:.2,diamant:.4,wK:.65,nL:.25,nH:.2,mB:.2,oL:-.1,kB:.05}],
['Lorenz','schmaler Mann mit Geheimratsecken',{alter:46,haut:'porzellan',haar:'geheimrat',haarfarbe:'#3a2c22',auge:'#6c7f86',brille:true,gewicht:.22,muskel:.35,groesse:1.84,oben:'#c9c4b8'},{lang:.42,breit:-.2,herz:.25,stirn:-.2,kB:-.35,kH:.15,nL:.4,nB:-.2,oA:.4,uL:-.15,wV:-.35}],
['Efua','junge Frau mit Pausbacken und Afro-Dutt',{frau:1,alter:21,haut:'braun',herkunft:MIX,haar:'afrodutt',haarfarbe:'#1b120e',auge:'#5b3b1e',gewicht:.55,oben:'#6a5acd'},{rund:.45,wV:.35,nS:.2,nL:-.15,uL:.2,augG:.2,kH:-.15}],
['Vito','älterer Mann mit Schnauzer und Charakternase',{alter:66,haut:'mittel',haar:'rueck',haarfarbe:'#b9b4ab',auge:'#4a3a24',bart:'schnauz',gewicht:.62,bauch:.35,groesse:1.68,brauen:10,oben:'#efe9dc'},{eckig:.2,nV:.45,nH:.4,nL:.3,nB:.2,sack:.35,oG:.35,braueH:-.2,kB:.15}],
['Svea','Frau mit hellblondem langem Haar',{frau:1,alter:27,haut:'porzellan',haar:'seitlang',haarfarbe:'#e3cd9d',auge:'#6aa0c6',groesse:1.78,brauenfarbe:'#8a6c45',oben:'#8fb8c9'},{oval:.3,eckig:.15,wK:.45,nG:.15,nS:.15,kB:-.05,mB:.2,aug1:-.1}],
['Omar','junger Mann mit Locken oben und kurzen Seiten',{alter:20,haut:'braun',herkunft:MIX,haar:'lockenoben',haarfarbe:'#19110d',auge:'#6a4a26',gewicht:.35,oben:'#d4574e'},{oval:.3,herz:.25,nB:-.1,kB:-.15,oL:.05,augAb:.2,wK:.2}],
['Hedwig','uralte Frau mit tiefen Falten',{frau:1,alter:90,haut:'rosig',haar:'dutttief',haarfarbe:'#ebe9e4',auge:'#7d97a3',gewicht:.3,groesse:1.52,oben:'#6d5b73'},{rund:.2,oL:-.45,uL:-.4,kV:.35,nL:.25,nS:-.25,oG:.4,wV:-.25,sack:.4,mB:-.1}],
['Joao','Mann mit breiter Nase und Ankerbart',{alter:32,haut:'bronze',herkunft:MIX,haar:'afro',haarfarbe:'#1d1410',auge:'#5a3c20',bart:'anker',muskel:.8,oben:'#3f9c73'},{birne:.2,eckig:.25,nW3:.2,nB:.15,mB:.25,uL:.15,wK:.2,augAb:.15}],
['Sina','Teenagerin mit schulterlangem Haar',{frau:1,alter:13,groesse:1.56,haut:'beige',haar:'schulter',haarfarbe:'#5b3a22',auge:'#7a5a30',sommersprossen:0.12,oben:'#b56fc0'},{herz:.3,rund:.2,nV:.2,nS:.1,mB:.25,wV:.2,augAb:.15}],
];
const formen=f=>Object.fromEntries(Object.entries(f).map(([k,w])=>{if(!F[k])throw new Error('Gesichter: Form '+k);return[F[k],w]}));
// Feine Eigenheiten, damit sich auch nicht beschriebene Züge unterscheiden (fest je Nummer), dazu eine freundliche Grundstimmung
const zf=(i,s)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
const EIGEN={augIn:.35,augAus:.35,lid:.45,lidW:.4,aug1:.22,aug3:.22,augAb:.22,tief:.2,braueW:.18,braueH:.22,nSb:.3,nF:.25,nW1:.25,nW2:.25,nBa:.3,nS:.2,mY:.25,oH:.25,uH:.25,amor:.4,mB:.12,wY:.3,wI:.25,kK:.3,oL2:.4,oS:.4,oR:.3,schlaefe:.2,stirnV:.25};
const ganz=(o,f,nr)=>{const kind=o.alter<13,a={};for(const k in f)a[k]=f[k]*(kind?1.05:1.3);Object.keys(EIGEN).forEach((k,i)=>{if(!(k in f))a[k]=(zf(nr+3,i+1)-.5)*2*EIGEN[k]*(kind?.5:1)});a.mW=(a.mW||0)+(kind?.35:.18);a.braueW+=kind?.35:.12;a.mB+=kind?.10:0;for(const k in a)a[k]=Math.round(Math.max(-1,Math.min(1,a[k]))*100)/100;return a};
export const PERSONEN=P.map(([name,text,o,f],nr)=>({nr,name,text,optionen:{...o,frau:!!o.frau},formen:formen(ganz(o,f,nr))}));
const NACH=new Map();for(const p of PERSONEN){NACH.set(String(p.nr),p);NACH.set(p.name.toLowerCase(),p)}
// Person zu Nummer oder Name, sonst undefined
export const person=g=>typeof g==='number'||typeof g==='string'?NACH.get(String(g).toLowerCase()):undefined;
// Liste für Auswahl: [{nr,name,text,frau,alter}]
export const GESICHTSLISTE=PERSONEN.map(p=>({nr:p.nr,name:p.name,text:p.text,frau:p.optionen.frau,alter:p.optionen.alter}));

const LANGHAAR=new Set(['lang','langpony','seitlang','wellen','langlocken','naturlang','schulter']);
const HELLE={porzellan:0,hell:0,rosig:0,beige:1,mittel:1,oliv:1,warm:2,bronze:2,braun:3,tiefbraun:3,dunkel:4,ebenholz:4};
const helligkeit=h=>{h=h||'hell';if(h in HELLE)return HELLE[h];const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h);if(!m)return 0;const l=(parseInt(m[1],16)*.3+parseInt(m[2],16)*.59+parseInt(m[3],16)*.11)/255;return l>.74?0:l>.62?1:l>.47?2:l>.33?3:4};
const gruppe=a=>a<13?0:a<18?1:a<58?2:3;
const streu=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return h>>>0};
// Identität: Merkmale, die ein Mensch behält. Frisur, Bart, Gesichtsregler zählen nur mit, wenn sonst kaum etwas angegeben ist, Kleidung zuletzt.
const alterVon=op=>op.alter??30;
export function waehle(op){const kind=op.alter===undefined&&op.groesse&&op.groesse<1.45,alter=op.alter??(kind?Math.max(3,Math.round((op.groesse-.75)*16)):op.frau?25:29),g=gruppe(alter),h=helligkeit(op.haut),frau=!!op.frau;
  const teil=l=>l.filter(k=>op[k]!==undefined).map(k=>k+':'+JSON.stringify(op[k]));let id=teil(['haut','haarfarbe','auge','groesse','alter']);if(id.length<3)id=id.concat(teil(['haar','nase','kiefer','wange','lippen','bart','brille','breit','bauch','gewicht']));if(id.length<2)id=id.concat(teil(['oben','unten','schuhe','jacke','rock','hose','aermel']));
  let k=PERSONEN.map(p=>{const o=p.optionen;const d=(o.frau===frau?0:100)+Math.abs(gruppe(o.alter)-g)*20+Math.abs(HELLE[o.haut]-h)*3;return[d,p]});const m=Math.min(...k.map(x=>x[0]));k=k.filter(x=>x[0]<=m+(m>=20?6:3));return k[streu((frau?'f':'m')+id.join('|'))%k.length][1]}
// Optionen des Aufrufers mit der Person verbinden. Ergebnis: vollständige op für den Konstruktor, op.gesicht = Formgewichte
export function verbinde(op={}){const g=op.gesicht;if(typeof g==='object'&&g!==null)return op;if(g===false)return op;
  const p=person(g);if(p){const o={...p.optionen,...op,gesicht:p.formen,person:p.nr};if(op.frau!==undefined&&!!op.frau!==p.optionen.frau){if(op.haar===undefined)o.haar=op.frau?'lang':'kurz';if(op.bart===undefined)delete o.bart;if(op.groesse===undefined)delete o.groesse}return o}
  if(g!==undefined&&g!==null)return op;// eigene Registrierung oder unbekannte Nummer: mensch.js
  const q=waehle(op),o=q.optionen,aus={...op,gesicht:q.formen,person:q.nr};
  if(op.haar===undefined&&(op.frau||op.haarfarbe===undefined))aus.haar=op.frau?(LANGHAAR.has(o.haar)?o.haar:'lang'):(o.haar==='glatze'||(o.haar==='geheimrat'||o.haar==='kranz')&&alterVon(op)<58?'kurz':o.haar);
  for(const k of ['haarfarbe','auge','brauen','sommersprossen'])if(op[k]===undefined&&o[k]!==undefined)aus[k]=o[k];
  if(op.haarfarbe===undefined&&op.graue===undefined&&o.graue)aus.graue=o.graue;
  if(op.alter===undefined&&!(op.groesse&&op.groesse<1.45)&&o.alter>=20&&o.alter<=46)aus.alter=o.alter;
  if(op.herkunft===undefined&&o.herkunft&&(op.haut===undefined?false:HELLE[o.haut]===helligkeit(op.haut)))aus.herkunft=o.herkunft;
  return aus}

// Figuren für „Crippen" (Montrose 1910): frei erfundene Gesichter, nicht nach den historischen Fotos gebaut.
export default({S,M,F})=>({
 // Mann im Anzug (Melone kommt als Geometrie dazu)
 cr1:[{...M,age:.66,weight:.53,height:.5,muscle:.48,skin:'middleage_caucasian_male',eyes:'grey',hair:'short04',hairTint:'#4a3a2c',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#3b3d42'),suit_trousers:S('solid','#33353a'),oxfords:S('nappa','#17130f','#0f0c0a')}},['idle','walk','look_around','talk_gestures']],
 // „Der Junge": junge Frau mit kurzem Haar im Anzug
 cr2:[{...F,age:.47,weight:.45,height:.47,skin:'young_caucasian_female',eyes:'brown',hair:'short02',hairTint:'#5a3e28',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#6b5138'),suit_trousers:S('solid','#5c4630'),oxfords:S('nappa','#2a1b12','#1a100a')}},['idle','walk','look_around']],
 // Kapitän: dunkelblaue Jacke, Schnurrbart
 cr3:[{...M,age:.62,weight:.54,height:.6,muscle:.6,skin:'middleage_caucasian_male',eyes:'blue',hair:'short01',hairTint:'#4b3a2a',facialHair:'mustache',beardColor:'#4b3a2a',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#18202f'),suit_trousers:S('solid','#171d2a'),oxfords:S('nappa','#14110e','#0c0a08')}},['idle','walk','look_around','talk_gestures']],
 // Funker: jung, graublaue Uniformjacke
 cr4:[{...M,age:.5,weight:.46,height:.58,muscle:.5,skin:'young_caucasian_male',eyes:'bluegreen',hair:'short02',hairTint:'#6a4a2e',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#3d4652'),suit_trousers:S('solid','#2a2d34')}},['idle','sit_idle','look_around']],
 // Lotse: schwerer dunkler Überzieher, Schnurrbart
 cr5:[{...M,age:.7,weight:.6,height:.64,muscle:.62,skin:'middleage_caucasian_male',eyes:'brown',hair:'short01',hairTint:'#77695a',facialHair:'mustache',beardColor:'#7a6a58',top:'techwear_jacket',jacket:'overcoat',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{overcoat:S('solid','#20262f','#20262f'),techwear_jacket:S('solid','#1b2028','#1b2028'),suit_trousers:S('solid','#1d2026')}},['idle','walk','look_around','point']],
 // Ruderer im Lotsenboot
 cr6:[{...M,age:.56,weight:.53,height:.58,muscle:.66,skin:'middleage_caucasian_male',eyes:'brown',hair:'short02',hairTint:'#3a2a1e',facialHair:'stubble',top:'techwear_jacket',bottom:'suit_trousers',shoes:'combat_boots',garmentStyles:{techwear_jacket:S('solid','#3f4a55','#3f4a55'),suit_trousers:S('solid','#33302b')}},['idle','sit_idle']]});

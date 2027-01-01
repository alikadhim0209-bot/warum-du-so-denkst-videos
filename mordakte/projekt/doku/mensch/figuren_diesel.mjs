// Figuren für „Rudolf Diesel 1913": Gesichter frei erfunden. Der Erfinder selbst ist nur von hinten oder im Schatten zu sehen.
export default({S,M,F})=>({
 // Steward: jung, helle Jacke, schwarze Krawatte
 ds1:[{...M,age:.52,weight:.46,height:.6,muscle:.54,skin:'young_caucasian_male2',eyes:'blue',hair:'short02',hairTint:'#4a3322',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#d9d4c8','#d9d4c8'),suit_trousers:S('solid','#191b21'),oxfords:S('nappa','#15110f','#0d0b0a')}},['idle','walk','open_door','look_around','talk']],
 // Reisender in Mantel und Hut (nur von hinten)
 dz1:[{...M,age:.72,weight:.54,height:.64,muscle:.55,skin:'middleage_caucasian_male',eyes:'bluegreen',hair:'short02',hairTint:'#6f685f',top:'suit_shirt_tie',jacket:'overcoat',bottom:'suit_trousers',shoes:'oxfords',hat:'fedora01',garmentStyles:{overcoat:S('solid','#2f3136','#2f3136'),suit_trousers:S('solid','#22242a'),oxfords:S('nappa','#15110f','#0d0b0a')}},['idle','walk','look_around']],
 // derselbe Reisende im Anzug (Speisesaal, Gang)
 dz2:[{...M,age:.72,weight:.54,height:.64,muscle:.55,skin:'middleage_caucasian_male',eyes:'bluegreen',hair:'short02',hairTint:'#6f685f',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#26282f','#26282f'),suit_trousers:S('solid','#26282f'),oxfords:S('nappa','#15110f','#0d0b0a')}},['sit_idle','walk','idle','open_door']],
 // Lotse, älter, Schnurrbart, dunkles Ölzeug
 dm1:[{...M,age:.66,weight:.56,height:.58,muscle:.66,skin:'middleage_caucasian_male',eyes:'blue',hair:'short01',hairTint:'#6a5238',facialHair:'full_beard',beardColor:'#6a5238',top:'techwear_jacket',bottom:'suit_trousers',shoes:'tall_boots',garmentStyles:{techwear_jacket:S('solid','#26333f','#26333f'),suit_trousers:S('solid','#33302a'),tall_boots:S('nappa','#17130f','#0f0c0a')}},['idle','look_around','point','pick_up']],
 // Sohn, Anfang 20, dunkler Anzug (Gesicht erfunden, im Halbdunkel)
 do1:[{...M,age:.48,weight:.45,height:.62,muscle:.5,skin:'young_caucasian_male',eyes:'brown',hair:'short04',hairTint:'#3d2c20',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#1b1d22','#1b1d22'),suit_trousers:S('solid','#1b1d22')}},['idle','look_around','pick_up','sit_idle']],
 // Dame im Speisesaal
 dg1:[{...F,age:.56,weight:.48,height:.5,skin:'middleage_caucasian_female',eyes:'brown',hair:'elvs_reverse_french_braid_bun',hairTint:'#5a3b28',top:'silk_blouse',bottom:'pencil_skirt_maxi',shoes:'loafers',garmentStyles:{silk_blouse:S('solid','#6b2f36'),pencil_skirt_maxi:S('solid','#2a2328')}},['sit_idle','idle','talk']],
});

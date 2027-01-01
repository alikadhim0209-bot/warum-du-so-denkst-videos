// Figuren für „Le Prince" (Dijon und Paris 1890): Gesichter frei erfunden. Der Erfinder selbst ist nur von hinten oder im Dampf zu sehen.
export default({S,M,F})=>({
 // Der Erfinder (nur von hinten): schwarzer Überrock, Melone kommt als Geometrie dazu
 lp1:[{...M,age:.68,weight:.55,height:.72,muscle:.56,skin:'middleage_caucasian_male',eyes:'brown',hair:'short02',hairTint:'#4a4038',top:'suit_shirt_tie',jacket:'overcoat',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{overcoat:S('solid','#2b2d33','#2b2d33'),suit_trousers:S('solid','#25262b'),oxfords:S('nappa','#15110f','#0d0b0a')}},['idle','walk','look_around']],
 // Der Bruder: graubrauner Anzug, Schnurrbart
 lp2:[{...M,age:.64,weight:.58,height:.58,muscle:.5,skin:'middleage_caucasian_male',eyes:'blue',hair:'short04',hairTint:'#6b5138',facialHair:'mustache',beardColor:'#6b5138',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#5b4c3d'),suit_trousers:S('solid','#4a4036'),oxfords:S('nappa','#2a1b12','#1a100a')}},['idle','walk','look_around','wave']],
 // Freund in Paris: junger Mann, blaugrauer Anzug
 lp3:[{...M,age:.52,weight:.47,height:.62,muscle:.52,skin:'young_caucasian_male',eyes:'bluegreen',hair:'short02',hairTint:'#3a2a1e',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#3c4a5c'),suit_trousers:S('solid','#343c49'),oxfords:S('nappa','#17130f','#0f0c0a')}},['idle','walk','look_around']],
 // Freundin in Paris: dunkelrote Bluse, langer Rock (Rock und Hut als Geometrie)
 lp4:[{...F,age:.5,weight:.46,height:.5,skin:'young_caucasian_female',eyes:'brown',hair:'elvs_reverse_french_braid_bun',hairTint:'#5a3b28',top:'silk_blouse',bottom:'pencil_skirt_maxi',shoes:'loafers',garmentStyles:{silk_blouse:S('solid','#6d2f35'),pencil_skirt_maxi:S('solid','#2c2630')}},['idle','walk','look_around']],
 // Schaffner: dunkelblaue Uniform, Bart
 lp5:[{...M,age:.72,weight:.6,height:.55,muscle:.55,skin:'middleage_caucasian_male',eyes:'brown',hair:'short01',hairTint:'#8a8078',facialHair:'full_beard',beardColor:'#8a8078',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#1b2740'),suit_trousers:S('solid','#1a2030')}},['idle','walk','look_around']]});

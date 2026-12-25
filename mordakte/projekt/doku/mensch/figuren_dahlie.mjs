// Figuren für „Die Schwarze Dahlie“: frei erfundene Gesichter, keine echten Personen nachgebaut. Schirmmütze, Hosenträger, Kinderwagen kommen als Geometrie aus dahlie/gemein.js dazu.
export default({S,M,F})=>({
 // junge Frau im schwarzen Kostüm, weiße Bluse, helle Handschuhe
 es1:[{...F,age:.47,weight:.45,height:.5,skin:'young_caucasian_female',eyes:'brown',hair:'culturalibre_hair_01',hairTint:'#1c1513',top:'silk_blouse',jacket:'suit_jacket',bottom:'pencil_skirt_midi',shoes:'heels',accessories:['gloves'],garmentStyles:{silk_blouse:S('solid','#efece4','#efece4'),suit_jacket:S('solid','#17171b'),pencil_skirt_midi:S('solid','#17171b'),gloves:S('leather','#e6e0d2'),heels:S('nappa','#141012','#0c0a0b')}},['idle','walk','sit_idle','look_around','sleep','phone_call']],
 // junger Vertreter, rötliches Haar, heller Anzug
 es2:[{...M,age:.5,weight:.48,height:.58,muscle:.55,skin:'young_caucasian_male2',eyes:'brown',hair:'short02',hairTint:'#8a4526',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#8c7f69'),suit_trousers:S('solid','#8c7f69'),oxfords:S('nappa','#3a2416','#2a180e')}},['idle','walk','sit_idle','drive_car','talk_gestures','look_around']],
 // junge Mutter mit Mantel
 es3:[{...F,age:.52,weight:.48,height:.52,skin:'young_caucasian_female2',eyes:'brown',hair:'elvs_reverse_french_braid_bun',hairTint:'#6a4629',top:'silk_blouse',jacket:'overcoat',bottom:'pencil_skirt_midi',shoes:'loafers',garmentStyles:{silk_blouse:S('solid','#c9b6a0'),overcoat:S('solid','#5e6f63','#5e6f63'),pencil_skirt_midi:S('solid','#4a4038'),loafers:S('nappa','#3a2418')}},['idle','walk','push','look_around','run']],
 // Streifenpolizist
 es4:[{...M,age:.62,weight:.55,height:.62,muscle:.62,skin:'middleage_caucasian_male',hair:'short01',hairTint:'#2c211a',top:'uniform_shirt_long',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{uniform_shirt_long:S('solid','#1b2436','#1b2436'),suit_trousers:S('solid','#1a2232'),oxfords:S('nappa','#121010','#0c0a0a')}},['idle','walk','look_around','point','crouch']],
 // Kassiererin im Kino
 es5:[{...F,age:.46,weight:.46,height:.5,skin:'young_caucasian_female',eyes:'blue',hair:'culturalibre_hair_05',hairTint:'#c19a5a',top:'silk_blouse',bottom:'pencil_skirt_midi',shoes:'loafers',garmentStyles:{silk_blouse:S('solid','#8f2f33','#8f2f33'),pencil_skirt_midi:S('solid','#2b2c33'),loafers:S('nappa','#1c1410')}},['idle','walk','crouch','look_around','talk_gestures']],
 // Redakteur und Reporter in Hemdsärmeln
 es6:[{...M,age:.68,weight:.58,height:.57,skin:'middleage_caucasian_male',eyes:'brown',hair:'short04',hairTint:'#6d655c',top:'uniform_shirt_long',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{uniform_shirt_long:S('solid','#dfdacb','#dfdacb'),suit_trousers:S('solid','#3a352e'),oxfords:S('nappa','#2a1c12','#1c120b')}},['sit_idle','phone_call','idle','talk_gestures','look_around','walk']],
});

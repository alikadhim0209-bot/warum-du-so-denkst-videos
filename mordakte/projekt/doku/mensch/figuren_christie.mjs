// Figuren für „Agatha Christie 1926": Gesichter frei erfunden, keine echte Person nachgebaut. Die Schriftstellerin meist von hinten oder im Halbdunkel.
export default({S,M,F})=>({
 // Frau, Mitte 30, rotblonder Bob, dunkler Tagesmantel
 ac1:[{...F,age:.55,weight:.5,height:.56,skin:'middleage_caucasian_female',eyes:'grey',hair:'toigo_curled_under_bob',hairTint:'#6e3f22',top:'silk_blouse',jacket:'overcoat',bottom:'pencil_skirt_midi',shoes:'loafers',garmentStyles:{silk_blouse:S('solid','#cfc6b4'),overcoat:S('solid','#3c2f33','#3c2f33'),pencil_skirt_midi:S('solid','#3c2f33'),loafers:S('nappa','#1a1210','#0d0b0a')}},['idle','walk','look_around','drive_car','sit_idle']],
 // dieselbe Frau ohne Mantel, Bluse und Rock (Hotel)
 ac2:[{...F,age:.55,weight:.5,height:.56,skin:'middleage_caucasian_female',eyes:'grey',hair:'toigo_curled_under_bob',hairTint:'#6e3f22',top:'silk_blouse',bottom:'pencil_skirt_midi',shoes:'loafers',garmentStyles:{silk_blouse:S('solid','#40605c'),pencil_skirt_midi:S('solid','#2c3f3d'),loafers:S('nappa','#1a1210','#0d0b0a')}},['idle','walk','sit_idle','look_around']],
 // Ehemann, Ende 30, dreiteilig wirkender grauer Anzug
 ac3:[{...M,age:.57,weight:.47,height:.66,muscle:.56,skin:'middleage_caucasian_male',eyes:'blue',hair:'short02',hairTint:'#3b2b20',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#3a3e46','#3a3e46'),suit_trousers:S('solid','#33363d'),oxfords:S('nappa','#15110f','#0d0b0a')}},['idle','sit_idle','look_around','walk']],
 // Polizist, langer dunkelblauer Mantel, Helm als Geometrie
 ac4:[{...M,age:.56,weight:.54,height:.64,muscle:.62,skin:'young_caucasian_male2',eyes:'brown',hair:'short01',hairTint:'#3a2a1e',facialHair:'mustache',beardColor:'#3a2a1e',top:'techwear_jacket',jacket:'overcoat',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{overcoat:S('solid','#161e2e','#161e2e'),techwear_jacket:S('solid','#161e2e','#161e2e'),suit_trousers:S('solid','#151b28'),oxfords:S('nappa','#141010','#0c0a0a')}},['idle','walk','look_around','crouch','point']],
 // Freiwilliger, Tweed, Mütze als Geometrie
 ac5:[{...M,age:.66,weight:.55,height:.56,muscle:.56,skin:'middleage_caucasian_male',eyes:'blue',hair:'short04',hairTint:'#6b5a48',top:'suit_shirt_tie',jacket:'overcoat',bottom:'suit_trousers',shoes:'tall_boots',garmentStyles:{overcoat:S('solid','#5b4a35','#5b4a35'),suit_trousers:S('solid','#3c352b'),tall_boots:S('nappa','#211812','#120f0c')}},['idle','walk','look_around']],
 // Medium, um 60, schwarzer Anzug, grauer Bart
 ac6:[{...M,age:.76,weight:.48,height:.56,muscle:.48,skin:'old_caucasian_male',eyes:'grey',hair:'short04',hairTint:'#a39c92',facialHair:'full_beard',beardColor:'#a39c92',top:'suit_shirt_tie',jacket:'suit_jacket',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_jacket:S('solid','#17161a','#17161a'),suit_trousers:S('solid','#17161a')}},['idle','sit_idle','look_around']],
});

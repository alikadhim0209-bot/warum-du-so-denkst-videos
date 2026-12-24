// Figuren für „Amelia Earhart". Gesichter allgemein, kein echtes Gesicht nachgebaut.
export default ({S,M,F})=>({
 // Pilotin: kurzes Haar, helles Hemd, lange Hose (Dossier Abschnitt 10: keine Lederhaube, keine Brille)
 x1:[{...F,age:.56,weight:.4,height:.6,skin:'young_caucasian_female',eyes:'brown',hair:'culturalibre_hair_05',hairTint:'#a07848',top:'camp_shirt',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{camp_shirt:S('solid','#d9cdb2','#d9cdb2'),suit_trousers:S('solid','#6a5a46'),oxfords:S('nappa','#3a2418','#2a180e')}},['idle','walk','sit_idle','look_around','drive_car','wave','talk_gestures']],
 // Navigator, 44
 x2:[{...M,age:.66,weight:.46,height:.64,muscle:.52,skin:'middleage_caucasian_male',eyes:'bluegreen',hair:'short02',hairTint:'#3a2618',top:'camp_shirt',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{camp_shirt:S('solid','#9fb1bc','#9fb1bc'),suit_trousers:S('solid','#33383f'),oxfords:S('nappa','#241812','#17100b')}},['idle','walk','sit_idle','look_around','drive_car','point','talk_gestures']],
 // Funker mit Kopfhörern
 x3:[{...M,age:.5,weight:.48,height:.56,muscle:.54,skin:'young_caucasian_male2',eyes:'brown',hair:'short01',hairTint:'#2b1f17',top:'camp_shirt',bottom:'suit_trousers',shoes:'oxfords',accessories:['headphones'],garmentStyles:{camp_shirt:S('solid','#c9c2ac','#c9c2ac'),suit_trousers:S('solid','#8d8468'),headphones:S('solid','#17181b','#3a3c41'),oxfords:S('nappa','#17130f','#0f0c0a')}},['sit_idle','drive_car','idle','look_around','talk']],
 // Seemann
 x4:[{...M,age:.56,weight:.54,height:.62,muscle:.62,skin:'young_caucasian_male',eyes:'bluegreen',hair:'short01',hairTint:'#8a6238',top:'camp_shirt',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{camp_shirt:S('solid','#d9d8d0','#d9d8d0'),suit_trousers:S('solid','#c9c5b6'),oxfords:S('nappa','#17130f','#0f0c0a')}},['idle','walk','look_around','point','sit_idle','talk_gestures','drive_car']],
 // Pflegehelferin, Toronto 1918
 x5:[{...F,age:.44,weight:.42,height:.56,skin:'young_caucasian_female',eyes:'brown',hair:'elvs_reverse_french_braid_bun',hairTint:'#8a6440',top:'silk_blouse',bottom:'pencil_skirt_maxi',shoes:'loafers',accessories:['apron'],garmentStyles:{silk_blouse:S('solid','#8fa3b5'),pencil_skirt_maxi:S('solid','#7d92a6'),apron:S('solid','#eceae2','#eceae2'),loafers:S('nappa','#241a14')}},['idle','walk','look_around','crouch','talk_gestures','sit_idle']],
 // Patient
 x6:[{...M,age:.5,weight:.44,height:.58,muscle:.52,skin:'young_caucasian_male2',eyes:'brown',hair:'short02',hairTint:'#4a3423',top:'silk_blouse',bottom:'suit_trousers',shoes:'none',garmentStyles:{silk_blouse:S('solid','#b9c6cf','#b9c6cf'),suit_trousers:S('solid','#a9b6bf')}},['sleep','sit_idle','idle','look_around','walk']],
});

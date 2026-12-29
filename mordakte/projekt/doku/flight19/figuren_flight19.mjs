// Figuren für „Flight 19": Gesichter frei erfunden, nicht nach den historischen Fotos gebaut.
// Backen: node flight19/backen_f19.mjs o1,o2,o3,o4  ->  flight19/fig/*.glb
const AN=(S,c)=>({uniform_shirt_long:S('solid',c,c),cargo_pants:S('solid',c,c)});
export default({S,M,F})=>({
 // Fluglehrer, Ende 20, dunkles Haar
 o1:[{...M,age:.56,weight:.5,height:.6,muscle:.58,skin:'young_caucasian_male2',eyes:'brown',hair:'short02',hairTint:'#33241a',top:'uniform_shirt_long',bottom:'cargo_pants',shoes:'combat_boots',garmentStyles:AN(S,'#9c8a62')},['sit_idle','drive_car','idle','walk','look_around','talk_gestures']],
 // Flugschüler, Anfang 20, blond
 o2:[{...M,age:.46,weight:.46,height:.62,muscle:.56,skin:'young_caucasian_male',eyes:'blue',hair:'short01',hairTint:'#b48d56',top:'uniform_shirt_long',bottom:'cargo_pants',shoes:'combat_boots',garmentStyles:AN(S,'#a3926a')},['sit_idle','drive_car','idle','walk','look_around','talk']],
 // zweiter Pilot, um 25, braunes Haar
 o3:[{...M,age:.52,weight:.52,height:.57,muscle:.62,skin:'young_caucasian_male',eyes:'bluegreen',hair:'short04',hairTint:'#6a4a30',top:'uniform_shirt_long',bottom:'cargo_pants',shoes:'combat_boots',garmentStyles:AN(S,'#8d7e5a')},['sit_idle','drive_car','idle','walk','look_around','talk','open_door']],
 // Offizier, um 45, Khakihemd mit Krawatte
 o4:[{...M,age:.66,weight:.55,height:.58,muscle:.55,skin:'middleage_caucasian_male',eyes:'bluegreen',hair:'short02',hairTint:'#5a4636',top:'suit_shirt_tie',bottom:'suit_trousers',shoes:'oxfords',garmentStyles:{suit_shirt_tie:S('solid','#b5a47c','#b5a47c'),suit_trousers:S('solid','#a2916a'),oxfords:S('nappa','#3a2414','#241509')}},['idle','walk','phone_call','talk_gestures','point','sit_idle']],
});

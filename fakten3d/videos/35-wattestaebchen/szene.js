import * as M from './menschen.js';
import * as K from './koerper.js';
export default {stimmung:'lustig',
szenen:[
{name:'Geteiltes Bild',ab:{satz:0},bau:b=>M.geteilt(b)},
{name:'Spiegel',ab:{satz:1},bau:M.spiegel},
{name:'Nerven',ab:{satz:2},bau:K.nerven},
{name:'Husten',ab:{satz:3},bau:M.husten},
{name:'Kolben',ab:{satz:4},bau:K.kolben},
{name:'Flur',ab:{satz:5},bau:K.flur},
{name:'Vor der Tür',ab:{satz:5,wort:'und'},bau:K.tuer},
{name:'Trommelfell',ab:{satz:6},bau:K.verwandlung},
{name:'Trocken',ab:{satz:7},bau:K.trocken},
{name:'Wieder ran',ab:{satz:7,wort:'deshalb'},bau:M.wiederRan},
{name:'Kauen',ab:{satz:8},bau:K.kauen},
{name:'Butterbrot',ab:{satz:9},bau:M.butterbrot},
{name:'Schleife',ab:{satz:10,wort:'Ohr',versatz:.45},bau:b=>M.geteilt(b,true)}],
ton:[{sfx:'kratzen',ab:{satz:0},vol:.3,versatz:-.1},{sfx:'matsch',ab:{satz:0,wort:'stopft'},vol:.4},{sfx:'matsch',ab:{satz:0,wort:'gerade'},vol:.4},{sfx:'whoosh',ab:{satz:1,wort:'trotzdem'},vol:.45},{sfx:'falsch',ab:{satz:1,wort:'herrlich'},vol:.3,versatz:.1},
{sfx:'whoosh',ab:{satz:2},vol:.45,versatz:-.05},{sfx:'zisch',ab:{satz:2,wort:'Nerven'},vol:.3},{sfx:'puff',ab:{satz:3,wort:'husten'},vol:.6,versatz:-.22},{sfx:'puff',ab:{satz:3,wort:'husten'},vol:.5,versatz:.04},{sfx:'boing',ab:{satz:3,wort:'husten'},vol:.3,versatz:.35},
{sfx:'wumms',ab:{satz:4},vol:.35},{sfx:'matsch',ab:{satz:4,wort:'schiebt'},vol:.55},{sfx:'matsch',ab:{satz:4,wort:'tiefer'},vol:.55},{sfx:'kratzen',ab:{satz:5},vol:.4},{sfx:'kratzen',ab:{satz:5,wort:'fegst'},vol:.4},{sfx:'kratzen',ab:{satz:5,wort:'Flur'},vol:.4},{sfx:'matsch',ab:{satz:5,wort:'stopfst'},vol:.45},{sfx:'plopp',ab:{satz:5,wort:'Tür'},vol:.5},
{sfx:'whoosh',ab:{satz:6},vol:.45,versatz:.1},{sfx:'trommeln',ab:{satz:6,wort:'Trommelfell'},vol:.55},{sfx:'knack',ab:{satz:7,wort:'austrocknen'},vol:.3},{sfx:'klick',ab:{satz:7,wort:'jucken'},vol:.35},{sfx:'klirr',ab:{satz:7,wort:'wieder'},vol:.35},
{sfx:'knack',ab:{satz:8},vol:.45,versatz:.1},{sfx:'knack',ab:{satz:8,wort:'Kauen'},vol:.45},{sfx:'knack',ab:{satz:8,wort:'Schmalz'},vol:.45},{sfx:'plopp',ab:{satz:8,wort:'draußen'},vol:.45},{sfx:'knack',ab:{satz:9,wort:'Butterbrot'},vol:.5,versatz:.1},{sfx:'ding',ab:{satz:10,wort:'nicht'},vol:.3}]};

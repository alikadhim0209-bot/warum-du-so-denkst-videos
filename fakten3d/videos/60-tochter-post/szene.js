import {szenen as A} from './s_raum1.js';import {szenen as B} from './s_raum2.js';import {szenen as C} from './s_zug.js';import {szenen as D} from './s_halt.js';import {szenen as E} from './s_ende.js';import klang from './klang.js';
const szenen=[...A,...B,...C,...D,...E];
export default {stimmung:'lustig',look:'warm',musik:'ohne',ton:klang(szenen),szenen};

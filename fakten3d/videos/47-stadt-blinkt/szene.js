// 47 – Warum blinkt die Stadt? 13 Bilder, Aufbau in eigenen Dateien
import {hebel,morse,kreisen,autos,schluss} from './szenen_haus.js';import {karteS,gewitter,ruetteln} from './szenen_luft.js';import {mondS,landung,schlamm,ziehen,start} from './szenen_bahn.js';import {ton} from './ton.js';
export default {stimmung:'spannung',musik:'musik-spannung_1',szenen:[hebel,karteS,gewitter,morse,ruetteln,kreisen,autos,mondS,landung,schlamm,ziehen,start,schluss],ton};

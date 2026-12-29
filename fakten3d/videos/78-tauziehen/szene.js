import TON from './ton.js';import A from './s_a.js';import B from './s_b.js';import C from './s_c.js';import DD from './s_d.js';import EE from './s_e.js';
export default {stimmung:'neugier',look:'warm',musik:'ohne',ton:TON,szenen:[A,B,C,DD,EE].flatMap(x=>Object.values(x))};

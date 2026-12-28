import {szenen1} from './szenen1.js';
import {szenen2} from './szenen2.js';
import {szenen3} from './szenen3.js';
import {szenenV} from './versuch.js';
import ton from './ton.js';
import {szenen4} from './szenen4.js';
const FILM=[...szenen1,...szenen2,...szenen3,...szenenV,...szenen4];
export default {stimmung:'ohne',musik:'ohne',szenen:FILM,ton:ton(FILM)};
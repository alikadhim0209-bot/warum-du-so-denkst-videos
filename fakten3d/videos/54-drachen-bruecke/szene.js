import {tonliste} from './klang.js';import * as A from './s_stumpf.js';import * as B from './s_drueben.js';import * as C from './s_fluss.js';import * as E from './stube.js';import * as F from './s_ende.js';
const N=[...A.szenen,...B.szenen,...C.szenen,...E.szenen,...F.szenen],nr=s=>parseFloat(s.name)+(/^\d+b/.test(s.name)?.5:0);
export default{stimmung:'neugier',musik:'ohne',szenen:N.sort((a,b)=>nr(a)-nr(b)),ton:tonliste()};

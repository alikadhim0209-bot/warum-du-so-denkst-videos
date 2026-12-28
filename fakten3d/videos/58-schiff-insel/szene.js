// 58 Schiff-Insel – Szenenfolge
import * as A from './s_anfang.js';import * as B from './s_nacht.js';import * as C from './s_ufer.js';import * as D from './s_meer.js';import * as E from './s_ende.js';
import {tonliste} from './klang.js';
const N=[...A.szenen,...B.szenen,...C.szenen,...D.szenen,...E.szenen],nr=s=>parseFloat(s.name)+(/^\d+b/.test(s.name)?.3:/^\d+c/.test(s.name)?.6:0);
export default{stimmung:'neugier',musik:'ohne',szenen:N.sort((a,b)=>nr(a)-nr(b)),ton:tonliste()};

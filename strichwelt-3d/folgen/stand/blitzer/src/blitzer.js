// Why Police Started Taking Pictures. Einstellungen in blitzer_1.js .. blitzer_5.js
import { folge } from './folge.js';
import * as A from './blitzer_1.js';
import * as B from './blitzer_2.js';
import * as C from './blitzer_3.js';
import * as D from './blitzer_4.js';
import * as E from './blitzer_5.js';
export async function build(R, plan, q) { return folge(R, plan, [...A.szenen(plan), ...B.szenen(plan), ...C.szenen(plan), ...D.szenen(plan), ...E.szenen(plan)]); }

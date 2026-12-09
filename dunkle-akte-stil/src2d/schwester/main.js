import { SHOTS as S1 } from './scene.js';
import { SHOTS2 } from './s2.js';
import { SHOTS3 } from './s3.js';
import { SHOTS4 } from './s4.js';
import { TEST } from './rigtest.js';
import { SHOTSV2A } from './v2a.js';
import { SHOTSV2B } from './v2b.js';
import { SHOTSV3 } from './v3.js';
export const SHOTS = { ...TEST, ...S1, ...SHOTS2, ...SHOTS3, ...SHOTS4, ...SHOTSV2A, ...SHOTSV2B, ...SHOTSV3 };

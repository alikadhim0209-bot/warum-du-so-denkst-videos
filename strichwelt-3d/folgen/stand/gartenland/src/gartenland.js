// Folge "gartenland": Er macht aus seinem GARTEN ein eigenes LAND
import { folge } from './folge.js';
const lade = async (n) => { try { return (await import(`./gartenland_${n}.js`)).teil; } catch (e) { if (!/Failed to fetch|404/.test(e.message)) console.log('Teil ' + n, e.message, e.stack); return null; } };
const alle = (await Promise.all([1, 2, 3, 4, 5, 6].map(lade))).filter(Boolean);
export async function build(R, plan, q) { return folge(R, plan, alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab)); }

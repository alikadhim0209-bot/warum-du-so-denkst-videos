// Folge "marathon": Der verrueckteste MARATHON der Welt. Einer faehrt AUTO (quer, 7 Kapitel)
import { folge } from './folge.js';
const lade = async (n) => { try { return (await import(`./marathon_${n}.js`)).teil; } catch (e) { if (!/Failed to fetch|404/.test(e.message)) console.log('Teil ' + n, e.message, e.stack); return null; } };
const alle = (await Promise.all([1, 2, 3, 4, 5, 6, 7].map(lade))).filter(Boolean);
export async function build(R, plan, q) { return folge(R, plan, alle.flatMap((f) => f(plan)).sort((a, b) => a.ab - b.ab)); }

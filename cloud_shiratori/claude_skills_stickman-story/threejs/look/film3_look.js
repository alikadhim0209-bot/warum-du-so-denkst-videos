// Look „film3“ (barber01 v6_look, Ali 14.12.2026): wie film2, dazu sanftere Lampen, weniger Gelb, Figuren klarer, weniger Unschärfe, weichere Schatten,
// kühlere Gebäude und blauerer Himmel außen. Einschalten: --look film3 (film = v3, film2 = v4 bleiben).
import { erstelle as basis } from './film_look.js';
export const erstelle = ctx => basis(ctx, 'film3');

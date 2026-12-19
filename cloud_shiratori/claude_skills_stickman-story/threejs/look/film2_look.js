// Look „film2“ (barber01 v4_look, Ali 14.12.2026, MASTER_PROMPT_VISUELL.md): gleiche Bausteine wie film_look.js, anderes Farb-/Lichtprofil.
// Einschalten: node render_three.mjs ... --look film2   (film = v3 bleibt unverändert)
import { erstelle as basis } from './film_look.js';
export const erstelle = ctx => basis(ctx, 'film2');

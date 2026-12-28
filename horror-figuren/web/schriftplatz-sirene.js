// Freier Platz fuer jeden Untertitel: Nummer -> { Szene: [Mitte x, Mitte y, Woerter je Zeile] }. Ausgemessen gegen Haende, Funkgeraet, Lampe, Halter, Gesichter, Plakat, Karte.
export const PLATZ = {
  0: { 0: [472, 1410, [1]] },   // Marten?
  1: { 0: [332, 1430, [2, 2]] },   // Hier stehen/drei Masten.
  2: { 1: [538, 1290, [4]] },   // Auf der Karte ist
  3: { 1: [540, 1290, [2]] },   // nur einer.
  4: { 2: [330, 1430, [2, 1]] },   // Und welcher/davon
  5: { 2: [330, 1430, [2, 2]], 3: [326, 1330, [2, 2]] },   // heult jede/Nacht das
  6: { 3: [324, 1330, [2]], 4: [324, 1330, [2]] },   // Dorf wach?
  7: { 4: [377, 1330, [3, 1]] },   // Der alte, am/Waldrand.
  8: { 4: [545, 1370, [4]] },   // Da ist seit Jahren
  9: { 4: [542, 1420, [2, 2]] },   // kein Strom/mehr drauf.
  10: { 5: [356, 1230, [2, 2]] },   // Und da/schickst du
  11: { 5: [374, 1230, [1, 2]] },   // mich allein hin?
  12: { 5: [401, 1230, [2]] },   // Alles gut.
  13: { 5: [338, 1230, [2, 1]], 6: [338, 1230, [2, 1]] },   // Geh einfach/weiter.
  14: { 7: [600, 1437, [2, 2]], 8: [540, 1480, [4]] },   // Hier hängt/noch der
  15: { 8: [540, 1480, [3]], 9: [401, 1480, [3]] },   // Zettel von dem
  16: { 9: [540, 1480, [1]] },   // Wanderer.
  17: { 9: [819, 1380, [1, 1, 2]] },   // Seit Oktober/ist der
  18: { 9: [755, 1380, [1]] },   // weg.
  19: { 11: [540, 1410, [3]] },   // Das Kabel ist
  20: { 11: [540, 1410, [1]], 12: [542, 1330, [1]] },   // durchgeschnitten.
  21: { 12: [314, 1370, [2, 2]] },   // Marten, der/kann gar
  22: { 12: [546, 1370, [2]] },   // nicht heulen.
  23: { 15: [535, 1340, [2, 2]] },   // Das kam/nicht von
  24: { 15: [538, 1340, [1]] },   // hier!
  25: { 15: [429, 1430, [3, 1]] },   // Hast du das/gehört?
  26: { 16: [540, 1437, [1, 2]] },   // Donnerstag,/elf Uhr.
  27: { 16: [540, 1437, [1]] },   // Probealarm.
  28: { 17: [286, 1130, [2, 1, 1]], 18: [691, 1330, [2, 1, 1]] },   // Heute ist/Samstag, Marten.
  29: { 18: [736, 1330, [2]] },   // Warte mal.
  30: { 18: [742, 1330, [2, 2]], 19: [352, 1330, [2, 2]] },   // Eben waren/es drei.
  31: { 19: [273, 1360, [2, 2]], 20: [273, 1360, [2, 2]] },   // Jetzt sind/es zwei.
  32: { 21: [536, 1350, [2]] },   // Alles gut.
  33: { 21: [533, 1350, [2, 1]] },   // Geh einfach/weiter.
  34: { 22: [440, 1480, [1]] },   // Hallo?
  35: { 22: [379, 1330, [2, 1]] },   // Ist da jemand?
  36: { 22: [286, 1380, [2, 2]] },   // Ich finde/den Weg
  37: { 22: [539, 1420, [2]] },   // nicht mehr.
  38: { 23: [405, 1330, [1]] },   // Feuerwehr!
  39: { 23: [405, 1330, [2]] },   // Alles gut!
  40: { 23: [403, 1330, [1, 2]] },   // Kommen/Sie raus!
  41: { 24: [535, 1330, [2, 2]], 25: [535, 1330, [2, 2]] },   // Ich bin/hier oben.
  42: { 26: [540, 1480, [4]], 27: [540, 1480, [4]] },   // Das Seil/hat einen
  43: { 27: [540, 1480, [1]] },   // Fingernagel.
  44: { 30: [361, 1270, [3]] },   // Oh mein Gott
  45: { 30: [539, 1270, [3]], 31: [539, 1200, [3]] },   // was ist das?!
  46: { 34: [546, 1480, [3]] },   // Marten, es läuft!
  47: { 34: [540, 1480, [3]] },   // Wo bist du?
  48: { 34: [540, 1480, [4]] },   // Ich bin/hier oben.
  49: { 35: [400, 1437, [2, 2]], 36: [240, 1190, [1, 1, 2], 74] },   // Das Funkgerät/ist aus.
  50: { 36: [271, 1280, [2, 2]] },   // Es war die ganze
  51: { 36: [334, 1280, [2]] },   // Zeit aus.
  52: { 37: [540, 1480, [1]] },   // Feuerwehr!
  53: { 37: [536, 1330, [2]] },   // Alles gut!
  54: { 37: [538, 1330, [1, 2]] },   // Kommen/Sie raus!
  55: { 40: [546, 1330, [1]], 41: [546, 1330, [1]] },   // Feuerwehr!
  56: { 41: [536, 1330, [2]] },   // Alles gut!
  57: { 41: [538, 1330, [1, 2]], 42: [538, 1330, [1, 2]] },   // Kommen/Sie raus!
  58: { 43: [546, 1330, [1]] },   // Jette?
  59: { 43: [548, 1330, [2, 2]] },   // Wer hat/dich denn
  60: { 43: [543, 1330, [1]] },   // rausgeschickt?
  61: { 44: [400, 1400, [2, 2]] },   // Seit wann/stehen da
  62: { 44: [400, 1400, [2]], 45: [538, 1330, [2]] },   // zwei Masten?
  63: { 45: [536, 1330, [2]] },   // Alles gut.
  64: { 45: [533, 1330, [2, 1]] },   // Geh einfach/weiter.
};

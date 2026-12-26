// berechnet von film/st-griffe.js: Karins linke Hand am Handy (Lage im Raum des Handys), Kuppen und Daumen liegen am Rand an
export const GRIFF = {"p":[-0.0303,-0.0538,-0.0176],"F":[0.7513,0.4551,-0.478],"N":[0.2477,0.477,0.8433],"fi":{"f":[[47.7,55.9,-6.2],[38.1,65.8,3.1],[41.7,70.4,1.1],[52.3,66.5,-2.8]],"d":[-29.8,37.1,-33.1],"s":1.5}}; // nachgestellt mit film/st-handygriff.js
// Kommissarin an der Taschenlampe
export const LG = {"f":[[94.75,8,95],[2.5,36.75,74.75],[39.75,38.25,50.5],[60.5,5,36]],"d":[54.875,42.625],"s":2.5,"N":0.003,"F":-0.013};

// Fäuste: berechnet von film/st-griffe.js. LENKG: x = zur Radmitte, y = am Kranz nach oben, z = zur Fahrerin. LAMPG: x = nach aussen, y = Strahl, z = oben
export const LENKG = {"p":[-0.0267,-0.0342,0.066],"F":[-0.1842,0.4268,-0.8854],"N":[0.9115,0.4112,0.0086],"fi":{"f":[[35.7,105,25],[38.4,111,23],[41,117,21],[43.7,123,19]],"d":[55,60,1.1],"s":1.5}};
export const LAMPG = {"p":[-0.0103,0.0161,0.0625],"F":[0.6274,0.1202,-0.7693],"N":[-0.6874,0.5497,-0.4747],"fi":{"f":[[54.1,100,18.5],[59.8,110,28.4],[69.8,102.6,34],[79.9,92.6,24.1]],"d":[6.5,61.6,-10.2],"s":-1}};
// dieselbe Faust fester geschlossen, fuer Holgers duenne Leine
export const LEING = {"p":[-0.0078,0.0007,0.069],"F":[0.6445,-0.0074,-0.7645],"N":[-0.7564,0.1397,-0.639],"fi":{"f":[[62.7,105,25],[56.7,111,21],[50.7,117,17],[44.7,123,13]],"d":[-21.9,60,29.3],"s":-1}};
// rechte Hand liegt flach auf dem liegenden Handy, Kuppen auf dem Glas (Raum des Handys, z = Bildschirm)
export const TISCHT = {"p":[0.0022,-0.1085,0.0182],"F":[-0.0454,0.9694,0.2414],"N":[-0.0569,0.2388,-0.9694],"fi":{"f":[[9.4,3,4],[10.1,2,4],[10.9,1,4],[11.6,0,4]],"d":[-1.1,14.6,30.3],"s":-1}};

// Hand auf dem liegenden Handy, nachgestellt mit film/st-handygriff.js (TISCHT bleibt fuer die flachen Haende auf dem Tisch)
export const TISCHG = {"p":[0.0017,-0.1091,0.0193],"F":[-0.0377,0.9566,0.289],"N":[-0.1086,0.2836,-0.9528],"fi":{"f":[[17.1,7.1,5.9],[15.8,5.4,5.4],[16.7,4.2,5.3],[16.2,2.4,5]],"d":[-0.0826,20.2,29.2],"s":-1}};

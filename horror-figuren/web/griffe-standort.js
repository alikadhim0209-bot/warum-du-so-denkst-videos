// berechnet von film/st-griffe.js: Karins linke Hand am Handy (Lage im Raum des Handys), Kuppen und Daumen liegen am Rand an
export const GRIFF = {"p":[-0.0539,-0.06913,-0.02497],"F":[0.91999,0.35018,-0.17608],"N":[0.13727,0.13293,0.98157],"fi":{"f":[[23,27.5,16.2],[34.2,42.5,25],[42.9,32.5,20],[41.3,15,6.2]],"d":[-33.4,43.9,-28.4],"s":1.5}}; // berechnet mit film/st-handyfest.js, ein Griff fuer alle Stellen
// Kommissarin an der Taschenlampe
export const LG = {"f":[[94.75,8,95],[2.5,36.75,74.75],[39.75,38.25,50.5],[60.5,5,36]],"d":[54.875,42.625],"s":2.5,"N":0.003,"F":-0.013};

// Fäuste: berechnet von film/st-griffe.js. LENKG: x = zur Radmitte, y = am Kranz nach oben, z = zur Fahrerin. LAMPG: x = nach aussen, y = Strahl, z = oben
export const LENKG = {"p":[-0.0329,-0.0451,0.0675],"F":[-0.0364,0.5048,-0.8625],"N":[0.9905,0.133,0.036],"fi":{"f":[[20,0,42.5],[33.7,26.2,62],[47.6,17.5,55],[50,0,35]],"d":[5.3,-0.0367,6],"s":1}};
export const LAMPG = {"p": [-0.0063, -0.0657, 0.0695], "F": [0.5862, 0.4219, -0.6916], "N": [-0.7922, 0.1199, -0.5984], "fi": {"f": [[36.7912, 103.9572, 56.0531], [44.8449, 111.4808, 60.9961], [64.0183, 99.2828, 52.8466], [70.0593, 84.7674, 43.4051]], "d": [16.4735, 30.4634, -8.9148], "s": -1}}; // schraeg in der Faust, film/st-lampengriff.js (27.12.)
// dieselbe Faust fester geschlossen, fuer Holgers duenne Leine
export const LEING = {"p":[-0.0078,0.0007,0.069],"F":[0.6445,-0.0074,-0.7645],"N":[-0.7564,0.1397,-0.639],"fi":{"f":[[62.7,105,25],[56.7,111,21],[50.7,117,17],[44.7,123,13]],"d":[-21.9,60,29.3],"s":-1}};
// rechte Hand liegt flach auf dem liegenden Handy, Kuppen auf dem Glas (Raum des Handys, z = Bildschirm)
export const TISCHT = {"p":[0.0022,-0.1085,0.0182],"F":[-0.0454,0.9694,0.2414],"N":[-0.0569,0.2388,-0.9694],"fi":{"f":[[9.4,3,4],[10.1,2,4],[10.9,1,4],[11.6,0,4]],"d":[-1.1,14.6,30.3],"s":-1}};

// Hand auf dem liegenden Handy, nachgestellt mit film/st-handygriff.js (TISCHT bleibt fuer die flachen Haende auf dem Tisch)
export const TISCHG = {"p":[0.0017,-0.1091,0.0193],"F":[-0.0377,0.9566,0.289],"N":[-0.1086,0.2836,-0.9528],"fi":{"f":[[17.1,7.1,5.9],[15.8,5.4,5.4],[16.7,4.2,5.3],[16.2,2.4,5]],"d":[-0.0826,20.2,29.2],"s":-1}};
export const FESTH = {"p":[-0.02176,-0.04071,0.07859],"q":[0.60537,-0.48716,-0.14371,0.61283]}; // Lage des Handys am Handknochen

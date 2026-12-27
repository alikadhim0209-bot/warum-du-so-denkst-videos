// nur zum Ansehen der Raeume: film.html?...&raeume, window.VW = [Raum, Ort, Ziel, Winkel]
if (location.search.includes('raeume')) { SCH.length = 0; E(0, () => { const [r, a, z, f] = window.VW || ['wohn', [0, 1, 0], [0, 1, 1], 60]; ({ wohn: nachtW, flur: flurL, kueche: () => licht(true), str: nachtS, bad: badL, zimmer: () => zimmerL?.() })[r](); return cam(0, a, z, f, { ruhig: 1 }); }); }

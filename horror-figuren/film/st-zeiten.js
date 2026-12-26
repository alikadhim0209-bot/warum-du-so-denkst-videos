// node st-zeiten.js <build>: Schnitte und Handlungszeiten aus dem Film -> zeiten.json fuer den Ton
process.env.FILM = 'standort'; require('./st-seite')(process.argv[2], 1, (p) => p.evaluate(() => window.ZEITEN)).then((r) => { require('fs').writeFileSync(process.argv[2] + '/zeiten.json', JSON.stringify(r[0])); console.log(JSON.stringify(r[0])); process.exit(0); });

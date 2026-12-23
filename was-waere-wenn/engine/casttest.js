const C=require('./core'),R=require('./rig'),fs=require('fs');const cast=require('../'+process.argv[2]+'/cast.js');
const L=(process.argv[4]||'du14,opa,mama,papa,jule14,brandt,becker,erzieherin,waerter,verkaeufer,polizist,aerztin,arzt,raeuber,busfahrer,buergermeisterin,karussell,du1,du9,m4,m8').split(',');
const c=C.createCanvas(1920,1080),x=c.getContext('2d');x.fillStyle='#9fd0c4';x.fillRect(0,0,1920,1080);
const E=['smug','neutral','happy','tired','smile','furious','curious','joy','neutral','surprised','think','deadpan','worried','shocked','annoyed','proud','laugh','star','awkward','angry','touched'];
L.forEach((n,i)=>{const sp=cast[n];x.save();x.translate(140+i%7*272,350+Math.floor(i/7)*358);const s=.86;x.scale(s,s);x.beginPath();x.rect(-155,-400,310,410);x.clip();x.translate(0,sp.build==='baby'?0:150+(sp.build==='kid'?0:R.BUILDS[sp.build].leg+R.BUILDS[sp.build].th-200));R.drawChar(x,sp,{emo:E[i%21],yaw:[0,.15,-.3,.3][i%4],arms:['hips','down','wave','crossed'][i%4]},1.3);x.restore();x.fillStyle='#223';x.font='22px Baloo';x.fillText(n,20+i%7*272,352+Math.floor(i/7)*358);});
fs.writeFileSync(process.argv[3],c.toBuffer('image/png'));

const {createCanvas}=require('@napi-rs/canvas');const fs=require('fs');const R=require('./rig');
const c=createCanvas(1920,1080),x=c.getContext('2d');x.fillStyle='#9fd08a';x.fillRect(0,0,1920,1080);
const du={hair:'tuft',hairC:'#e8562a',outfit:'hoodie',top:'#ffb31a',cord:'#ffffff',pants:'#31406e',shoes:'#e8453c',seed:1};
const opa={build:'old',old:1,hair:'oldpart',hairC:'#dfe3ee',stache:'big',stacheC:'#dfe3ee',outfit:'cardigan',top:'#2f8f6b',top2:'#fff3d6',pants:'#6b5a4b',shoes:'#7a4a2b',glasses:'round',glassC:'#c98a3a',seed:3};
const L=[[du,{emo:'smug',arms:'hips'}],[Object.assign({},du),{emo:'shocked',arms:'balance',legs:'oneleg'}],[opa,{emo:'neutral',arms:'point',legs:'amputee'}],
[{build:'woman',lash:1,hair:'bob',hairC:'#6b3b22',outfit:'dress',top:'#e2557a',pants:'#333',shoes:'#fff',seed:4},{emo:'happy',arms:'wave',yaw:-.5}],
[{build:'adult',hair:'short',hairC:'#3a2a55',beard:1,outfit:'shirt',pattern:'plaid',top:'#3f9b4f',pants:'#444a77',seed:5},{emo:'laugh',arms:'crossed',yaw:.5}],
[{build:'kid',hair:'pigtails',hairC:'#c9702b',lash:1,outfit:'overall',top:'#ffd9e6',seed:6},{emo:'cry',arms:'face'}],
[{build:'big',hair:'buzz',hairC:'#222244',outfit:'track',top:'#2e9e57',whistle:1,hat:'cap',hatC:'#fff',pants:'#2e9e57',seed:7},{emo:'furious',arms:'pointup',yaw:-.4}]];
L.forEach(([s,p],i)=>{x.save();x.translate(150+i*270,560);x.scale(.68,.68);R.drawChar(x,s,p,1.3);x.restore();});
const M=[[du,{emo:'determined',arms:'run',legs:'run',yaw:1,lean:14}],[du,{emo:'worried',arms:'walk',legs:'walk',yaw:-1}],[du,{emo:'strain',arms:'overhead',legs:'crouch'}],[du,{emo:'star',arms:'cheer',legs:'jump'}],[du,{back:1,arms:'up'}],[opa,{emo:'touched',legs:'amputeesit',arms:'armrest'}],[du,{emo:'awkward',legs:'cast',arms:'crutch'}]];
M.forEach(([s,p],i)=>{x.save();x.translate(150+i*270,1060);x.scale(.68,.68);R.drawChar(x,s,p,1.55);x.restore();});
fs.writeFileSync('/tmp/claude-0/s/903669065421/scratchpad/rig.png',c.toBuffer('image/png'));
let t0=Date.now();for(let i=0;i<100;i++)R.drawChar(x,L[i%7][0],L[i%7][1],i/30);x.getImageData(0,0,1,1);console.log('ms/char',(Date.now()-t0)/100);

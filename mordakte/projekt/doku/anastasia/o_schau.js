// Figurenschau zum Prüfen (nicht im Film)
import*as B from'./gemein.js';import{S}from'/bau.js';const{T,V,std,box,flat,spot,bild,ORT,P,huete,K,PI}=B;
export function schau(t,d,m,p={}){ORT('schau',()=>{S.background=new T.Color('#555b62');S.add(new T.HemisphereLight('#fff','#887',1.2));flat(20,20,std('#777'),0,0,0,-PI/2);spot('#fff',60,2,4,4,0,1,0,.9,1,20);return{}},.5);const L=p.L;L.forEach((n,i)=>P(n,(i-(L.length-1)/2)*.62,0,0,'idle',t+i));K.look(0,1.25,L.length*.62+.4,0,.95,0,42,t,0);return bild(1.1)}

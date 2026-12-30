const C=new Map();export const merk=(k,f)=>{if(!C.has(k))C.set(k,f());return C.get(k)};

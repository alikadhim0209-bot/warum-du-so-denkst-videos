// Alle Zeiten des Films aus timing.json: hängt an Wörtern, nie an festen Sekunden
const Z=await (await fetch(new URL('./timing.json',import.meta.url))).json(),S=Z.saetze;
export const DAUER=Z.dauer;
const find=(s,w,n=0)=>{const l=S[s].woerter.filter(x=>x.w.toLowerCase().replace(/^[^\p{L}]+/u,'').startsWith(w.toLowerCase()));if(!l[n])throw new Error(`zeit: "${w}" nicht in Satz ${s}: ${S[s].text}`);return l[n]};
export const wa=(s,w,n)=>w?find(s,w,n).start:S[s].start;      // Wortanfang (Filmsekunden)
export const we=(s,w,n)=>w?find(s,w,n).ende:S[s].ende;        // Wortende
// Szenenbeginn an einer Filmsekunde (film.html zieht .06 ab)
export const ab=(t)=>({satz:0,versatz:+(t-S[0].start+.06).toFixed(4)});

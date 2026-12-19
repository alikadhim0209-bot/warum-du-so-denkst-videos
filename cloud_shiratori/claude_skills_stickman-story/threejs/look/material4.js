// Material-Baukasten „material4“ für den Look film4 (Ali 14.12.2026, Visual Upgrade barber01 v7, Plan referenz_look/PLAN.md Modul 1).
// Prozedurale PBR-artige Oberflächen als Code (kein Bild, keine Textur-Datei): Farbe (Maserung, Flecken, Schmutz), Relief (Bump aus
// Rauschen, wirkt auf Sonne, Lampen und Himmelslicht), Glanz/Rauheit je Stelle und Spiegelung des Himmels/Raums (Fresnel).
// Wirkt in film.js über die Haken in gemalt() und material() (grep „LOOK.mat“). Ohne ?look=film4 nicht geladen: alte Profile bleiben pixelgleich.
//
// Welche Fläche welches Material bekommt:
//   1. Blender-Materialname (neue Welten, welt_baukasten/material/material_teile.py): Stein, Platte, Putz, Ziegel, Fliese, Marmor, Stoff,
//      Leder, Metall, Gras, Laub, Naturstein  -> gleichnamige Art (kleingeschrieben).
//   2. Für ältere Welten ohne diese Namen: Regeln nach Objektname (+ Flächenlage boden/wand/dach/decke), rg.look.mat_regeln ergänzt/ersetzt.
//   3. Sonst die alte Art (holz, glatt, gold, lack, chrom, tapete) mit leichtem Relief.
// Neue Art: in ARTEN eintragen (a = Farbe, h = Relief in Metern, s = Glanzmaske 0..1, spec/glanz/env = Glanzfarbe, Schärfe, Spiegelung).

export const ARTEN = {
  glatt:  { a: 'a*=.90+.13*fb(wp*2.3); a*=.95+.07*fb(wp*29.); a=mix(a,a*vec3(.86,.84,.82),smoothstep(.62,.9,fb(wp*.9+4.))*.5);',
            h: 'h=fb(wp*16.)*.0018+fb(wp*3.)*.0012;', s: 's=.5+.5*fb(wp*7.);', spec: .05, glanz: 16, env: .01, bump: 1 },
  holz:   { a: 'float g_=fb(vec3(muv.x*1.1,muv.y*26.,7.)); a*=.82+.26*g_; a*=.94+.08*fb(wp*41.); float pl_=fract(muv.y/.14); a*=1.-.22*(1.-smoothstep(.0,.035,min(pl_,1.-pl_)));' +
               'a*=.92+.12*h3(vec3(floor(muv.y/.14),floor(muv.x/1.3),3.));',
            h: 'float pl2_=fract(muv.y/.14); h=fb(vec3(muv.x*1.1,muv.y*26.,0.))*.0035+fb(vec3(muv.x*3.,muv.y*60.,2.))*.001+smoothstep(.0,.04,min(pl2_,1.-pl2_))*.0012;',
            s: 's=.4+.6*fb(vec3(muv.x*.6,muv.y*4.,4.));', spec: .13, glanz: 36, env: .04, bump: 1 },
  stein:  { a: 'a*=.80+.32*fb(wp*7.3); a=mix(a,a*vec3(.90,.93,1.),smoothstep(.55,.8,fb(wp*1.3))); a*=.90+.14*fb(wp*37.); a=mix(a,a*.7,smoothstep(.6,.85,fb(wp*2.1+7.))*.4);',
            h: 'h=fb(wp*21.)*.005+fb(wp*6.)*.006;', s: 's=smoothstep(.3,.8,fb(wp*4.2+3.));', spec: .07, glanz: 30, env: .02, bump: 1, flach: .65 },
  platte: { a: 'a*=.86+.20*fb(wp*5.1); a=mix(a,a*.78,smoothstep(.6,.85,fb(wp*1.7+9.))*.7); a*=.93+.10*fb(wp*43.); a*=.93+.1*h3(vec3(floor(wp.xy/.6),2.));',
            h: 'h=fb(wp*19.)*.0028+fb(wp*4.)*.002;', s: 's=.3+.7*smoothstep(.4,.8,fb(wp*2.3));', spec: .07, glanz: 26, env: .02, bump: 1 },
  putz:   { a: 'a*=.86+.20*fb(wp*2.4); a*=.93+.10*fb(wp*23.); float st_=fb(vec3(wp.x*7.,wp.y*7.,wp.z*.45)); a=mix(a,a*vec3(.80,.79,.78),smoothstep(.5,.85,st_)*.6);' +
               'a*=mix(.74,1.,smoothstep(.15,1.2,wp.z));',
            h: 'h=fb(wp*17.)*.003+fb(wp*3.7)*.0025+fb(wp*60.)*.0006;', s: 's=.4+.6*fb(wp*3.);', spec: .035, glanz: 10, env: 0, bump: 1 },
  naturstein: { a: 'a*=.78+.32*fb(wp*1.9); a*=.90+.14*fb(wp*13.); a=mix(a,a*vec3(.84,.88,.78),smoothstep(.6,.9,fb(wp*.7))*.55);',
            h: 'h=fb(wp*9.)*.008+fb(wp*31.)*.0025;', s: 's=.5;', spec: .05, glanz: 18, env: 0, bump: 1 },
  ziegel: { a: 'float zr_=floor(wp.z/.16+fb(wp*.5)*.2); a*=.84+.24*h3(vec3(floor(wp.x/.3+mod(zr_,2.)*.5),floor(wp.y/.3),zr_)); a*=.92+.1*fb(wp*19.);',
            h: 'float zf_=fract(wp.z/.16); h=smoothstep(.0,.25,zf_)*.008+fb(wp*14.)*.002;', s: 's=.5;', spec: .06, glanz: 22, env: .01, bump: 1 },
  fliese: { a: 'a*=.95+.07*fb(wp*2.3); a*=.98+.04*fb(wp*29.); a=mix(a,a*vec3(.88,.85,.80),smoothstep(.62,.9,fb(wp*1.1+2.))*.35);' +
               '\n#ifdef M4RASTER\n vec2 tq_=(wp.xy-m4R.xy)/m4R.zw; vec2 tf_=fract(tq_); float ed_=min(min(tf_.x,1.-tf_.x)*m4R.z,min(tf_.y,1.-tf_.y)*m4R.w);' +
               ' a*=.94+.10*h3(vec3(floor(tq_),5.)); a=mix(a,vec3(.16,.15,.14),(1.-smoothstep(.0025,.0045,ed_))*.85*m4Lod);\n#endif\n',
            h: 'h=fb(wp*9.)*.0004;\n#ifdef M4RASTER\n vec2 tq2_=(wp.xy-m4R.xy)/m4R.zw; vec2 tf2_=fract(tq2_); float e2_=min(min(tf2_.x,1.-tf2_.x)*m4R.z,min(tf2_.y,1.-tf2_.y)*m4R.w); h+=smoothstep(.002,.016,e2_)*.0022;\n#endif\n',
            s: 's=.7+.3*fb(wp*1.9);', spec: .30, glanz: 120, env: .20, bump: 1 },
  marmor: { a: 'float ad_=abs(fb(vec3(wp.x*1.4+fb(wp*3.)*1.7,wp.y*1.4,wp.z*1.4))-.5); a=mix(a*vec3(.74,.74,.78),a,smoothstep(.0,.05,ad_)); a*=.96+.05*fb(wp*21.);' +
               '\n#ifdef M4RASTER\n vec2 tq_=(wp.xy-m4R.xy)/m4R.zw; a*=.95+.08*h3(vec3(floor(tq_),5.));\n#endif\n',
            h: 'h=fb(wp*8.)*.0003;\n#ifdef M4RASTER\n vec2 tq2_=(wp.xy-m4R.xy)/m4R.zw; vec2 tf2_=fract(tq2_); float e2_=min(min(tf2_.x,1.-tf2_.x)*m4R.z,min(tf2_.y,1.-tf2_.y)*m4R.w); h+=smoothstep(.006,.02,e2_)*.002;\n#endif\n',
            s: 's=.85;', spec: .40, glanz: 140, env: .26, bump: 1 },
  stoff:  { a: 'float w_=.5+.5*sin(muv.x*620.)*sin(muv.y*620.); a*=.92+.08*w_*m4Lod; a*=.90+.13*fb(wp*6.);',
            h: 'h=(.5+.5*sin(muv.x*620.)*sin(muv.y*620.))*.0005+fb(wp*9.)*.002;', s: 's=.4;', spec: .02, glanz: 6, env: 0, bump: 1, samt: .2 },
  leder:  { a: 'a*=.88+.15*fb(wp*9.); a=mix(a,a*1.15,smoothstep(.5,.85,fb(wp*3.3))*.45);', h: 'h=fb(wp*48.)*.0009+fb(wp*7.)*.0016;', s: 's=.55+.45*fb(wp*2.9);',
            spec: .26, glanz: 50, env: .07, bump: 1 },
  metall: { a: 'a*=.90+.12*fb(vec3(wp.x*40.,wp.y*40.,wp.z*2.));', h: 'h=fb(vec3(wp.x*90.,wp.y*90.,wp.z*3.))*.0004;', s: 's=.7+.3*fb(wp*5.);',
            spec: .6, glanz: 70, env: .4, bump: .6 },
  gras:   { a: 'float gv_=fb(wp*vec3(.9,.9,.9)); a=mix(a*vec3(.76,.90,.66),a*vec3(1.10,1.08,.84),gv_); a*=.80+.30*fb(wp*vec3(46.,46.,46.));',
            h: 'h=fb(wp*vec3(60.,60.,25.))*.014+fb(wp*7.)*.01;', s: 's=.3;', spec: .05, glanz: 16, env: 0, bump: 1 },
  laub:   { a: 'float lv_=fb(wp*.8+11.); a=mix(a*vec3(.74,.88,.62),a*vec3(1.14,1.12,.84),lv_); a*=.74+.38*fb(wp*13.);',
            h: 'h=fb(wp*15.)*.05+fb(wp*44.)*.014;', s: 's=.4+.6*fb(wp*9.);', spec: .08, glanz: 22, env: 0, bump: 1 },
  gold:   { a: 'a*=.95+.07*fb(wp*13.);', h: 'h=fb(wp*30.)*.0005;', s: 's=1.;', spec: .0, glanz: 60, env: 0, bump: .5 },
  lack:   { a: 'a*=.96+.05*fb(wp*7.);', h: 'h=fb(wp*25.)*.0004;', s: 's=1.;', spec: .14, glanz: 80, env: .05, bump: .5 },
  chrom:  { a: '', h: 'h=fb(wp*40.)*.0002;', s: 's=1.;', spec: .0, glanz: 60, env: 0, bump: .4 },
  tapete: { a: 'a*=.93+.09*fb(wp*2.7); a*=.96+.06*fb(wp*35.); a*=mix(.85,1.,smoothstep(.3,1.2,wp.z));', h: 'h=fb(wp*28.)*.0008;', s: 's=.5;', spec: .03, glanz: 10, env: 0, bump: 1 },
};
// Blender-Materialname -> Art (neue Welten)
export const NAMEN = { Stein: 'stein', Platte: 'platte', Putz: 'putz', Ziegel: 'ziegel', Fliese: 'fliese', Marmor: 'marmor', Stoff: 'stoff', Leder: 'leder',
  Metall: 'metall', Gras: 'gras', Laub: 'laub', Naturstein: 'naturstein' };
// Regeln für ältere Welten (Objektname -> Art oder {boden, wand, dach, decke, sonst, boden_z, dach_z}); nur für die Blender-Materialien Glatt/Holz.
// Reihenfolge zählt (erste passende Regel). Standard passt zu den Stadt-Welten (strasse01, atm01, barber01 …).
export const REGELN = [
  // Pflaster bleibt wie film3 (Vergleich barber01 v6|v7: prozeduraler Stein im Sonnenlicht milchig = schlechter)
  [/^Gehweg|Platz_Boden/i, { sonst: 'platte' }],
  [/^Haeuser|_Haus$|^Haus_/i, { boden: 'platte', wand: 'putz', dach: 'ziegel', sonst: 'glatt', boden_z: .2, dach_z: 5.2 }],
  [/^Uhrturm|Turm/i, { wand: 'naturstein', dach: 'metall', sonst: 'naturstein', dach_z: 20 }],
  [/^Huegel|Wiese|Rasen/i, { sonst: 'gras' }],
  [/^Pflanzen|Baeume|Hecke/i, { sonst: 'laub', holz: 'holz' }],
  [/Innen$/i, { boden: 'fliese', wand: 'putz', decke: 'putz', sonst: 'glatt', boden_z: .36 }],
];

const KAT = { boden: 0, wand: 1, dach: 2, decke: 3, sonst: 4 };

export function materialModul({ THREE, rg }) {
  const regeln = [...((rg.look && rg.look.mat_regeln) || []).map(([re, v]) => [new RegExp(re, 'i'), v]), ...REGELN];
  // Spezifikation für (Objekt, Blender-Material): {key, kat: {boden: art, ...}, boden_z, dach_z} oder null (alte Art mit leichtem Relief)
  function wahl(obj, mn, art) {
    if (NAMEN[mn]) return { key: NAMEN[mn], sonst: NAMEN[mn] };
    if (!art) return null;
    if (art === 'glatt' || art === 'holz') {
      for (const [re, v] of regeln) if (re.test(obj)) {
        const spec = typeof v === 'string' ? { sonst: v } : { ...v };
        if (art === 'holz') return { key: 'holz', sonst: spec.holz || 'holz' };   // Holz bleibt Holz (mit Relief)
        delete spec.holz; spec.key = JSON.stringify(spec); return spec;
      }
    }
    return ARTEN[art] ? { key: art, sonst: art } : null;
  }
  function neu() {
    const m = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: 0x000000, shininess: 30 });
    return m;
  }
  // GLSL für eine Spezifikation: Kategorie je Pixel, dann Farbe/Relief/Glanz der Art dieser Kategorie
  function glsl(spec) {
    const kats = Object.keys(KAT).filter(k => spec[k]);
    const bz = (spec.boden_z ?? .4).toFixed(3), dz = (spec.dach_z ?? 5.).toFixed(3);
    const katCode = `int m4Kat(vec3 Ng){ ${spec.boden ? `if(Ng.z>.85 && wp.z<${bz}) return 0;` : ''} ${spec.dach ? `if(Ng.z>.2 && Ng.z<.985 && wp.z>${dz}) return 2;` : ''}
      ${spec.decke ? 'if(Ng.z<-.85) return 3;' : ''} ${spec.wand ? 'if(abs(Ng.z)<.3) return 1;' : ''} return 4; }`;
    const zweig = (feld, fallback) => kats.map(k => { const A = ARTEN[spec[k]] || ARTEN.glatt; return `if(k_==${KAT[k]}){ ${A[feld] || fallback} }`; }).join(' else ');
    const zahl = (feld, k_) => kats.map(k => `k_==${KAT[k]} ? ${(+((ARTEN[spec[k]] || ARTEN.glatt)[feld] || 0)).toFixed(4)} :`).join(' ') + ' 0.';
    const R = spec.raster ? `#define M4RASTER\nconst vec4 m4R=vec4(${spec.raster.map(x => (+x).toFixed(4)).join(',')});\n` : '';
    return R + `
float m4Lod;
float m4Hoehe(int k_){ float h=0.; ${zweig('h', 'h=0.;')} return h; }
vec3 m4Farbe(vec3 a,int k_){ ${zweig('a', '')} return a; }
float m4Maske(int k_){ float s=.5; ${zweig('s', 's=.5;')} return s; }
float m4Bump(int k_){ return ${zahl('bump')}; }
float m4Spec(int k_){ return ${zahl('spec')}; }
float m4Glanz(int k_){ return max(1.,${zahl('glanz')}); }
float m4Env(int k_){ return ${zahl('env')}; }
float m4Samt(int k_){ return ${zahl('samt')}; }
float m4Flach(int k_){ return ${zahl('flach')}; }
${katCode}
vec3 m4Perturb(vec3 sp, vec3 sn, vec2 dH, float fd){ vec3 sx=dFdx(sp), sy=dFdy(sp); vec3 R1=cross(sy,sn), R2=cross(sn,sx);
  float det=dot(sx,R1)*fd; vec3 gr=sign(det)*(dH.x*R1+dH.y*R2); return normalize(abs(det)*sn-gr); }`;
  }
  // Shader eines gemalt()-Materials umbauen (nach dem Aufbau in film.js)
  function patch(sh, spec, staerke = 1) {
    let fs = sh.fragmentShader;
    const kopf = glsl(spec);
    // Funktionen nach RAUSCH (fb ist dort definiert): vor main einfügen
    fs = fs.replace('void main() {', kopf + '\nint m4K; float m4S;\nvoid main() {');
    // Relief: Normale im Blickraum stören (bevor Licht gerechnet wird); Stärke fällt mit der Pixelgröße (kein Flimmern in der Ferne)
    fs = fs.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 Ng_=normalize(wn)*(gl_FrontFacing?1.:-1.); m4K=m4Kat(Ng_); m4S=m4Maske(m4K);
        float fw_=length(fwidth(wp)); m4Lod=1.-smoothstep(.004,.03,fw_);
        float fl_=m4Flach(m4K); if(fl_>0.){ vec3 up_=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz); if(dot(normal,up_)>.3) normal=normalize(mix(normal,up_,fl_)); }
        float hh_=m4Hoehe(m4K)*m4Bump(m4K)*${staerke.toFixed(3)}*m4Lod;
        normal=m4Perturb(-vViewPosition, normal, vec2(dFdx(hh_),dFdy(hh_)), faceDirection); }`);
    // Glanz je Stelle (Phong): Farbe, Schärfe, Maske
    fs = fs.replace('#include <lights_phong_fragment>', `#include <lights_phong_fragment>
      material.specularColor=vec3(m4Spec(m4K)*(.35+.65*m4S)); material.specularShininess=m4Glanz(m4K)*(.6+.4*m4S);`);
    // Farbe: nach der Albedo von gemalt() (Zeile „vec3 N = normalize(wn)…“ folgt direkt danach)
    fs = fs.replace('vec3 N = normalize(wn) * (gl_FrontFacing ? 1. : -1.);',
      'a=m4Farbe(a,m4K); vec3 N = normalize((vec4(normal,0.)*viewMatrix).xyz);');
    // Glanzlichter (Sonne + Lampen) und Spiegelung von Himmel/Raum vor dem Dunst
    fs = fs.replace('float dk = length(wp - cameraPosition);', `
      { vec3 Vd_=normalize(cameraPosition-wp); vec3 Rf_=reflect(-Vd_,N); float fr_=pow(1.-max(dot(N,Vd_),0.),5.);
        vec3 envC_=mix(sBoden*.55, sHimmel, smoothstep(-.35,.65,Rf_.z))*uAmb;
        col += envC_*m4Env(m4K)*(.06+.94*fr_)*(.4+.6*m4S);
        col += reflectedLight.directSpecular;
        col += a*m4Samt(m4K)*pow(1.-max(dot(N,Vd_),0.),2.)*(S*uAmb*.5+C*.5); }
      float dk = length(wp - cameraPosition);`);
    sh.fragmentShader = fs;
  }
  return { wahl, neu, patch };
}

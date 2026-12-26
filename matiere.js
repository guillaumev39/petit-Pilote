// Matières et formes sculptées : lecture des modèles préparés à l'atelier, lumière douce, bords éclairés.
const MATIERE = (() => {
  const U = { bord:{ value:new THREE.Color('#ffe9c4') }, bordF:{ value:.55 }, temps:{ value:0 } };
  const GRAIN = `
    float hm(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float gm(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hm(i),hm(i+vec3(1,0,0)),f.x),mix(hm(i+vec3(0,1,0)),hm(i+vec3(1,1,0)),f.x),f.y),mix(mix(hm(i+vec3(0,0,1)),hm(i+vec3(1,0,1)),f.x),mix(hm(i+vec3(0,1,1)),hm(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  // Pâte à modeler : grain fin, reflet doux, contre-jour chaud. Options : vent (feuillages), carre (couleurs rangées en racine carrée).
  function pate(o = {}) {
    const m = new THREE.MeshStandardMaterial({ vertexColors:true, roughness:o.rug ?? .78, metalness:0, envMapIntensity:o.env ?? 1 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uBord:U.bord, uBordF:U.bordF, uT:U.temps });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;uniform float uT;')
        .replace('#include <color_vertex>', '#include <color_vertex>\n' + (o.teint ? 'vec3 cc=color.rgb*color.rgb;vColor.rgb=cc;\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb=mix(cc,cc*instanceColor.rgb,smoothstep(.8,.94,cc.b/max(cc.r,.001)));\n#endif\n' : 'vColor.rgb*=color.rgb;'))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc=position;' + (o.vent ? `
          #ifdef USE_INSTANCING
          float ph=instanceMatrix[3].x*3.+instanceMatrix[3].y*2.+instanceMatrix[3].z*4.;
          #else
          float ph=0.;
          #endif
          float hv=max(0.,position.y-.15);transformed.x+=sin(uT*1.7+ph)*hv*hv*.07;transformed.z+=sin(uT*1.3+ph*1.7)*hv*hv*.05;` : ''));
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;uniform vec3 uBord;uniform float uBordF;' + GRAIN)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 gl=vLoc*${(o.grain ?? 46).toFixed(1)};float g0=gm(gl);normal=normalize(normal+(vec3(gm(gl+vec3(.7,0,0)),gm(gl+vec3(0,.7,0)),gm(gl+vec3(0,0,.7)))-g0)*${(o.relief ?? .16).toFixed(2)});`)
        .replace('#include <opaque_fragment>', `float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
          outgoingLight+=uBord*fr*uBordF*(.35+.65*clamp(normal.y*.5+.6,0.,1.))*(diffuseColor.rgb*.75+.12);
          #include <opaque_fragment>`);
    }; m.customProgramCacheKey = () => 'pate' + JSON.stringify(o); return m;
  }
  const mats = {}; const mat = (n, o) => mats[n] || (mats[n] = pate(o));
  // ---------- Lecture ----------
  const oct = (a, b, o, i) => { let x = a/63.5, y = b/63.5, z = 1-Math.abs(x)-Math.abs(y); if (z < 0) { const u = (1-Math.abs(y))*(x>=0?1:-1), v = (1-Math.abs(x))*(y>=0?1:-1); x = u; y = v; } const l = Math.hypot(x,y,z)||1; o[i] = x/l*127; o[i+1] = y/l*127; o[i+2] = z/l*127; };
  const cache = {}; let brut = null;
  function deplie() { // onze suites d'octets, décodées une fois au démarrage
    const s = atob(window.FORMES_D), D = new Uint8Array(s.length); for (let i=0;i<s.length;i++) D[i] = s.charCodeAt(i); let o = 0; const F = window.FORMES_T.map(([n, t, q]) => { const fr = new Uint16Array(256), cu = new Uint16Array(256), sy = new Uint8Array(4096); let c = 0; for (const z of q.split(' ')) { const [a, b] = z.split('.').map(v => parseInt(v,36)); fr[a] = b; cu[a] = c; sy.fill(a,c,c+b); c += b; }
      const r = new Uint8Array(n); let p = o, x = 0; for (let i=0;i<4;i++) x = x*256+D[p++]; for (let i=0;i<n;i++) { const m = x&4095, v = sy[m]; r[i] = v; x = fr[v]*(x>>>12)+m-cu[v]; while (x < 0x800000) x = ((x<<8)|D[p++])>>>0; } o += t; return { r, i:0 }; });
    const esc = f => { const v = f.r[f.i++]; return v<254 ? v : v===254 ? 254+f.r[f.i++] : f.r[f.i++]+f.r[f.i++]*256; }, un = v => v&1 ? -(v+1)/2 : v/2; brut = {};
    for (const k in window.FORMES) { const { n, f, lo, hi, q, os } = window.FORMES[k], idx = n<65536 ? new Uint16Array(f) : new Uint32Array(f), p = new Float32Array(n*3), no = new Int8Array(n*3), c = new Uint8Array(n*3); let h = 0; for (let i=0;i<f;i++) { const v = esc(F[0]); idx[i] = h-v; if (!v) h++; }
      const a = [0,0,0], z = [0,0,0], e = [0,1,2].map(j => (hi[j]-lo[j])/q[j]); let u = 0, w = 0, ow = 0; const si = os && new Uint8Array(n*4), sw = os && new Uint8Array(n*4);
      for (let i=0;i<n;i++) { for (let j=0;j<3;j++) { a[j] += un(esc(F[1+j])); p[i*3+j] = lo[j]+a[j]*e[j]; } u = (u+un(F[4].r[F[4].i++]))<<24>>24; w = (w+un(F[5].r[F[5].i++]))<<24>>24; oct(u, w, no, i*3); for (let j=0;j<3;j++) { z[j] = (z[j]+un(F[6+j].r[F[6+j].i++]))<<24>>24; } const g = z[0]; c[i*3] = Math.min(255,(g+z[1])*4+3); c[i*3+1] = Math.min(255,g*4+3); c[i*3+2] = Math.min(255,(g+z[2])*4+3);
        if (os) { ow = (ow+un(F[10].r[F[10].i++]))<<24>>24; const W = ow>=63 ? 255 : ow*4; si[i*4] = F[9].r[F[9].i++]; sw[i*4] = W; sw[i*4+1] = 255-W; } }
      brut[k] = { p, no, c, idx, si, sw, os }; } window.FORMES_D = window.FORMES_T = null; }
  function geo(k) {
    if (cache[k]) return cache[k]; if (!window.FORMES?.[k]) return null; if (!brut) deplie(); const { p, no, c, idx, si, sw, os } = brut[k]; delete brut[k];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p,3)); g.setAttribute('normal', new THREE.BufferAttribute(no,3,true)); g.setAttribute('color', new THREE.BufferAttribute(c,3,true)); g.setIndex(new THREE.BufferAttribute(idx,1));
    if (os) { g.setAttribute('skinIndex', new THREE.BufferAttribute(si,4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw,4,true)); g.userData.os = os; }
    g.computeBoundingBox(); g.computeBoundingSphere(); return cache[k] = g;
  }
  // Version légère, pour ce qui est tout petit à l'écran : on ne garde qu'un point par case d'une grille (mêmes données, moins de triangles)
  const maigres = new Map();
  function leger(g, n = 13, plat = false) {
    if (!g?.index) return g; if (maigres.has(g)) return maigres.get(g); const P = g.attributes.position, N = g.attributes.normal, K = g.attributes.color, b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), t = Math.max(b.max.x-b.min.x, b.max.y-b.min.y, b.max.z-b.min.z)/n, vu = new Map(), qui = new Uint32Array(P.count);
    for (let i=0;i<P.count;i++) { const c = K ? (K.getX(i)*5|0)*36+(K.getY(i)*5|0)*6+(K.getZ(i)*5|0) : 0, k = ((((P.getX(i)-b.min.x)/t|0)*64+((P.getY(i)-b.min.y)/t|0))*64+((P.getZ(i)-b.min.z)/t|0))*1728+c*8+(plat ? (N.getY(i)>0?2:0) : (N.getX(i)>0?1:0)+(N.getY(i)>0?2:0)+(N.getZ(i)>0?4:0)); let r = vu.get(k); if (r === undefined) vu.set(k, r = i); qui[i] = r; }
    const I = g.index.array, o = []; for (let i=0;i<I.length;i+=3) { const x = qui[I[i]], y = qui[I[i+1]], z = qui[I[i+2]]; if (x!==y && y!==z && x!==z) o.push(x,y,z); }
    return maigre(g, qui, o);
  }
  function maigre(g, qui, o) {
    const P = g.attributes.position, l = new THREE.BufferGeometry(); for (const k in g.attributes) l.setAttribute(k, g.attributes[k]); l.setIndex(new THREE.BufferAttribute(P.count<65536 ? new Uint16Array(o) : new Uint32Array(o),1)); l.userData = g.userData; l.boundingBox = g.boundingBox; l.boundingSphere = g.boundingSphere; maigres.set(g,l); return l;
  }
  function legereTerre(g, t) {
    if (maigres.has(g)) return maigres.get(g); const P = g.attributes.position.array, N = g.attributes.normal, n = P.length/3, vu = new Map(), qui = new Uint32Array(n), I = g.index?.array;
    for (let i=0;i<n;i++) { const x = P[i*3], y = P[i*3+1], z = P[i*3+2], r = Math.hypot(x,y,z), haut = (N.getX(i)*x+N.getY(i)*y+N.getZ(i)*z)/r > .7 ? 1 : 0, k = ((Math.round((x+13)/t)*1024+Math.round((y+13)/t))*1024+Math.round((z+13)/t))*2+haut; let q = vu.get(k); if (q === undefined) vu.set(k, q = i); qui[i] = q; }
    const o = [], m = I ? I.length : n; for (let i=0;i<m;i+=3) { const x = qui[I ? I[i] : i], y = qui[I ? I[i+1] : i+1], z = qui[I ? I[i+2] : i+2]; if (x!==y && y!==z && x!==z) o.push(x,y,z); }
    return maigre(g, qui, o);
  }
  // Un personnage articulé : corps, tête, yeux, bras, queue
  function vivant(k) {
    const g = geo(k); if (!g) return null; const a = g.userData.os; if (!a) { const m = new THREE.Mesh(g, mat('pate', {})); m.castShadow = m.receiveShadow = true; return m; }
    const O = n => { const b = new THREE.Bone(); b.name = n; return b; }, corps = O('corps'), tete = O('tete'), yeux = O('yeux'), bg = O('brasG'), bd = O('brasD'), qu = O('queue'), t = a.tete || [0,0,0]; tete.position.set(...t); yeux.position.set(a.oe[0]-t[0], a.oe[1]-t[1], a.oe[2]-t[2]); tete.add(yeux);
    if (a.bras) { bg.position.set(...a.bras); bd.position.set(-a.bras[0], a.bras[1], a.bras[2]); } if (a.queue) qu.position.set(...a.queue); corps.add(tete, bg, bd, qu);
    const m = new THREE.SkinnedMesh(g, mat('pate', {})); m.add(corps); m.bind(new THREE.Skeleton([corps, tete, yeux, bg, bd, qu])); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.os = { corps, tete:a.tete && tete, yeux, bg:a.bras && bg, bd:a.bras && bd, queue:a.queue && qu, base:{ yeux:yeux.position.clone() } }; m.userData.graine = Math.random()*9; return m;
  }
  // La vie d'un personnage : respire, regarde autour, cligne des yeux ; parle, salue, danse à la demande.
  function anime(m, t, { parle = 0, joie = 0, regard = null } = {}) {
    const o = m.userData.os; if (!o) return; const s = m.userData.graine, r = Math.sin(t*2.1+s); o.corps.scale.set(1-.012*r, 1+.022*r, 1-.012*r); o.corps.rotation.set(0, 0, Math.sin(t*1.05+s)*.02+(joie ? Math.sin(t*9)*.09*joie : 0));
    const c = (t*.31+s*3)%1, d = (t*.31+s*3)%4.7; const cl = c < .045 || (d > 3 && c > .09 && c < .13) ? .12 : 1; o.yeux.scale.y += (cl-o.yeux.scale.y)*.6;
    if (o.tete) { const g = Math.sin(t*.37+s*2), h = Math.sin(t*.53+s); o.tete.rotation.set(h*.05+(parle ? Math.sin(t*11)*.07+Math.sin(t*6.3)*.05 : 0)-(joie ? .12*joie : 0), (regard ?? Math.sign(g)*Math.min(1,Math.abs(g)*2)*.22), Math.sin(t*.7+s)*.05+(parle ? Math.sin(t*4.1)*.06 : 0)+(joie ? Math.sin(t*9+1)*.12*joie : 0)); }
    const b = r*.05+(parle ? Math.max(0,Math.sin(t*5.2))*.28 : 0)+(joie ? (.9+Math.sin(t*16)*.5)*joie : 0); if (o.bg) { o.bg.rotation.z = b; o.bd.rotation.z = -(joie || !parle ? b : Math.max(0,Math.sin(t*5.2+2))*.28+r*.05); }
    if (o.queue) o.queue.rotation.set(Math.sin(t*1.9+s)*.08, Math.sin(t*(2.4+joie*8)+s)*(.16+.25*joie), 0);
  }
  // Lumière d'ambiance : un vrai ciel (bleu en haut, chaud à l'horizon, sable en bas) plutôt qu'un studio.
  function ambiance(rend, { haut = '#7ec8f2', horizon = '#fff0d2', sol = '#cdb58c', soleil = '#fff1cf' } = {}) {
    const s = new THREE.Scene(), C = c => new THREE.Color(c); s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,20), new THREE.ShaderMaterial({ side:THREE.BackSide, uniforms:{ a:{value:C(haut)}, b:{value:C(horizon)}, c:{value:C(sol)}, e:{value:C(soleil)} }, vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec3 d;uniform vec3 a,b,c,e;void main(){vec3 n=normalize(d);vec3 k=n.y>0.?mix(b,a,pow(n.y,.55)):mix(b,c,pow(-n.y,.4));float s=max(0.,dot(n,normalize(vec3(-.55,.62,.55))));k+=e*(pow(s,18.)*2.2+pow(s,90.)*7.);gl_FragColor=vec4(k,1.);}' })));
    const pm = new THREE.PMREMGenerator(rend), t = pm.fromScene(s, .02).texture; pm.dispose(); return t;
  }
  return { pate, mat, geo, leger, legereTerre, vivant, anime, ambiance, U, GRAIN, a: k => !!window.FORMES?.[k] };
})();

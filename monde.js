// La planète : terres en relief, océan animé, ciel, caméra, véhicule, effets.
const MONDE = (() => {
  const R = 10, H = .15, rad = Math.PI/180, V3 = THREE.Vector3, C = c => new THREE.Color(c);
  const TEINTE = { EU:'#a58ac9', AF:'#f2b04a', AZ:'#ef8f86', AN:'#6dba93', AS:'#c0bf74', OC:'#ea8a5c', AT:'#ffffff' };
  const VIF = { FR:'#5988ba', IT:'#529e83', EG:'#e8b13d', KE:'#df7a4b', MG:'#de5d45', IN:'#e2983e', CN:'#de5d45', JP:'#e5878f', US:'#5988ba', CA:'#df6b54', BR:'#5b9a7c', AU:'#e08e4a', SG:'#de4f45' };
  const CREME = C('#fbf0d8');
  const hasard = (g => () => (g = (g*16807) % 2147483647) / 2147483647)(4242);
  const borne = (x,a,b) => Math.min(b, Math.max(a, x)), lisse = t => t*t*(3-2*t), rebond = t => { const c = 1.9; return 1 + (c+1)*Math.pow(t-1,3) + c*Math.pow(t-1,2); };

  const dir = (lon, lat, o = new V3()) => { const a = lon*rad, b = lat*rad, c = Math.cos(b); return o.set(c*Math.cos(a), Math.sin(b), -c*Math.sin(a)); };
  const versLL = v => { const u = v.clone().normalize(); return { lon: Math.atan2(-u.z, u.x)/rad, lat: Math.asin(borne(u.y,-1,1))/rad }; };
  const base = u => { const e = new V3(0,1,0).cross(u); if (e.lengthSq() < 1e-6) e.set(0,0,-1); e.normalize(); const s = e.clone().cross(u); return new THREE.Matrix4().makeBasis(e, u, s); }; // x = est, y = ciel, z = sud
  const ecart = (a, b) => dir(a.lon,a.lat).angleTo(dir(b.lon,b.lat))/rad;
  const pose = (o, lon, lat, h = 0) => { const u = dir(lon,lat); o.position.copy(u).multiplyScalar(R+h); o.quaternion.setFromRotationMatrix(base(u)); return o; };

  // ---------- Géométrie des pays ----------
  const PAS = 5*rad;
  function geoPays(liste, { haut = R+H, bas = R-.05, mur = '#fff3d9' } = {}) {
    const P = [], N = [], K = [], cm = C(mur), u = new V3(), w = new V3(), k = new THREE.Color();
    const som = (p, teinte) => { dir(p[0],p[1],u); P.push(u.x*haut,u.y*haut,u.z*haut); N.push(u.x,u.y,u.z); teinte(p[0],p[1],k); K.push(k.r,k.g,k.b); };
    const long = (a,b) => dir(a[0],a[1],u).angleTo(dir(b[0],b[1],w)) > PAS, mil = (a,b) => [(a[0]+b[0])/2,(a[1]+b[1])/2];
    const tri = (a,b,c,t,n=0) => {
      const x = n<9&&long(a,b), y = n<9&&long(b,c), z = n<9&&long(c,a);
      if (!x&&!y&&!z) { som(a,t); som(b,t); som(c,t); return; } n++;
      const ab = x&&mil(a,b), bc = y&&mil(b,c), ca = z&&mil(c,a);
      if (x&&y&&z) { tri(a,ab,ca,t,n); tri(ab,b,bc,t,n); tri(ca,bc,c,t,n); tri(ab,bc,ca,t,n); }
      else if (x&&y) { tri(ab,b,bc,t,n); tri(a,ab,bc,t,n); tri(a,bc,c,t,n); }
      else if (y&&z) { tri(bc,c,ca,t,n); tri(b,bc,ca,t,n); tri(b,ca,a,t,n); }
      else if (z&&x) { tri(ca,a,ab,t,n); tri(c,ca,ab,t,n); tri(c,ab,b,t,n); }
      else if (x) { tri(a,ab,c,t,n); tri(ab,b,c,t,n); } else if (y) { tri(b,bc,a,t,n); tri(bc,c,a,t,n); } else { tri(c,ca,b,t,n); tri(ca,a,b,t,n); }
    };
    const paroi = (a,b,n=0) => {
      if (n<9 && long(a,b)) { const m = mil(a,b); paroi(a,m,n+1); paroi(m,b,n+1); return; }
      const p = dir(a[0],a[1]), q = dir(b[0],b[1]), nn = q.clone().sub(p).cross(p).normalize();
      for (const [v,r] of [[p,bas],[q,bas],[q,haut],[p,bas],[q,haut],[p,haut]]) { P.push(v.x*r,v.y*r,v.z*r); N.push(nn.x,nn.y,nn.z); const f = r===haut?1:.72; K.push(cm.r*f,cm.g*f,cm.b*f); }
    };
    for (const { polys, teinte } of liste) for (const poly of polys) {
      const an = poly.map(r => { const o = []; for (let i=0;i<r.length;i+=2) o.push([r[i],r[i+1]]); return o; });
      const aire = r => r.reduce((s,p,i) => { const q = r[(i+1)%r.length]; return s + p[0]*q[1]-q[0]*p[1]; }, 0);
      an.forEach((r,i) => { if ((aire(r) > 0) !== (i===0)) r.reverse(); }); // extérieur dans le sens direct
      const tout = an.flat(), v2 = an.map(r => r.map(p => new THREE.Vector2(p[0],p[1])));
      for (const f of THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1))) {
        const [a,b,c] = f.map(i => tout[i]); (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]) > 0 ? tri(a,b,c,teinte) : tri(a,c,b,teinte);
      }
      for (const r of an) r.forEach((p,i) => { const q = r[(i+1)%r.length]; if ((Math.abs(p[0])>179.8&&Math.abs(q[0])>179.8) || (p[1]<-89&&q[1]<-89)) return; paroi(p,q); });
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K,3)); return g;
  }
  const BRUIT = `
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float br(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const matTerre = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .8 }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;'+BRUIT).replace('#include <color_fragment>','#include <color_fragment>\nfloat nz=br(vQ*2.2)*.6+br(vQ*7.)*.4;diffuseColor.rgb*=.93+.14*nz;'); }; return m; };
  const matPiece = (centre, rayon) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -4 }); m.u = { uP:{value:1}, uC:{value:centre}, uR:{value:rayon}, uCr:{value:CREME} };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, m.u);
      s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;uniform float uP,uR;uniform vec3 uC,uCr;'+BRUIT)
        .replace('#include <color_fragment>','#include <color_fragment>\nfloat nz=br(vQ*2.2)*.6+br(vQ*7.)*.4;float dd=acos(clamp(dot(normalize(vQ),uC),-1.,1.))/uR+nz*.25;float pp=1.-smoothstep(uP*1.6-.12,uP*1.6,dd);float bord=smoothstep(uP*1.6-.2,uP*1.6-.05,dd)*pp*step(uP,.995);diffuseColor.rgb=mix(uCr,diffuseColor.rgb*(.92+.18*nz),pp)+bord*vec3(.6,.5,.2);'); }; return m; };

  // ---------- Scène ----------
  let contour, rend, scene, cam, soleil, hemi, ciel, etoiles, nuages, eau, veh, vehNom, halo, puffs, conf, fleche, rayon, astres, lignes;
  const cont = {}, pays = {}, tweens = new Set(), clicables = [];
  const vue = { lon: 10, lat: 18, d: 40, k: 0, t: 0, a: .55, o: 0, tremble: 0 }, inert = { x: 0, y: 0 };
  const T = { t: 0, heure: 0, nuit: 0 };
  const api = { surClic: null, surLacher: null, dernierGeste: 0, suis: null, libre: true, pays, vue, tourne: 0, orbite: false };
  let dBase = 40;

  function tw(ms, f, e = lisse) { return new Promise(r => { const o = { a: 0, ms, f: x => f(e(x)), r }; tweens.add(o); f(e(0)); }); }

  function creerTerres() {
    const parCont = {}, tmp = new THREE.Color();
    for (const [id, , k, polys] of CARTE) {
      const v = (hasard()-.5)*.045, t = CREME.clone().lerp(C(TEINTE[k]), k==='AT' ? .9 : .2).offsetHSL(0,0,v), tAz = CREME.clone().lerp(C(TEINTE.AZ), .2).offsetHSL(0,0,v);
      const teinte = id === 'RU' ? (lo,la,o) => o.copy(t).lerp(tAz, lo < 0 ? 1 : borne((lo-52)/16,0,1)) : (lo,la,o) => o.copy(t);
      (parCont[k] = parCont[k] || []).push({ polys, teinte });
    }
    for (const k in parCont) { const m = new THREE.Mesh(geoPays(parCont[k]), matTerre()); m.receiveShadow = true; m.castShadow = true; m.material.emissive = C(TEINTE[k]); m.material.emissiveIntensity = 0; cont[k] = m; scene.add(m); }
    // frontières
    const L = [], u = new V3(), h = R+H+.012; const seg = (a,b,n=0) => { const p = dir(a[0],a[1]), q = dir(b[0],b[1]); if (n<8&&p.angleTo(q)>PAS) { const m=[(a[0]+b[0])/2,(a[1]+b[1])/2]; seg(a,m,n+1); seg(m,b,n+1); return; } L.push(p.x*h,p.y*h,p.z*h,q.x*h,q.y*h,q.z*h); };
    for (const [, , k, polys] of CARTE) if (k!=='AT') for (const p of polys) for (const r of p) for (let i=0;i<r.length;i+=2) { const j=(i+2)%r.length; if (Math.abs(r[i])>179.8&&Math.abs(r[j])>179.8) continue; seg([r[i],r[i+1]],[r[j],r[j+1]]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L,3)); lignes = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color:'#c4a877', transparent:true, opacity:.6 })); scene.add(lignes);
  }

  function creerEau() {
    const tex = new THREE.TextureLoader().load(COTE); tex.wrapS = THREE.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, envMapIntensity: .55 }); eau = { uT:{value:0}, uCote:{value:tex}, m0:{value:C('#2b8496')}, m1:{value:C('#46a3ac')}, m2:{value:C('#6db3b1')}, m3:{value:C('#9fcdc0')} };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, eau);
      s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;uniform float uT;uniform vec3 m0,m1,m2,m3;uniform sampler2D uCote;'+BRUIT)
        .replace('#include <color_fragment>',`vec3 q=normalize(vQ);vec2 uw=vec2(atan(-q.z,q.x)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.1415926+.5);
          float co=texture2D(uCote,uw).r;float n1=br(q*9.+vec3(0,uT*.08,0)),n2=br(q*34.+vec3(uT*.25,0,uT*.15));
          float kk=co+(n1-.5)*.12+sin(uT*.35)*.006,aa=.006;
          vec3 e=m0;
          e*=1.-.17*smoothstep(.27,.34,kk);e=mix(e,m1,smoothstep(.34-aa,.34+aa,kk));
          e*=1.-.13*smoothstep(.60,.66,kk);e=mix(e,m2,smoothstep(.66-aa,.66+aa,kk));
          e*=1.-.10*smoothstep(.83,.875,kk);e=mix(e,m3,smoothstep(.875-aa,.875+aa,kk));
          e*=.965+.07*br(q*120.);diffuseColor.rgb=e;`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nfloat a1=br(normalize(vQ)*46.+vec3(uT*.5)),a2=br(normalize(vQ)*46.+vec3(9.+uT*.4,3.,1.));normal=normalize(normal+vec3(a1-.5,a2-.5,0.)*.03);`); };
    const o = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 88), m); o.receiveShadow = true; scene.add(o);
    halo = new THREE.Mesh(new THREE.SphereGeometry(R*1.17, 64, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c:{value:C('#cfeeff')} },
      vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec3 n,v;uniform vec3 c;void main(){float f=pow(clamp(-dot(normalize(n),normalize(v))*1.85,0.,1.),2.2);gl_FragColor=vec4(c,f*.42);}' })); scene.add(halo);
    const lis = new THREE.Mesh(new THREE.SphereGeometry(R*1.022, 64, 48), new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ c:{value:C('#bfeaff')} },
      vertexShader:'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec3 n,v;uniform vec3 c;void main(){float f=pow(1.-clamp(dot(normalize(n),normalize(v)),0.,1.),3.2);gl_FragColor=vec4(c,f*.8);}' })); halo.visible = lis.visible = false; scene.add(lis); halo.userData.lis = lis;
    // un liseré de papier autour de la planète, comme un autocollant
    contour = new THREE.Mesh(new THREE.SphereGeometry(R*1.045, 96, 64), new THREE.MeshBasicMaterial({ color:'#fff7e6', side:THREE.BackSide, transparent:true, depthWrite:false, toneMapped:false })); contour.renderOrder = -5; scene.add(contour);
  }

  const HEURES = [ [0,'#7fc9d1','#fbeccb','#fff4e4',2.35,.8], [.45,'#8fd0d3','#fdf0d2','#fff8ea',2.45,.84], [.75,'#f0a98c','#fde0a8','#ffe2bd',2.35,.72], [.9,'#8d6a9f','#f5a184','#ffc3a0',2.1,.56], [1,'#18264a','#4a4b86','#c3caff',1.3,.4] ];
  function appliqueHeure(h) { T.heure = h; let i = 0; while (i < HEURES.length-2 && h > HEURES[i+1][0]) i++; const a = HEURES[i], b = HEURES[i+1], t = borne((h-a[0])/(b[0]-a[0]),0,1), m = j => C(a[j]).lerp(C(b[j]),t);
    const st = document.documentElement.style; st.setProperty('--haut','#'+m(1).getHexString()); st.setProperty('--bas','#'+m(2).getHexString()); st.setProperty('--nuit',borne((h-.8)/.2,0,1).toFixed(3)); contour.material.color.copy(C('#fff7e6').lerp(C('#6a6cae'),borne((h-.8)/.2,0,1))); soleil.color.copy(m(3)); soleil.intensity = a[4]+(b[4]-a[4])*t; scene.environmentIntensity = a[5]+(b[5]-a[5])*t; T.nuit = borne((h-.7)/.3,0,1); halo.material.uniforms.c.value.copy(C('#cfeeff').lerp(C('#7f7bff'),T.nuit)); }

  function creerCiel() {
    ciel = new THREE.Mesh(new THREE.PlaneGeometry(2,2), new THREE.ShaderMaterial({ depthWrite:false, depthTest:false, uniforms:{ a:{value:C('#1d63c9')}, b:{value:C('#9fe0ff')} }, vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader:'varying vec2 u;uniform vec3 a,b;void main(){float t=smoothstep(0.,1.,u.y);float r=1.-smoothstep(.15,.75,distance(u,vec2(.5,.42)));gl_FragColor=vec4(mix(b,a,t)+r*.10*(b+.2),1.);\n#include <colorspace_fragment>\n}' })); ciel.visible = false; ciel.frustumCulled = false; ciel.renderOrder = -10; scene.add(ciel);
    const n = 700, P = new Float32Array(n*3), S = new Float32Array(n); for (let i=0;i<n;i++) { const u = new V3().randomDirection().multiplyScalar(110); u.toArray(P,i*3); S[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('s',new THREE.BufferAttribute(S,1));
    etoiles = new THREE.Points(g, new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ t:{value:0}, n:{value:0}, px:{value:1} }, vertexShader:'attribute float s;uniform float t,px;varying float v;void main(){v=.45+.55*sin(t*(1.+s*2.)+s*90.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.5+s*s*4.5)*px;}',
      fragmentShader:'uniform float n;varying float v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.97,.86,smoothstep(.5,.1,d)*v*(.22+.78*n));}' })); etoiles.renderOrder = -9; scene.add(etoiles);
    astres = new THREE.Group(); const lune = new MODELES.B().s('#e6d3a0',[0,0,0],3.2); for (const [x,y,z,r] of [[.4,.5,.76,.6],[-.5,.2,.84,.45],[.1,-.5,.86,.7],[-.1,.75,.65,.35],[.7,-.1,.7,.35]]) lune.s('#cdb882',[x*2.72,y*2.72,z*2.72],r); const L = lune.fin(); L.castShadow = false; L.position.set(-58,26,-30); L.lookAt(0,0,0);
    const sat = new MODELES.B().s('#ff9f7c',[0,0,0],2.6).t('#ffe0a3',[0,0,0],4,.32,[1.25,.3,0]).t('#ffc37a',[0,0,0],4.75,.2,[1.25,.3,0]).fin(); sat.castShadow = false; sat.position.set(40,-22,52);
    const mars = new MODELES.B().s('#8fe3d0',[0,0,0],1.7).s('#6fcdb8',[.7,.5,1.2],.7).fin(); mars.castShadow=false; mars.position.set(20,38,-55); astres.add(L,sat,mars);
  }

  function creerDecor() {
    const chaines = [[[74,36],[78,33],[82,30],[86,28.4],[90,28.2],[94,29]],[[-78,-3],[-77,-9],[-73,-14],[-69,-19],[-69,-25],[-70,-31],[-71,-37],[-72,-44]],[[-122,53],[-117,50],[-114,46],[-110,43],[-107,39.5],[-106,35]],[[6.7,45.4],[8.4,46.4],[10.6,46.8],[12.8,47]],[[59,56],[59,60],[60,64]],[[-6,31.5],[-2,33.5],[3,35.4]],[[38,8],[39,12]],[[8,61],[13,65],[18,68]],[[43,43],[46,42]],[[72,40],[78,42],[84,44]],[[90,50],[97,51]],[[146,-36.5],[150,-31]],[[29,-29.5]],[[-150,63],[-143,61]],[[168,-45],[171,-43.4]],[[138,-4.4],[142,-5.4]],[[128,63],[136,66],[146,65]],[[-100,24],[-98,19.6]],[[52,36]],[[-40,72],[-36,68],[-44,64],[-30,74]],[[0,-80],[60,-77],[120,-78],[-80,-79],[-130,-80]]];
    const pts = []; for (const c of chaines) { for (let i=0;i<c.length;i++) { pts.push(c[i]); if (c[i+1]) for (const t of [.33,.66]) pts.push([c[i][0]+(c[i+1][0]-c[i][0])*t+(hasard()-.5)*1.4, c[i][1]+(c[i+1][1]-c[i][1])*t+(hasard()-.5)*1.4]); } }
    const g = new MODELES.B().k('#d9c6a6',[0,.42,0],.62,1,null,6).k('#fffaf0',[0,.735,0],.255,.40,null,6).geo(), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors:true, roughness:.9, flatShading:true }), pts.length), o = new THREE.Object3D(), up = new V3();
    pts.forEach(([lo,la],i) => { pose(o,lo,la,H-.02); o.rotateY(hasard()*6); const alpes = lo>5&&lo<14&&la>44&&la<48, s = (.24+hasard()*.22)*(alpes?.62:1); o.scale.set(s*1.1,s*(1+hasard()*.5),s*1.1); o.updateMatrix(); m.setMatrixAt(i,o.matrix); }); m.castShadow = m.receiveShadow = true; scene.add(m); api.monts = m;
    // nuages
    const b = new MODELES.B(); [[0,0,0,.6],[.6,-.08,.05,.45],[-.62,-.06,0,.47],[.25,.2,.12,.42],[-.25,.16,-.15,.42],[1.02,-.16,0,.27],[-1.02,-.15,.05,.28]].forEach(([x,y,z,r]) => b.s('#ffffff',[x,y,z],[r,r*.36,r*.85]));
    const n = 26; nuages = new THREE.InstancedMesh(b.geo(), new THREE.MeshStandardMaterial({ vertexColors:true, roughness:1, emissive:'#fff1d8', emissiveIntensity:.3 }), n); nuages.castShadow = true; nuages.frustumCulled = false;
    nuages.userData.l = [...Array(n)].map((_,i) => ({ lon: i*360/n*2.4 + hasard()*30, lat: (hasard()-.5)*118, s: .5+hasard()*.55, v: .5+hasard()*.7, m: 0, b: 0 })); nuages.userData.k = 1; scene.add(nuages);
  }

  // Point dans un pays ?
  const boites = CARTE.map(([id,,,ps]) => ps.map(p => { let a=999,b=999,c=-999,d=-999; for (let i=0;i<p[0].length;i+=2) { a=Math.min(a,p[0][i]); c=Math.max(c,p[0][i]); b=Math.min(b,p[0][i+1]); d=Math.max(d,p[0][i+1]); } return [a,b,c,d]; }));
  const dans = (r,x,y) => { let o = false; for (let i=0,j=r.length-2;i<r.length;j=i,i+=2) if ((r[i+1]>y)!==(r[j+1]>y) && x < (r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i]) o = !o; return o; };
  function paysA(lon, lat, tolerance = 2.4) {
    if (Math.hypot(lon-105.3, lat-.55) < 2.5) return 'SG'; // minuscule : on le rend facile à toucher
    for (let i=0;i<CARTE.length;i++) for (let j=0;j<CARTE[i][3].length;j++) { const b = boites[i][j]; if (lon<b[0]||lat<b[1]||lon>b[2]||lat>b[3]) continue; const p = CARTE[i][3][j]; if (dans(p[0],lon,lat) && !p.slice(1).some(r => dans(r,lon,lat))) return CARTE[i][0]; }
    let m = tolerance, id = null; const co = Math.cos(lat*rad); for (const P of Object.values(pays)) for (const p of P.polys) for (let i=0;i<p[0].length;i+=2) { const d = Math.hypot((p[0][i]-lon)*co, p[0][i+1]-lat); if (d < m) { m = d; id = P.id; } } return id;
  }

  const GAMME = ['#df674f','#e8b13d','#5ba871','#529e83','#5988ba','#937ab7','#e5878f','#e08e4a','#a8ac5f','#7580bd'];
  const BORD = new THREE.MeshBasicMaterial({ color:'#fff7e6', toneMapped:false }), OMBRE = new THREE.MeshBasicMaterial({ color:'#1f3350', transparent:true, opacity:.28, depthWrite:false });
  function creerPays() {
    for (const I of PAYS) {
      if (I.leger) { // pays sans animal parlant : un symbole au milieu, et une couleur différente de celle des voisins
        I.aLon ??= I.lon; I.aLat ??= I.lat; I.mLon = I.lon; I.mLat = I.lat; let m = -1; const moi = dir(I.lon,I.lat);
        for (const c of GAMME) { let d = 9; for (const q of PAYS) if (VIF[q.id]) { const a = dir(q.lon,q.lat).angleTo(moi), x = C(c), y = C(VIF[q.id]); if (a < .6) d = Math.min(d, (Math.hypot(x.r-y.r,x.g-y.g,x.b-y.b)+.06)*(.2+a*3)); } if (d > m) { m = d; VIF[I.id] = c; } } }
      const [, , k, polys] = CARTE.find(c => c[0]===I.id), centre = dir(I.lon,I.lat), vif = C(VIF[I.id]);
      let ray = 0; const princ = polys.slice().sort((a,b)=>b[0].length-a[0].length).slice(0,3); for (let i=0;i<princ[0][0].length;i+=2) ray = Math.max(ray, dir(princ[0][0][i],princ[0][0][i+1]).angleTo(centre)); let rTot = ray; for (const p of polys) for (let i=0;i<p[0].length;i+=2) rTot = Math.max(rTot, dir(p[0][i],p[0][i+1]).angleTo(centre));
      const geo = geoPays([{ polys, teinte: (a,b,o) => o.copy(vif) }], { haut: R+H+.035, bas: R-.02, mur: '#fff6e2' }), mat = matPiece(centre, rTot);
      const g = new THREE.Group(), mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mat.emissive = C('#ffd23c'); mat.emissiveIntensity = 0;
      const taille = I.petit ? .36 : I.leger ? borne(ray*R*.44, .2, .85) : borne(ray*R*.42, .5, 1.05), deco = new THREE.Group(), trou = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color:'#1f3350', transparent:true, opacity:.6 })); trou.visible = false; scene.add(trou);
      const bord = new THREE.Group(), axe = centre.clone().cross(new V3(0,1,0)).normalize(), axe2 = axe.clone().cross(centre).normalize(); bord.visible = false; for (let i=0;i<13;i++) { const a = i/12*Math.PI*2, c = i<12, f = new THREE.Mesh(geo, c ? BORD : OMBRE); f.userData.a = c ? axe.clone().multiplyScalar(Math.cos(a)).addScaledVector(axe2,Math.sin(a)) : axe.clone().multiplyScalar(.6).addScaledVector(axe2,-1.6).normalize().multiplyScalar(2.1); bord.add(f); }
      const ani = new THREE.Group(), am = MODELES.animal(I.leger ? I.id : I.animal); pose(ani, I.aLon, I.aLat, H+.03); ani.add(am); am.scale.setScalar(taille);
      const mon = new THREE.Group(), mm = I.leger ? new THREE.Object3D() : MODELES.monument(I.id); pose(mon, I.mLon, I.mLat, H+.02); mon.add(mm); mm.scale.setScalar(taille*.86);
      // arbres
      const tr = [], pa = dir(I.aLon,I.aLat), pm = dir(I.mLon,I.mLat), bb = [180,90,-180,-90]; for (const p of princ) for (let i=0;i<p[0].length;i+=2) { bb[0]=Math.min(bb[0],p[0][i]); bb[2]=Math.max(bb[2],p[0][i]); bb[1]=Math.min(bb[1],p[0][i+1]); bb[3]=Math.max(bb[3],p[0][i+1]); }
      const but = Math.round(I.leger ? borne(ray*R*5-2,0,12) : borne(ray*R*7, I.petit?5:6, 26)), ts = I.petit ? .2 : borne(taille*.42,I.leger?.1:.22,.42); for (let e=0; e<1500&&tr.length<but; e++) { const lo=bb[0]+hasard()*(bb[2]-bb[0]), la=bb[1]+hasard()*(bb[3]-bb[1]); if (la>66||!princ.some(p=>dans(p[0],lo,la))) continue; const u = dir(lo,la); if (u.angleTo(pa)*R<taille*(I.petit?.4:.62)||u.angleTo(pm)*R<taille*(I.petit?.62:.8)||tr.some(v=>v.u.angleTo(u)*R<ts*(I.petit?.55:1))) continue; tr.push({lo,la,u}); }
      const arb = new THREE.InstancedMesh(MODELES.geoArbre(I.arbre), MODELES.MAT, tr.length), o = new THREE.Object3D(); tr.forEach((p,i) => { pose(o,p.lo,p.la,H+.02); o.rotateY(hasard()*6); o.scale.setScalar(ts*(.8+hasard()*.45)); o.updateMatrix(); arb.setMatrixAt(i,o.matrix); }); arb.castShadow = arb.receiveShadow = true;
      deco.add(ani,mon,arb); g.add(mesh,bord,deco); scene.add(g);
      const P = pays[I.id] = { id:I.id, I, cont:k, polys, centre, ray, g, mesh, mat, deco, trou, bord, ani, am, mon, mm, arb, taille, etat:0, saut:0, brille:false, phase:hasard()*6 };
      etat(P, 0);
    }
  }
  // 0 : pas encore trouvé · 1 : en couleurs
  function etat(P, n) { P.etat = n; P.mesh.visible = n>0; P.deco.visible = n>0; P.mat.u.uP.value = 1; P.mat.emissiveIntensity = 0; P.brille = false; P.ani.scale.setScalar(1); P.mon.scale.setScalar(1); P.g.quaternion.identity(); P.g.scale.setScalar(1); P.g.position.set(0,0,0); P.trou.visible = P.bord.visible = false; P.arb.visible = P.mon.visible = true; P.am.scale.setScalar(P.taille); P.mm.scale.setScalar(P.taille*.86); P.arb.scale.setScalar(1); }
  function recule(id) { const P = pays[id]; for (const q of Object.values(pays)) if (q !== P && q.centre.angleTo(P.centre) < .9) { q.ani.scale.setScalar(.6); q.mon.scale.setScalar(.5); } }
  const cache = (P, oui) => { P.deco.visible = !oui && P.etat>0; }; // retire l'animal et le monument, sans toucher à la couleur
  function brille(P, oui) { P.brille = oui; if (oui && !P.etat) { P.mesh.visible = true; P.mat.u.uP.value = 0; } if (!oui) { P.mat.emissiveIntensity = 0; if (!P.etat) P.mesh.visible = false; } fleche.visible = oui; rayon.visible = oui; if (oui) { fleche.userData.P = P; pose(rayon, P.I.lon, P.I.lat, H+.09); rayon.userData.r = Math.max(.75, P.ray*R*.8); } }
  async function peint(P) { brille(P,false); P.mesh.visible = true; P.etat = 1; P.mat.u.uP.value = 0; P.deco.visible = true; P.am.scale.setScalar(.001); P.mm.scale.setScalar(.001); P.arb.scale.setScalar(.94);
    await tw(1500, t => P.mat.u.uP.value = t); P.mat.u.uP.value = 1; tw(900, t => P.arb.scale.setScalar(.94+.06*t), rebond); await tw(800, t => P.mm.scale.setScalar(Math.max(.001,t)*P.taille*.86), rebond); await tw(650, t => P.am.scale.setScalar(Math.max(.001,t)*P.taille), rebond); P.saut = 2; }

  // ---------- Caméra ----------
  const prox = (a,b) => a + ((b-a+540)%360+360)%360-180;
  function va(o, ms = 1400) { const a = { ...vue }, b = { ...a, ...o }; b.lon = prox(a.lon, b.lon); inert.x = inert.y = 0; const c = Math.abs(b.lon-a.lon)+Math.abs(b.lat-a.lat) > 40 ? 4 : 0; return tw(ms, t => { for (const k of ['lon','lat','d','k','t','a','o']) vue[k] = a[k]+(b[k]-a[k])*t; vue.d += Math.sin(t*Math.PI)*c; }, t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2); }
  const loin = (o = {}, ms) => va({ d: dBase, k: 0, t: 0, o: cam.aspect < 1 ? .03 : 0, ...o }, ms);
  function pres(P, ms = 1900) { const I = P.I, s = P.taille, por = cam.aspect < 1; return va({ lon: (I.aLon+I.mLon)/2, lat: (I.aLat+I.mLat)/2 - (por?0:.6)*s, k: 1, t: 1.0, o: por ? .04 : innerHeight > 560 ? -.075 : -.02, d: (por ? 10.5 : 6.9)*Math.pow(s,.72)*(I.petit?.86:1)+(I.petit||s<.4?.25:1), a: I.leger ? Math.min(.55,s*.9) : .55 }, ms); }
  const cible = new V3(), haut = new V3(), nord = new V3(), est = new V3();
  let decale = 0; function placeCam() { if (Math.abs(decale-vue.o) > .0005) { decale = vue.o; const w = innerWidth, h = innerHeight; cam.setViewOffset(w,h,0,Math.round(decale*h),w,h); }
    vue.lat = borne(vue.lat,-78,82); dir(vue.lon,vue.lat,haut); nord.set(0,1,0).addScaledVector(haut,-haut.y).normalize(); est.copy(nord).cross(haut);
    cible.copy(haut).multiplyScalar((R+vue.a*vue.k)*vue.k); cam.position.copy(cible).addScaledVector(haut, Math.cos(vue.t)*vue.d).addScaledVector(nord, -Math.sin(vue.t)*vue.d); cam.up.copy(nord).multiplyScalar(Math.cos(vue.t)).addScaledVector(haut, Math.sin(vue.t));
    if (vue.tremble > 0) cam.position.addScaledVector(est, Math.sin(T.t*60)*vue.tremble); cam.lookAt(cible);
    const v = cam.position.clone().sub(cible).normalize(), s = 1-vue.k*.62; soleil.target.position.copy(cible); soleil.position.copy(cible).addScaledVector(v, 17).addScaledVector(cam.up, 14).addScaledVector(est, -15).addScaledVector(haut, 9*vue.k);
    const e = 13.2*s; if (Math.abs(soleil.shadow.camera.right-e) > .15) { Object.assign(soleil.shadow.camera, { left:-e,right:e,top:e,bottom:-e }); soleil.shadow.camera.updateProjectionMatrix(); }
  }
  function taille() { const w = innerWidth, h = innerHeight; rend.setSize(w,h); cam.aspect = w/h; cam.clearViewOffset(); decale = 0; cam.updateProjectionMatrix(); const vf = cam.fov*rad/2, hf = Math.atan(Math.tan(vf)*cam.aspect), a = dBase; dBase = (R*1.09)/Math.sin(Math.min(vf,hf)*.97); if (!vue.k) vue.d *= dBase/a; etoiles.material.uniforms.px.value = rend.getPixelRatio(); }

  // ---------- Véhicule ----------
  const vp = { u: dir(2.4,46.6), h: 2, cap: new V3(0,0,-1), s: .62 };
  function vehicule(nom) { if (vehNom === nom) return; if (veh) { scene.remove(veh); veh.traverse(o => o.geometry?.dispose()); } veh = MODELES.vehicule(nom); vehNom = nom; veh.traverse(o => { if (o.isMesh && o.material.vertexColors) o.castShadow = true; }); scene.add(veh); }
  function placeVeh() { if (!veh) return; const f = vp.cap.clone().addScaledVector(vp.u,-vp.cap.dot(vp.u)).normalize(), x = vp.u.clone().cross(f); const m = new THREE.Matrix4().makeBasis(x, vp.u, f); veh.quaternion.setFromRotationMatrix(m); veh.rotateX(-(vp.pique||0)); veh.rotateZ((vp.roule||0)+(vp.vrille||0)); veh.position.copy(vp.u).multiplyScalar(R+H+vp.h+Math.sin(T.t*2.2)*.05); veh.scale.setScalar(vp.s*(1-.28*vue.k)); veh.userData.anime(T.t); }
  let enVrille = false; function pirouette() { if (enVrille) return false; enVrille = true; const s = Math.random()<.5 ? -1 : 1; tw(750, t => vp.vrille = s*Math.PI*2*t, t => 1-Math.pow(1-t,2)).then(() => { vp.vrille = 0; enVrille = false; }); return true; }
  async function vol(P, { ms } = {}) {
    const a = vp.u.clone(), b = P.I.petit ? dir(107.9,-.7) : dir(P.I.aLon+2.2/Math.cos(P.I.aLat*rad)*P.taille*3.1, P.I.aLat-P.taille*1.5), s0 = vp.s, s1 = .62*borne(P.taille*1.25,P.I.leger?.26:.5,1), ang = a.angleTo(b), axe = a.clone().cross(b); if (axe.lengthSq()<1e-6) axe.set(0,1,0); axe.normalize();
    const D = ms || borne(1900+ang*1500, 2000, 5200), amp = (vehNom==='fusee' ? 3.4 : 1.9)*borne(ang*1.3,.35,1.25), h0 = vp.h, h1 = P.I.petit ? .3 : P.I.leger ? borne(P.taille,.2,.55) : .55; const l0 = versLL(a), dd = Math.min(dBase, 34+ang*4); va({ lon:l0.lon, lat:l0.lat*.75, k:0, t:0, d:dBase*.86 }, 500);
    traine.on = true; let prec = 0;
    await tw(D, t => { vp.u.copy(a).applyAxisAngle(axe, ang*t); vp.cap.copy(axe).cross(vp.u); const h = h0+(h1-h0)*t+Math.sin(Math.PI*t)*amp; vp.pique = borne((h-prec)*(t>0?6:0),-.55,.55)*(t>.02?1:0); prec = h; vp.h = h; vp.s = t<.5 ? s0+(.62-s0)*Math.min(1,t*5) : s1+(.62-s1)*Math.min(1,(1-t)*5); vp.roule = Math.sin(t*Math.PI*2)*.18;
      const l = versLL(vp.u); if (t > .1 && t < .999) { const k = Math.min(1,(t-.1)*5); vue.lon += (prox(vue.lon,l.lon)-vue.lon)*.09*k; vue.lat += (l.lat*.82-vue.lat)*.09*k; } }, t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2);
    traine.on = false; vp.pique = vp.roule = 0; vp.cap.copy(nordDe(vp.u)).multiplyScalar(-1).addScaledVector(axe.clone().cross(vp.u),.35);
  }
  const nordDe = u => new V3(0,1,0).addScaledVector(u,-u.y).normalize();
  const traine = { on:false, l:[], i:0, next:0 };

  // ---------- Effets ----------
  function creerEffets() {
    puffs = new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,8), new THREE.MeshStandardMaterial({ color:'#ffffff', roughness:1, emissive:'#fff1d8', emissiveIntensity:.45 }), 60); puffs.frustumCulled = false; for (let i=0;i<60;i++) traine.l.push({ p:new V3(), v:0 }); scene.add(puffs);
    conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.09,.13), new THREE.MeshBasicMaterial({ side:2 }), 170); conf.frustumCulled = false; conf.visible = false; const cs = ['#ee5f45','#f9bc3c','#4fae8c','#2f8fa0','#fff7e6','#f08f97']; conf.userData.l = [...Array(170)].map((_,i) => { conf.setColorAt(i, C(cs[i%6])); return { p:new V3(), v:new V3(), r:new V3() }; }); scene.add(conf);
    fleche = new THREE.Group(); const f = new MODELES.B().k('#ffc62f',[0,.42,0],.62,.84,[Math.PI,0,0],28).c('#ffc62f',[0,1.2,0],.25,.25,.8).s('#ffc62f',[0,1.6,0],[.25,.08,.25]).fin(); f.material = MODELES.MAT.clone(); f.material.emissive = C('#ff9d00'); f.material.emissiveIntensity = .35; fleche.add(f); fleche.visible = false; scene.add(fleche);
    rayon = new THREE.Group(); for (let i=0;i<2;i++) { const a = new THREE.Mesh(new THREE.RingGeometry(.86,1,56).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color:'#ffd23c', transparent:true, depthWrite:false, depthTest:false, side:2 })); a.renderOrder = 5; rayon.add(a); } rayon.visible = false; scene.add(rayon);
  }
  function confettis(P) { const m = base(P.centre), o = dir(P.I.aLon,P.I.aLat).multiplyScalar(R+.8); conf.visible = true; conf.userData.t = 0; conf.userData.u = P.centre; for (const c of conf.userData.l) { c.p.copy(o); c.v.set((Math.random()-.5)*4.4, 3.2+Math.random()*3.4, (Math.random()-.5)*4.4).applyMatrix4(m).multiplyScalar(P.taille); c.r.set(Math.random()*6,Math.random()*6,Math.random()*6); } }

  // Montgolfières
  const ballons = [];
  function poseBallons(ids) { oteBallons(); const cs = ['#ee5f45','#f9bc3c','#2f8fa0']; ids.forEach((id,i) => { const P = pays[id], g = new THREE.Group(), m = MODELES.montgolfiere(cs[i%3]); pose(g,P.I.lon,P.I.lat,H+.45); g.add(m); m.scale.setScalar(.001); tw(700+i*180, t => m.scale.setScalar(Math.max(.001,t*1.12)), rebond); scene.add(g); g.userData.ballon = true; ballons.push({ id, g, m, ph:i*2 }); if (!P.etat) { P.mesh.visible = true; P.mat.u.uP.value = 0; } P.mat.emissiveIntensity = .16; }); }
  function oteBallon(id) { const i = ballons.findIndex(b => b.id===id); if (i<0) return; const b = ballons.splice(i,1)[0], P = pays[id]; P.mat.emissiveIntensity = 0; if (!P.etat) P.mesh.visible = false; const s = b.m.scale.x; tw(900, t => { b.m.position.y = t*6; b.m.scale.setScalar(Math.max(.001,s*(1-t))); }, t=>t*t).then(() => { scene.remove(b.g); b.m.geometry.dispose(); }); }
  function oteBallons() { [...ballons].forEach(b => oteBallon(b.id)); }

  // Un pays quelconque qui s'éclaire quand on clique dessus
  let lueur; function eclaire(id) { if (lueur) { scene.remove(lueur); lueur.geometry.dispose(); } const c = CARTE.find(x => x[0]===id); if (!c) return; const g = geoPays([{ polys:c[3], teinte:(a,b,o)=>o.set('#ffffff') }], { haut:R+H+.05, bas:R }); const m = new THREE.MeshBasicMaterial({ color:'#ffffff', transparent:true, opacity:.8, depthWrite:false }); const l = lueur = new THREE.Mesh(g,m); scene.add(l); tw(2600, t => m.opacity = .8*(1-t), t=>t*t).then(() => { if (lueur===l) { scene.remove(l); lueur = null; } }); }
  function continent(k) { const m = cont[k]?.material; if (m) return tw(3200, t => m.emissiveIntensity = Math.sin(t*Math.PI*3)**2*.55, t=>t).then(() => m.emissiveIntensity = 0); }

  // ---------- Pièce de puzzle ----------
  const q1n = new V3(); let piece = null;
  const orient = (P, u) => new THREE.Quaternion().setFromRotationMatrix(base(u)).multiply(new THREE.Quaternion().setFromRotationMatrix(base(P.centre)).invert());
  function debutPiece(P, depart, trou) { const avant = P.etat; etat(P,1); P.deco.visible = avant>0; P.arb.visible = P.mon.visible = false; P.bord.visible = true; piece = { P, ech:1, u: P.centre.clone(), but: dir(depart.lon,depart.lat), l: 0, tenue:false, avant }; P.trou.visible = trou; P.trou.material.opacity = .6; const a = piece.u.clone(); return tw(1500, t => { if (!piece) return; piece.u.copy(a).lerp(piece.but, t).normalize(); piece.l = Math.sin(t*Math.PI)*1.2+.55*t; }).then(() => { if (piece) piece.libre = true; }); }
  async function finPiece() { const p = piece; if (!p) return; p.libre = false; p.tenue = false; const a = p.u.clone(), l = p.l; const e0 = p.ech; await tw(260, t => { p.u.copy(a).lerp(p.P.centre,t).normalize(); p.l = l*(1-t); p.ech = e0+(1-e0)*t; }, t=>t*t); piece = null; const n = p.P.deco.visible; etat(p.P,1); p.P.deco.visible = true; if (!n) { p.P.deco.visible = false; } vue.tremble = .05; tw(350, t => vue.tremble = .05*(1-t)); }
  async function retourPiece() { const p = piece; p.tenue = false; const a = p.u.clone(); await tw(380, t => { p.roule = Math.sin(t*Math.PI*5)*.12*(1-t); }); p.roule = 0; }
  function annulePiece() { if (piece) { const p = piece; piece = null; etat(p.P, p.avant); } }

  // ---------- Souris / doigt ----------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), sph = new THREE.Sphere(new V3(), R+H);
  const vise = e => { ptr.set(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2); ray.setFromCamera(ptr, cam); };
  const surSphere = (r = R+H) => { sph.radius = r; const h = ray.ray.intersectSphere(sph, new V3()); return h; };
  const bordSphere = () => { const h = surSphere(R+H+.6); if (h) return h.normalize(); const c = ray.ray.closestPointToPoint(new V3(), new V3()); return c.normalize(); };
  function touche(e) { vise(e); const w = new V3(), s = new THREE.Sphere(); let m = 1e9, r = null; const h = surSphere(); const d0 = h ? h.distanceTo(cam.position) : 1e9;
    for (const b of ballons) { b.g.getWorldPosition(w); w.addScaledVector(b.haut||w.clone().normalize(), .95); s.set(w,.78); const p = ray.ray.intersectSphere(s,new V3()); if (p) { const d = p.distanceTo(cam.position); if (d<m && d<d0+.3) { m=d; r={ id:b.id, ballon:true }; } } }
    if (r) return r;
    for (const P of Object.values(pays)) if (P.etat && P.deco.visible) { P.ani.getWorldPosition(w); w.addScaledVector(w.clone().normalize(), P.taille*.5); s.set(w,P.taille*.5); const p = ray.ray.intersectSphere(s,new V3()); if (p) { const d = p.distanceTo(cam.position); if (d<m && d<d0+.3) { m=d; r={ id:P.id, animal:true }; } } }
    if (r) { if (h) { const l = versLL(h); r.sol = paysA(l.lon,l.lat); } return r; }
    if (!h) return null; const l = versLL(h); return { ...l, id: paysA(l.lon,l.lat) }; }
  function controles(el) {
    const pts = new Map(); let x0,y0,bouge,pinc=0,t0=0;
    el.addEventListener('pointerdown', e => { api.dernierGeste = performance.now(); el.setPointerCapture?.(e.pointerId); pts.set(e.pointerId,[e.clientX,e.clientY]); x0=e.clientX; y0=e.clientY; bouge=0; t0=performance.now(); inert.x=inert.y=0;
      if (piece?.libre) { vise(e); const u = bordSphere(); if (piece.porte) { piece.depose = true; piece.but.copy(u); } else if (u.angleTo(piece.u) < Math.max(piece.P.ray*1.25*piece.ech, .2)) { piece.tenue = true; piece.porte = true; piece.but.copy(u); el.style.cursor='grabbing'; api.surPrise?.(); } } else el.style.cursor='grabbing'; });
    addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (piece?.porte && piece.libre && (p || e.pointerType==='mouse') && e.target===el) { api.dernierGeste = performance.now(); vise(e); piece.but.copy(bordSphere()); bouge += p ? Math.hypot(e.clientX-p[0],e.clientY-p[1]) : 0; if (p) { p[0]=e.clientX; p[1]=e.clientY; } return; }
      if (!p) return; api.dernierGeste = performance.now(); const dx=e.clientX-p[0], dy=e.clientY-p[1]; p[0]=e.clientX; p[1]=e.clientY; bouge += Math.abs(dx)+Math.abs(dy); if (!api.libre) return;
      if (pts.size===2) { const [a,b]=[...pts.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); if (pinc) vue.d = borne(vue.d*pinc/d, dBase*.55, dBase*1.15); pinc=d; return; }
      const f = .16*(vue.d/dBase)**1.6*(900/Math.min(innerWidth,innerHeight))**.8; inert.x = -dx*f; inert.y = dy*f; vue.lon += inert.x; vue.lat += inert.y; });
    const fin = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); pinc=0; el.style.cursor='grab'; api.dernierGeste = performance.now(); if (e.type==='pointercancel') return;
      if (piece?.porte) { if (piece.depose || bouge > 14 || performance.now()-t0 > 500) { piece.porte = piece.depose = false; piece.tenue = false; api.surLacher?.(piece.but.angleTo(piece.P.centre)/rad); } return; }
      if (bouge < 14) { api.surTape?.(); inert.x=inert.y=0; const r = touche(e); if (r) api.surClic?.(r); } };
    addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    el.addEventListener('wheel', e => { e.preventDefault(); if (api.libre) vue.d = borne(vue.d*Math.exp(e.deltaY*.0009), dBase*.55, dBase*1.15); }, { passive:false }); el.style.cursor='grab'; el.style.touchAction='none'; addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------- Boucle ----------
  const o3 = new THREE.Object3D(), q0 = new THREE.Quaternion();
  let avant = 0, lent = 0, nImg = 0, somme = 0;
  function image(ms) {
    const brut = (ms-avant)/1000; avant = ms; const dt = Math.min(brut,.06)*(window.VITESSE||1); T.t += dt; const t = T.t;
    if (!document.hidden && brut < 1) { somme += brut; if (++nImg === 70) { const f = somme/70; somme = nImg = 0; if (f > .034 && lent < 3) { lent++; if (lent===1) rend.setPixelRatio(Math.min(devicePixelRatio,1.25)); if (lent===2) rend.setPixelRatio(1); if (lent===3) { rend.setPixelRatio(.8); soleil.shadow.mapSize.set(1024,1024); soleil.shadow.map?.dispose(); soleil.shadow.map = null; } taille(); } } }
    for (const w of [...tweens]) { w.a += dt*1000; const x = Math.min(1, w.a/w.ms); w.f(x); if (x>=1) { tweens.delete(w); w.r(); } }
    if (api.libre) { vue.lon += inert.x + api.tourne*dt*62; vue.lat += inert.y; if (api.tourne) api.dernierGeste = performance.now(); } const fr = Math.pow(.05,dt*1.6); inert.x *= fr; inert.y *= fr;
    if (api.orbite) { vue.lon += dt*5; const a = t*.42; vp.u.copy(dir(vue.lon+Math.sin(a)*34, 8+Math.cos(a*1.3)*20)); const n = dir(vue.lon+Math.sin(a+.02)*34, 8+Math.cos((a+.02)*1.3)*20); vp.cap.copy(n).sub(vp.u); vp.h = 1.75; vp.roule = -Math.sin(a)*.3; }
    if (api.suis) { const a = vp.u.angleTo(api.suis); vp.h += (.95-vp.h)*Math.min(1,dt*3); if (a > .02) { const f = api.suis.clone().addScaledVector(vp.u,-api.suis.dot(vp.u)).normalize(); vp.cap.lerp(f,Math.min(1,dt*6)).normalize(); const pas = Math.min(a, dt*Math.min(1.5,.25+a*2.2)); vp.u.addScaledVector(f,Math.tan(pas)).normalize(); traine.on = a>.12; } else traine.on = false; }
    placeCam(); eau.uT.value = t; etoiles.material.uniforms.t.value = t; etoiles.material.uniforms.n.value = T.nuit;
    // nuages
    const kn = nuages.userData; kn.k += ((vue.k > .15 || piece ? 0 : 1)-kn.k)*Math.min(1,dt*4); { const n = kn.l[kn.i = ((kn.i||0)+1)%kn.l.length], lo = ((n.lon+540)%360+360)%360-180; n.b = [[0,0],[6,0],[-6,0],[0,5],[0,-5]].some(([a,b]) => paysA(lo+a,n.lat+b,1)) ? 0 : 1; } kn.l.forEach((n,i) => { n.lon += n.v*dt*1.6; n.m += (n.b-n.m)*Math.min(1,dt*1.6); pose(o3,n.lon,n.lat,1.25+Math.sin(t*.4+i)*.06); { const h = o3.position.clone().normalize().dot(q1n.copy(cam.position).normalize())-R/cam.position.length(); o3.scale.setScalar(Math.max(.0001,n.s*n.m*kn.k*borne((h-.2)/.17,0,1))); } o3.updateMatrix(); nuages.setMatrixAt(i,o3.matrix); }); nuages.instanceMatrix.needsUpdate = true;
    // animaux
    for (const P of Object.values(pays)) { P.ani.visible = P.centre.dot(cam.position) > R*.55; P.mon.visible = P.arb.visible = P.ani.visible && piece?.P !== P; P.arb.castShadow = vue.k > .15; if (P.deco.visible) { const inc = 1-Math.min(1,vue.k*1.6); P.am.rotation.x = -1.02*inc; P.mm.rotation.x = -.95*inc; P.am.position.z = P.taille*.25*inc; P.mm.position.y = .1*inc*P.taille; const a = t*2+P.phase; if (P.saut>0) { P.saut -= dt; const h = Math.abs(Math.sin(P.saut*6.6)); P.am.position.y = h*.42*P.taille; P.am.rotation.y = P.saut>1 ? (P.saut-1)*0 : 0; const e = P.am.userData.s||P.taille; if (P.am.scale.x>.05) P.am.scale.set(P.taille*(1.06-.08*h),P.taille*(.92+.14*h),P.taille*(1.06-.08*h)); if (P.saut<=0) { P.am.position.y=0; P.am.scale.setScalar(P.taille); } } else if (P.am.scale.x>.05 && vue.k>.05) { P.am.rotation.z = Math.sin(a)*.03; P.am.rotation.y = Math.sin(a*.43)*.16; } }
      if (P.brille) P.mat.emissiveIntensity = .28+.24*Math.sin(t*4.5); }
    for (const b of ballons) { const u = b.haut = pays[b.id].centre.clone().multiplyScalar(.45).add(cam.up).normalize(), x = u.clone().cross(pays[b.id].centre).normalize(); o3.matrix.makeBasis(x, u, x.clone().cross(u)); b.g.quaternion.setFromRotationMatrix(o3.matrix); } for (const b of ballons) b.m.position.y = b.m.position.y > .5 ? b.m.position.y : Math.sin(t*1.7+b.ph)*.1;
    if (fleche.visible) { const P = fleche.userData.P, z = cam.position.distanceTo(fleche.position)*.021; fleche.position.copy(P.centre).multiplyScalar(R+1.1).addScaledVector(cam.up, Math.max(.35,P.ray*R*.75)+z*(.25+Math.abs(Math.sin(t*3.2))*.7)); fleche.quaternion.copy(cam.quaternion); fleche.scale.setScalar(z*1.25); rayon.children.forEach((a,i) => { const k = (t*.6+i*.5)%1; a.scale.setScalar(rayon.userData.r*(.35+k*1.15)); a.material.opacity = (1-k)*.9; }); }
    if (piece) { const p = piece; if (p.libre) { p.u.lerp(p.but, Math.min(1,dt*(p.porte?16:5))).normalize(); p.l += ((p.porte?.75:.5+Math.sin(t*2.6)*.1)-p.l)*Math.min(1,dt*8); } const G = p.P.g; G.quaternion.copy(orient(p.P,p.u)); if (p.roule) G.quaternion.premultiply(q0.setFromAxisAngle(p.u,p.roule)); { const d = p.u.angleTo(p.P.centre)/rad, grand = 1+borne(.62-p.P.ray*1.15,.06,.6), but = 1+(grand-1)*borne((d-5)/13,0,1); p.ech += (but-p.ech)*(p.libre ? Math.min(1,dt*9) : 0); G.scale.setScalar(p.ech); G.position.copy(p.u).multiplyScalar(p.l+(R+H)*(1-p.ech)); const w = Math.min(vue.d*.0056, .07+p.P.ray*1.1)/p.ech/R; for (const f of p.P.bord.children) { const l = f.userData.a.length(); f.quaternion.setFromAxisAngle(q1n.copy(f.userData.a).divideScalar(l), w*l); f.scale.setScalar(f.material===BORD ? .99 : .975); } } p.P.mat.emissiveIntensity = p.porte ? .03 : .05+.04*Math.sin(t*4); if (p.P.trou.visible) p.P.trou.material.opacity = .5+.18*Math.sin(t*3); }
    // traînée
    if (traine.on && t > traine.next && veh) { traine.next = t+.055; const q = traine.l[traine.i++%60]; q.p.set(0,0,-1.05).applyQuaternion(veh.quaternion).multiplyScalar(veh.scale.x).add(veh.position); q.v = 1; }
    traine.l.forEach((q,i) => { q.v = Math.max(0,q.v-dt*.62); o3.position.copy(q.p); o3.quaternion.identity(); o3.scale.setScalar(Math.max(.0001, Math.sin(Math.min(1,q.v*1.02)*Math.PI*.93)*.17)); o3.updateMatrix(); puffs.setMatrixAt(i,o3.matrix); }); puffs.instanceMatrix.needsUpdate = true;
    if (conf.visible) { const c = conf.userData; c.t += dt; c.l.forEach((q,i) => { q.v.addScaledVector(c.u,-6.2*dt).multiplyScalar(1-.9*dt); q.p.addScaledVector(q.v,dt); if (q.p.length()<R+.2) { q.p.setLength(R+.2); q.v.set(0,0,0); } o3.position.copy(q.p); o3.rotation.set(q.r.x+c.t*5,q.r.y+c.t*4,q.r.z); o3.scale.setScalar(Math.max(.001,Math.min(1,(4-c.t)))); o3.updateMatrix(); conf.setMatrixAt(i,o3.matrix); }); conf.instanceMatrix.needsUpdate = true; if (c.t>4) conf.visible = false; }
    contour.material.opacity = borne(1-vue.k*2.5,0,1); contour.visible = vue.k < .4; placeVeh(); api.surImage?.(t); rend.render(scene,cam);
  }

  function init(canvas) {
    rend = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); rend.setPixelRatio(Math.min(devicePixelRatio,2)); rend.shadowMap.enabled = true; rend.shadowMap.type = THREE.PCFSoftShadowMap; rend.toneMapping = THREE.NeutralToneMapping; rend.toneMappingExposure = 1.0; rend.setClearColor(0,0);
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .5, 260); const pm = new THREE.PMREMGenerator(rend); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture;
    soleil = new THREE.DirectionalLight('#fff4dd', 2.5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048,2048); soleil.shadow.camera.near = 1; soleil.shadow.camera.far = 60; soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .035; soleil.shadow.radius = 3; scene.add(soleil, soleil.target); hemi = new THREE.HemisphereLight('#fff8ec','#f0d9b8',.75); scene.add(hemi);
    creerCiel(); creerEau(); creerTerres(); creerDecor(); creerEffets(); creerPays(); appliqueHeure(0); dBase = 40; taille(); vue.d = dBase; addEventListener('resize', taille); controles(canvas); rend.setAnimationLoop(image);
  }
  // Portraits des personnages, dessinés une fois au démarrage
  function portraits() {
    const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas:cv, antialias:true, alpha:true, preserveDrawingBuffer:true }); r.setPixelRatio(1); let cote = 0; r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new THREE.RoomEnvironment(),.04).texture; s.environmentIntensity = .6; const l = new THREE.DirectionalLight('#fff3dc',2.5); l.position.set(-3,5,5); l.castShadow = true; Object.assign(l.shadow.camera,{left:-1.6,right:1.6,top:1.6,bottom:-1.6}); l.shadow.normalBias=.02; s.add(l, new THREE.HemisphereLight('#d8efff','#e9c8a0',.7)); const c = new THREE.PerspectiveCamera(26,1,.1,30), out = {};
    const prend = (k,m,ry=-.38,rx=0) => { const t = /^(d_|oeuf|avion|fusee|ptero|helico|soucoupe|dragon)/.test(k) ? 800 : 440; if (t!==cote) r.setSize(cote=t,t); const g = new THREE.Group(); g.add(m); m.rotation.set(rx,ry,0); s.add(g); const b = new THREE.Box3().setFromObject(g,true), z = b.getBoundingSphere(new THREE.Sphere()), ce = b.getCenter(new V3()), e = b.getSize(new V3()), d = Math.max(e.x,e.y)*.54/Math.tan(13*rad)+e.z*.5; c.position.set(ce.x,ce.y+d*.14,ce.z+d); c.lookAt(ce); r.render(s,c); out[k] = cv.toDataURL('image/png'); s.remove(g); };
    for (const I of PAYS) prend(I.id, MODELES.animal(I.leger ? I.id : I.animal)); for (const k in DINOS) prend('d_'+k, MODELES.animal(DINOS[k].id), -.6); for (const k of ['avion','fusee','ptero','helico','soucoupe','dragon']) { const v = MODELES.vehicule(k); v.userData.anime(.12); prend(k, v, -.7, .18); } prend('oeuf', MODELES.oeuf(), 0); pm.dispose(); r.dispose(); r.forceContextLoss(); return out;
  }
  const ecran = (lon,lat,h=0) => { const p = dir(lon,lat).multiplyScalar(R+H+h), v = p.clone().sub(cam.position), face = p.clone().normalize().dot(cam.position.clone().normalize()) > R/cam.position.length()-.05; p.project(cam); return { x:(p.x+1)/2*innerWidth, y:(1-p.y)/2*innerHeight, face: vue.k>.2 || face }; };
  function remise() { tweens.clear(); annulePiece(); for (const g of scene.children.filter(o => o.userData.ballon)) { scene.remove(g); g.children[0].geometry?.dispose(); } ballons.length = 0; if (lueur) { scene.remove(lueur); lueur.geometry.dispose(); lueur = null; } vp.s = .62; for (const P of Object.values(pays)) etat(P,P.etat); fleche.visible = rayon.visible = false; traine.on = false; conf.visible = false; for (const k in cont) cont[k].material.emissiveIntensity = 0; vue.tremble = 0; api.tourne = 0; api.suis = null; vp.pique = vp.roule = vp.vrille = 0; enVrille = false; }
  Object.defineProperties(api, { dBase: { get: () => dBase }, piece: { get: () => piece } });
  return Object.assign(api, { init, portraits, tw, va, loin, pres, recule, vol, pirouette, vehicule, etat, cache, brille, peint, confettis, paysA, poseBallons, oteBallon, oteBallons, eclaire, continent, debutPiece, finPiece, retourPiece, ecran, ecart, dir, versLL, remise, vp, heure: appliqueHeure, T, saut: (id,s=1.6) => pays[id].saut = s, _: () => ({ rend, scene, cam }) });
})();

// La planète : un monde miniature en pâte à modeler. Terres en relief, océan vivant, ciel, caméra, véhicule, effets.
const MONDE = (() => {
  const R = 10, H = .15, rad = Math.PI/180, V3 = THREE.Vector3, C = c => new THREE.Color(c);
  const TEINTE = { EU:'#b59ae0', AF:'#ffbf52', AZ:'#ff9a8d', AN:'#74cf9d', AS:'#cfd069', OC:'#ff9d63', AT:'#ffffff' };
  const VIF = { FR:'#7ccb5f', IT:'#ff8f6b', EG:'#ffcf5c', KE:'#ff9b57', MG:'#ff7d6e', IN:'#ffb040', CN:'#ff7a62', JP:'#ff9fc0', US:'#b39df0', CA:'#ff8268', BR:'#3fc188', AU:'#f7a04a', SG:'#ff6f61' };
  const CREME = C('#f6e3bf'), U = MATIERE.U;
  const hasard = (g => () => (g = (g*16807) % 2147483647) / 2147483647)(4242);
  const borne = (x,a,b) => Math.min(b, Math.max(a, x)), lisse = t => t*t*(3-2*t), rebond = t => { const c = 1.9; return 1 + (c+1)*Math.pow(t-1,3) + c*Math.pow(t-1,2); };

  const dir = (lon, lat, o = new V3()) => { const a = lon*rad, b = lat*rad, c = Math.cos(b); return o.set(c*Math.cos(a), Math.sin(b), -c*Math.sin(a)); };
  const versLL = v => { const u = v.clone().normalize(); return { lon: Math.atan2(-u.z, u.x)/rad, lat: Math.asin(borne(u.y,-1,1))/rad }; };
  const base = u => { const e = new V3(0,1,0).cross(u); if (e.lengthSq() < 1e-6) e.set(0,0,-1); e.normalize(); const s = e.clone().cross(u); return new THREE.Matrix4().makeBasis(e, u, s); }; // x = est, y = ciel, z = sud
  const ecart = (a, b) => dir(a.lon,a.lat).angleTo(dir(b.lon,b.lat))/rad;
  const pose = (o, lon, lat, h = 0) => { const u = dir(lon,lat); o.position.copy(u).multiplyScalar(R+h); o.quaternion.setFromRotationMatrix(base(u)); return o; };

  // ---------- Géométrie des pays ----------
  const PAS = 5*rad;
  function geoPays(liste, { haut = R+H, bas = R-.05, mur = '#fff3d9', biseau = .26, ombreBord = .8, melange = .5 } = {}) {
    const h0h = haut, P = [], N = [], K = [], cm = C(mur), u = new V3(), w = new V3(), k = new THREE.Color(), K1 = new THREE.Color();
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
    const aire = r => r.reduce((s,p,i) => { const q = r[(i+1)%r.length]; return s + p[0]*q[1]-q[0]*p[1]; }, 0)/2;
    const cn = cm.clone().multiplyScalar(ombreBord), cb = cm.clone().multiplyScalar(.62), q0 = new V3(), q1 = new V3();
    for (const { polys, teinte } of liste) for (const poly of polys) {
      let an = poly.map(r => { const o = []; for (let i=0;i<r.length;i+=2) o.push([r[i],r[i+1]]); return o; });
      an.forEach((r,i) => { if ((aire(r) > 0) !== (i===0)) r.reverse(); }); // extérieur dans le sens direct
      an = an.map(r => { const o = []; const f = (a,b,n) => { if (n<8 && long(a,b)) { const m = mil(a,b); f(a,m,n+1); f(m,b,n+1); } else o.push(a); }; r.forEach((p,i) => f(p,r[(i+1)%r.length],0)); return o; });
      const plie = p => Math.abs(p[0])===180 || p[1]<-88, peri = r => r.reduce((s,p,i) => { const q = r[(i+1)%r.length]; return s+Math.hypot((q[0]-p[0])*Math.cos(p[1]*rad),q[1]-p[1]); }, 0);
      const lat0 = an[0][0][1]; let e; const ar = Math.abs(aire(an[0]))*Math.cos(lat0*rad);e = Math.min(biseau, .42*ar/peri(an[0])); haut = h0h-(h0h-R)*.72*(1-borne(Math.sqrt(ar)/1.5,0,1));
      // vers l'extérieur, en chaque point du contour
      const nor = an.map(r => r.map((p,i) => { const a = r[(i+r.length-1)%r.length], b = r[(i+1)%r.length], k = Math.max(.05,Math.cos(p[1]*rad)); let x1 = (p[0]-a[0])*k, y1 = p[1]-a[1], x2 = (b[0]-p[0])*k, y2 = b[1]-p[1]; const l1 = Math.hypot(x1,y1)||1, l2 = Math.hypot(x2,y2)||1; let x = y1/l1+y2/l2, y = -x1/l1-x2/l2; const l = Math.hypot(x,y)||1; return [x/l,y/l,k]; }));
      let dedans, tout, faces, premier; for (let q=0;q<6;q++) { dedans = an.map((r,j) => r.map((p,i) => plie(p) ? p : [p[0]-nor[j][i][0]*e/nor[j][i][2], p[1]-nor[j][i][1]*e]));
        tout = dedans.flat(); const v2 = dedans.map(r => r.map(p => new THREE.Vector2(p[0],p[1]))); faces = THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1)); const but = dedans.reduce((s,r,i) => s+(i?-1:1)*Math.abs(aire(r)),0), eu = faces.reduce((s,f) => { const [a,b,c] = f.map(i => tout[i]); return s+Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2; },0); if (Math.abs(but-eu) < .004*but+.002) break; e = q===4 ? 0 : e*.5; if (q===5) { if (premier) { [dedans,tout,faces] = premier; } } else if (!q) premier = [dedans,tout,faces]; }
      for (const f of faces) {
        const [a,b,c] = f.map(i => tout[i]); (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]) > 0 ? tri(a,b,c,teinte) : tri(a,c,b,teinte);
      }
      const pente = e/57.3*R*1.0, met = (p,h,n,up,c) => { dir(p[0],p[1],q0); P.push(q0.x*h,q0.y*h,q0.z*h); const est = q1.set(-q0.z,0,q0.x).normalize(), ex = -Math.sin(p[0]*rad), ez = -Math.cos(p[0]*rad), sl = Math.sin(p[1]*rad), cl = Math.cos(p[1]*rad), cx = Math.cos(p[0]*rad), sx = -Math.sin(p[0]*rad); // est et nord locaux
        const nx = -sl*cx, ny = cl, nz = -sl*sx; let X = ex*n[0]+nx*n[1], Y = ny*n[1], Z = ez*n[0]+nz*n[1]; X = X*(1-up)+q0.x*up; Y = Y*(1-up)+q0.y*up; Z = Z*(1-up)+q0.z*up; const l = Math.hypot(X,Y,Z)||1; N.push(X/l,Y/l,Z/l); K.push(c.r,c.g,c.b); };
      an.forEach((r,j) => r.forEach((p,i) => { const m = (i+1)%r.length, q = r[m]; if ((Math.abs(p[0])===180&&p[0]===q[0]) || (p[1]<-89&&q[1]<-89)) return; const n1 = nor[j][i], n2 = nor[j][m], di = dedans[j][i], dm = dedans[j][m], h1 = haut-pente*.8, h15 = haut-pente*.22, mp = [(p[0]+di[0])/2*1,(p[1]+di[1])/2], mq = [(q[0]+dm[0])/2,(q[1]+dm[1])/2], ma = [p[0]*.62+di[0]*.38,p[1]*.62+di[1]*.38], mb = [q[0]*.62+dm[0]*.38,q[1]*.62+dm[1]*.38];
        teinte(p[0],p[1],k); const ct = K1.copy(k).lerp(cm, melange), quad = (a,b,c,d,ha,hc,na,nb,ua,uc,ca,cc) => { met(a,ha,na,ua,ca); met(b,ha,nb,ua,ca); met(c,hc,nb,uc,cc); met(a,ha,na,ua,ca); met(c,hc,nb,uc,cc); met(d,hc,na,uc,cc); };
        quad(ma,mb,dm,di,h15,haut,n1,n2,.62,1,ct,k); quad(p,q,mb,ma,h1,h15,n1,n2,.2,.62,cn,ct); quad(p,q,q,p,bas,h1,n1,n2,0,.2,cb,cn); }));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K,3)); return g;
  }
  const BRUIT = `
    float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float br(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const uNuit = { value:0 }, uZoom = { value:0 };
  const matTerre = () => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, envMapIntensity: 1 }); m.onBeforeCompile = s => { s.uniforms.uZ = uZoom;
    s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;uniform float uZ;'+BRUIT).replace('#include <color_fragment>','#include <color_fragment>\nfloat nz=br(vQ*1.7)*.6+br(vQ*5.)*.4;diffuseColor.rgb*=.92+.15*nz;{float hq=length(vQ)-10.,st=hq+(br(vQ*vec3(5.,3.,5.))-.5)*.035;float mu=1.-smoothstep(.10,.13,hq);diffuseColor.rgb*=mix(1.,.80+.20*smoothstep(.05,.062,st)-.10*(1.-smoothstep(.012,.03,st)),mu);}')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 gq=vQ*mix(9.,34.,uZ);float g0=br(gq);normal=normalize(normal+(vec3(br(gq+vec3(.6,0,0)),br(gq+vec3(0,.6,0)),br(gq+vec3(0,0,.6)))-g0)*.16);'); }; return m; };
  const matPiece = (centre, rayon) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -4 }); m.u = { uP:{value:1}, uC:{value:centre}, uR:{value:rayon}, uCr:{value:CREME} };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, m.u, { uN:uNuit, uZ:uZoom, uT:U.temps });
      s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;uniform float uP,uR,uN,uZ,uT;uniform vec3 uC,uCr;'+BRUIT)
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 b0=diffuseColor.rgb;float n1=br(vQ*1.5+3.),n2=br(vQ*4.6),nz=n1*.6+n2*.4;float haut=smoothstep(10.17,10.183,length(vQ));
          vec3 clair=b0*1.12+vec3(.05,.045,.0),fonce=b0*b0*.45+b0*.44;
          vec3 co=mix(b0,clair,smoothstep(.5,.62,n1+n2*.18));co=mix(co,fonce,smoothstep(.63,.72,br(vQ*2.6+11.)+n2*.12)*.42);co*=.95+.1*br(vQ*24.);
          float brin=br(vec3(vQ.x*70.,vQ.y*70.,vQ.z*70.));co*=1.+(brin-.5)*.16*uZ;co=mix(b0,co,haut);
          float dd=acos(clamp(dot(normalize(vQ),uC),-1.,1.))/uR+nz*.25;float pp=1.-smoothstep(uP*1.6-.12,uP*1.6,dd);float bord=smoothstep(uP*1.6-.24,uP*1.6-.05,dd)*pp*step(uP,.995);
          diffuseColor.rgb=mix(uCr*(.92+.15*nz),co,pp);{float hq=length(vQ)-10.,st=hq+(br(vQ*vec3(5.,3.,5.))-.5)*.035;float mu=1.-smoothstep(.13,.16,hq);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.72,.60,.50),vec3(1.,.93,.84),smoothstep(.07,.08,st))*(1.-.18*(1.-smoothstep(.015,.035,st))),mu);}`)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          totalEmissiveRadiance+=bord*vec3(1.6,1.1,.35);
          float vil=(smoothstep(.80,.86,br(vQ*15.))*(1.-uZ)+smoothstep(.86,.9,br(vQ*44.))*uZ*.8)*haut*pp*uN;totalEmissiveRadiance+=vil*vec3(1.5,.86,.3)*(.8+.2*sin(uT*2.+vQ.x*40.));`)
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 gq=vQ*mix(9.,40.,uZ);float g0=br(gq);normal=normalize(normal+(vec3(br(gq+vec3(.6,0,0)),br(gq+vec3(0,.6,0)),br(gq+vec3(0,0,.6)))-g0)*.2);'); }; return m; };

  // ---------- Scène ----------
  let rend, scene, cam, soleil, hemi, nuages, eau, veh, vehNom, halo, puffs, conf, fleche, rayon, fond, post, vie, det;
  const cont = {}, pays = {}, tweens = new Set(), clicables = [];
  const vue = { lon: 10, lat: 18, d: 40, k: 0, t: 0, a: .55, o: 0, c: 0, e: 0, tremble: 0 }, inert = { x: 0, y: 0 };
  const T = { t: 0, heure: 0, nuit: 0 };
  const api = { surClic: null, surLacher: null, dernierGeste: 0, suis: null, libre: true, pays, vue, tourne: 0, orbite: false };
  let dBase = 40;

  function tw(ms, f, e = lisse) { return new Promise(r => { const o = { a: 0, ms, f: x => f(e(x)), r }; tweens.add(o); f(e(0)); }); }

  function creerTerres() {
    const parCont = {}, tmp = new THREE.Color();
    for (const [id, , k, polys] of CARTE) {
      const v = (hasard()-.5)*.05, t = CREME.clone().lerp(C(TEINTE[k]), k==='AT' ? .92 : .3).offsetHSL(0,0,v), tAz = CREME.clone().lerp(C(TEINTE.AZ), .3).offsetHSL(0,0,v);
      const teinte = id === 'RU' ? (lo,la,o) => o.copy(t).lerp(tAz, lo < 0 ? 1 : borne((lo-52)/16,0,1)) : (lo,la,o) => o.copy(t);
      (parCont[k] = parCont[k] || []).push({ polys, teinte });
    }
    for (const k in parCont) { const m = new THREE.Mesh(geoPays(parCont[k], { mur: k==='AT' ? '#cfe6f2' : '#d9b98c', ombreBord:.62, melange:.42, biseau:.2 }), matTerre()); m.receiveShadow = true; m.castShadow = true; m.material.emissive = C(TEINTE[k]); m.material.emissiveIntensity = 0; cont[k] = m; scene.add(m); }
  }

  function creerEau() {
    const tex = new THREE.TextureLoader().load(COTE); tex.wrapS = THREE.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.format = THREE.RedFormat;
    const m = new THREE.MeshStandardMaterial({ roughness: .34, metalness: 0, envMapIntensity: .9 }); eau = { uT:U.temps, uZ:uZoom, uN:uNuit, uCote:{value:tex}, m0:{value:C('#0b62a8')}, m1:{value:C('#1487c9')}, m2:{value:C('#2fb9dc')}, m3:{value:C('#8ff0df')} };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, eau);
      s.vertexShader = s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;uniform float uT,uZ,uN;uniform vec3 m0,m1,m2,m3;uniform sampler2D uCote;float ecume;'+BRUIT)
        .replace('#include <color_fragment>',`vec3 q=normalize(vQ);vec2 uw=vec2(atan(-q.z,q.x)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.1415926+.5);
          float v=1.-texture2D(uCote,uw).r,d=v*v*14.;float n1=br(q*8.+vec3(0,uT*.05,0)),n2=br(q*38.+vec3(uT*.18,0,uT*.12)),n3=br(q*90.-vec3(0,uT*.25,uT*.1));
          float dn=d+(n1-.5)*1.1*smoothstep(.1,1.5,d);
          vec3 e=mix(m3,m2,smoothstep(.05,1.15,dn));e=mix(e,m1,smoothstep(.8,4.6,dn));e=mix(e,m0,smoothstep(3.5,12.5,dn));
          e*=.95+.1*n1+.05*(n2-.5);
          // écume : un liseré au rivage, puis des vaguelettes qui viennent mourir sur la plage
          float bord=1.-smoothstep(.10,.20,d+(n2-.5)*.13);float w=fract(d*1.05+uT*.10+n1*.9);float onde=smoothstep(.84,.93,w)*(1.-smoothstep(.95,1.,w))*(1.-smoothstep(.25,1.7,d))*smoothstep(.36,.6,n2);
          float crete=smoothstep(.47,.6,br(q*11.-vec3(uT*.03)))*smoothstep(.76,.84,br(vec3(q.x*62.,q.y*120.,q.z*62.)+vec3(uT*.22,uT*.1,0.)))*smoothstep(1.6,4.,d)*mix(.10,.36,uZ);
          ecume=clamp(bord*.95+onde*.75+crete,0.,1.);diffuseColor.rgb=mix(e,vec3(.93,.99,1.),ecume);`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.9,ecume);')
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
          vec3 aq=normalize(vQ)*mix(34.,62.,uZ)+vec3(uT*.35,uT*.22,-uT*.3),bq=normalize(vQ)*mix(90.,190.,uZ)-vec3(uT*.5,uT*.1,uT*.4);float a0=br(aq),b0=br(bq);
          vec3 pn=(vec3(br(aq+vec3(.5,0,0)),br(aq+vec3(0,.5,0)),br(aq+vec3(0,0,.5)))-a0)*.34+(vec3(br(bq+vec3(.5,0,0)),br(bq+vec3(0,.5,0)),br(bq+vec3(0,0,.5)))-b0)*.16;normal=normalize(normal+(viewMatrix*vec4(pn,0.)).xyz);`); };
    const o = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 110), m); o.receiveShadow = true; scene.add(o);
    // l'air autour de la planète : un voile clair sur le bord, une lueur derrière
    const VS = 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', SORT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
    const u = { c:{value:C('#cfeeff')}, f:{value:1} };
    halo = new THREE.Mesh(new THREE.SphereGeometry(R*1.16, 72, 48), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms:u, vertexShader:VS, fragmentShader:'varying vec3 n,v;uniform vec3 c;uniform float f;void main(){float k=clamp(-dot(normalize(n),normalize(v)),0.,1.);gl_FragColor=vec4(c*pow(k*1.55,3.2)*.62*f,1.);'+SORT })); halo.renderOrder = -4; scene.add(halo);
    const lis = new THREE.Mesh(new THREE.SphereGeometry(R*1.024, 72, 48), new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:u, vertexShader:VS, fragmentShader:'varying vec3 n,v;uniform vec3 c;uniform float f;void main(){float k=pow(1.-clamp(dot(normalize(n),normalize(v)),0.,1.),2.6);gl_FragColor=vec4(c,k*.62*f);'+SORT })); lis.renderOrder = 3; scene.add(lis); halo.userData.lis = lis;
  }

  // heure · haut du ciel · milieu · horizon · lumière · force · ambiance · nuage éclairé · nuage à l'ombre
  const HEURES = [ [0,'#2f9be6','#8fd6f4','#ffeecb','#fff0d6',2.55,.70,'#ffffff','#8fb6ea'], [.45,'#3f9fe0','#a5dcf0','#ffe9bd','#fff0cf',2.55,.70,'#fffdf6','#9db8ea'], [.75,'#5a86d6','#ffc0a0','#ffdf9a','#ffd09a',2.55,.60,'#fff0d8','#c79bc4'], [.9,'#4a4aa6','#e27fa6','#ffb27c','#ffad86',2.3,.5,'#ffc9b0','#7d68b4'], [1,'#0b1238','#1f2a6b','#4a4796','#a9b8ff',.95,.27,'#8088d2','#262c6c'] ];
  function appliqueHeure(h) { T.heure = h; let i = 0; while (i < HEURES.length-2 && h > HEURES[i+1][0]) i++; const a = HEURES[i], b = HEURES[i+1], t = borne((h-a[0])/(b[0]-a[0]),0,1), m = j => C(a[j]).lerp(C(b[j]),t), x = j => a[j]+(b[j]-a[j])*t;
    T.nuit = borne((h-.7)/.3,0,1); uNuit.value = borne((h-.82)/.18,0,1); document.documentElement.style.setProperty('--nuit', uNuit.value.toFixed(3));
    const u = fond.u; u.haut.value.copy(m(1)); u.mil.value.copy(m(2)); u.bas.value.copy(m(3)); u.sol.value.copy(m(4)); u.nuit.value = uNuit.value; u.clair.value.copy(m(7)); u.ombre.value.copy(m(8)); u.h.value = h;
    soleil.color.copy(m(4)); soleil.intensity = x(5); scene.environmentIntensity = x(6); hemi.intensity = .5*(1-T.nuit*.55); hemi.color.copy(m(2)); halo.material.uniforms.c.value.copy(C('#bfe6ff').lerp(C('#7d86ff'),T.nuit)); scene.fog.color.copy(m(2)).lerp(m(3),.55); U.bord.value.copy(C('#ffe9c4').lerp(C('#8fa2ff'),T.nuit)); }

  // ---------- Le ciel : dégradé, soleil ou lune, étoiles, bancs de nuages en relief qui glissent avec la caméra ----------
  const NUAGE_V = 'attribute vec3 color;varying vec3 n,p;varying float ao,lo;void main(){mat4 m=modelMatrix;\n#ifdef USE_INSTANCING\nm=m*instanceMatrix;\n#endif\nvec4 q=m*vec4(position,1.);p=q.xyz;n=normalize(mat3(m)*normal);ao=color.g;lo=position.y;gl_Position=projectionMatrix*viewMatrix*q;}';
  function creerFond() {
    const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(30,1,1,400), u = { haut:{value:C('#fff')}, mil:{value:C('#fff')}, bas:{value:C('#fff')}, sol:{value:C('#fff')}, clair:{value:C('#fff')}, ombre:{value:C('#fff')}, nuit:{value:0}, h:{value:0}, t:U.temps, k:{value:0}, asp:{value:1}, S:{value:new THREE.Vector2(.8,.7)}, L:{value:new V3(.6,.7,.3).normalize()} };
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2,2), new THREE.ShaderMaterial({ depthWrite:false, depthTest:false, uniforms:u, vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader:`varying vec2 u;uniform vec3 haut,mil,bas,sol;uniform float nuit,t,k,asp,h;uniform vec2 S;
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){float y=(u.y-k*.46)/(1.-k*.46);vec3 c=mix(bas,mil,smoothstep(-.02,.46,y));c=mix(c,haut,smoothstep(.34,1.12,y));
        vec2 e=(u-S)*vec2(asp,1.);float d=length(e),a=atan(e.y,e.x);float jour=1.-nuit;
        float r=.5+.5*sin(a*9.+t*.05);r=mix(r,.5+.5*sin(a*14.-t*.07+1.),.5);c+=sol*jour*(exp(-d*3.2)*.34+exp(-d*11.)*.55+r*r*exp(-d*2.4)*.16);
        c=mix(c,mix(vec3(2.1,1.42,.42),vec3(2.6,2.2,1.2),smoothstep(.05,.0,length(e-vec2(-.012,.014))))*mix(vec3(1.),sol,.35),jour*smoothstep(.053,.047,d));
        vec2 l=(u-vec2(asp>1.?.17:.22,asp>1.?.76:.8))*vec2(asp,1.);float ld=length(l);float croi=smoothstep(.066,.062,ld)*smoothstep(.052,.058,length(l-vec2(.032,.018)));c+=nuit*(vec3(.55,.55,.9)*exp(-ld*7.)*.42);c=mix(c,vec3(1.9,1.75,1.25),croi*nuit);
        vec2 g=u*vec2(asp,1.)*34.;vec2 i=floor(g),f=fract(g)-.5;float z=hh(i);if(z>.80){vec2 o=(vec2(hh(i+3.),hh(i+7.))-.5)*.7;float sc=.4+.6*sin(t*(1.+z*3.)+z*70.);float ta=mix(.03,.085,hh(i+11.));c+=nuit*vec3(1.5,1.4,1.1)*smoothstep(ta,ta*.2,length(f-o))*sc*smoothstep(.12,.5,u.y);}
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); q.frustumCulled = false; q.renderOrder = -10; s.add(q);
    const mat = new THREE.ShaderMaterial({ uniforms:u, vertexShader:NUAGE_V, fragmentShader:`varying vec3 n,p;varying float ao,lo;uniform vec3 clair,ombre,bas,mil,sol,L;uniform float nuit;void main(){vec3 N=normalize(n);float l=dot(N,L)*.5+.5;l=smoothstep(.22,1.02,l*(.35+.65*ao*ao)+.05);vec3 c=mix(ombre,clair,l);c+=sol*pow(1.-clamp(dot(N,normalize(-p)),0.,1.),3.)*.22*(1.-nuit*.7);float z=length(p.xz);float f=smoothstep(38.,125.,z)*.8;f=max(f,smoothstep(1.4,-1.,lo*2.)*.16);c=mix(c,mix(mil,clair,.42),f);gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    const g = new THREE.Group(), o = new THREE.Object3D(), L = { nuage1:[], nuage2:[], nuage3:[] }, noms = Object.keys(L); let i = 0;
    const met = (a,r,y,t) => L[noms[i++%3]].push([a,r,y,t*(.85+hasard()*.4),hasard()*.5-.25]);
    for (let a=0;a<360;a+=11) met(a+hasard()*5,40+hasard()*8,-11.6+hasard()*1.8,5.6); for (let a=0;a<360;a+=13) met(a+hasard()*6,64+hasard()*10,-14.6+hasard()*3.4,8.2); for (let a=0;a<360;a+=17) met(a+hasard()*8,104+hasard()*14,-17+hasard()*6,12); for (let a=0;a<360;a+=23) met(a+hasard()*12,72+hasard()*40,7+hasard()*13,3.3+hasard()*1.6);
    for (const k in L) { const m = new THREE.InstancedMesh(MATIERE.geo('x_'+k), mat, L[k].length); L[k].forEach(([a,r,y,t,z],j) => { o.position.set(Math.sin(a*rad)*r,y,-Math.cos(a*rad)*r); o.rotation.set(0,-a*rad+z,0); o.scale.set(t,t*.92,t); o.updateMatrix(); m.setMatrixAt(j,o.matrix); }); m.frustumCulled = false; g.add(m); } s.add(g);
    fond = { s, c, u, g, mat };
  }
  // ---------- Image finale : lumière qui déborde, flou de maquette, étalonnage ----------
  function creerPost() {
    const gl = rend.getContext(); if (!rend.extensions.has('EXT_color_buffer_float') && !rend.extensions.has('EXT_color_buffer_half_float')) { post = { on:false }; return; }
    const cible = (o = {}) => new THREE.WebGLRenderTarget(4,4,{ type:THREE.HalfFloatType, depthBuffer:false, ...o }), A = cible({ samples:4, depthBuffer:true }), q1 = cible(), q2 = cible(), b1 = cible(), b2 = cible();
    const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1,1,1,-1,0,1), m = new THREE.Mesh(new THREE.PlaneGeometry(2,2)); m.frustumCulled = false; s.add(m); const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', px = () => ({ value:new THREE.Vector2() });
    const M = (u, f) => new THREE.ShaderMaterial({ uniforms:u, vertexShader:VS, fragmentShader:'varying vec2 u;'+f, depthTest:false, depthWrite:false });
    const red = M({ a:{value:null}, p:px(), seuil:{value:0} }, 'uniform sampler2D a;uniform vec2 p;uniform float seuil;void main(){vec3 c=(texture2D(a,u+p*vec2(-1,-1)).rgb+texture2D(a,u+p*vec2(1,-1)).rgb+texture2D(a,u+p*vec2(-1,1)).rgb+texture2D(a,u+p*vec2(1,1)).rgb)*.25;c=min(c,vec3(6.));if(seuil>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(seuil,seuil+.9,l);}gl_FragColor=vec4(c,1.);}');
    const flou = M({ a:{value:null}, p:px() }, 'uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+p*1.385).rgb+texture2D(a,u-p*1.385).rgb)*.316;c+=(texture2D(a,u+p*3.231).rgb+texture2D(a,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
    const fin = M({ a:{value:null}, q:{value:null}, b:{value:null}, k:{value:0}, nuit:uNuit, asp:{value:1} }, `uniform sampler2D a,q,b;uniform float k,nuit,asp;void main(){vec3 c=texture2D(a,u).rgb,f=texture2D(q,u).rgb;float t=smoothstep(.60,.98,u.y)*.95+smoothstep(.2,-.1,u.y)*.55;c=mix(c,f,clamp(t*k,0.,1.));c+=texture2D(b,u).rgb*mix(.42,.75,nuit);
      float v=length((u-.5)*vec2(min(asp,1.35),1.))*1.15;c*=1.-smoothstep(.55,1.15,v)*mix(.20,.36,nuit);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.09);c*=vec3(1.015,1.,.985);
      gl_FragColor=vec4(max(c,0.),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`);
    const passe = (mat, src, dst, x, y) => { m.material = mat; mat.uniforms.a.value = src.texture; mat.uniforms.p?.value.set(x,y); rend.setRenderTarget(dst); rend.render(s,c); };
    post = { on:true, A, taille(w,h) { A.setSize(w,h); const a = Math.max(8,w>>2), b = Math.max(8,h>>2); q1.setSize(a,b); q2.setSize(a,b); b1.setSize(a>>1,b>>1); b2.setSize(a>>1,b>>1); fin.uniforms.asp.value = w/h; },
      finit() { const w = q1.width, h = q1.height; red.uniforms.seuil.value = 0; passe(red,A,q1,1/A.width,1/A.height); passe(flou,q1,q2,1.1/w,0); passe(flou,q2,q1,0,1.1/h); red.uniforms.seuil.value = 1.02; passe(red,q1,b1,1/w,1/h); for (const r of [1,2.4,4.6]) { passe(flou,b1,b2,r*2/w,0); passe(flou,b2,b1,0,r*2/h); }
        fin.uniforms.q.value = q1.texture; fin.uniforms.b.value = b1.texture; fin.uniforms.k.value = borne(vue.k*1.4-.4,0,1); passe(fin,A,null,0,0); } };
  }

  function creerDecor() {
    const chaines = [[[74,36],[78,33],[82,30],[86,28.4],[90,28.2],[94,29]],[[-78,-3],[-77,-9],[-73,-14],[-69,-19],[-69,-25],[-70,-31],[-71,-37],[-72,-44]],[[-122,53],[-117,50],[-114,46],[-110,43],[-107,39.5],[-106,35]],[[6.7,45.4],[8.4,46.4],[10.6,46.8],[12.8,47]],[[59,56],[59,60],[60,64]],[[-6,31.5],[-2,33.5],[3,35.4]],[[38,8],[39,12]],[[8,61],[13,65],[18,68]],[[43,43],[46,42]],[[72,40],[78,42],[84,44]],[[90,50],[97,51]],[[146,-36.5],[150,-31]],[[29,-29.5]],[[-150,63],[-143,61]],[[168,-45],[171,-43.4]],[[138,-4.4],[142,-5.4]],[[128,63],[136,66],[146,65]],[[-100,24],[-98,19.6]],[[52,36]],[[-40,72],[-36,68],[-44,64],[-30,74]],[[0,-80],[60,-77],[120,-78],[-80,-79],[-130,-80]]];
    const pts = []; for (const c of chaines) { for (let i=0;i<c.length;i++) { pts.push(c[i]); if (c[i+1]) for (const t of [.33,.66]) pts.push([c[i][0]+(c[i+1][0]-c[i][0])*t+(hasard()-.5)*1.4, c[i][1]+(c[i+1][1]-c[i][1])*t+(hasard()-.5)*1.4]); } }
    const m = new THREE.InstancedMesh(MATIERE.geo('x_mont'), MATIERE.mat('pate'), pts.length), o = new THREE.Object3D();
    pts.forEach(([lo,la],i) => { pose(o,lo,la,H-.02); o.rotateY(hasard()*6); const alpes = lo>5&&lo<14&&la>44&&la<48, s = (.34+hasard()*.26)*(alpes?.55:1); o.scale.set(s*1.05,s*(1+hasard()*.4),s*1.05); o.updateMatrix(); m.setMatrixAt(i,o.matrix); }); m.castShadow = m.receiveShadow = true; scene.add(m); api.monts = m; { const g = pts.map(([lo,la],i) => [la,i]).filter(([la]) => la < -61).map(x => x[1]), n = new THREE.InstancedMesh(MATIERE.geo('x_montg'), m.material, g.length), k = new THREE.Matrix4(), z = new THREE.Matrix4().makeScale(0,0,0); g.forEach((i,j) => { m.getMatrixAt(i,k); n.setMatrixAt(j,k); m.setMatrixAt(i,z); }); n.castShadow = n.receiveShadow = true; scene.add(n); }
    // nuages : trois formes sculptées, ombres portées sur la mer
    const n = 27, l = [...Array(n)].map((_,i) => ({ lon: i*360/n*2.4 + hasard()*30, lat: (hasard()-.5)*118, s: .42+hasard()*.42, v: .5+hasard()*.7, a: hasard()*.8-.4, m: 0, b: 0 })), mat = new THREE.ShaderMaterial({ uniforms:{ ...fond.u, L:{value:new V3()} }, vertexShader:NUAGE_V, fragmentShader:'varying vec3 n,p;varying float ao,lo;uniform vec3 clair,ombre,sol,L;uniform float nuit;void main(){vec3 N=normalize(n);float l=dot(N,L)*.5+.5;l=smoothstep(.12,.8,l*(.5+.5*ao));vec3 c=mix(ombre,clair,l);c+=sol*pow(1.-clamp(dot(N,normalize(cameraPosition-p)),0.,1.),3.)*.25*(1.-nuit*.7);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    nuages = new THREE.Group(); for (const [j,k] of ['nuage1','nuage2','nuage4'].entries()) { const m = new THREE.InstancedMesh(MATIERE.geo('x_'+k), mat, n/3); m.castShadow = true; m.frustumCulled = false; nuages.add(m); } nuages.userData = { l, k:1, L:mat.uniforms.L.value }; scene.add(nuages);
  }

  // ---------- La vie : bateaux, baleines, dauphins, oiseaux ----------
  function creerVie() {
    const P = MATIERE.mat('pate'), O = new THREE.Object3D(), sil = new THREE.PlaneGeometry(1,1,1,6).rotateX(-Math.PI/2).translate(0,0,-.5), ms = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ t:U.temps, nuit:uNuit }, vertexShader:'varying vec2 u;void main(){u=uv;vec3 p=position;p.x*=.35+uv.y*0.+(1.-uv.y)*1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}'.replace('uv.y*0.+(1.-uv.y)','(uv.y)'), fragmentShader:'varying vec2 u;uniform float t,nuit;void main(){float b=abs(u.x-.5)*2.;float a=(smoothstep(.55,.9,b)*(1.-smoothstep(.92,1.,b))+.22*smoothstep(.5,1.,.5+.5*sin(u.y*26.-t*5.)))*smoothstep(1.,.1,u.y);gl_FragColor=vec4(vec3(.94,.99,1.)*(1.-nuit*.55),a*.72);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const bateau = (k, e, trajet, v) => { const g = new THREE.Group(), m = new THREE.Mesh(MATIERE.geo('x_'+k), P), w = new THREE.Mesh(sil, ms); m.castShadow = true; w.scale.set(.95,1,1.7); w.position.set(0,.02,-.05); m.add(w); g.add(m); m.scale.setScalar(e); scene.add(g); return { g, m, e, c:new THREE.CatmullRomCurve3(trajet.map(([a,b]) => dir(a,b)), true), v, a:hasard(), saut:0, son:k }; };
    const bat = [ bateau('voilier',.62,[[-10,44.5],[-17,48],[-22,43],[-14,40]],.011), bateau('voilier',.8,[[-30,33],[-48,25],[-42,11],[-27,6],[-24,22]],.0045), bateau('voilier',.8,[[-20,-15],[-28,-30],[-10,-38],[2,-25],[-5,-10]],.0045), bateau('voilier',.8,[[73,-6],[86,-20],[70,-31],[60,-15]],.005), bateau('voilier',.85,[[-150,15],[-138,-5],[-160,-22],[-172,0]],.0045), bateau('voilier',.8,[[158,25],[175,35],[170,15],[152,12]],.005), bateau('paquebot',.85,[[-46,47],[-32,52],[-26,45],[-42,38]],.0055), bateau('paquebot',.9,[[-100,-10],[-94,-30],[-114,-36],[-122,-15]],.0045), bateau('paquebot',.8,[[113,16],[117,18.5],[116.5,14],[112.5,12]],.01) ];
    const eau2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1), new THREE.MeshStandardMaterial({ color:'#e9fbff', roughness:.3, emissive:'#9fdcf2', emissiveIntensity:.25 }), 48); eau2.frustumCulled = false; scene.add(eau2); const gout = [...Array(48)].map(() => ({ p:new V3(), v:new V3(), u:new V3(), a:9, s:0 }));
    const bal = [[-34,29],[82,-33],[-131,30],[151,12],[-22,-6],[-118,-50],[30,-45]].map(([a,b],i) => { const g = new THREE.Group(), m = MATIERE.vivant('x_baleine'); g.add(m); m.scale.setScalar(.95); pose(g,a,b,-H); m.rotation.y = .5-hasard(); scene.add(g); return { g, m, u:dir(a,b), t:i*2.3+3, saut:0, son:'baleine' }; });
    const dau = [[-58,-44],[1,-4],[62,9],[131,16],[-68,27],[-160,40],[14,-24]].map(([a,b],i) => { const g = new THREE.Group(), m = [0,1].map(j => { const d = MATIERE.vivant('x_dauphin'); d.scale.setScalar(.62); d.position.x = j*.42; g.add(d); return d; }); pose(g,a,b,-H); g.rotateY(hasard()*2-1); scene.add(g); return { g, m, u:dir(a,b), t:i*1.7, son:'dauphin' }; });
    const N = 18, oc = new THREE.InstancedMesh(MATIERE.geo('x_oiseau_c'), P, N), oa = new THREE.InstancedMesh(MATIERE.geo('x_oiseau_a'), P, N*2); for (const m of [oc,oa]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); } const vols = [[[-10,50],.05],[[100,20],-.045],[[-90,10],.04]].map(([c,v],i) => ({ axe:dir(c[0],c[1]).cross(dir(c[0]+70,-c[1]*.5+20)).normalize(), dep:dir(c[0],c[1]), v, i }));
    vie = { bat, bal, dau, gout, eau2, oc, oa, vols, O, i:0, k:1 };
  }
  function jet(u, p, n, f, s) { for (let i=0;i<n;i++) { const g = vie.gout[vie.i++%48]; g.p.copy(p); g.u.copy(u); g.v.randomDirection().multiplyScalar(.55*f).addScaledVector(u,f*(1.5+Math.random()*.9)); g.a = 0; g.s = s*(.6+Math.random()*.7); } }
  function animeVie(dt, t) {
    const v = vie, o = v.O, q = q1n, cacher = piece ? 0 : 1; v.k += (cacher-v.k)*Math.min(1,dt*4); const cp = cam.position;
    for (const b of v.bat) { b.g.visible = v.k > .02 && b.g.position.dot(cp) > R*R*.35 || !b.g.position.lengthSq(); b.a = (b.a+b.v*dt*(b.saut>0?2.2:1))%1; b.saut = Math.max(0,b.saut-dt); const p = b.c.getPoint(b.a).normalize(), pl = q1p.copy(p).addScaledVector(cam.up,.95*borne(1-vue.k*1.6,0,1)).normalize(), n = b.c.getPoint((b.a+.004)%1).normalize(), f = n.sub(p).addScaledVector(pl,-n.dot(pl)).normalize(), x = pl.clone().cross(f); o.matrix.makeBasis(x,pl,f); b.g.quaternion.setFromRotationMatrix(o.matrix); b.g.position.copy(p).multiplyScalar(R-.02); b.m.rotation.set(Math.sin(t*1.3+b.e*9)*.05,0,Math.sin(t*1.7+b.a*30)*.07); b.m.position.y = Math.sin(t*1.5+b.e*7)*.02+Math.abs(Math.sin(b.saut*6))*.12; { let d = 9; for (const L of LIEUX) { const P = pays[L.id]; if (P.etat) d = Math.min(d, P.centre.distanceTo(p)*R/(.4+P.taille)); } b.m.scale.setScalar(Math.max(.0001, b.e*v.k*borne((d-1)/.7,0,1))); } }
    for (const b of v.bal) { b.g.visible = v.k > .02 && b.u.dot(cp) > R*.4 && !b.pres?.some(P => P.etat); if (!b.g.visible) continue; b.t += dt; const c = b.t%15, y = c<1.2 ? lisse(c/1.2) : c<6.5 ? 1 : c<7.7 ? 1-lisse((c-6.5)/1.2) : 0; b.m.position.y = -.62+y*.6+Math.sin(t*1.6+b.u.x*9)*.025*y; b.m.rotation.x = c<1.2 ? -.4*(1-y) : c>6.5&&c<7.7 ? .5*(1-y) : Math.sin(t*1.1)*.05; b.m.scale.setScalar(.95*v.k); MATIERE.anime(b.m,t,{ joie:b.saut>0?1:0 }); b.saut = Math.max(0,b.saut-dt); if ((c>1.6 && c<2.7 || b.saut>0) && Math.random()<dt*30) { b.m.localToWorld(q.set(0,.48,.12)); jet(b.u,q.clone(),1,.75,.055); } }
    for (const d of v.dau) { d.g.visible = v.k > .02 && d.u.dot(cp) > R*.4 && !d.pres?.some(P => P.etat); if (!d.g.visible) continue; d.t += dt; d.m.forEach((m,j) => { const c = (d.t+j*.35)%5.2, k = c/1.5; if (k<1) { const y = Math.sin(k*Math.PI); m.visible = true; m.position.set(j*.42,-.28+y*.72,(k-.5)*1.7); m.rotation.x = -Math.cos(k*Math.PI)*.95; if ((c<dt*1.5||c>1.5-dt*1.5)) { m.getWorldPosition(q); jet(d.u,q.clone().setLength(R+.02),5,.5,.045); } } else m.visible = false; m.scale.setScalar(.62*v.k); }); }
    v.gout.forEach((g,i) => { if (g.a<2) { g.a += dt; g.v.addScaledVector(g.u,-3.6*dt); g.p.addScaledVector(g.v,dt); if (g.p.length()<R) g.a = 9; } o.position.copy(g.p); o.quaternion.identity(); o.scale.setScalar(g.a<2 ? g.s*Math.min(1,(1.4-g.a)*3) : .0001); if (o.scale.x<0) o.scale.setScalar(.0001); o.updateMatrix(); v.eau2.setMatrixAt(i,o.matrix); }); v.eau2.instanceMatrix.needsUpdate = true;
    // vols d'oiseaux en V ; près du sol, un vol tourne au-dessus du pays visité
    const F = [[0,0],[-1,-1],[1,-1],[-2,-2],[2,-2],[3,-3]]; let n = 0; for (const w of v.vols) { const pres = w.i===0 && vue.k>.35, a = pres ? t*.42 : t*w.v; let u, f, h, e; if (pres) { const c = dir(vue.lon,vue.lat+vue.a*3), m = nordDe(c), es = m.clone().cross(c); const r = .19*Math.min(1,vue.d/7); u = c.clone().addScaledVector(m,Math.cos(a)*r).addScaledVector(es,Math.sin(a)*r).normalize(); f = m.multiplyScalar(-Math.sin(a)).addScaledVector(es,Math.cos(a)); h = vue.d*.19; e = .5*Math.min(1,vue.d/9); } else { u = w.dep.clone().applyAxisAngle(w.axe,a); f = w.axe.clone().cross(u).multiplyScalar(Math.sign(w.v)); h = 1.15; e = .5+.45*borne(vue.k*2,0,1); }
      f.addScaledVector(u,-f.dot(u)).normalize(); const x = u.clone().cross(f); for (const [i,z] of F) { o.matrix.makeBasis(x,u,f); o.quaternion.setFromRotationMatrix(o.matrix); o.position.copy(u).multiplyScalar(R+h+Math.sin(t*1.3+i)*.05).addScaledVector(x,i*.42*e).addScaledVector(f,z*.4*e); o.scale.setScalar(e*v.k||.0001); o.updateMatrix(); v.oc.setMatrixAt(n,o.matrix); const bat = Math.sin(t*9+i*1.3+w.i)*.6*(Math.sin(t*.7+i)>-.3?1:.15)+.12; for (const s of [0,1]) { const k = M4a.makeRotationZ(s?Math.PI-bat*1:bat); if (s) k.makeRotationZ(-bat).multiply(M4b.makeRotationY(Math.PI)); k.premultiply(o.matrix); v.oa.setMatrixAt(n*2+s,k); } n++; } }
    v.oc.instanceMatrix.needsUpdate = v.oa.instanceMatrix.needsUpdate = true;
  }
  const q1p = new V3(), M4a = new THREE.Matrix4(), M4b = new THREE.Matrix4();
  // l'enfant touche un bateau, une baleine… : ils répondent
  function toucheVie(d0) { const w = new V3(), s = new THREE.Sphere(); if (vie.k<.5) return null; let m = d0+.2, r = null; for (const [l,e] of [[vie.bat,.5],[vie.bal,.6],[vie.dau,.6]]) for (const b of l) { if (!b.g.visible) continue; b.g.getWorldPosition(w); w.addScaledVector(w.clone().normalize(),.2); s.set(w,e); const p = ray.ray.intersectSphere(s,new V3()); if (p && p.distanceTo(cam.position)<m) { m = p.distanceTo(cam.position); r = b; } } if (!r) return null; if (r.son==='dauphin') r.t = 0; else { r.saut = 1.6; if (r.son==='baleine') { if (r.t%15>6) r.t = 0; else r.t = 1.2; } } return r.son; }

  // ---------- Au ras du sol : maisons, fleurs, herbes, buissons du pays visité ----------
  function creerDetails() { det = { P:null, k:0, l:{}, but:0 }; for (const [k,n] of [['maison',9],['fleur',70],['herbe',110],['buisson',16],['rocher',10]]) { const m = new THREE.InstancedMesh(MATIERE.geo('x_'+k), MATIERE.mat(k==='maison'||k==='rocher'?'teint':'teintvent', k==='maison'||k==='rocher'?{teint:1}:{teint:1,vent:1}), n); for (let i=0;i<n;i++) m.setColorAt(i,C('#ffffff')); m.count = 0; m.castShadow = k!=='herbe'&&k!=='fleur'; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); det.l[k] = { m, i:[] }; } }
  function details(P) { if (det.P===P) return; det.P = P; det.k = 0; if (P.mer) { for (const k in det.l) { det.l[k].i = []; det.l[k].m.count = 0; } return; } const I = P.I, s = P.taille, g = (g => () => (g=(g*16807)%2147483647)/2147483647)(I.id.charCodeAt(0)*9973+I.id.charCodeAt(1)*131+7), u0 = dir((I.aLon+I.mLon)/2,(I.aLat+I.mLat)/2), pa = dir(I.aLon,I.aLat), pm = dir(I.mLon,I.mLat), no = nordDe(pa), es = no.clone().cross(pa); const pris = [], T0 = [...P.tr.map(t => [t.u,P.ts*.35])];
    const sol = (lo,la) => P.princ.some(p => dans(p[0],lo,la) && !p.slice(1).some(r => dans(r,lo,la))), e = I.petit||s<.4 ? .3 : .5; const vifs = ['#ff6f7d','#ffd23c','#ffffff','#b98af2','#ff9a4d','#6fb8ff'], toits = ['#ef5f49','#f7a13b','#4c9fd8','#c4574b','#52b08a']; const co = C(VIF[I.id]);
    const plante = (k, n, t0, ray, marge, coul) => { const D = det.l[k]; D.i = []; for (let q=0;q<n*26 && D.i.length<n;q++) { const a = g()*6.283, r = Math.sqrt(g())*ray/R, u = u0.clone().addScaledVector(no,Math.cos(a)*r).addScaledVector(es,Math.sin(a)*r).normalize(), l = versLL(u), m = marge/R*57.3; if (![[0,0],[m,0],[-m,0],[0,m],[0,-m]].every(([x,y]) => sol(l.lon+x/Math.max(.2,Math.cos(l.lat*rad)),l.lat+y))) continue;
        const v = u.clone().sub(pa), x = v.dot(es)*R, y = v.dot(no)*R; if (Math.hypot(x,y)<s*.52 || (y<0 && y>-s*2.4 && Math.abs(x)<s*(.42-y*.12))) continue; if (u.angleTo(pm)*R < s*(I.leger?0:.72)) continue; if (T0.some(([w,z]) => w.angleTo(u)*R<z+marge*.5) || pris.some(([w,z]) => w.angleTo(u)*R<z+marge)) continue; pris.push([u,marge]); D.i.push({ u, l, a:k==='maison' ? (g()-.5)*1.1 : g()*6.28, s:t0*(.78+g()*.5), d:u.angleTo(pa)*R/s*.16+g()*.3 }); D.m.setColorAt(D.i.length-1, coul(g)); } D.m.count = D.i.length; if (D.m.instanceColor) D.m.instanceColor.needsUpdate = true; };
    const z = Math.min(s,.9); plante('maison', I.petit?0:9, z*.36, s*4.4, z*.13, g => C(toits[Math.floor(g()*5)])); plante('buisson', 16, z*.34, s*4.2, z*.12, g => co.clone().lerp(C('#4fae5a'),.62).offsetHSL(0,0,(g()-.5)*.08)); plante('rocher', 10, z*.3, s*4, z*.08, () => C('#ffffff')); plante('fleur', 70, z*.3, s*3.6, z*.045, g => C(vifs[Math.floor(g()*6)])); plante('herbe', 110, z*.3, s*3.8, z*.03, g => co.clone().lerp(C('#8fe05a'),.72).offsetHSL(0,0,.02+g()*.08)); }
  function animeDetails(dt) { const vu = det.P && det.P.etat>0 && det.P.deco.visible && vue.k > .12 && !piece; det.k = vu ? Math.min(3,det.k+dt*(det.k<2.4?1:0)) : Math.max(0,det.k-dt*4); if (!vu && det.k===0 && !det.on) return; det.on = det.k>0; const o = o3; for (const k in det.l) { const D = det.l[k]; D.m.visible = det.k>0; if (det.fige && det.k>=2.4) continue; D.i.forEach((p,i) => { const x = borne((det.k-p.d)/.42,0,1); pose(o,p.l.lon,p.l.lat,H+.03); o.rotateY(p.a); o.scale.setScalar(Math.max(.0001,p.s*(x<=0?0:rebond(x)))); o.updateMatrix(); D.m.setMatrixAt(i,o.matrix); }); D.m.instanceMatrix.needsUpdate = true; } det.fige = det.k>=2.4; }

  // Point dans un pays ?
  const boites = CARTE.map(([id,,,ps]) => ps.map(p => { let a=999,b=999,c=-999,d=-999; for (let i=0;i<p[0].length;i+=2) { a=Math.min(a,p[0][i]); c=Math.max(c,p[0][i]); b=Math.min(b,p[0][i+1]); d=Math.max(d,p[0][i+1]); } return [a,b,c,d]; }));
  const dans = (r,x,y) => { let o = false; for (let i=0,j=r.length-2;i<r.length;j=i,i+=2) if ((r[i+1]>y)!==(r[j+1]>y) && x < (r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i]) o = !o; return o; };
  function paysA(lon, lat, tolerance = 2.4) {
    if (Math.hypot(lon-105.3, lat-.55) < 2.5) return 'SG'; // minuscule : on le rend facile à toucher
    for (let i=0;i<CARTE.length;i++) for (let j=0;j<CARTE[i][3].length;j++) { const b = boites[i][j], lo = lon<b[0] ? lon+360 : lon>b[2] ? lon-360 : lon; if (lo<b[0]||lat<b[1]||lo>b[2]||lat>b[3]) continue; const p = CARTE[i][3][j]; if (dans(p[0],lo,lat) && !p.slice(1).some(r => dans(r,lo,lat))) return CARTE[i][0]; }
    let m = tolerance, id = null; const co = Math.cos(lat*rad); for (const P of Object.values(pays)) for (const p of P.polys) for (let i=0;i<p[0].length;i+=2) { const d = Math.hypot((p[0][i]-lon)*co, p[0][i+1]-lat); if (d < m) { m = d; id = P.id; } } return id;
  }

  // Une plaque de glace posée sur la mer : bord irrégulier, arrondi, dessus qui épouse la planète
  function glace(sortie, u, rayon, h, n, irr) {
    const { P, I } = sortie, b = base(u), e = new V3().setFromMatrixColumn(b,0), z = new V3().setFromMatrixColumn(b,2), f = [hasard()*6,hasard()*6,hasard()*6], bord = a => rayon*(1+irr*(Math.sin(a*3+f[0])*.5+Math.sin(a*5+f[1])*.32+Math.sin(a*9+f[2])*.18)), q = new V3(), k0 = P.length/3;
    const K = [...(rayon > .3 ? [.3,.55,.78] : [.6]).map(k => [k,h]), [.93,h], [.975,h*.86], [1,h*.5], [1.012,-.04]]; q.copy(u).multiplyScalar(R+h); P.push(q.x,q.y,q.z);
    K.forEach(([k,y],j) => { for (let i=0;i<n;i++) { const a = i/n*Math.PI*2, r = bord(a)*k/R; q.copy(u).addScaledVector(e,Math.cos(a)*r).addScaledVector(z,Math.sin(a)*r).normalize().multiplyScalar(R+y); P.push(q.x,q.y,q.z); const o = k0+1+j*n+i, s = k0+1+j*n+(i+1)%n; if (!j) I.push(k0,s,o); else I.push(o-n,s-n,s, o-n,s,o); } });
  }
  function creerGlaces() {
    const S = { P:[], I:[] }; glace(S, new V3(0,1,0), R*.108, .1, 90, .1); // la banquise du pôle Nord
    const seme = (n, la0, la1, r0, r1) => { const pris = []; for (let e=0;e<n*14 && pris.length<n;e++) { const lo = hasard()*360-180, la = la0+hasard()*(la1-la0), r = r0+hasard()*(r1-r0), u = dir(lo,la); if (paysA(lo,la,1.6) || LIEUX.some(L => dir(L.lon,L.lat).angleTo(u)*R < (L.pole ? .1 : 1.05)+r) || pris.some(p => p.u.angleTo(u)*R < p.r+r+.07)) continue; pris.push({ u, r }); glace(S, u, r, .035+r*.14, 11, .16); } };
    seme(46, 77.5, 83.2, .07, .24); seme(16, 70, 77.5, .05, .13); seme(60, -69, -60.5, .07, .23); seme(14, -60.5, -56, .05, .11);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S.P,3)); g.setIndex(S.I); g.computeVertexNormals(); const c = [], b = C('#ffffff'), v = C('#9fd8f0'), k = new THREE.Color(); for (let i=0;i<S.P.length;i+=3) { const h = Math.hypot(S.P[i],S.P[i+1],S.P[i+2])-R; k.copy(v).lerp(b, borne(h/.05,0,1)); c.push(k.r,k.g,k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c,3));
    const m = new THREE.Mesh(g, matTerre()); m.material.color.setRGB(.93,1,1.1); m.castShadow = m.receiveShadow = true; scene.add(m); api.glaciers = m; cont.AT.material.color.setRGB(.9,.985,1.12);
  }
  // Un animal qui flotte (ou, aux pôles, qui se tient sur la glace), sa bouée, l'écume et les ronds dans l'eau
  const FLOTTE = { PAC:[.12,-.42,1.12], ATL:[.27,-.62,2,.62], IND:[.05,-.42,1.12], ARC:[.1,-.4,1.1], AUS:[.1,-.42,1.12], MED:[-.16,-.2,1], CAR:[-.1,-.12,1.05], ROU:[-.06,-.5,1.05], NRD:[0,-.2,1.1], NOI:[-.12,-.3,1], CHI:[.06,-.55,1.4,.8] };
  let ronds; function creerLieux() {
    ronds = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-8, uniforms:{ t:U.temps }, vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader:'varying vec2 u;uniform float t;void main(){float r=length(u);float w=fract(r*3.1-t*.42);float a=smoothstep(.0,.2,w)*(1.-smoothstep(.2,.36,w));a*=smoothstep(.34,.46,r)*pow(max(0.,1.-r),.8)*1.5;gl_FragColor=vec4(vec3(.9,.985,1.),min(.62,a*.8));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const onde = new THREE.CircleGeometry(1,40).rotateX(-Math.PI/2), vide = () => { const o = new THREE.Object3D(); return o; };
    for (const I of LIEUX) {
      const s = I.taille*(FLOTTE[I.id]?.[2]||1), g = new THREE.Group(), mesh = vide(), trou = vide(), bord = new THREE.Group(), deco = new THREE.Group(), ani = new THREE.Group(), flotte = new THREE.Group(), am = MATIERE.vivant(I.forme), mon = new THREE.Group(), arb = vide(); trou.material = {}; am.scale.setScalar(s); flotte.add(am); ani.add(flotte);
      const mm = MATIERE.vivant(I.pole ? 'x_glace' : 'x_bouee'), tm = I.pole ? .74 : s*.5; mm.scale.setScalar(tm); mon.add(mm); let ecume = null, rond = null;
      if (!I.pole) { ecume = new THREE.Mesh(MATIERE.geo('x_ecume'), MATIERE.mat('pate',{})); ecume.receiveShadow = true; rond = new THREE.Mesh(onde, ronds); rond.position.y = .012; rond.scale.setScalar(s*2.1*(FLOTTE[I.id][3]||1)); rond.renderOrder = 1; ani.add(ecume, rond); }
      deco.add(ani,mon,arb); g.add(mesh,bord,deco); scene.add(g); bord.visible = false;
      const P = pays[I.id] = { id:I.id, I, mer:true, cont:I.pole ? 'POL' : 'MER', polys:[], centre:dir(I.lon,I.lat), ray:I.ray*rad, g, mesh, mat:{ u:{ uP:{ value:1 } }, emissiveIntensity:0 }, deco, trou, bord, ani, am, mon, mm, arb, flotte, ecume, rond, taille:s, tm, tr:[], ts:0, princ:[], etat:0, saut:0, brille:false, phase:hasard()*6, surgi:1 };
      situe(P, I.lon); etat(P, 0);
      for (const l of [vie.bal, vie.dau]) for (const b of l) if (b.u.angleTo(P.centre)*R < 2.2) (b.pres ??= []).push(P);
    }
  }
  // Le pôle se regarde de n'importe quel côté : l'animal se place face à la caméra qui arrive
  function situe(P, lon) { const I = P.I; I.lon = I.aLon = lon; P.centre.copy(dir(lon,I.lat)); const co = Math.cos(I.lat*rad);
    if (I.pole) { I.mLon = lon; I.mLat = I.lat; pose(P.ani, lon, I.lat, I.id==='SUD' ? H+.02 : .1); P.ani.translateX(I.id==='SUD' ? .56 : .3); pose(P.mon, 0, I.lat>0 ? 90 : -90, I.id==='SUD' ? H+.02 : .1); P.mon.rotateY(.4); }
    else { I.mLon = lon+1.05*P.taille*5.73/co; I.mLat = I.lat+.5*P.taille*5.73; pose(P.ani, lon, I.lat, -H+H); pose(P.mon, I.mLon, I.mLat, -.03); } }
  function animeLieu(P, t, dt) { if (P.ecume) { const k = P.surgi, f = FLOTTE[P.id], s = P.taille, inc = 1-Math.min(1,vue.k*1.6); P.flotte.position.y = (f[0]+Math.sin(t*1.5+P.phase)*.035)*s-(1-k)*1.35*s; P.flotte.rotation.set(f[1]*(1-inc)+Math.sin(t*1.1+P.phase)*.04, 0, Math.sin(t*1.3+P.phase)*.045); P.ecume.scale.setScalar(Math.max(.001, s*(f[3]||1)*(1.02+Math.sin(t*1.5+P.phase+1)*.04)*Math.min(1,k*1.4))); P.ecume.rotation.y = t*.05+P.phase; P.rond.visible = vue.k > .25 && k > .6; P.mm.rotation.z = Math.sin(t*1.2+P.phase)*.09; P.mon.visible = P.mon.visible && k > .05; }
    if (P.goutte > 0) { P.goutte -= dt; const n = Math.random() < dt*40 ? 2 : 0; if (n) { const a = Math.random()*6.28, q = q1n.set(Math.cos(a)*.5*P.taille,.02,Math.sin(a)*.5*P.taille); P.ani.localToWorld(q); jet(P.centre, q.clone(), n, .8*Math.sqrt(P.taille), .075*P.taille); } } }

  const GAMME = ['#ff7f66','#ffcf4d','#7ccb5f','#43c59e','#b49bf0','#ff9fc0','#ffa552','#c9dc5a','#e98bd0','#f2b27a'];
  const BORD = new THREE.MeshBasicMaterial({ color:'#fff7e6', toneMapped:false }), OMBRE = new THREE.MeshBasicMaterial({ color:'#1f3350', transparent:true, opacity:.28, depthWrite:false });
  function creerPays() {
    for (const I of PAYS) {
      if (I.leger) { // pays sans animal parlant : un symbole au milieu, et une couleur différente de celle des voisins
        I.aLon ??= I.lon; I.aLat ??= I.lat; I.mLon = I.lon; I.mLat = I.lat; let m = -1; const moi = dir(I.lon,I.lat);
        for (const c of GAMME) { let d = 9; for (const q of PAYS) if (VIF[q.id]) { const a = dir(q.lon,q.lat).angleTo(moi), x = C(c), y = C(VIF[q.id]); if (a < .6) d = Math.min(d, (Math.hypot(x.r-y.r,x.g-y.g,x.b-y.b)+.06)*(.2+a*3)); } if (d > m) { m = d; VIF[I.id] = c; } } }
      const [, , k, polys] = CARTE.find(c => c[0]===I.id), centre = dir(I.lon,I.lat), vif = C(VIF[I.id]);
      let ray = 0; const princ = polys.slice().sort((a,b)=>b[0].length-a[0].length).slice(0,3); for (let i=0;i<princ[0][0].length;i+=2) ray = Math.max(ray, dir(princ[0][0][i],princ[0][0][i+1]).angleTo(centre)); let rTot = ray; for (const p of polys) for (let i=0;i<p[0].length;i+=2) rTot = Math.max(rTot, dir(p[0][i],p[0][i+1]).angleTo(centre));
      const geo = geoPays([{ polys, teinte: (a,b,o) => o.copy(vif) }], { haut: R+H+.045, bas: R-.02, mur: '#f7dcae', ombreBord:.86, melange:.62, biseau:.26 }), mat = matPiece(centre, rTot);
      const g = new THREE.Group(), mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mat.emissive = C('#ffd23c'); mat.emissiveIntensity = 0;
      const taille = I.petit ? .36 : I.leger ? borne(ray*R*.44, .2, .85) : borne(ray*R*.42, .5, 1.05), deco = new THREE.Group(), trou = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color:'#1f3350', transparent:true, opacity:.6 })); trou.visible = false; scene.add(trou);
      const bord = new THREE.Group(), axe = centre.clone().cross(new V3(0,1,0)).normalize(), axe2 = axe.clone().cross(centre).normalize(); bord.visible = false; for (let i=0;i<13;i++) { const a = i/12*Math.PI*2, c = i<12, f = new THREE.Mesh(geo, c ? BORD : OMBRE); f.userData.a = c ? axe.clone().multiplyScalar(Math.cos(a)).addScaledVector(axe2,Math.sin(a)) : axe.clone().multiplyScalar(.6).addScaledVector(axe2,-1.6).normalize().multiplyScalar(2.1); bord.add(f); }
      const ani = new THREE.Group(), am = MATIERE.vivant('a_'+(I.leger ? I.id : I.animal)); pose(ani, I.aLon, I.aLat, H+.03); ani.add(am); am.scale.setScalar(taille);
      const mon = new THREE.Group(), mm = I.leger ? new THREE.Object3D() : MATIERE.vivant('m_'+I.id); pose(mon, I.mLon, I.mLat, H+.02); mon.add(mm); mm.scale.setScalar(taille*.86);
      // arbres
      const tr = [], pa = dir(I.aLon,I.aLat), pm = dir(I.mLon,I.mLat), bb = [180,90,-180,-90]; for (const p of princ) for (let i=0;i<p[0].length;i+=2) { bb[0]=Math.min(bb[0],p[0][i]); bb[2]=Math.max(bb[2],p[0][i]); bb[1]=Math.min(bb[1],p[0][i+1]); bb[3]=Math.max(bb[3],p[0][i+1]); }
      const but = Math.round(I.leger ? borne(ray*R*5-2,0,12) : borne(ray*R*7, I.petit?5:6, 26)), ts = I.petit ? .2 : borne(taille*.42,I.leger?.1:.22,.42); for (let e=0; e<1500&&tr.length<but; e++) { const lo=bb[0]+hasard()*(bb[2]-bb[0]), la=bb[1]+hasard()*(bb[3]-bb[1]); if (la>66||!princ.some(p=>dans(p[0],lo,la))) continue; const u = dir(lo,la); if (u.angleTo(pa)*R<taille*(I.petit?.4:.62)||u.angleTo(pm)*R<taille*(I.petit?.62:.8)||tr.some(v=>v.u.angleTo(u)*R<ts*(I.petit?.55:1))) continue; tr.push({lo,la,u}); }
      const arb = new THREE.InstancedMesh(MATIERE.geo('t_'+I.arbre), MATIERE.mat('feuille',{ vent:1 }), tr.length), o = new THREE.Object3D(); tr.forEach((p,i) => { pose(o,p.lo,p.la,H+.02); o.rotateY(hasard()*6); o.scale.setScalar(ts*(.8+hasard()*.45)); o.updateMatrix(); arb.setMatrixAt(i,o.matrix); }); arb.castShadow = arb.receiveShadow = true;
      deco.add(ani,mon,arb); g.add(mesh,bord,deco); scene.add(g);
      const P = pays[I.id] = { id:I.id, I, cont:k, polys, centre, ray, g, mesh, mat, deco, trou, bord, ani, am, mon, mm, arb, taille, tr, ts, princ, etat:0, saut:0, brille:false, phase:hasard()*6 };
      etat(P, 0);
    }
  }
  // 0 : pas encore trouvé · 1 : en couleurs
  function etat(P, n) { P.etat = n; P.mesh.visible = n>0; P.deco.visible = n>0; P.mat.u.uP.value = 1; P.mat.emissiveIntensity = 0; P.brille = false; P.ani.scale.setScalar(1); P.mon.scale.setScalar(1); P.g.quaternion.identity(); P.g.scale.setScalar(1); P.g.position.set(0,0,0); P.trou.visible = P.bord.visible = false; P.arb.visible = P.mon.visible = true; P.am.scale.setScalar(P.taille); P.mm.scale.setScalar(P.tm||P.taille*.86); P.arb.scale.setScalar(1); if (P.mer) P.surgi = 1; }
  function recule(id) { const P = pays[id]; for (const q of Object.values(pays)) if (q !== P && q.centre.angleTo(P.centre) < .9) { q.ani.scale.setScalar(.6); q.mon.scale.setScalar(.5); } }
  const cache = (P, oui) => { P.deco.visible = !oui && P.etat>0; }; // retire l'animal et le monument, sans toucher à la couleur
  function brille(P, oui) { P.brille = oui; if (oui && !P.etat) { P.mesh.visible = true; P.mat.u.uP.value = 0; } if (!oui) { P.mat.emissiveIntensity = 0; if (!P.etat) P.mesh.visible = false; } fleche.visible = oui; rayon.visible = oui; if (oui) { fleche.userData.P = P; pose(rayon, P.I.lon, P.I.lat, P.ecume ? .05 : H+.09); rayon.userData.r = Math.max(.75, P.ray*R*.8); } }
  async function peint(P) { brille(P,false); if (P.mer) { P.etat = 1; P.deco.visible = true; P.surgi = P.ecume ? 0 : 1; P.mm.scale.setScalar(.001); if (!P.ecume) P.am.scale.setScalar(.001); P.goutte = P.ecume ? 1.5 : 0; api.surJaillit?.(P.id); await tw(1150, t => { if (P.ecume) P.surgi = t; else P.am.scale.setScalar(Math.max(.001,t)*P.taille); }, rebond); P.surgi = 1; await tw(600, t => P.mm.scale.setScalar(Math.max(.001,t)*P.tm), rebond); P.saut = 2; return; } P.mesh.visible = true; P.etat = 1; P.mat.u.uP.value = 0; P.deco.visible = true; P.am.scale.setScalar(.001); P.mm.scale.setScalar(.001); P.arb.scale.setScalar(.94);
    await tw(1500, t => P.mat.u.uP.value = t); P.mat.u.uP.value = 1; tw(900, t => P.arb.scale.setScalar(.94+.06*t), rebond); await tw(800, t => P.mm.scale.setScalar(Math.max(.001,t)*P.taille*.86), rebond); await tw(650, t => P.am.scale.setScalar(Math.max(.001,t)*P.taille), rebond); P.saut = 2; }

  async function efface(ms = 2600) { const l = Object.values(pays).filter(P => P.etat), c = dir(vue.lon, vue.lat); for (const P of l) P.fuite = P.centre.angleTo(c)*.42; await tw(ms, t => { for (const P of l) { const k = 1-borne(t*2.35-P.fuite,0,1), m = Math.max(.001,k); P.mat.u.uP.value = k; P.ani.scale.setScalar(m); P.mon.scale.setScalar(m); P.arb.visible = k > .6; } }, t => t); for (const P of l) etat(P,0); }

  // ---------- Caméra ----------
  const prox = (a,b) => a + ((b-a+540)%360+360)%360-180;
  function va(o, ms = 1400) { const a = { ...vue }, b = { ...a, ...o }; b.lon = prox(a.lon, b.lon); inert.x = inert.y = 0; const c = Math.abs(b.lon-a.lon)+Math.abs(b.lat-a.lat) > 40 ? 4 : 0; return tw(ms, t => { for (const k of ['lon','lat','d','k','t','a','o','c','e']) vue[k] = a[k]+(b[k]-a[k])*t; vue.d += Math.sin(t*Math.PI)*c; }, t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2); }
  const loin = (o = {}, ms) => va({ d: dBase, k: 0, t: 0, c: 0, e: 0, o: cam.aspect < 1 ? .03 : 0, ...o }, ms);
  function pres(P, ms = 1900) { const I = P.I, s = P.taille, por = cam.aspect < 1; details(P); return va({ lon: (I.aLon+I.mLon)/2, lat: (I.aLat+I.mLat)/2 - (por?0:.6)*s, k: 1, t: P.ecume ? .84 : 1.0, c: 1, e: 0, o: por ? (innerHeight < 700 ? .075 : .04) : innerHeight > 560 ? -.075 : -.02, d: (por ? 10.5 : 6.9)*Math.pow(s,.72)*(I.petit?.86:1)+(I.petit||s<.4?.25:1), a: I.leger ? Math.min(.55,s*.9) : .55 }, ms); }
  const cible = new V3(), haut = new V3(), nord = new V3(), est = new V3();
  const qa = new V3(), qa2 = new V3(), qN = new THREE.Quaternion(), eN = new THREE.Euler();
  let decale = 0; function placeCam() { if (Math.abs(decale-vue.o) > .0005) { decale = vue.o; const w = innerWidth, h = innerHeight; cam.setViewOffset(w,h,0,Math.round(decale*h),w,h); }
    vue.lat = borne(vue.lat, api.libre ? -78 : -88, api.libre ? 82 : 88); { const b = vue.k*vue.k*(api.balance ? 1 : 0); dir(vue.lon+Math.sin(T.t*.23)*3.2*b*Math.min(1,vue.d/9),vue.lat,haut); } nord.set(0,1,0).addScaledVector(haut,-haut.y).normalize(); est.copy(nord).cross(haut);
    cible.copy(haut).multiplyScalar((R+vue.a*vue.k+vue.e)*Math.max(vue.k,vue.c)); cam.position.copy(cible).addScaledVector(haut, Math.cos(vue.t)*vue.d).addScaledVector(nord, -Math.sin(vue.t)*vue.d); cam.up.copy(nord).multiplyScalar(Math.cos(vue.t)).addScaledVector(haut, Math.sin(vue.t));
    if (vue.tremble > 0) cam.position.addScaledVector(est, Math.sin(T.t*60)*vue.tremble); cam.lookAt(cible);
    const v = cam.position.clone().sub(cible).normalize(), s = 1-vue.k*.62; soleil.target.position.copy(cible); soleil.position.copy(cible).addScaledVector(v, 17).addScaledVector(cam.up, 14).addScaledVector(est, -15).addScaledVector(haut, 9*vue.k);
    { const u = qa.copy(cam.up).lerp(haut, borne(vue.k*1.1,0,1)*.75).normalize(); hemi.position.copy(u); eN.setFromQuaternion(qN.setFromUnitVectors(u, qa2.set(0,1,0)), 'XYZ'); scene.environmentRotation.set(-eN.x,-eN.y,-eN.z,'XYZ'); } fond.u.k.value = vue.k; uZoom.value = borne(vue.k,0,1); { const f = scene.fog, k = borne(vue.k*1.5-.5,0,1); f.near = k>0 ? vue.d*1.05+(1-k)*60 : 900; f.far = f.near+(k>0 ? 10+(1-k)*80 : 100); }
    const e = 13.2*s; if (Math.abs(soleil.shadow.camera.right-e) > .15) { Object.assign(soleil.shadow.camera, { left:-e,right:e,top:e,bottom:-e }); soleil.shadow.camera.updateProjectionMatrix(); }
  }
  function taille() { const w = innerWidth, h = innerHeight; rend.setSize(w,h); cam.aspect = w/h; cam.clearViewOffset(); decale = 0; cam.updateProjectionMatrix(); const vf = cam.fov*rad/2, hf = Math.atan(Math.tan(vf)*cam.aspect), a = dBase; dBase = (R*1.09)/Math.sin(Math.min(vf,hf)*.97); if (!vue.k) vue.d *= dBase/a; fond.c.aspect = cam.aspect; fond.c.updateProjectionMatrix(); fond.u.asp.value = cam.aspect; w > h ? fond.u.S.value.set(Math.min(.83,.5+h/w*.56),.74) : fond.u.S.value.set(.17,.8); if (post.on) { const v = rend.getDrawingBufferSize(new THREE.Vector2()); post.taille(v.x,v.y); } }

  // ---------- Véhicule ----------
  const vp = { u: dir(2.4,46.6), h: 2, cap: new V3(0,0,-1), s: .62 };
  function vehicule(nom) { if (vehNom === nom) return; if (veh) { scene.remove(veh); } veh = MODELES.vehicule(nom); vehNom = nom; veh.traverse(o => { if (o.isMesh && o.material.vertexColors) o.castShadow = true; }); scene.add(veh); }
  function placeVeh() { if (!veh) return; const f = vp.cap.clone().addScaledVector(vp.u,-vp.cap.dot(vp.u)).normalize(), x = vp.u.clone().cross(f); const m = new THREE.Matrix4().makeBasis(x, vp.u, f); veh.quaternion.setFromRotationMatrix(m); veh.rotateX(-(vp.pique||0)); veh.rotateZ((vp.roule||0)+(vp.vrille||0)); veh.position.copy(vp.u).multiplyScalar(R+H+vp.h+Math.sin(T.t*2.2)*.05); veh.scale.setScalar(vp.s*(1-.28*vue.k)); veh.userData.anime(T.t); }
  let enVrille = false; function pirouette() { if (enVrille) return false; enVrille = true; const s = Math.random()<.5 ? -1 : 1; tw(750, t => vp.vrille = s*Math.PI*2*t, t => 1-Math.pow(1-t,2)).then(() => { vp.vrille = 0; enVrille = false; }); return true; }
  async function vol(P, { ms } = {}) {
    const a = vp.u.clone(); if (P.I.pole) situe(P, versLL(a).lon); const b = P.I.pole ? dir(P.I.lon, P.I.lat).addScaledVector(q1p.set(0,1,0).cross(P.centre).normalize(), -.105).addScaledVector(nordDe(P.centre), .02*Math.sign(P.I.lat)).normalize() : P.I.petit ? dir(107.9,-.7) : dir(P.I.aLon+2.2/Math.cos(P.I.aLat*rad)*P.taille*3.1, P.I.aLat-P.taille*1.5), s0 = vp.s, s1 = .62*borne(P.taille*1.25,P.I.leger?.26:.5,1), ang = a.angleTo(b), axe = a.clone().cross(b); if (axe.lengthSq()<1e-6) axe.set(0,1,0); axe.normalize();
    const D = ms || borne(1900+ang*1500, 2000, 5200), amp = (vehNom==='fusee' ? 3.4 : 1.9)*borne(ang*1.3,.35,1.25), h0 = vp.h, h1 = P.I.petit ? .3 : P.I.leger || P.mer ? borne(P.taille,.22,.55) : .55; const l0 = versLL(a), por = cam.aspect<1, dv = (por ? 21 : 14.5)+ang*3.2, kv = .12, tv = .74; const v0 = { ...vue }; v0.lon = prox(l0.lon, vue.lon);
    traine.on = true; let prec = 0;
    await tw(D, t => { vp.u.copy(a).applyAxisAngle(axe, ang*t); vp.cap.copy(axe).cross(vp.u); const h = h0+(h1-h0)*t+Math.sin(Math.PI*t)*amp; vp.pique = borne((h-prec)*(t>0?6:0),-.55,.55)*(t>.02?1:0); prec = h; vp.h = h; vp.s = t<.5 ? s0+(.62-s0)*Math.min(1,t*5) : s1+(.62-s1)*Math.min(1,(1-t)*5); vp.roule = Math.sin(t*Math.PI*2)*.18;
      const l = versLL(vp.u), m = lisse(borne(t/.3,0,1)); vue.d = v0.d+(dv-v0.d)*m; vue.k = v0.k+(kv-v0.k)*m; vue.t = v0.t+(tv-v0.t)*m; vue.c = v0.c+(1-v0.c)*m; vue.o = v0.o*(1-m); vue.e = v0.e+(vp.h*.75-v0.e)*m; const lo = v0.lon+(prox(v0.lon,P.I.pole ? P.I.lon : l.lon)-v0.lon)*m, la = v0.lat+(l.lat-v0.lat)*m; vue.lon = lo; vue.lat = la; }, t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2);
    traine.on = false; vp.pique = vp.roule = 0; vp.cap.copy(nordDe(vp.u)).multiplyScalar(-1).addScaledVector(axe.clone().cross(vp.u),.35);
  }
  const nordDe = u => new V3(0,1,0).addScaledVector(u,-u.y).normalize();
  const traine = { on:false, l:[], i:0, next:0 };

  // ---------- Effets ----------
  function creerEffets() {
    puffs = new THREE.InstancedMesh(MATIERE.geo('x_nuage4'), nuages.children[0].material, 60); puffs.frustumCulled = false; for (let i=0;i<60;i++) traine.l.push({ p:new V3(), v:0 }); scene.add(puffs);
    conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.09,.13), new THREE.MeshBasicMaterial({ side:2 }), 170); conf.frustumCulled = false; conf.visible = false; const cs = ['#ee5f45','#f9bc3c','#4fae8c','#2f8fa0','#fff7e6','#f08f97']; conf.userData.l = [...Array(170)].map((_,i) => { conf.setColorAt(i, C(cs[i%6])); return { p:new V3(), v:new V3(), r:new V3() }; }); scene.add(conf);
    fleche = new THREE.Group(); const f = new MODELES.B().k('#ffc62f',[0,.42,0],.62,.84,[Math.PI,0,0],28).c('#ffc62f',[0,1.2,0],.25,.25,.8).s('#ffc62f',[0,1.6,0],[.25,.08,.25]).fin(); f.material = MODELES.MAT.clone(); f.material.emissive = C('#ff9d00'); f.material.emissiveIntensity = .35; fleche.add(f); fleche.visible = false; scene.add(fleche);
    rayon = new THREE.Group(); for (let i=0;i<2;i++) { const a = new THREE.Mesh(new THREE.RingGeometry(.86,1,56).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({ color:'#ffd23c', transparent:true, depthWrite:false, depthTest:false, side:2 })); a.renderOrder = 5; rayon.add(a); } rayon.visible = false; scene.add(rayon);
  }
  function confettis(P) { const m = base(P.centre), o = dir(P.I.aLon,P.I.aLat).multiplyScalar(R+.8); conf.visible = true; conf.userData.t = 0; conf.userData.u = P.centre; for (const c of conf.userData.l) { c.p.copy(o); c.v.set((Math.random()-.5)*4.4, 3.2+Math.random()*3.4, (Math.random()-.5)*4.4).applyMatrix4(m).multiplyScalar(P.taille); c.r.set(Math.random()*6,Math.random()*6,Math.random()*6); } }

  // Montgolfières
  const ballons = [];
  function poseBallons(ids) { oteBallons(); const cs = ['#ee5f45','#f9bc3c','#2f8fa0']; ids.forEach((id,i) => { const P = pays[id], g = new THREE.Group(), m = new THREE.InstancedMesh(MATIERE.geo('x_ballon'), MATIERE.mat('teint',{teint:1}), 1); m.setMatrixAt(0,new THREE.Matrix4()); m.setColorAt(0,C(cs[i%3])); m.castShadow = true; m.frustumCulled = false; pose(g,P.I.lon,P.I.lat,H+.45); g.add(m); m.scale.setScalar(.001); tw(700+i*180, t => m.scale.setScalar(Math.max(.001,t*1.12)), rebond); scene.add(g); g.userData.ballon = true; ballons.push({ id, g, m, ph:i*2 }); if (!P.etat) { P.mesh.visible = true; P.mat.u.uP.value = 0; } P.mat.emissiveIntensity = .16; }); }
  function oteBallon(id) { const i = ballons.findIndex(b => b.id===id); if (i<0) return; const b = ballons.splice(i,1)[0], P = pays[id]; P.mat.emissiveIntensity = 0; if (!P.etat) P.mesh.visible = false; const s = b.m.scale.x; tw(900, t => { b.m.position.y = t*6; b.m.scale.setScalar(Math.max(.001,s*(1-t))); }, t=>t*t).then(() => { scene.remove(b.g); }); }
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
    const vv = toucheVie(d0); if (vv) return { vie:vv };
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
      if (bouge < 14) { api.surTape?.(e); inert.x=inert.y=0; const r = touche(e); if (r?.vie) api.surVie?.(r.vie); else if (r) api.surClic?.(r); } };
    addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
    el.addEventListener('wheel', e => { e.preventDefault(); if (api.libre) vue.d = borne(vue.d*Math.exp(e.deltaY*.0009), dBase*.55, dBase*1.15); }, { passive:false }); el.style.cursor='grab'; el.style.touchAction='none'; addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------- Boucle ----------
  const o3 = new THREE.Object3D(), q0 = new THREE.Quaternion();
  const auLarge = n => { const lo = ((n.lon+540)%360+360)%360-180; return [[0,0],[6,0],[-6,0],[0,5],[0,-5]].some(([a,b]) => paysA(lo+a,n.lat+b,1)) ? 0 : 1; };
  let terres = null;
  function horizon() {
    if (!terres) { const l = [...Object.values(cont), api.glaciers].filter(Boolean).map(m => ({ m })); for (const P of Object.values(pays)) if (!P.mer) l.push({ m:P.mesh, P }); terres = l.map(o => { const a = o.m.geometry.attributes.position, s = [], n = Math.min(o.P ? 24 : 260, a.count); for (let i=0;i<n;i++) { const j = Math.floor(i*a.count/n); s.push(new V3(a.getX(j),a.getY(j),a.getZ(j)).normalize()); } return { ...o, s }; }); }
    const c = q1n.copy(cam.position), d = c.length(); c.divideScalar(d); const lim = Math.cos(Math.min(3, Math.acos(Math.min(1,R/d))+.2)); for (const o of terres) { const v = (o.P && piece?.P === o.P) || o.s.some(v => v.dot(c) > lim); o.m.layers.mask = v ? 1 : 0; if (!v || !o.P) continue; o.g = o.g || o.m.geometry; const l = vue.k < (o.l ? .16 : .1) && !(o.P && piece?.P === o.P); if (l !== !!o.l) { o.l = l; o.m.geometry = l ? MATIERE.legereTerre(o.g,.055) : o.g; } }
  }
  const taillePx = (o, h) => innerHeight*h/(cam.position.distanceTo(o)*Math.tan(cam.fov*rad/2)*2);
  function finesse(m, px, seuil = 100, n = 13, plat = false) { if (!m?.geometry || !m.visible) return; const f = m.userData.fin || (m.userData.fin = { g:m.geometry, l:false }), l = px < seuil*(f.l ? 1.12 : 1)*(lent ? 1.5 : 1); if (l !== f.l) { f.l = l; m.geometry = l ? MATIERE.leger(f.g,n,plat) : f.g; } }
  let avant = 0, lent = 0, nImg = 0, somme = 0;
  function image(ms) {
    const brut = (ms-avant)/1000; avant = ms; const dt = Math.min(brut,.06)*(window.VITESSE||1); T.t += dt; const t = T.t;
    if (!document.hidden && brut < 1) { somme += brut; if (++nImg === 70) { const f = somme/70; somme = nImg = 0; if (f > .034 && lent < 3) { lent++; if (lent===1) rend.setPixelRatio(Math.min(devicePixelRatio,1.25)); if (lent===2) { rend.setPixelRatio(1); post.on = false; } if (lent===3) { rend.setPixelRatio(.8); soleil.shadow.mapSize.set(1024,1024); soleil.shadow.map?.dispose(); soleil.shadow.map = null; } taille(); } } }
    for (const w of [...tweens]) { w.a += dt*1000; const x = Math.min(1, w.a/w.ms); w.f(x); if (x>=1) { tweens.delete(w); w.r(); } }
    if (api.libre) { vue.lon += inert.x + api.tourne*dt*62; vue.lat += inert.y + (api.monte||0)*dt*48; if (api.monte) api.dernierGeste = performance.now(); if (api.tourne) api.dernierGeste = performance.now(); } const fr = Math.pow(.05,dt*1.6); inert.x *= fr; inert.y *= fr;
    if (api.orbite) { vue.lon += dt*5; const a = t*.42; vp.u.copy(dir(vue.lon+Math.sin(a)*34, 8+Math.cos(a*1.3)*20)); const n = dir(vue.lon+Math.sin(a+.02)*34, 8+Math.cos((a+.02)*1.3)*20); vp.cap.copy(n).sub(vp.u); vp.h = 1.75; vp.roule = -Math.sin(a)*.3; }
    if (api.suis) { const a = vp.u.angleTo(api.suis); vp.h += (.95-vp.h)*Math.min(1,dt*3); if (a > .02) { const f = api.suis.clone().addScaledVector(vp.u,-api.suis.dot(vp.u)).normalize(); vp.cap.lerp(f,Math.min(1,dt*6)).normalize(); const pas = Math.min(a, dt*Math.min(1.5,.25+a*2.2)); vp.u.addScaledVector(f,Math.tan(pas)).normalize(); traine.on = a>.12; } else traine.on = false; }
    placeCam(); U.temps.value = t; nuages.userData.L.copy(soleil.position).sub(soleil.target.position).normalize(); fond.g.rotation.y = vue.lon*.0052+t*.0016; fond.g.position.y = -.6; fond.c.rotation.x = -vue.k*.285; animeVie(dt,t); animeDetails(dt);
    // nuages
    const kn = nuages.userData; kn.k += ((vue.k > .15 || piece ? 0 : 1)-kn.k)*Math.min(1,dt*4); { const n = kn.l[kn.i = ((kn.i||0)+1)%kn.l.length]; n.b = auLarge(n); } kn.l.forEach((n,i) => { n.lon += n.v*dt*1.6; n.m += (n.b-n.m)*Math.min(1,dt*1.6); pose(o3,n.lon,n.lat,1.15+Math.sin(t*.4+i)*.06); o3.rotateY(n.a); { const h = o3.position.clone().normalize().dot(q1n.copy(cam.position).normalize())-R/cam.position.length(); o3.scale.setScalar(Math.max(.0001,n.s*n.m*kn.k*borne((h-.2)/.17,0,1))); } o3.updateMatrix(); nuages.children[i%3].setMatrixAt(Math.floor(i/3),o3.matrix); }); for (const m of nuages.children) m.instanceMatrix.needsUpdate = true;
    // animaux
    for (const P of Object.values(pays)) { P.ani.visible = P.centre.dot(cam.position) > R*.55; P.mon.visible = P.arb.visible = P.ani.visible && piece?.P !== P; P.arb.castShadow = vue.k > .15; P.mesh.castShadow = vue.k > .1 || piece?.P === P; if (P.ani.visible && P.deco.visible) { const px = taillePx(P.ani.position, P.taille*1.5); finesse(P.am, px); finesse(P.mm, px); finesse(P.arb, px*.62, 100, 7, true); } if (P.deco.visible) { const inc = 1-Math.min(1,vue.k*1.6); P.am.rotation.x = -1.02*inc; P.mm.rotation.x = -.95*inc; P.am.position.z = P.taille*.25*inc; P.mm.position.y = .1*inc*P.taille; const a = t*2+P.phase, vif = P.am.userData.os; if (vif && P.ani.visible) MATIERE.anime(P.am, t, { parle: api.parleur===P.id ? 1 : 0, joie: P.saut>0 ? Math.min(1,P.saut*2) : 0 }); if (P.saut>0) { P.saut -= dt; const h = Math.abs(Math.sin(P.saut*6.6)); P.am.position.y = h*.42*P.taille; P.am.rotation.y = P.saut>1 ? (P.saut-1)*0 : 0; const e = P.am.userData.s||P.taille; if (P.am.scale.x>.05) P.am.scale.set(P.taille*(1.06-.08*h),P.taille*(.92+.14*h),P.taille*(1.06-.08*h)); if (P.saut<=0) { P.am.position.y=0; P.am.scale.setScalar(P.taille); } } else if (vif && P.am.scale.x>.05 && vue.k>.05) P.am.rotation.y = Math.sin(a*.43)*.14; }
      if (P.mer && P.deco.visible && P.ani.visible) animeLieu(P, t, dt);
      if (P.brille) P.mat.emissiveIntensity = .28+.24*Math.sin(t*4.5); }
    for (const b of ballons) { const u = b.haut = pays[b.id].centre.clone().multiplyScalar(.45).add(cam.up).normalize(), x = u.clone().cross(pays[b.id].centre).normalize(); o3.matrix.makeBasis(x, u, x.clone().cross(u)); b.g.quaternion.setFromRotationMatrix(o3.matrix); } for (const b of ballons) b.m.position.y = b.m.position.y > .5 ? b.m.position.y : Math.sin(t*1.7+b.ph)*.1;
    if (fleche.visible) { const P = fleche.userData.P, z = cam.position.distanceTo(fleche.position)*.021; fleche.position.copy(P.centre).multiplyScalar(R+1.1).addScaledVector(cam.up, (P.mer ? .3 : Math.max(.35,P.ray*R*.75))+z*(.25+Math.abs(Math.sin(t*3.2))*.7)); fleche.quaternion.copy(cam.quaternion); fleche.scale.setScalar(z*1.25); rayon.children.forEach((a,i) => { const k = (t*.6+i*.5)%1; a.scale.setScalar(rayon.userData.r*(.35+k*1.15)); a.material.opacity = (1-k)*.9; }); }
    if (piece) { const p = piece; if (p.libre) { p.u.lerp(p.but, Math.min(1,dt*(p.porte?16:5))).normalize(); p.l += ((p.porte?.75:.5+Math.sin(t*2.6)*.1)-p.l)*Math.min(1,dt*8); } const G = p.P.g; G.quaternion.copy(orient(p.P,p.u)); if (p.roule) G.quaternion.premultiply(q0.setFromAxisAngle(p.u,p.roule)); { const d = p.u.angleTo(p.P.centre)/rad, grand = 1+borne(.62-p.P.ray*1.15,.06,.6), but = 1+(grand-1)*borne((d-5)/13,0,1); p.ech += (but-p.ech)*(p.libre ? Math.min(1,dt*9) : 0); G.scale.setScalar(p.ech); G.position.copy(p.u).multiplyScalar(p.l+(R+H)*(1-p.ech)); const w = Math.min(vue.d*.0056, .07+p.P.ray*1.1)/p.ech/R; for (const f of p.P.bord.children) { const l = f.userData.a.length(); f.quaternion.setFromAxisAngle(q1n.copy(f.userData.a).divideScalar(l), w*l); f.scale.setScalar(f.material===BORD ? .99 : .975); } } p.P.mat.emissiveIntensity = p.porte ? .03 : .05+.04*Math.sin(t*4); if (p.P.trou.visible) p.P.trou.material.opacity = .5+.18*Math.sin(t*3); }
    horizon(); finesse(api.monts, vue.k > .3 ? 999 : 0, 100, 6, true); if (lent < 3 || nImg%3 === 0) rend.shadowMap.needsUpdate = nImg%2 === 0 || lent === 3;
    // traînée
    if (traine.on && t > traine.next && veh) { traine.next = t+.055; const q = traine.l[traine.i++%60]; q.p.set(0,0,-1.05).applyQuaternion(veh.quaternion).multiplyScalar(veh.scale.x).add(veh.position); q.v = 1; }
    traine.l.forEach((q,i) => { q.v = Math.max(0,q.v-dt*.62); o3.position.copy(q.p); o3.quaternion.identity(); o3.scale.setScalar(Math.max(.0001, Math.sin(Math.min(1,q.v*1.02)*Math.PI*.93)*.17)); o3.updateMatrix(); puffs.setMatrixAt(i,o3.matrix); }); puffs.instanceMatrix.needsUpdate = true;
    if (conf.visible) { const c = conf.userData; c.t += dt; c.l.forEach((q,i) => { q.v.addScaledVector(c.u,-6.2*dt).multiplyScalar(1-.9*dt); q.p.addScaledVector(q.v,dt); if (q.p.length()<R+.2) { q.p.setLength(R+.2); q.v.set(0,0,0); } o3.position.copy(q.p); o3.rotation.set(q.r.x+c.t*5,q.r.y+c.t*4,q.r.z); o3.scale.setScalar(Math.max(.001,Math.min(1,(4-c.t)))); o3.updateMatrix(); conf.setMatrixAt(i,o3.matrix); }); conf.instanceMatrix.needsUpdate = true; if (c.t>4) conf.visible = false; }
    halo.material.uniforms.f.value = borne(1-vue.k*1.6,0,1); halo.visible = halo.userData.lis.visible = vue.k<.62; placeVeh(); cam.updateMatrixWorld(); api.surImage?.(t);
    if (post.on) { rend.setRenderTarget(post.A); rend.autoClear = true; rend.render(fond.s,fond.c); rend.autoClear = false; rend.clearDepth(); rend.render(scene,cam); post.finit(); } else { rend.setRenderTarget(null); rend.autoClear = true; rend.render(fond.s,fond.c); rend.autoClear = false; rend.clearDepth(); rend.render(scene,cam); }
  }

  function init(canvas) {
    rend = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); rend.setPixelRatio(Math.min(devicePixelRatio,2)); rend.shadowMap.enabled = true; rend.shadowMap.autoUpdate = false; rend.shadowMap.needsUpdate = true; rend.shadowMap.type = THREE.PCFSoftShadowMap; rend.toneMapping = THREE.NeutralToneMapping; rend.toneMappingExposure = 1.04; rend.setClearColor('#8fd0d3',1);
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .5, 260); scene.environment = MATIERE.ambiance(rend); scene.fog = new THREE.Fog('#ffffff',900,1000);
    soleil = new THREE.DirectionalLight('#fff4dd', 2.5); soleil.castShadow = true; soleil.shadow.mapSize.set(2048,2048); soleil.shadow.camera.near = 1; soleil.shadow.camera.far = 60; soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .035; soleil.shadow.radius = 4; scene.add(soleil, soleil.target); hemi = new THREE.HemisphereLight('#cfeaff','#f0cfa0',.5); scene.add(hemi);
    creerFond(); creerPost(); creerEau(); creerTerres(); creerDecor(); creerEffets(); creerVie(); creerDetails(); creerPays(); creerGlaces(); creerLieux(); for (const n of nuages.userData.l) n.m = n.b = auLarge(n); appliqueHeure(0); dBase = 40; taille(); vue.d = dBase; addEventListener('resize', taille); controles(canvas); rend.setAnimationLoop(image);
  }
  const portraits = () => window.PORTRAITS || {};
  const ecran = (lon,lat,h=0) => { const p = dir(lon,lat).multiplyScalar(R+H+h), v = p.clone().sub(cam.position), face = p.clone().normalize().dot(cam.position.clone().normalize()) > R/cam.position.length()-.05; p.project(cam); return { x:(p.x+1)/2*innerWidth, y:(1-p.y)/2*innerHeight, face: vue.k>.2 || face, bord: dir(lon,lat).dot(cam.position.clone().normalize()) - R/cam.position.length() }; };
  function remise() { tweens.clear(); annulePiece(); for (const g of scene.children.filter(o => o.userData.ballon)) { scene.remove(g); } ballons.length = 0; if (lueur) { scene.remove(lueur); lueur.geometry.dispose(); lueur = null; } vp.s = .62; for (const P of Object.values(pays)) etat(P,P.etat); fleche.visible = rayon.visible = false; traine.on = false; conf.visible = false; for (const k in cont) cont[k].material.emissiveIntensity = 0; vue.tremble = 0; api.tourne = api.monte = 0; api.suis = null; vp.pique = vp.roule = vp.vrille = 0; enVrille = false; }
  api.balance = true; Object.defineProperties(api, { dBase: { get: () => dBase }, piece: { get: () => piece }, lent: { get: () => lent } });
  return Object.assign(api, { init, portraits, details, jet, tw, va, loin, pres, recule, vol, pirouette, vehicule, etat, efface, cache, brille, peint, confettis, paysA, poseBallons, oteBallon, oteBallons, eclaire, continent, debutPiece, finPiece, retourPiece, ecran, ecart, dir, versLL, remise, vp, heure: appliqueHeure, T, saut: (id,s=1.6) => pays[id].saut = s, _: () => ({ rend, scene, cam }) });
})();

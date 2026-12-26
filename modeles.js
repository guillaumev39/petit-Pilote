// Véhicules et petites pièces : assemblés ici, à partir des formes sculptées de formes.js.
// Repère : pieds à y = 0, regard vers +z, hauteur d'environ 1.
const MODELES = (() => {
  const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
  const V = (a) => new THREE.Vector3(...a);
  let fab = null;
  class B {
    constructor() { this.l = []; }
    add(g, c, pos = [0,0,0], rot = [0,0,0], sc = [1,1,1], q) {
      g = g.index ? g.toNonIndexed() : g;
      const m = new THREE.Matrix4().compose(V(pos), q || new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0,0,0]))), V(sc));
      g.applyMatrix4(m); this.l.push([g, new THREE.Color(c)]); return this;
    }
    s(c, pos, r, rot) { const m = typeof r === 'number' ? r : Math.max(...r), n = m<.045 ? 8 : m<.13 ? 13 : 20; return this.add(new THREE.SphereGeometry(1, n, Math.round(n*.7)), c, pos, rot, typeof r === 'number' ? [r,r,r] : r); }
    c(c, pos, r1, r2, h, rot, n = 20) { return this.add(new THREE.CylinderGeometry(r1, r2, h, n), c, pos, rot); }
    k(c, pos, r, h, rot, n = 18) { return this.add(new THREE.ConeGeometry(r, h, n), c, pos, rot); }
    b(c, pos, d, rot) { return this.add(new THREE.BoxGeometry(...d), c, pos, rot); }
    t(c, pos, R, r, rot, arc = Math.PI * 2) { return this.add(new THREE.TorusGeometry(R, r, 10, 28, arc), c, pos, rot); }
    cap(c, a, b, r) {
      const A = V(a), D = V(b).sub(A), L = D.length();
      return this.add(new THREE.CapsuleGeometry(r, L, r<.03 ? 2 : 4, r<.03 ? 7 : 11), c, A.clone().addScaledVector(D, .5).toArray(), 0, [1,1,1], new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), D.normalize()));
    }
    tube(c, pts, r, n = 24, r2) {
      const cv = new THREE.CatmullRomCurve3(pts.map(V)), g = new THREE.TubeGeometry(cv, n, 1, r<.05 ? 6 : 10), p = g.attributes.position, u = g.attributes.uv, o = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { const t = u.getX(i); cv.getPointAt(t, o); const k = r + ((r2 ?? r) - r) * t; p.setXYZ(i, o.x + (p.getX(i)-o.x)*k, o.y + (p.getY(i)-o.y)*k, o.z + (p.getZ(i)-o.z)*k); }
      g.computeVertexNormals(); this.add(g, c); const e = pts[pts.length-1], f = pts[0]; this.s(c, f, r); return this.s(c, e, r2 ?? r);
    }
    ext(c, pts, ep, pos, rot, sc) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); return this.add(new THREE.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), c, pos, rot, sc); }
    x2(f) { f(1); f(-1); return this; }
    geo() {
      let n = 0; for (const [g] of this.l) n += g.attributes.position.count;
      const P = new Float32Array(n*3), N = new Float32Array(n*3), C = new Float32Array(n*3); let o = 0;
      for (const [g, c] of this.l) { P.set(g.attributes.position.array, o*3); N.set(g.attributes.normal.array, o*3); for (let i = 0; i < g.attributes.position.count; i++) c.toArray(C, (o+i)*3); o += g.attributes.position.count; g.dispose(); }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P,3)); G.setAttribute('normal', new THREE.BufferAttribute(N,3)); G.setAttribute('color', new THREE.BufferAttribute(C,3)); return G;
    }
fin() { const g = fab && MATIERE.geo(fab.n+'_'+fab.i++), m = g ? new THREE.Mesh(g, MATIERE.mat('pate')) : new THREE.Mesh(this.geo(), MAT); m.castShadow = m.receiveShadow = true; return m; }
  }
  const NOIR = '#1c1b22', BLANC = '#ffffff';
  // yeux brillants, identiques pour toute la bande : c'est ce qui donne l'air de famille
  const yeux = (b, x, y, z, r, c = NOIR) => b.x2(s => { b.s(c, [s*x, y, z], [r, r*1.18, r*.7]); b.s(BLANC, [s*x + r*.32, y + r*.45, z + r*.58], r*.3); });
  const joues = (b, x, y, z, c = '#ff9c94') => b.x2(s => b.s(c, [s*x, y, z], [.055, .036, .02], [0, s*.5, 0]));
  const sourire = (b, y, z, w = .06, c = '#5a2b2b') => b.t(c, [0, y, z], w, .011, [0, 0, Math.PI], Math.PI);

  const X = [Math.PI/2,0,0];
  // Véhicules : tournés vers +z. Les pièces mobiles sont séparées.
  const VEH = {
    avion() { const g = new THREE.Group(), b = new B(), r='#f0402f', w='#fff6e4', y='#ffc62f';
      b.s(r,[0,0,0],[.27,.28,.72]).s(r,[0,.03,-.52],[.13,.14,.4]).s(w,[0,0,.46],[.262,.268,.3]).c(y,[0,0,.72],.13,.18,.12,[Math.PI/2,0,0]).s('#41424e',[0,0,.8],[.06,.06,.07]);
      b.s(r,[0,-.05,.16],[1.12,.055,.25]).s(w,[0,.42,.16],[1.0,.05,.22]); b.x2(s=>{b.cap(w,[s*.6,-.02,.16],[s*.6,.4,.16],.024).cap(w,[s*.24,.12,.16],[s*.24,.4,.16],.02).s(y,[s*1.0,-.045,.16],[.13,.06,.2]).s(r,[s*.88,.42,.16],[.13,.056,.18]); b.cap('#41424e',[s*.16,-.2,.24],[s*.24,-.38,.24],.024).c('#33343e',[s*.26,-.4,.24],.11,.11,.075,[0,0,Math.PI/2]).c(y,[s*.265,-.4,.24],.05,.05,.085,[0,0,Math.PI/2]);});
      b.s(w,[0,.04,-.82],[.42,.035,.14]).s(y,[0,.24,-.84],[.035,.24,.14],[-.3,0,0]); // empennage
      b.s('#ffd9b8',[0,.31,-.1],[.14,.15,.14]).s('#8a5128',[0,.37,-.13],[.15,.12,.145]).x2(s=>{b.s('#41424e',[s*.055,.33,.015],[.052,.048,.03]).s('#bfe9ff',[s*.055,.33,.034],[.038,.034,.02]);}); b.t('#8a5128',[0,.3,-.1],.142,.02,[0,0,0]); b.s('#8fd6ff',[0,.22,.14],[.15,.12,.035],[-.35,0,0]); b.tube('#ffc62f',[[0,.2,-.18],[.05,.24,-.4],[-.02,.3,-.62]],.045,10,.03);
      g.add(b.fin()); const h = new B().s(w,[0,.24,0],[.045,.25,.018]).s(w,[0,-.24,0],[.045,.25,.018]).fin(); h.position.z=.86; g.add(h); const d = new THREE.Mesh(new THREE.CircleGeometry(.46,28), new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.16,side:2,depthWrite:false})); d.position.z=.87; g.add(d);
      g.userData.anime = t => { h.rotation.z = t*26; }; return g; },
    fusee() { const g = new THREE.Group(), i = new THREE.Group(), b = new B(), r='#f0402f', w='#fbfbff';
      b.add(new THREE.LatheGeometry([[0,-.7],[.2,-.7],[.29,-.4],[.32,0],[.27,.42],[.17,.72]].map(p=>new THREE.Vector2(...p)),26),w,[0,0,0]); b.add(new THREE.LatheGeometry([[.178,.7],[.1,.92],[.0,1.05]].map(p=>new THREE.Vector2(...p)),26),r); b.c(r,[0,-.42,0],.292,.285,.09).c('#41424e',[0,-.76,0],.13,.2,.14);
      b.x2(s=>{b.t('#ffc62f',[0,.2,s*.285],.125,.032).s('#7fd4ff',[0,.2,s*.26],[.12,.12,.05]);}); b.s('#ffd9b8',[0,.18,.275],[.075,.08,.04]).s('#8a5128',[0,.235,.27],[.08,.045,.045]).x2(s=>b.s(NOIR,[s*.03,.185,.312],[.012,.015,.01]));
      for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;b.add(new THREE.ExtrudeGeometry(new THREE.Shape([[.2,-.2],[.56,-.62],[.56,-.88],[.2,-.62]].map(p=>new THREE.Vector2(...p))),{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),r,[0,0,0],[0,a,0]);}
      i.add(b.fin()); const f = new THREE.Mesh(new THREE.ConeGeometry(.17,.7,18), new THREE.MeshBasicMaterial({color:'#ffb52b'})), f2 = new THREE.Mesh(new THREE.ConeGeometry(.1,.45,14), new THREE.MeshBasicMaterial({color:'#fff4b8'})); f.rotation.x=f2.rotation.x=Math.PI; f.position.y=-1.15; f2.position.y=-1.03; i.add(f,f2); i.rotation.x=Math.PI/2; g.add(i);
      g.userData.anime = t => { const s=1+Math.sin(t*38)*.18; f.scale.set(1,s,1); f2.scale.set(1,1+Math.sin(t*51)*.2,1); i.rotation.y=Math.sin(t*1.4)*.25; }; return g; },
    ptero() { const g = new THREE.Group(), b = new B(), c='#3fb0a4', v='#d8f3d2', o='#ff8a3c';
      b.s(c,[0,0,0],[.2,.19,.42]).s(v,[0,-.06,.02],[.15,.15,.34]).tube(c,[[0,.06,.3],[0,.18,.46],[0,.22,.6]],.11,10,.1).s(c,[0,.25,.64],[.14,.13,.16]); b.tube(o,[[0,.23,.72],[0,.2,.94],[0,.17,1.16]],.075,10,.018).tube(o,[[0,.32,.58],[0,.46,.36],[0,.54,.12]],.075,10,.02); yeux(b,.1,.29,.72,.036); b.x2(s=>{b.cap(c,[s*.08,-.1,-.28],[s*.1,-.16,-.55],.035).s(o,[s*.1,-.17,-.6],[.05,.02,.07]);}); b.s(c,[0,0,-.45],[.05,.04,.12]);
      b.s('#ffd9b8',[0,.36,.02],[.12,.13,.12]).s('#8a5128',[0,.41,0],[.13,.1,.125]).s('#f0402f',[0,.2,0],[.11,.1,.1]).x2(s=>b.s('#41424e',[s*.045,.37,.115],[.043,.04,.025]).s('#bfe9ff',[s*.045,.37,.13],[.031,.028,.018])); g.add(b.fin());
      const ailes=[1,-1].map(s=>{const w=new B(); const sh=[[0,.28],[.5,.34],[1.15,.1],[.95,-.02],[.8,-.2],[.55,-.16],[.4,-.34],[.18,-.22],[0,-.3]].map(p=>[p[0]*s,p[1]]); if(s<0)sh.reverse(); w.ext('#57c9b6',sh,.012,[0,0,0],[Math.PI/2,0,0]); w.l[0][0].scale(1,1,1); w.cap(c,[0,0,.28],[s*.5,.0,.34],.04).cap(c,[s*.5,0,.34],[s*1.15,0,.1],.03).s(o,[s*.5,.02,.38],.04); const m=w.fin(); m.position.set(s*.12,.06,0); g.add(m); return m;});
      g.userData.anime = t => { const a=Math.sin(t*7)*.5+.1; ailes[0].rotation.z=a; ailes[1].rotation.z=-a; g.children[0].position.y=-Math.sin(t*7)*.05; }; return g; },
  };
  Object.assign(VEH, {
    helico() { const g = new THREE.Group(), b = new B(), r='#2f86d0', y='#ffc62f', n='#41424e'; b.s(r,[0,0,.05],[.36,.36,.5]).s('#bfe9ff',[0,.06,.28],[.31,.28,.32]).cap(r,[0,.08,-.35],[0,.16,-1.05],.075).s(y,[0,.3,-1.08],[.04,.24,.12],[-.4,0,0]).s(y,[0,.14,-1.0],[.26,.03,.09]).c(n,[0,.42,0],.04,.05,.16).s(y,[0,-.05,-.12],[.375,.07,.4]);
      b.x2(s => { b.cap(n,[s*.27,-.46,-.42],[s*.27,-.46,.42],.032).cap(n,[s*.2,-.25,-.18],[s*.27,-.46,-.2],.022).cap(n,[s*.2,-.25,.2],[s*.27,-.46,.22],.022); }); g.add(b.fin()); const p = new B().b(n,[0,0,0],[1.9,.02,.12]).b(n,[0,0,0],[.12,.02,1.9]).s(y,[0,.02,0],.07).fin(); p.position.y=.52; g.add(p); const q = new B().b(n,[0,0,0],[.02,.44,.05]).b(n,[0,0,0],[.02,.05,.44]).fin(); q.position.set(.07,.2,-1.08); g.add(q);
      g.userData.anime = t => { p.rotation.y = t*22; q.rotation.x = t*30; }; return g; },
    soucoupe() { const g = new THREE.Group(), i = new THREE.Group(), b = new B(), c='#c9d3e2', v='#7be07a'; b.s(c,[0,0,0],[.85,.17,.85]).s('#8f9bb5',[0,-.09,0],[.5,.14,.5]).t('#8a63f5',[0,.01,0],.83,.05,X).s('#ffe27a',[0,-.2,0],[.24,.06,.24]); for (let k=0;k<10;k++) { const a=k/10*6.283; b.s(['#ff5d73','#ffd23c','#4fd0ff'][k%3],[Math.cos(a)*.66,.11,Math.sin(a)*.66],.07); } i.add(b.fin()); g.add(i);
      const e = new B().s(v,[0,.31,0],[.2,.21,.18]); e.x2(s => e.cap(v,[s*.07,.47,0],[s*.13,.62,0],.018).s('#ffd23c',[s*.13,.64,0],.04)); yeux(e,.075,.34,.155,.045); sourire(e,.25,.17,.05); g.add(e.fin()); const d = new THREE.Mesh(new THREE.SphereGeometry(.42,24,14,0,Math.PI*2,0,Math.PI/2), new THREE.MeshStandardMaterial({ color:'#d6f4ff', transparent:true, opacity:.28, roughness:.05, depthWrite:false })); d.position.y=.1; d.scale.y=1.45; g.add(d);
      g.userData.anime = t => { i.rotation.y = t*2.4; }; return g; },
    dragon() { const g = new THREE.Group(), b = new B(), c='#e2473f', v='#ffd98a', o='#ff9f1c'; b.s(c,[0,0,0],[.24,.23,.46]).s(v,[0,-.07,.03],[.18,.18,.38]).tube(c,[[0,.06,.32],[0,.24,.52],[0,.34,.7]],.13,12,.11).s(c,[0,.38,.78],[.17,.16,.18]).s(c,[0,.32,.95],[.12,.09,.13]).tube(c,[[0,0,-.38],[0,-.04,-.75],[.08,.06,-1.1],[0,.18,-1.35]],.15,18,.03).k(o,[0,.22,-1.42],.1,.18,[-1,0,0],4); yeux(b,.115,.43,.88,.042);
      b.x2(s => { b.s('#5a2020',[s*.045,.36,1.06],.016).k('#fff1cf',[s*.09,.56,.7],.035,.17,[-.5,0,-s*.2]).cap(c,[s*.14,-.14,.2],[s*.16,-.27,.3],.05).cap(c,[s*.14,-.14,-.22],[s*.17,-.28,-.3],.055); }); [[.27,.5],[.26,.12],[.24,-.15],[.16,-.42],[.1,-.72]].forEach(([y,z]) => b.k(o,[0,y,z],.06,.15,[-.4,0,0],5)); b.s('#ffd9b8',[0,.4,-.02],[.12,.13,.12]).s('#8a5128',[0,.45,-.04],[.13,.1,.125]).s('#2f86d0',[0,.25,-.02],[.11,.1,.1]).x2(s => b.s('#41424e',[s*.045,.41,.075],[.043,.04,.025])); g.add(b.fin());
      const ailes = [1,-1].map(s => { const w = new B(), sh = [[0,.26],[.45,.42],[1.1,.22],[.98,-.02],[.78,-.12],[.62,-.02],[.45,-.22],[.25,-.08],[0,-.26]].map(p => [p[0]*s,p[1]]); if (s<0) sh.reverse(); w.ext(o,sh,.012,[0,0,0],X).cap(c,[0,0,.26],[s*.45,0,.42],.04).cap(c,[s*.45,0,.42],[s*1.1,0,.22],.03).cap(c,[s*.45,0,.42],[s*.62,0,-.02],.02).cap(c,[s*.45,0,.42],[s*.3,0,-.06],.02); const m = w.fin(); m.position.set(s*.16,.08,0); g.add(m); return m; });
      const f = new THREE.Mesh(new THREE.ConeGeometry(.11,.5,14), new THREE.MeshBasicMaterial({ color:'#ffb52b', transparent:true, opacity:.9 })); f.rotation.x = -Math.PI/2; f.position.set(0,.31,1.3); g.add(f);
      g.userData.anime = t => { const a = Math.sin(t*6)*.5+.12; ailes[0].rotation.z = a; ailes[1].rotation.z = -a; const k = Math.max(0,Math.sin(t*1.3)-.35); f.visible = k>0; f.scale.setScalar(.01+k*1.5); }; return g; },
  });
  const oeuf = () => { const g = new THREE.LatheGeometry([...Array(141)].map((_,i)=>{const a=i/140*Math.PI; return new THREE.Vector2(Math.sin(a)*.36*(1-.16*Math.cos(Math.PI-a)), .48-Math.cos(a)*.48);}),220), p = g.attributes.position, co = new Float32Array(p.count*3), x = new THREE.Color('#fff1cf'), y = new THREE.Color('#ee7f63'), z = new THREE.Color(), T = [[.25,.6,.24,.1],[-.17,.33,.3,.11],[-.03,.76,.27,.085],[-.31,.62,.1,.08],[.17,.24,.24,.085],[.03,.5,.36,.055],[-.3,.2,.02,.09],[.3,.36,.05,.07],[.12,.9,.05,.06]]; for (let i=0;i<p.count;i++) { let k = 0; for (const [a,b,c,r] of T) { const d = Math.hypot(p.getX(i)-a,(p.getY(i)-b)*.9,p.getZ(i)-c); k = Math.max(k, Math.min(1,Math.max(0,(r-d)/.006))); } z.copy(x).lerp(y,k); co.set([z.r,z.g,z.b],i*3); } g.setAttribute('color', new THREE.BufferAttribute(co,3)); const m = new THREE.Mesh(g, MAT); m.castShadow = m.receiveShadow = true; const o = new THREE.Group(); o.add(m); return o; };
  return { MAT, B, yeux, joues, sourire, vehicule: k => { fab = { n:'v_'+k, i:0 }; try { return VEH[k](); } finally { fab = null; } }, oeuf };
})();

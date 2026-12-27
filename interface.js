// Habillage : écran de chargement, titre en relief, volet de nuages, étoiles et personnages animés dans l'interface.
const DECOR = (() => {
  const $ = s => document.querySelector(s), IM = window.IMG, sobre = matchMedia('(prefers-reduced-motion:reduce)').matches, vite = () => window.VITESSE || sobre;
  const suite = g => () => (g = (g*16807) % 2147483647) / 2147483647;
  document.documentElement.style.setProperty('--etoile', `url(${IM.etoile})`);
  const image = (src, cl = '') => { const i = new Image(); i.src = src; i.alt = ''; i.className = cl; i.draggable = false; return i; };

  // une rangée de nuages : `y` en % de la hauteur, `t` largeur en vmax
  function rangee(e, g, y, t, cl, bas) { const r = suite(g), n = Math.ceil(100/(t*.58))+3; for (let i=0;i<n;i++) { const m = image(IM.nuages[Math.floor(r()*3)], cl); m.style.cssText = `width:${t*(.85+r()*.4)}vmax;left:${(i-1)*t*.56+r()*3}vmax;${bas ? 'bottom' : 'top'}:${y+r()*7}%`; e.append(m); } }
  function dessine() {
    const v = $('#volet'); v.replaceChildren(); for (const c of ['haut','bas']) { const d = document.createElement('div'); d.className = c; rangee(d, c==='haut' ? 31 : 12, 2, 46, 'n2', c==='haut'); const f = document.createElement('i'); d.append(f); rangee(d, c==='haut' ? 57 : 19, 17, 40, '', c==='haut'); v.append(d); }
    { const s = $('#cadeau .semis'), q = suite(17); s.replaceChildren(); for (let i=0;i<16;i++) { const m = image(IM.etoile); m.style.cssText = `left:${([3,80,17,91][i%4]+q()*5).toFixed(1)}%;--d:${(-i*15/16).toFixed(1)}s;--t:15s;width:${(5+q()*5).toFixed(1)}vmin`; s.append(m); } }
    for (const e of document.querySelectorAll('.nuage-socle')) e.replaceChildren(image(IM.nuages[0]));
    { const c = $('#charge'); if (c && !c.querySelector('.bancs')) { const d = document.createElement('div'); d.className = 'bancs'; rangee(d, 41, 8, 44, 'n2', true); rangee(d, 23, -10, 38, '', true); c.prepend(d); } }
    $('#b-album').prepend(image(IM.album)); $('#b-explorer').prepend(image(IM.boussole));
  }
  // le titre : un socle, puis chaque lettre qui tombe dessus et rebondit
  function logo(el, langue, texte) { const L = window.LOGO[langue]; el.setAttribute('aria-label', texte); const b = document.createElement('span'); b.className = 'relief'; b.style.setProperty('--r', L.r); b.append(image(L.base,'socle')); L.l.forEach(([src,x,y,w,h],i) => { const m = image(src); m.style.cssText = `left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%;--i:${i}`; b.append(m); }); el.replaceChildren(b); }

  // petites étoiles qui jaillissent sous le doigt
  function etincelles(x, y, n = 7, force = 1) { if (vite() || document.hidden) return; for (let i=0;i<n;i++) { const m = image(IM.etoile,'etincelle'), a = i/n*Math.PI*2+Math.random()*.7, d = (46+Math.random()*44)*force, t = (12+Math.random()*13)*Math.sqrt(force); m.style.cssText = `left:${x-t/2}px;top:${y-t/2}px;width:${t}px`; document.body.append(m); m.animate([{ transform:'scale(.2)', opacity:1 }, { transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-14}px) scale(1) rotate(${a*60}deg)`, opacity:1, offset:.55 }, { transform:`translate(${Math.cos(a)*d*1.15}px,${Math.sin(a)*d+34}px) scale(.1) rotate(${a*120}deg)`, opacity:0 }], { duration:520+Math.random()*260, easing:'cubic-bezier(.15,.8,.4,1)' }).onfinish = () => m.remove(); } }
  // une image s'envole d'un endroit à un autre de l'écran, en cloche
  function envole(src, de, vers, fini) { const a = de?.getBoundingClientRect(), b = vers?.getBoundingClientRect(); if (vite() || !a?.width || !b?.width) return fini?.(); const m = image(src,'envol'), t = Math.min(a.width,a.height); m.style.cssText = `left:${a.left+a.width/2-t/2}px;top:${a.top+a.height/2-t/2}px;width:${t}px;height:${t}px`; document.body.append(m); const dx = b.left+b.width/2-a.left-a.width/2, dy = b.top+b.height/2-a.top-a.height/2, k = b.width*.86/t; m.animate([{ transform:'none' }, { transform:`translate(${dx*.35}px,${dy*.35-60}px) scale(${.6+k*.4}) rotate(-10deg)`, offset:.45 }, { transform:`translate(${dx}px,${dy}px) scale(${k})` }], { duration:760, easing:'cubic-bezier(.45,.05,.35,1)' }).onfinish = () => { m.remove(); etincelles(b.left+b.width/2, b.top+b.height/2, 8, .8); fini?.(); }; }

  return { dessine, logo, etincelles, envole, image };
})();

// Un personnage en 3D, vivant, dans un cadre de l'interface (bulle, cadeau). L'image préparée reste dessous si la 3D ne suit pas.
const SCENETTE = (() => {
  let R, s, cam, cv, el = null, m = null, bouche, t0 = 0, avant = 0, joie = 0, secoue = 0, tourne = 0, nb = 0, somme = 0, panne = false, taille = 0; const rad = Math.PI/180;
  function init() { cv = document.createElement('canvas'); cv.className = 'vie'; R = new THREE.WebGLRenderer({ canvas:cv, antialias:true, alpha:true, powerPreference:'low-power', preserveDrawingBuffer:!!window.ESSAI }); R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.05; s = new THREE.Scene(); s.environment = MATIERE.ambiance(R); s.environmentIntensity = .72; const l = new THREE.DirectionalLight('#fff0d6',2.5); l.position.set(-3,5,5); const c = new THREE.DirectionalLight('#9fd4ff',.9); c.position.set(3,2,-4); s.add(l, c, new THREE.HemisphereLight('#cfeaff','#f0cfa0',.45)); cam = new THREE.PerspectiveCamera(24,1,.1,60); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); panne = true; retire(); });
    bouche = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(1,20,14), new THREE.MeshStandardMaterial({ color:'#6d1626', roughness:.6 })), g = new THREE.Mesh(new THREE.SphereGeometry(.62,16,10), new THREE.MeshStandardMaterial({ color:'#ff7f93', roughness:.5 })); g.position.set(0,-.5,.45); g.scale.set(1,.55,.7); bouche.add(b,g); }
  const cleDe = k => { if (k==='oeuf') return 'oeuf'; if (k.startsWith('d_')) return 'a_'+DINOS[k.slice(2)].id; const p = PAYS.find(p => p.id===k), m = LIEUX.find(p => p.id===k); return m ? m.forme : p ? 'a_'+(p.leger ? k : p.animal) : 'v_'+k; };
  function retire() { if (el) { el.classList.remove('vif'); el = null; } if (m) { s.remove(m); m.skeleton?.dispose?.(); m = null; } if (cv?.parentNode) cv.remove(); }
  function montre(cadre, k, { plan = 0, ry = -.3 } = {}) {
    retire(); if (panne || !k || (MONDE.lent >= 2 && !window.ESSAI) || window.VITESSE > 3) return; try { if (!R) init(); } catch { panne = true; return; }
    const c = cleDe(k); m = c==='oeuf' ? MODELES.oeuf() : c[0]==='v' ? MODELES.vehicule(k) : MATIERE.vivant(c); if (!m) return; m.traverse(o => o.castShadow = o.receiveShadow = false); tourne = ry; m.rotation.set(c[0]==='v' ? .18 : 0, ry, 0); m.position.set(0,0,0); s.add(m); m.updateMatrixWorld(true); m.skeleton?.update();
    const b = new THREE.Box3().setFromObject(m, true), e = b.getSize(new THREE.Vector3()), o = b.getCenter(new THREE.Vector3()), os = m.geometry?.userData.os, w = m.userData.os; let d = Math.max(e.x,e.y)*.56/Math.tan(12*rad)+e.z*.5;
    if (plan && w?.tete) { const y = w.tete.getWorldPosition(new THREE.Vector3()), z = w.yeux.getWorldPosition(new THREE.Vector3()), h = b.max.y-z.y; const demi = Math.max(.3, Math.min(e.y*.56, Math.max(h*1.18, e.y*.33))); o.set(o.x*.35+z.x*.65, z.y+h*.1-demi*.12, z.z*.5); d = demi/Math.tan(12*rad)+Math.max(.3,b.max.z-o.z); }
    cam.position.set(o.x, o.y+d*(plan ? .06 : .14), o.z+d); cam.lookAt(o); if (os?.bouche && w?.tete) { const p = os.bouche, q = os.tete; bouche.position.set(p[0]-q[0], p[1]-q[1], p[2]-q[2]); w.tete.add(bouche); bouche.visible = true; bouche.userData.e = os.oe ? Math.max(.03, Math.min(.075, Math.abs(os.oe[1]-p[1])*.3)) : .05; } else bouche.visible = false;
    joie = plan ? .7 : 1.2; secoue = 0; el = cadre; taille = 0; t0 = performance.now(); el.append(cv); }
  function image(ms) {
    requestAnimationFrame(image); if (!el || !m || document.hidden || ms-avant < 30) return; const dt = Math.min(.1,(ms-avant)/1000); avant = ms; if (!el.isConnected || !el.offsetWidth) return;
    const n = Math.round(el.offsetWidth*Math.min(devicePixelRatio,2)); if (n!==taille) { taille = n; R.setSize(n,n,false); }
    const t = ms/1000, v = SON.parle ? SON.niveau?.() ?? .3+.3*Math.sin(t*17) : 0; joie = Math.max(0,joie-dt); secoue = Math.max(0,secoue-dt);
    MATIERE.anime(m, t, { parle:SON.parle ? .4+v : 0, joie:Math.min(1,joie*2), regard:0 }); if (m.userData.anime) m.userData.anime(t,dt); const e = bouche.userData.e||.05; bouche.scale.set(e*(1-.25*v), Math.max(.0001,e*1.25*Math.min(1,v*1.25)), e*.7); m.rotation.y = tourne+Math.sin(t*.6)*.1+(m.userData.os ? 0 : Math.sin(t*.8)*.22); m.rotation.z = secoue ? Math.sin(t*38)*.16*secoue*2 : 0; m.position.y = m.userData.os || !m.userData.anime ? Math.abs(Math.sin(joie*8))*.12*Math.min(1,joie*2) : Math.sin(t*1.7)*.05;
    const a = performance.now(); R.render(s,cam); el.classList.add('vif'); somme += performance.now()-a; if (++nb===40) { if (somme/40 > 22 && !window.ESSAI) { panne = true; retire(); } nb = somme = 0; } }
  requestAnimationFrame(image);
  return { montre, retire, joie: () => joie = 1.1, secoue: () => secoue = .5, get panne() { return panne; }, _: () => ({ m, bouche, cam }) };
})();

// ---------- Chargement ----------
(() => {
  const $ = s => document.querySelector(s); let langue = 'fr'; try { langue = JSON.parse(localStorage.getItem('petit-pilote'))?.lang==='en' ? 'en' : 'fr'; } catch {}
  DECOR.logo($('#charge h1'), langue, document.title); DECOR.dessine(); document.body.classList.add('pret');
  const V = '?v=8', L = [['three',8],['textes',1],['pays2',1],['portraits',12],['carte',7],['cote',3],['drapeaux',4],['mers',1],['formes',33],['matiere',1],['modeles',1],['monde',1],['sons',4],['son',1],['jeu',1]], tot = L.reduce((a,x) => a+x[1],0); let fait = 0;
  window.avance = x => { $('#jauge').style.width = x+'%'; $('.avion-c').style.left = x+'%'; };
  const un = ([n,p], essai = 0) => { const s = document.createElement('script'); s.async = false; s.src = n+'.js'+V; s.onload = () => { fait += p; if (n==='portraits') { const a = $('.avion-c'); a.replaceChildren(DECOR.image(PORTRAITS.avion)); a.classList.add('la'); } window.avance(6+fait/tot*64); }; s.onerror = () => { $('#charge p').hidden = false; }; document.body.append(s); };
  window.avance(4); L.forEach(x => un(x));
})();

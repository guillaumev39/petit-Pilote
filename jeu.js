// Le déroulé : une journée = 4 missions, puis dodo.
(() => {
  const $ = s => document.querySelector(s), M = MONDE, JOUR = 864e5, CLE = 'petit-pilote';
  const hop = (a) => a[Math.floor(Math.random()*a.length)], I = id => infoPays(PAYS.find(p => p.id===id), E.lang);

  // ---------- Sauvegarde ----------
  const neuf = () => ({ v:1, raz:0, maj:0, lang:'fr', musique:true, jours:0, veh:'avion', vehs:['avion'], dinos:[], fini:false, recents:[], pays:{} });
  let E = neuf();
  try { const s = JSON.parse(localStorage.getItem(CLE)); if (s?.v===1) E = Object.assign(neuf(), s); } catch {}
  if (!E.pays) E.pays = {}; if (!['fr','en'].includes(E.lang)) E.lang = 'fr'; if (!['avion','fusee','ptero','helico','soucoupe','dragon'].includes(E.veh)) E.veh = 'avion';
  const fiche = id => E.pays[id] || (E.pays[id] = { n:0, ok:0, ko:0, due:0, serie:0, vu:0 });
  const connus = () => PAYS.filter(p => E.pays[p.id]?.n > 0), niveau = id => E.pays[id]?.n || 0;
  function sauve() { E.maj = Date.now(); try { localStorage.setItem(CLE, JSON.stringify(E)); } catch {} }

  // ---------- Fil du jeu : quitter abandonne simplement la partie en cours ----------
  let jeton = 0, mode = '', attente = null, question = null;
  const G = p => { const j = jeton; return new Promise(r => Promise.resolve(p).then(v => { if (j===jeton) r(v); })); };
  const pause = ms => G(new Promise(r => setTimeout(r, ms)));
  const dire = (...a) => SON.dire(...a);
  const parle = (id, c) => [`p_${id}_${c}`, PAYS.find(p => p.id===id).ton], leger = id => PAYS.find(p => p.id===id).leger;
  const nomDit = id => leger(id) ? ['cest','n_'+id] : [parle(id,'nom')], ind1 = id => leger(id) ? ['r_'+M.pays[id].cont] : [parle(id,'ind1')];
  // attend un clic, ou renvoie null si l'enfant hésite depuis `ms`
  function clic(ms, limite = 1e15) { return G(new Promise(r => { const t0 = performance.now(); let h; const fin = v => { clearInterval(h); attente = null; r(v); }; attente = fin; const j = jeton; h = setInterval(() => { if (j!==jeton) return clearInterval(h); if (SON.parle || document.hidden) return; if (performance.now() - Math.max(t0, M.dernierGeste, SON.fini) > ms || (performance.now() > limite && performance.now()-M.dernierGeste > 700)) fin(null); }, 250); })); }
  M.surClic = e => { if (attente) attente(e); else if (mode==='arrive' && e.id===ici) bavarde(); };

  // ---------- Affichage ----------
  const montre = (...l) => { $('#choix').hidden = true; for (const s of ['accueil','hud','nuit','album','cadeau','parents']) $('#'+s).hidden = !l.includes(s); $('#maison').hidden = l.includes('accueil'); };
  let portraits = {}, ici = null, amiId = null;
  function ami(id, nom = true) { amiId = id; const a = $('#ami'); a.hidden = !id; if (!id) return; a.querySelector('img').src = portraits[id]; const b = a.querySelector('b'); b.replaceChildren(); if (nom) { const f = new Image(); f.src = DRAPEAUX[id]; f.alt = ''; b.append(f, I(id).court); } a.querySelector('em').textContent = ''; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; }
  SON.surPhrase = (k, t) => { for (const b of $('#choix').querySelectorAll('.pays')) b.classList.toggle('dit', k==='n_'+b.dataset.k); if (k==='cest') return; $('#ami em').textContent = k.startsWith('n_') ? (enDrapeau ? '' : SON.texte('cest')+' ')+(PAYS.some(p => 'n_'+p.id===k) ? I(k.slice(2)).nom : avecArticle(k.slice(2))) : t; };
  setInterval(() => $('#ami').classList.toggle('parle', SON.parle), 120);
  function titre(id) { const h = $('#titre'); h.hidden = !id; $('#hud').classList.toggle('arrive', !!id); h.replaceChildren(); if (!id) return; const f = new Image(); f.src = DRAPEAUX[id]; f.alt=''; h.append(f); const s = document.createElement('div'); [...I(id).court].forEach((c,i) => { const x = document.createElement('span'); x.textContent = c===' ' ? '\u00a0' : c; x.style.setProperty('--i', i); s.append(x); }); h.append(s); }
  let etiqP = null, etiqT = 0;
  function etiquette(txt, id, lon, lat, ms = 2800) { const e = $('#etiq'); e.replaceChildren(); if (DRAPEAUX[id]) { const f = new Image(); f.src = DRAPEAUX[id]; f.alt=''; e.append(f); } e.append(txt); etiqP = { lon, lat }; e.hidden = false; clearTimeout(etiqT); etiqT = setTimeout(() => { e.hidden = true; etiqP = null; }, ms); }
  M.surImage = () => { if (!etiqP) return; const p = M.ecran(etiqP.lon, etiqP.lat, .35), e = $('#etiq'), w = e.offsetWidth/2+8; e.style.visibility = p.face ? '' : 'hidden'; e.style.transform = `translate(${Math.max(w,Math.min(innerWidth-w,p.x))}px,${Math.max(70,p.y)}px) translate(-50%,calc(-100% - 14px))`; };
  const fleches = oui => { $('#gauche').hidden = $('#droite').hidden = !oui; M.libre = oui; if (!oui) M.tourne = 0; };
  let etapes = [], plan = [], enDrapeau = false, enVol = false;
  const VEHS = [[3,'fusee'],[12,'ptero'],[20,'helico'],[32,'soucoupe'],[46,'dragon']]; // pays trouvés → véhicule gagné
  const pirouette = () => { if (enVol && M.pirouette()) SON.fx('magie'); }; M.surTape = pirouette;
  function trajet(n) { const t = $('#trajet'); t.hidden = false; t.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.500"/><path class="t" d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.300 1.300M17.700 17.700 19 19M5 19l1.300-1.300M17.700 6.300 19 5"/></svg>'; for (let i=0;i<plan.length;i++) { const x = document.createElement('i'); if (i===n) x.className = 'ici'; if (etapes[i]) { x.className = 'fait'; const m = new Image(); m.src = portraits[etapes[i]]; m.alt=''; x.append(m); } t.append(x); } t.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/></svg>'); }
  const ARTICLES = {"le ": "ZW YE TM TG TL TJ SR SS SD LK X_Somaliland RW QA PY PA NE NI MZ EH ME MW LU LR LS LB LA KG KW X_Kosovo HN GY GT GH GA SV GL DK CR CG TD CV CM KH BI BF BW BT BJ BZ BD", "la ": "ZM GS SY SO SK SI SL RS RO PG KP NA MD MR MK LT LY LV JO JM PS HU GW GN GE GM PF NC GQ DO DM CZ HR CI CF MM BG BA BO BY", "l'": "UZ UY IM UG SZ MU IQ EE ER EC AZ AT AM AO AL AF AQ", "les ": "FK AE SB TF AX FJ FO KM BS HM", "the ": "AE FK IM SB GM TF AX DO FO KM CF BS"};
  const avecArticle = id => { const n = nomPays(id), en = E.lang==='en'; for (const a in ARTICLES) if ((a==='the ')===en && ARTICLES[a].split(' ').includes(id) && !n.toLowerCase().startsWith(a)) return a+n.replace(/^Î(?=les? )/,'î'); return n; };
  const nomPays = id => { const c = CARTE.find(x => x[0]===id), p = PAYS.find(x => x.id===id); return p ? I(id).court : E.lang==='en' ? c[4] : c[1]; };
  const ocean = (lo, la) => { if (la>66) return 'o_arc'; if (la<-60) return 'o_aus'; if (lo>-5.5&&lo<36.5&&la>30&&la<46) return lo>27&&la>40.3 || lo<0&&la>41.5 ? null : 'o_med'; if (lo>10&&lo<62&&la>36) return null; if (lo>=20&&lo<100&&la<31) return 'o_ind'; if (lo>=100&&lo<147&&la<(lo<130?-9:-30)) return 'o_ind'; if (lo>=20||lo<-100) return 'o_pac'; if (la>=17) return 'o_atl'; if (la>=8) return lo > -98+(17-la)/9*20 ? 'o_atl' : 'o_pac'; return lo>-70 ? 'o_atl' : 'o_pac'; };

  // ---------- Missions ----------
  const zoom = P => M.dBase*(mini(P.I) ? .5 : P.taille<.62 ? .72 : .88);
  const vueSur = (id, dLon = 0, ms) => { const p = PAYS.find(x => x.id===id), P = M.pays[id], z = zoom(P)/M.dBase; return M.loin({ lon:p.lon+dLon*z, lat:p.lat-p.lat*.3*z-(p.petit?1.5:0), d:zoom(P) }, ms); };
  const bravo = () => 'bravo'+(1+Math.floor(Math.random()*5));

  // Atterrissage, couleurs, anecdote, puis la flèche quand l'enfant est prêt
  async function atterrit(id, { neuf, seul } = {}) {
    const P = M.pays[id]; question = null; place(id); fleches(false); titre(null); $('#etiq').hidden = true; etiqP = null; attente = null; SON.fx('ding'); M.oteBallons(); if (!neuf) M.brille(P,false); if (!neuf) M.etat(P,1); ami(null); SON.mode(P.cont);
    SON.moteur(E.veh); enVol = true; if (connus().length <= 2) dire('pirouette'); await G(M.vol(P)); enVol = false; SON.moteur(null); const arr = M.pres(P);
    if (neuf) { await G(arr); ami(id,false); if (consigneCouleurs()) dire('couleurs'); SON.fx('magie'); await G(M.peint(P)); } else await G(arr);
    titre(id); SON.fx('fanfare'); M.confettis(P); M.saut(id, 2.4); if (!neuf) ami(id,false); ici = id; mode = 'arrive';
    await G(dire([bravo(), ...(seul ? ['seul'] : []), ...nomDit(id), ...(neuf && !leger(id) ? [parle(id,'arrive')] : [])]));
    $('#suite').hidden = false; dire(neuf && leger(id) ? [fait(id), fait(id)] : [fait(id)]); const j = jeton; const rappel = setTimeout(() => { if (j===jeton && !SON.parle) dire('suite'); }, 20000);
    await G(new Promise(r => suivant = r)); clearTimeout(rappel); $('#suite').hidden = true; suivant = null; mode = 'jeu'; ici = null; titre(null); ami(null); SON.tais();
  }
  // à l'arrivée dans un petit pays, les grands personnages des voisins se rangent
  const place = id => { const P = M.pays[id]; if (id==='CH') M.monts.visible = false; if (P.I.leger && P.taille < .6) for (const q of PAYS) if (q.id!==id && M.ecart(P.I,q) < 18) M.cache(M.pays[q.id], true); };
  const consigneCouleurs = () => connus().length <= 4;
  let suivant = null; const fait = id => { const N = PAYS.find(p => p.id===id).faits.length, f = fiche(id), n = f.fa = ((f.fa ?? (leger(id) ? 0 : -1))+1)%N; sauve(); return parle(id,'fait'+n); };
  const bavarde = () => { if (SON.parle) return; M.saut(ici,1.6); SON.fx('pop'); dire([fait(ici)]); };
  $('#suite').onclick = () => { SON.fx('clic'); suivant?.(); };

  // Mauvais pays : on ne gronde pas, on dit son nom. Se tromper apprend aussi.
  function rate(e, suite = 'cherche') { if (!e.id) { const o = ocean(e.lon,e.lat); SON.fx('plouf'); dire(o ? [o, suite] : [suite]); return; } const p = PAYS.find(x => x.id===e.id), lo = p ? p.lon : e.lon, la = p ? p.lat : e.lat; SON.fx('non'); M.eclaire(e.id); etiquette(nomPays(e.id), e.id, lo, la); dire(['cest','n_'+e.id, suite]); }

  function leurres(id) { // deux autres pays : assez loin pour être distincts, assez proches pour tenir sur la même face du globe
    const p = PAYS.find(x => x.id===id), l = PAYS.filter(x => x.id!==id && M.ecart(p,x) > 13); let m = 1e9, r = []; for (let i=0;i<l.length;i++) for (let j=i+1;j<l.length;j++) { const d = M.ecart(l[i],l[j]); if (d < 13) continue; const c = Math.max(d, M.ecart(p,l[i]), M.ecart(p,l[j])) + Math.random()*22 - 7*((niveau(l[i].id)>0)+(niveau(l[j].id)>0)); if (c < m) { m = c; r = [l[i].id, l[j].id]; } } return r; }
  const milieu = ids => { const v = M.dir(0,0).set(0,0,0); ids.forEach(i => v.add(M.dir(PAYS.find(p=>p.id===i).lon, PAYS.find(p=>p.id===i).lat))); return M.versLL(v); };

  // L'enfant cherche d'abord seul. L'aide vient s'il hésite, s'il se trompe deux fois, ou s'il clique sur l'ampoule :
  // le continent, puis un indice précis, puis trois ballons, puis le pays qui brille.
  const mini = p => p.petit || M.pays[p.id].ray*57.3 < 5;
  async function trouve(id, { consigne = false } = {}) {
    const P = M.pays[id], n0 = niveau(id), neuf = !n0, p = PAYS.find(x => x.id===id); let aide = 0, err = 0, loupe = false, ballons = false, mer = 0, limite = 0;
    // rien ne doit donner la réponse : le pays cherché redevient pâle, d'autres aussi, et ses voisins rangent leurs décors
    if (!neuf) { M.etat(P,0); for (const q of connus()) if (q.id!==id && Math.random()<.5) M.etat(M.pays[q.id],0); } for (const q of PAYS) if (M.ecart(p,q) < 16) M.cache(M.pays[q.id], true);
    ami(id); question = [neuf && !p.leger ? parle(id,'bonjour') : parle(id,'appel')]; SON.mode(P.cont);
    const c = (Math.random()<.5?-1:1)*(60+Math.random()*50); await G(M.loin({ lon:p.lon+c, lat:12 }, 1700)); fleches(true); $('#ampoule').hidden = false; dire([...question, ...(consigne ? ['tourne','ampoule'] : [])]);
    limite = performance.now()+60000; const aider = async () => { aide++; loupe = false; mer = 0; limite = performance.now()+45000;
      if (aide===1) { M.continent(P.cont); await G(M.loin({ lon:p.lon+14, lat:p.lat*.6 }, 1600)); dire(ind1(id)); }
      else if (aide===2) dire([parle(id,'ind2')]);
      else if (aide===3) { ballons = true; const l = [id, ...leurres(id)].sort(() => Math.random()-.5), m = milieu(l); await G(M.loin({ lon:m.lon-8, lat:m.lat*.85-9 }, 1500)); M.poseBallons(l); SON.fx('pop'); dire(['ballons']); }
      else { M.brille(P,true); await G(vueSur(id,0,1100)); dire(['regarde']); } };
    for (;;) { const e = await clic(aide ? 14000 : 20000, limite); if (e && (e.id===id || e.sol===id)) break; if (!e || e.aide) { if (e) SON.fx('magie'); await aider(); continue; }
      const pt = e.lon===undefined ? PAYS.find(x => x.id===e.id) : e;
      // tout petit pays : si le clic tombe juste à côté, on approche la caméra au lieu de compter une erreur
      if (!loupe && !ballons && !e.ballon && mini(p) && pt && M.ecart(p,pt) < 9 && M.vue.d > M.dBase*.62) { loupe = true; SON.fx('pop'); dire(['presque']); await G(M.loin({ lon:(p.lon+pt.lon)/2, lat:(p.lat+pt.lat)/2, d:M.dBase*.5 }, 1200)); continue; }
      if (!e.id) { rate(e); if (++mer===4) { await G(attendVoix()); await aider(); } continue; } err++; if (e.ballon) M.oteBallon(e.id); rate(e); if (err%2===0) { await G(attendVoix()); await aider(); } }
    $('#ampoule').hidden = true; const f = fiche(id), seul = !aide && err<=1, bon = aide<=2 && err<=2; f.vu = Date.now(); let oeuf = false;
    if (seul) { f.ok++; f.serie = neuf ? 2 : f.serie+1; f.n = 3; f.due = Date.now()+JOUR*Math.min(21, 2**f.serie)-JOUR/3; oeuf = DINOS[id] && !E.dinos.includes(id); }
    else if (bon) { f.ok++; f.n = Math.max(2, Math.min(f.n,3)); f.due = Date.now()+JOUR*.6; } else { f.ko++; f.serie = 0; f.n = n0>2 ? 2 : Math.max(1,n0); f.due = Date.now()+JOUR*.4; }
    f.best = Math.max(f.best||0, n0, f.n); if (neuf) E.recents = [...(E.recents||[]), seul ? 1 : bon ? .4 : 0].slice(-8);
    sauve(); for (const q of PAYS) if (q.id!==id) M.etat(M.pays[q.id], niveau(q.id)>0 ? 1 : 0, true); await atterrit(id, { neuf, seul }); if (oeuf) { E.dinos.push(id); sauve(); await cadeau('d_'+id); }
  }
  // Choisir : deux pays à découvrir, l'enfant décide
  function cartes(l, cl, src) { const c = $('#choix'), z = c.firstElementChild; z.replaceChildren(); l.forEach((k,i) => { const b = document.createElement('button'), m = new Image(); b.className = cl; b.style.setProperty('--i',i); m.src = src(k); m.alt = I(k).court; b.append(m); b.dataset.k = k; z.append(b); }); c.hidden = false; return [...z.children]; }
  async function choisit(ids) { ami(hop(connus()).id,false); await G(M.loin({ lat:14 }, 900)); question = ['choix', ...ids.map(k => 'n_'+k)]; const l = cartes(ids, 'pays', k => portraits[k]); dire(question); SON.fx('pop'); const fin = rappelle(12000, () => dire(question)), id = await G(new Promise(r => l.forEach(b => b.onclick = () => r(b.dataset.k)))); fin(); SON.fx('pop'); ami(null); $('#choix').hidden = true; return id; }
  // Drapeaux : deux, puis trois drapeaux de pays déjà trouvés ; les sosies attendent qu'il soit à l'aise
  const SOSIES = 'AU NZ GB,IE IT MX,FR NL RU,ID SG PL,SE NO FI IS,SN ML,CO VE,TN TR,PK DZ,MY US CL,DE BE'.split(',').map(x => x.split(' ')), sosie = (a,b) => SOSIES.some(l => l.includes(a) && l.includes(b));
  async function drapeau(id) {
    fleches(false); await G(vueSur(id, 6, 1500)); enDrapeau = true; ami(id,false); const dr = fiche(id).dr||0, autres = connus().filter(p => p.id!==id && (dr>=2 || !sosie(id,p.id))).sort(() => Math.random()-.5).slice(0, dr ? 2 : 1).map(p => p.id); const l = cartes([id,...autres].sort(() => Math.random()-.5), 'drap', k => DRAPEAUX[k]); question = ['drapeau','n_'+id]; dire(question); let err = 0, rappels = 0; const f = fiche(id), j = jeton, h = setInterval(() => { if (j!==jeton) return clearInterval(h); if (SON.parle || document.hidden || performance.now()-Math.max(M.dernierGeste,SON.fini) < 12000) return; dire(question); if (++rappels>=2) { err++; const b = l.find(x => x.dataset.k===id); b.classList.remove('indice'); void b.offsetWidth; b.classList.add('indice'); } }, 500);
    await G(new Promise(ok => l.forEach(b => b.onclick = () => { if (b.dataset.k===id) { b.className = 'drap juste'; l.forEach(x => x.onclick = null); ok(); } else { err++; b.className = 'drap faux'; SON.fx('non'); enDrapeau = false; dire(['cest','n_'+b.dataset.k]).then(x => { if (x) { enDrapeau = true; dire(['cherche','n_'+id]); } }); } })));
    clearInterval(h); f.dr = (f.dr||0)+(err ? 0 : 1); f.vu = Date.now(); sauve(); enDrapeau = false; question = null; SON.fx('fanfare'); M.confettis(M.pays[id]); M.saut(id,1.8); await G(dire(['bondrapeau', ...nomDit(id)])); $('#choix').hidden = true; ami(null);
  }
  const rappelle = (ms, f) => { const j = jeton, h = setInterval(() => { if (j!==jeton) return clearInterval(h); if (!SON.parle && !document.hidden && performance.now()-Math.max(M.dernierGeste,SON.fini) > ms) f(); }, 400); return () => clearInterval(h); };
  const attendVoix = async () => { while (SON.parle) await pause(150); await pause(200); };

  async function puzzle(id) {
    const P = M.pays[id], n0 = niveau(id), p = PAYS.find(x => x.id===id), seul = n0>=2, petit = mini(p), tol0 = petit ? 3.5 : Math.max(seul?6:8, P.ray*57*.5); ami(id); SON.mode(P.cont);
    await G(M.loin(petit ? { lon:p.lon-4, lat:p.lat-1, d:zoom(P) } : { lon:p.lon+(p.lon<-60?18:-16)*(P.taille<.62?.6:1), lat:p.lat*(P.taille<.62?.75:.55), d:zoom(P) }, 1700)); fleches(true); const e1 = M.ecran(p.lon,p.lat-1.5), e2 = M.ecran(p.lon,p.lat+1.5), tol = Math.max(tol0, Math.min(9, 48*3/Math.max(1,Math.hypot(e1.x-e2.x,e1.y-e2.y))));
    const cote = p.lon<-60 ? 1 : -1; SON.fx('pop'); M.debutPiece(P, petit ? { lon:p.lon-(p.petit?11:12/Math.cos(p.lat/57.3)), lat:p.lat-5 } : P.taille<.62 ? { lon:p.lon+cote*21, lat:p.lat*.75-6 } : { lon:p.lon+cote*38, lat: Math.max(-42, Math.min(46, p.lat*.4-9)) }, !seul); question = [parle(id,'puzzle'), seul ? 'depose_seul' : 'depose']; dire(question); M.surPrise = () => SON.fx('pop'); let err = 0;
    await G(new Promise(ok => { const j = jeton, h = setInterval(() => { if (j!==jeton) return clearInterval(h); if (!SON.parle && performance.now()-Math.max(M.dernierGeste,SON.fini) > 13000) { P.trou.visible = true; dire(['depose']); } }, 500);
      M.surLacher = d => { if (d <= tol) { clearInterval(h); M.surLacher = null; ok(); } else if (d < 24 || err>0 || d > 0) { const loin = d > tol*2.2; SON.fx('non'); err++; M.retourPiece(); dire(loin ? (err===1 ? ['cherche'] : ind1(id)) : ['presque']); P.trou.visible = true; } }; }));
    fleches(false); await G(M.finPiece()); SON.fx('clac'); M.etat(P,1); M.saut(id,1.8); M.confettis(P); const f = fiche(id); f.vu = Date.now(); if (err<=1) { f.ok++; f.due = Date.now()+JOUR*(seul ? Math.min(14,1.5**f.serie) : .4)-JOUR/4; } else { f.ko++; f.due = Date.now()+JOUR*.4; } sauve();
    await G(dire(['pose', bravo()])); ami(id,false); titre(id); ici = id; mode = 'arrive'; place(id); const v = M.pres(P); dire([...nomDit(id), fait(id)]); await G(v); $('#suite').hidden = false; await G(new Promise(r => suivant = r)); $('#suite').hidden = true; suivant = null; mode = 'jeu'; ici = null; titre(null); ami(null); SON.tais();
  }

  // ---------- Une journée ----------
  function revision(deja, neufs, dernier) { const t = Date.now(), l = connus().filter(p => !deja.has(p.id)); if (!l.length) return null; if (dernier) { const n = l.filter(p => neufs.has(p.id)); if (n.length) return n[0].id; } const c = l.filter(p => !neufs.has(p.id)), u = c.length ? c : l; const note = p => { const f = fiche(p.id); return (f.due - t)/JOUR + f.n*.4 - (p.id==='FR'||p.id==='SG' ? .8 : 0) + Math.random()*.3; }; return u.sort((a,b) => note(a)-note(b))[0].id; }
  function peuple() { M.monts.visible = true; for (const p of PAYS) M.etat(M.pays[p.id], niveau(p.id)>0 ? 1 : 0); M.vehicule(E.veh); }
  function propre() { jeton++; attente = suivant = null; M.surLacher = null; M.orbite = false; M.suis = null; SON.tais(); SON.moteur(null); M.remise(); peuple(); titre(null); ami(null); $('#ampoule').hidden = $('#suite').hidden = $('#choix').hidden = true; enDrapeau = enVol = false; $('#etiq').hidden = true; etiqP = null; ici = null; fleches(false); }

  async function journee() {
    propre(); mode = 'jeu'; montre('hud'); const premier = !connus().length, complet = connus().length===PAYS.length;
    // le nombre de pays nouveaux suit ses réussites et les révisions en retard : 1, 2 ou 3 par jour (5 le premier jour)
    const r = E.recents||[], taux = r.length ? r.reduce((x,y) => x+y,0)/r.length : .6, retard = connus().filter(p => fiche(p.id).due <= Date.now()).length, k = retard>12 || taux<.35 ? 2 : taux>=.7 ? 4 : 3;
    plan = premier ? ['neuf','neuf','neuf','puzzle','neuf','neuf'] : complet ? ['trouve','drapeau','trouve','puzzle','trouve','drapeau'] : k===4 ? ['trouve','neuf','trouve','neuf','drapeau','neuf','puzzle'] : k===3 ? ['trouve','neuf','drapeau','trouve','neuf','puzzle'] : ['trouve','neuf','trouve','drapeau','trouve','puzzle'];
    if (connus().length < 3 && !premier) plan = plan.map(t => t==='drapeau' ? 'trouve' : t); let choisi = false; const deja = new Set(), neufs = new Set(); etapes = []; trajet(0); M.vp.h = .8; M.heure(0); SON.mode('EU');
    M.vp.u.copy(M.dir(-15,40)); M.vp.cap.set(0,0,-1); await G(M.loin({ lon:8, lat:24 }, 1600)); const guide = premier ? 'FR' : hop(connus()).id; ami(guide,false); question = [premier?'intro':'retour']; await G(dire(question));
    for (let i=0;i<plan.length;i++) {
      let t = plan[i], id = null; if (t==='neuf') id = PAYS.find(p => !niveau(p.id))?.id; if (!id) { if (t==='neuf') t = 'trouve'; const f = ['FR','SG'][E.jours%2]; id = i===0 && !premier && niveau(f) && fiche(f).due <= Date.now() ? f : revision(deja, neufs, false); } if (!id) { t = 'neuf'; id = PAYS.find(p => !niveau(p.id))?.id; } if (!id) { t='trouve'; id = hop(connus()).id; }
      if (t==='drapeau') { const c = connus().filter(p => !deja.has(p.id) && !neufs.has(p.id)); if (c.length) id = c.sort((a,b) => (fiche(a.id).dr||0)-(fiche(b.id).dr||0)+(Math.random()-.5)*.5)[0].id; }
      trajet(i); if (t==='neuf' && !choisi && !(premier && i<2)) { choisi = true; const c = PAYS.filter(p => !niveau(p.id)).slice(0,2).map(p => p.id); if (c.length===2) id = await choisit(c); }
      if (t==='neuf') neufs.add(id); else deja.add(id); peuple(); trajet(i); await (t==='puzzle' ? puzzle(id) : t==='drapeau' ? drapeau(id) : trouve(id, { consigne: premier && i===0 })); etapes[i] = id; trajet(i+1); const a = M.T.heure, b = .93*Math.pow((i+1)/plan.length,.85); M.tw(2600, x => M.heure(a+(b-a)*x));
    }
    E.jours++; sauve(); const gagne = VEHS.find(([n,k]) => connus().length>=n && !E.vehs.includes(k)); if (gagne) { const k = gagne[1]; E.vehs.push(k); E.veh = k; sauve(); await cadeau(k); M.vehicule(k); }
    if (connus().length===PAYS.length && !E.fini) { E.fini = true; sauve(); SON.fx('fanfare'); M.tourne = .8; await G(dire('fini')); M.tourne = 0; }
    await soir();
  }
  async function soir() { fleches(false); mode = 'nuit'; SON.mode('nuit'); const a = M.T.heure; M.tw(5200, x => M.heure(a+(1-a)*x)); SON.moteur(E.veh); const nid = ['FR','SG'][E.jours%2]; await G(M.vol(M.pays[nid], { ms:3800 })); SON.moteur(null); await G(M.loin({ lon:M.pays[nid].I.lon-14, lat:M.pays[nid].I.lat*.5+3 }, 1800)); question = ['dodo']; ami(hop(connus()).id,false); await G(dire(question)); ami(null); montre('nuit'); M.orbite = false; const j = jeton; (function tourne() { if (j===jeton) { M.tw(40000, x => { if (j===jeton) M.vue.lon += .02; }, x=>x).then(tourne); } })(); }

  // Cadeau : véhicule, ou œuf à faire éclore en trois clics
  async function cadeau(k) { const o = $('#objet'), im = o.querySelector('img'), h = $('#cadeau h2'), oeuf = k.startsWith('d_'); h.textContent = ''; im.src = portraits[oeuf ? 'oeuf' : k]; o.className = 'nait'; montre('hud','cadeau'); $('#suite').hidden = true;
    if (oeuf) { SON.fx('magie'); await charge(E.lang); dire('tapeoeuf'); const fin = rappelle(7000, () => { dire('tapeoeuf'); o.className=''; void o.offsetWidth; o.className='secoue'; }); o.classList.add('tape'); for (let i=0;i<3;i++) { await G(new Promise(r => o.onclick = r)); SON.fx(i<2 ? 'toc' : 'crac'); o.className=''; void o.offsetWidth; o.className='secoue'; if (i===2) await pause(420); } fin(); im.src = portraits[k]; o.className=''; void o.offsetWidth; o.className = 'nait'; h.textContent = infoDino(k.slice(2),E.lang).nom; }
    SON.fx('fanfare'); o.onclick = () => { if (!SON.parle) dire(k); SON.fx('pop'); }; await G(dire(k)); await Promise.race([pause(6000), G(new Promise(r => o.onclick = () => { SON.fx('clic'); r(); }))]); montre('hud'); }

  // ---------- Promenade libre ----------
  async function explorer() { propre(); mode = 'explorer'; montre('hud'); $('#trajet').hidden = true; M.heure(.15); SON.mode('EU'); await G(M.loin({}, 900)); fleches(true); ami(null); dire('explorer'); M.suis = M.vp.u.clone();
    for (;;) { const e = await clic(1e9); if (!e) continue; if (!e.id) { M.suis = M.dir(e.lon,e.lat); const o = ocean(e.lon,e.lat); SON.fx('plouf'); if (o) dire(o); continue; } const p = PAYS.find(x => x.id===e.id), lo = p?p.lon:e.lon, la = p?p.lat:e.lat; M.suis = M.dir(p ? p.aLon : lo, p ? p.aLat-3 : la); SON.fx('pop'); M.eclaire(e.id); etiquette(nomPays(e.id), e.id, lo, la, 4000); const c = CARTE.find(x => x[0]===e.id); if (c[2]!=='AT') SON.mode(c[2]); if (p && niveau(p.id)) M.saut(p.id); dire(['cest','n_'+e.id, ...(p && niveau(p.id) ? [fait(p.id)] : [])]); } }

  // ---------- Album ----------
  function album() { propre(); mode = 'album'; montre('album'); const c = $('#cartes'); c.replaceChildren(); const carte = (k, nom, ok, et, drap, cl, agit) => { const b = document.createElement('button'); b.className = 'carte '+cl+(ok?'':' non'); const i = new Image(); i.src = portraits[k]; i.alt=''; const n = document.createElement('b'); if (ok && drap) { const f = new Image(); f.src = drap; f.alt=''; n.append(f); } n.append(ok ? nom : '?'); b.append(i,n); if (et!=null) { const e = document.createElement('span'); e.className='etoiles'; for (let s=1;s<=3;s++) { const x = document.createElement('i'); if (s<=et) x.className='oui'; e.append(x); } b.append(e); } b.onclick = () => { SON.fx('pop'); ok ? agit() : dire('inconnu'); }; c.append(b); };
    for (const p of PAYS) carte(p.id, I(p.id).court, niveau(p.id)>0, Math.max(niveau(p.id), E.pays[p.id]?.best||0), DRAPEAUX[p.id], '', () => dire([...nomDit(p.id), fait(p.id)])); for (const k in DINOS) carte(E.dinos.includes(k)?'d_'+k:'oeuf', infoDino(k,E.lang).nom, E.dinos.includes(k), null, null, 'dino', () => dire('d_'+k)); dire('album'); }

  // ---------- Coin des parents ----------
  const TX = {
    fr:{ sur:'Le Petit', nom:'Pilote', album:'Mes pays', expl:'Se promener', par:'Parents (appui long)', tit:'Coin des parents', bilan:(n,s,j)=>`${j} journée${j>1?'s':''} de jeu, ${n} pays découvert${n>1?'s':''} sur ${PAYS.length}, dont ${s} trouvé${s>1?'s':''} sans aide.`, niv:['Pas encore vu','Découvert','Trouvé avec aide','Trouvé sans aide'], ess:(a,b)=>a+b?`${a} réussite${a>1?'s':''}${b?`, ${b} avec beaucoup d'aide`:''}`:'', h1:'Comment ça marche', p1:"Il y a 60 pays. Une journée compte six ou sept étapes, puis le soleil se couche. L'enfant cherche d'abord sans aide. L'aide arrive après une vingtaine de secondes d'hésitation, après deux erreurs, ou d'un clic sur l'ampoule : le continent, un indice, trois ballons, puis le pays qui brille. Trois étoiles : trouvé sans aide. Quand ça marche bien, le jeu propose jusqu'à trois pays nouveaux par jour ; quand c'est difficile, un seul. Le reste de la journée sert à réviser : les pays ratés reviennent en premier, les pays acquis de plus en plus rarement.", h2:'Le vrai test', p2:"Au bout d'une semaine, demandez à l'enfant de montrer l'Égypte ou le Brésil sur un vrai globe ou un atlas. C'est là qu'on voit ce qui est appris.", h3:'Sauvegarde', p3:"La progression est gardée sur cet appareil. Rien n'est envoyé sur internet.", raz:'Tout recommencer', sur2:'Effacer toute la progression ? Appuyer encore pour confirmer', cred:'Frontières : Natural Earth, simplifiées. Drapeaux : flag-icons. Voix de synthèse : SIWIS (CC-BY 4.0) et Cori.' },
    en:{ sur:'Little', nom:'Pilot', album:'My countries', expl:'Explore', par:'Parents (press and hold)', tit:"Parents' corner", bilan:(n,s,j)=>`${j} day${j===1?'':'s'} played, ${n} of ${PAYS.length} countries discovered, ${s} found without help.`, niv:['Not seen yet','Discovered','Found with help','Found alone'], ess:(a,b)=>a+b?`${a} correct${b?`, ${b} with a lot of help`:''}`:'', h1:'How it works', p1:'There are 60 countries. A day has six or seven steps, then the sun goes down. The child searches alone first. Help comes if they hesitate for about twenty seconds, make two mistakes, or click on the light bulb: the continent, a clue, three balloons, then the glowing country. Three stars means found without help. When it goes well, the game offers up to three new countries a day; when it is hard, only one. The rest of the day is for revision: missed countries come back first, known ones less and less often.', h2:'The real test', p2:'After a week, ask your child to point to Egypt or Brazil on a real globe or atlas. That shows what has been learnt.', h3:'Saved progress', p3:'Progress is kept on this device. Nothing is sent over the internet.', raz:'Start again from zero', sur2:'Erase all progress? Press again to confirm', cred:'Borders: Natural Earth, simplified. Flags: flag-icons. Synthetic voices: SIWIS (CC-BY 4.0) and Cori.' } };
  function parents() { propre(); mode = 'parents'; montre('parents'); const t = TX[E.lang], f = $('.feuille'); f.replaceChildren(); const el = (n,x,c) => { const e = document.createElement(n); e.textContent = x; if (c) e.className = c; f.append(e); return e; }; el('h2',t.tit); el('p',t.bilan(connus().length, PAYS.filter(p => niveau(p.id)===3).length, E.jours)); { const b = el('button', E.lang==='en' ? 'Jouer en français' : 'Play in English'); b.onclick = () => changeLangue(E.lang==='en' ? 'fr' : 'en'); }
    for (const p of PAYS) { const l = document.createElement('div'); l.className='ligne'; const d = new Image(); d.src = DRAPEAUX[p.id]; d.alt=''; const n = document.createElement('span'); n.textContent = maj(I(p.id).nom.replace(/^(la |le |les |l'|the )/,'')); const e = document.createElement('span'); e.className='etoiles'; e.style.margin=0; for (let s=1;s<=3;s++) { const x=document.createElement('i'); if (s<=niveau(p.id)) x.className='oui'; e.append(x); } const s = document.createElement('small'), k = E.pays[p.id]||{ok:0,ko:0}; s.textContent = [t.niv[niveau(p.id)], t.ess(k.ok,k.ko)].filter(Boolean).join(' · '); l.append(d,n,e,s); f.append(l); }
    el('h3',t.h1); el('p',t.p1); el('h3',t.h2); el('p',t.p2); el('h3',t.h3); el('p',t.p3); const b = el('button',t.raz); let ok = false; b.onclick = () => { if (!ok) { ok = true; b.className='danger'; b.textContent = t.sur2; return; } const l = E.lang, m = E.musique; E = neuf(); E.lang = l; E.musique = m; E.raz = Date.now(); sauve(); parents(); }; const c = el('p',t.cred); c.style.cssText='font-size:13px;color:#5a6890;margin-top:20px'; $('#parents').scrollTop = 0; }

  // ---------- Accueil ----------
  function accueil() { propre(); mode = 'accueil'; montre('accueil'); M.heure(0); M.vue.k = M.vue.t = 0; M.vue.d = M.dBase; M.vue.lat = 14; M.orbite = true; SON.mode('EU'); const t = TX[E.lang], l = $('#logo'); document.documentElement.lang = E.lang; l.replaceChildren(); const s = document.createElement('span'); s.textContent = t.sur; const b = document.createElement('b'); [...t.nom.replace("'",'’')].forEach((c,i) => { const x = document.createElement('i'); x.textContent = c; x.style.setProperty('--i',i); x.style.setProperty('--c',['#ff4d3d','#ff9f1c','#ffc62f','#3fb873','#36a7ff','#8a63f5','#ff6fae'][i%7]); b.append(x); }); l.append(s,b);
    $('#b-album span').textContent = t.album+'  '+connus().length+'/'+PAYS.length; $('#b-album img').src = portraits.CN; $('#b-explorer span').textContent = t.expl; $('#b-parents span').textContent = t.par; $('#langues').hidden = connus().length>0; for (const x of document.querySelectorAll('#langues button')) x.classList.toggle('oui', x.dataset.l===E.lang);
    const v = $('#vehicules'); v.replaceChildren(); if (E.vehs.length>1) for (const k of ['avion',...VEHS.map(x => x[1])]) if (E.vehs.includes(k)) { const x = document.createElement('button'), i = new Image(); i.src = portraits[k]; i.alt = k; x.append(i); x.classList.toggle('oui', k===E.veh); x.onclick = () => { E.veh = k; sauve(); M.vehicule(k); SON.init(); SON.fx('pop'); for (const y of v.children) y.classList.toggle('oui', y===x); }; v.append(x); }
    const pro = VEHS.find(([,k]) => !E.vehs.includes(k)); if (pro && connus().length) { const x = document.createElement('div'), i = new Image(), b = document.createElement('b'); i.src = portraits[pro[1]]; i.alt = ''; b.textContent = Math.min(connus().length,pro[0])+'/'+pro[0]; x.append(i,b); v.append(x); } v.classList.toggle('deux', v.children.length>3); }

  const clicSur = (s, f) => $(s).addEventListener('click', () => { SON.init(); SON.fx('clic'); f(); });
  $('#ampoule').onclick = () => { if (attente) { SON.tais(); attente({ aide:true }); } };
  const lance = f => { const j = jeton; voixPrete().then(() => { if (j===jeton) f(); }); }; clicSur('#jouer', () => lance(journee)); clicSur('#b-explorer', () => lance(explorer)); clicSur('#b-album', () => lance(album)); clicSur('#soleil', journee); clicSur('#maison', () => { const b = $('#maison'); if ((mode==='jeu' || mode==='arrive') && !b.classList.contains('sur')) { b.classList.add('sur'); dire('partir'); setTimeout(() => b.classList.remove('sur'), 5000); return; } b.classList.remove('sur'); accueil(); });
  $('#ami').onclick = () => { if (mode==='arrive') bavarde(); else if (question) dire(question); };
  $('#musique').onclick = () => { $('#musique').blur(); SON.init(); E.musique = !E.musique; SON.musique(E.musique); $('#musique').classList.toggle('coupe', !E.musique); sauve(); };
  $('#plein').onclick = () => { $('#plein').blur(); const d = document, r = d.documentElement; (d.fullscreenElement || d.webkitFullscreenElement) ? (d.exitFullscreen||d.webkitExitFullscreen).call(d) : (r.requestFullscreen||r.webkitRequestFullscreen)?.call(r)?.catch?.(() => {}); }; if (!document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen) $('#plein').hidden = true;
  for (const [s,v] of [['#gauche',-1],['#droite',1]]) { const b = $(s); b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); if (M.libre) M.tourne = v; }); for (const x of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(x, () => M.tourne = 0); }
  { const b = $('#b-parents'); let h; b.addEventListener('pointerdown', () => { b.classList.add('tenu'); h = setTimeout(() => { b.classList.remove('tenu'); parents(); }, 1500); }); for (const x of ['pointerup','pointerleave','pointercancel']) b.addEventListener(x, () => { clearTimeout(h); b.classList.remove('tenu'); }); b.addEventListener('keydown', e => { if (e.key==='Enter') parents(); }); }
  addEventListener('keydown', e => { if (e.key==='ArrowLeft'||e.key==='ArrowRight') { if (M.libre) M.tourne = e.key==='ArrowLeft'?-1:1; } else if ((e.key===' '||e.key==='Enter') && suivant && document.activeElement?.tagName!=='BUTTON') { e.preventDefault(); suivant(); } else if (e.key==='Escape' && mode!=='accueil' && !document.fullscreenElement) accueil(); }); addEventListener('keyup', e => { if (/Arrow/.test(e.key)) M.tourne = 0; });
  const changeLangue = l => { E.lang = l; sauve(); SON.init(); SON.fx('clic'); SON.langue(l); accueil(); charge(l); };
  for (const b of document.querySelectorAll('#langues button')) b.onclick = () => changeLangue(b.dataset.l);

  // ---------- Chargement ----------
  const lots = {}, suites = {}; SON.attendre = l => charge(l).then(() => suites[l]); const script = s => new Promise((ok,non) => { const x = document.createElement('script'); x.src = s; x.onload = ok; x.onerror = non; document.body.append(x); });
  const charge = l => lots[l] || (lots[l] = script(`voix-${l}.js?v=3`).catch(() => {}).then(() => { suites[l] = Promise.all([`voix-pays-${l}.js?v=3`,`voix-monde-${l}.js?v=3`].map(f => script(f).catch(() => {}))); }));
  const voixPrete = () => charge(E.lang); const j = x => $('#jauge').style.width = x+'%', souffle = () => new Promise(r => setTimeout(r,30));
  (async () => { j(15); await souffle();
    try { M.init($('#c')); } catch (e) { $('#charge').innerHTML = '<b style="font-size:22px;max-width:420px;text-align:center">Ce navigateur ne peut pas afficher la 3D. Essayez Chrome, Edge ou Safari à jour.</b>'; throw e; }
    j(45); await souffle(); portraits = M.portraits(); j(65); SON.langue(E.lang); SON.musique(E.musique); $('#musique').classList.toggle('coupe', !E.musique); peuple(); accueil(); await charge(E.lang); j(100); await new Promise(r => setTimeout(r,350)); $('#charge').classList.add('fini'); setTimeout(() => $('#charge').remove(), 700); })();
  window.JEU = { get E() { return E; }, get mode() { return mode; }, get jeton() { return jeton; }, attend: () => !!attente, suite: () => !!suivant, get ami() { return amiId; }, get etapes() { return etapes; }, get plan() { return plan; }, cadeau, montre, ocean, place, puzzle };
})();

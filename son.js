// Voix enregistrées, musique et bruitages (tout est fabriqué par le navigateur, sauf la voix).
const SON = (() => {
  let ctx, sortie, bus, voix, noise, muet = false, langue = 'fr', enCours = null, tour = 0, occupe = false;
  const api = { surPhrase: null, fini: 0, get parle() { return occupe; } };
  function init() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); ctx.resume();
    sortie = ctx.createDynamicsCompressor(); sortie.threshold.value = -14; sortie.ratio.value = 4; sortie.connect(ctx.destination);
    voix = ctx.createGain(); voix.gain.value = 1.25; voix.connect(sortie); bus = ctx.createGain(); bus.gain.value = 0; bus.connect(sortie);
    noise = ctx.createBuffer(1, ctx.sampleRate*2, ctx.sampleRate); const d = noise.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
    volume(); setInterval(musique, 120);
    document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume());
  }
  const volume = () => ctx && bus.gain.setTargetAtTime(muet ? 0 : enCours ? .3 : .75, ctx.currentTime, .25);

  // ---------- Voix ----------
  const textes = {}; const cache = new Map();
  const texte = k => (textes[langue] || (textes[langue] = phrases(langue)))[k] || '';
  async function tampon(k) {
    const id = langue+k; if (cache.has(id)) return cache.get(id); let b = window.VOIX?.[langue]?.[k]; if (!b && api.attendre) { await api.attendre(langue); b = window.VOIX?.[langue]?.[k]; } if (!b || !ctx) return null;
    const s = atob(b), u = new Uint8Array(s.length); for (let i=0;i<s.length;i++) u[i] = s.charCodeAt(i);
    const a = await ctx.decodeAudioData(u.buffer).catch(() => null); if (cache.size > 60) cache.delete(cache.keys().next().value); cache.set(id,a); return a;
  }
  function tais() { tour++; occupe = false; if (enCours) { const e = enCours; enCours = null; try { e.src?.stop(); } catch {} clearTimeout(e.min); e.fin(); } volume(); }
  // Dit une ou plusieurs phrases à la suite. Une nouvelle demande coupe la précédente.
  async function dire(cles, ton = 1) {
    tais(); const moi = tour; occupe = true; cles = [].concat(cles);
    for (const c of cles) {
      const [k, t] = Array.isArray(c) ? c : [c, ton]; if (moi !== tour) return false;
      const b = await tampon(k); if (moi !== tour) return false; api.surPhrase?.(k, texte(k));
      await new Promise(fin => {
        const e = enCours = { fin }; volume(); const bout = () => { if (enCours === e) enCours = null; try { e.src?.stop(); } catch {} fin(); };
        if (b && ctx.state === 'running') { const s = e.src = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = t; s.connect(voix); s.onended = bout; s.start(); e.min = setTimeout(bout, b.duration/t*1000+600); }
        else e.min = setTimeout(bout, 500 + texte(k).length*55);
      });
      if (moi === tour) await new Promise(r => setTimeout(r, 110));
    }
    if (moi === tour) { occupe = false; api.fini = performance.now(); volume(); } return moi === tour;
  }

  // ---------- Musique : petite marimba qui ne se répète jamais ----------
  const note = (f, t, d, g, type = 'sine', dest = bus) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0,t); a.gain.linearRampToValueAtTime(g,t+.006); a.gain.exponentialRampToValueAtTime(.0004,t+d); o.connect(a).connect(dest); o.start(t); o.stop(t+d+.02); };
  const marimba = (f, t, g) => { note(f,t,.75,g); note(f*3.98,t,.13,g*.28); note(f*2,t,.35,g*.16); };
  // une gamme par continent : l'oreille aussi se repère
  const MODES = { EU:[0,2,4,7,9], AF:[0,3,5,7,10], AZ:[0,2,4,7,9], AN:[0,2,4,7,9], AS:[0,2,5,7,9], OC:[0,2,5,7,10], nuit:[0,2,4,7,11] }, TON = { EU:60, AF:57, AZ:62, AN:55, AS:58, OC:53, nuit:52 };
  const ACC = [[0,4,7],[9,12,16],[5,9,12],[7,11,14]], ACCm = [[0,3,7],[10,14,17],[5,8,12],[7,10,14]]; let mode = 'EU', prochain = 0, pas = 0, mel = 5, motif = [];
  const hz = m => 440*Math.pow(2,(m-69)/12);
  function musique() {
    if (!ctx || muet || ctx.state !== 'running') return; const v = mode==='nuit' ? .42 : .235; if (prochain < ctx.currentTime) prochain = ctx.currentTime+.1;
    while (prochain < ctx.currentTime+.4) {
      const m = MODES[mode], t0 = TON[mode], a = (mode==='AF'||mode==='OC' ? ACCm : ACC)[Math.floor(pas/8)%4], i = pas%8, sw = pas%2 ? .035 : 0, t = prochain+sw;
      if (i===0) { note(hz(t0-24+a[0]),t,v*5,.13,'triangle'); a.forEach((n,j) => note(hz(t0+n),t+j*.02,v*7,.018,'triangle')); }
      if (i===4 && mode!=='nuit') note(hz(t0-24+a[2]),t,v*3,.09,'triangle');
      if (mode!=='nuit' && (i%2===1)) marimba(hz(t0+a[(pas>>1)%3]), t, .028);
      if (pas%32===0) motif = [...Array(8)].map((_,j) => Math.random() < (j%2 ? .42 : .78));
      if (motif[i] && !(mode==='nuit' && i%2)) { mel = Math.max(2, Math.min(11, mel + Math.floor(Math.random()*5)-2)); marimba(hz(t0+12*Math.floor(mel/5)+m[mel%5]), t, .062); }
      if (mode!=='nuit' && i%4===2) { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noise; f.type='highpass'; f.frequency.value=7000; g.gain.setValueAtTime(.02,t); g.gain.exponentialRampToValueAtTime(.0003,t+.05); s.connect(f).connect(g).connect(bus); s.start(t,Math.random()); s.stop(t+.06); }
      pas++; prochain += v;
    }
  }

  // ---------- Bruitages ----------
  const S = () => sortie; const souffle = (t,d,f0,f1,g,q=1,type='bandpass') => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = noise; s.loop = true; f.type=type; f.Q.value=q; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(f1,t+d); a.gain.setValueAtTime(.0001,t); a.gain.linearRampToValueAtTime(g,t+d*.15); a.gain.exponentialRampToValueAtTime(.0004,t+d); s.connect(f).connect(a).connect(sortie); s.start(t,Math.random()); s.stop(t+d+.02); };
  const glisse = (f0,f1,d,g,type='sine',dt=0) => { const t = ctx.currentTime+dt, o = ctx.createOscillator(), a = ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+d); a.gain.setValueAtTime(g,t); a.gain.exponentialRampToValueAtTime(.0004,t+d); o.connect(a).connect(sortie); o.start(t); o.stop(t+d+.02); };
  const FX = {
    pop() { glisse(320,760,.11,.16); }, clic() { glisse(620,900,.06,.09); },
    ding() { [76,83,88].forEach((n,i) => note(hz(n),ctx.currentTime+i*.08,.7,.12,'sine',S())); },
    non() { glisse(300,190,.22,.13,'triangle'); glisse(240,150,.26,.12,'triangle',.16); },
    fanfare() { [60,64,67,72,67,72,76,79].forEach((n,i) => { const t = ctx.currentTime+i*.095; note(hz(n),t,.5,.1,'triangle',S()); note(hz(n+12),t,.3,.045,'sine',S()); }); [72,76,79,84].forEach(n => note(hz(n),ctx.currentTime+.8,1.5,.06,'triangle',S())); },
    clac() { const t = ctx.currentTime; souffle(t,.07,2400,900,.5,.8); glisse(190,70,.16,.35); [84,91].forEach((n,i) => note(hz(n),t+.08+i*.07,.5,.1,'sine',S())); },
    plouf() { const t = ctx.currentTime; souffle(t,.45,1500,260,.4,.9); glisse(520,130,.16,.16); glisse(240,620,.13,.09,'sine',.14); },
    magie() { for (let i=0;i<14;i++) note(hz(72+[0,2,4,7,9][i%5]+12*Math.floor(i/5)),ctx.currentTime+i*.07,.6,.045,'sine',S()); },
    souffle() { const t = ctx.currentTime; souffle(t,.5,420,1500,.8,.5); },
    tampon() { const t = ctx.currentTime; glisse(170,58,.15,.42); souffle(t,.08,900,240,.55,.8); [79,84].forEach((n,i) => note(hz(n),t+.1+i*.07,.4,.06,'sine',S())); },
    toc() { souffle(ctx.currentTime,.06,1800,700,.45,1.2); glisse(260,120,.08,.22,'triangle'); },
    crac() { const t = ctx.currentTime; [0,.05,.12,.17].forEach(d => souffle(t+d,.06,3200,1200,.5,.7)); FX.magie(); },
  };
  const fx = n => { if (ctx && ctx.state==='running') FX[n](); };
  let mot; function moteur(nom) { if (mot) { const m = mot; mot = null; m.g.gain.setTargetAtTime(0,ctx.currentTime,.18); setTimeout(() => m.l.forEach(o => { try { o.stop(); } catch {} }), 1200); }
    if (!nom || !ctx || ctx.state!=='running') return; const g = ctx.createGain(); g.gain.value = 0; g.connect(sortie); const l = [], t = ctx.currentTime;
    if (nom==='avion') { const f = ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420; f.connect(g); [82,83.5,164].forEach((h,i) => { const o = ctx.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(h*.75,t); o.frequency.linearRampToValueAtTime(h*1.15,t+1.4); const a = ctx.createGain(); a.gain.value = i===2?.25:.5; o.connect(a).connect(f); o.start(); l.push(o); }); g.gain.linearRampToValueAtTime(.085,t+.5); }
    else { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value = nom==='fusee'?650:520; s.connect(f); if (nom!=='fusee' && nom!=='soucoupe') { const a = ctx.createGain(), o = ctx.createOscillator(), k = ctx.createGain(); a.gain.value=.5; k.gain.value=.5; o.frequency.value=nom==='helico'?13:1.12; o.connect(k).connect(a.gain); f.connect(a).connect(g); o.start(); l.push(o); if (nom!=='helico') glisse(nom==='dragon'?420:900,nom==='dragon'?160:520,.4,.08,'sawtooth'); } else f.connect(g); s.start(); l.push(s); g.gain.linearRampToValueAtTime(nom==='fusee'?.42:.3,t+.35); }
    mot = { g, l }; }
  return Object.assign(api, { init, dire, tais, texte, fx, moteur, mode: m => { mode = m; }, langue: l => { tais(); langue = l; cache.clear(); }, musique: on => { muet = !on; volume(); }, get muet() { return muet; } });
})();

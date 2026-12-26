// Le son : voix enregistrées, bande originale (un thème par continent, un pour la mer, un pour la nuit) et bruitages.
const SON = (() => {
  let ctx, sortie, bus, voix, oreille, onde, muet = false, langue = 'fr', enCours = null, tour = 0, occupe = false;
  const api = { surPhrase: null, fini: 0, charger: null, get parle() { return occupe; } };
  const octets = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i=0;i<s.length;i++) u[i] = s.charCodeAt(i); return u.buffer; };
  const decode = (c, b) => new Promise((ok, non) => { const p = c.decodeAudioData(octets(b), ok, non); p?.catch?.(() => {}); });
  function init() {
    if (ctx) { if (ctx.state !== 'running' && !document.hidden) ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); ctx.resume();
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // iPad : le son sort même si le bouton silence est actif
    sortie = ctx.createDynamicsCompressor(); sortie.threshold.value = -9; sortie.knee.value = 8; sortie.ratio.value = 6; sortie.attack.value = .004; sortie.release.value = .18; sortie.connect(ctx.destination);
    // la voix : sans grondement, un peu plus de présence, toujours devant la musique
    voix = ctx.createGain(); voix.gain.value = 1.35; const h = ctx.createBiquadFilter(), p = ctx.createBiquadFilter(), c = ctx.createDynamicsCompressor(); h.type = 'highpass'; h.frequency.value = 85; p.type = 'peaking'; p.frequency.value = 3000; p.Q.value = .8; p.gain.value = 2.2; c.threshold.value = -20; c.ratio.value = 2.4; c.attack.value = .008; c.release.value = .16;
    oreille = ctx.createAnalyser(); oreille.fftSize = 512; onde = new Uint8Array(512); voix.connect(h).connect(p).connect(c).connect(sortie); c.connect(oreille);
    bus = ctx.createGain(); bus.gain.value = 0; bus.connect(sortie); volume(); for (const k in window.SONS || {}) decode(ctx, SONS[k]).then(b => { bruits[k] = b; }, () => {}); setTimeout(joue, 60);
    document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume()); for (const e of ['pointerdown','keydown','touchend']) addEventListener(e, () => { if (ctx.state !== 'running' && !document.hidden) ctx.resume(); }, true);
  }
  const volume = () => ctx && bus.gain.setTargetAtTime(muet ? 0 : enCours ? .2 : .62, ctx.currentTime, enCours ? .12 : .45);
  // volume instantané de la voix (0 à 1) : fait bouger la bouche du personnage
  function niveau() { if (!oreille || !enCours) return 0; oreille.getByteTimeDomainData(onde); let s = 0; for (const v of onde) s += (v-128)**2; return Math.min(1, Math.sqrt(s/onde.length)/38); }

  // ---------- Voix ----------
  const textes = {}, cache = new Map();
  const texte = k => (textes[langue] || (textes[langue] = phrases(langue)))[k] || '';
  async function tampon(k) {
    const id = langue+k; if (cache.has(id)) return cache.get(id); let b = window.VOIX?.[langue]?.[k]; if (!b && api.attendre) { await api.attendre(langue); b = window.VOIX?.[langue]?.[k]; } if (!b || !ctx) return null;
    const a = await decode(ctx, b).catch(() => null); if (cache.size > 40) cache.delete(cache.keys().next().value); cache.set(id,a); return a;
  }
  function tais() { tour++; occupe = false; if (enCours) { const e = enCours; enCours = null; if (e.src) { try { e.g.gain.setTargetAtTime(0,ctx.currentTime,.012); e.src.stop(ctx.currentTime+.07); } catch {} } clearTimeout(e.min); e.fin(); } volume(); }
  // Dit une ou plusieurs phrases à la suite. Une nouvelle demande coupe la précédente.
  async function dire(cles, ton = 1) {
    tais(); const moi = tour; occupe = true; cles = [].concat(cles);
    for (const [i,c] of cles.entries()) {
      const [k, t] = Array.isArray(c) ? c : [c, ton]; if (moi !== tour) return false;
      const b = await tampon(k); if (moi !== tour) return false; api.surPhrase?.(k, texte(k)); { const s = cles[i+1]; if (s) tampon(Array.isArray(s) ? s[0] : s); }
      await new Promise(fin => {
        const e = enCours = { fin }; volume(); const bout = () => { if (enCours === e) enCours = null; try { e.src?.stop(); } catch {} fin(); };
        if (b && ctx.state === 'running') { const s = e.src = ctx.createBufferSource(); e.g = ctx.createGain(); s.buffer = b; s.playbackRate.value = t; s.connect(e.g).connect(voix); s.onended = bout; s.start(); e.min = setTimeout(bout, b.duration/t*1000+600); }
        else e.min = setTimeout(bout, 500 + texte(k).length*55);
      });
      if (moi === tour) await new Promise(r => setTimeout(r, k === 'cest' ? 30 : 160));
    }
    if (moi === tour) { occupe = false; api.fini = performance.now(); volume(); } return moi === tour;
  }

  // ---------- Musique ----------
  // Chaque morceau boucle sans couture : le fichier contient un peu plus d'un tour, on boucle au milieu.
  const PISTE = { MER:'mer', POL:'mer', AT:'mer' }, pistes = {}; let mode = 'accueil', platine = null, attend = 0;
  const large = () => { try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000); } catch { return ctx; } };
  function piste(m) { return pistes[m] || (pistes[m] = (async () => { if (!window.MUS?.[m]) await api.charger?.('musique-'+m); const d = window.MUS?.[m]; if (!d) throw 0; delete window.MUS[m]; const b = await decode(large(), d[1]).catch(() => decode(ctx, d[1])); return { T:d[0], b, d }; })().catch(() => { delete pistes[m]; return null; })); }
  function joue() { clearTimeout(attend); if (!ctx || muet) return; const m = PISTE[mode] || mode; if (platine?.m === m) return;
    attend = setTimeout(async () => { const p = await piste(m); if (!p || muet || (PISTE[mode] || mode) !== m || platine?.m === m) return; const t = ctx.currentTime+.04, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = p.b; s.loop = true; s.loopStart = .12; s.loopEnd = .12+p.T; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(1, t+(platine ? 1.6 : .5)); s.connect(g).connect(bus); s.start(t, .12); coupe(1.5); platine = { m, s, g };
      // en mémoire : le morceau en cours et le précédent
      const garde = [m, coupe.m]; for (const k in pistes) if (!garde.includes(k)) { const x = pistes[k]; delete pistes[k]; x.then(v => { if (v) (window.MUS = window.MUS || {})[k] = v.d; }); } }, platine ? 500 : 0); }
  function coupe(d) { if (!platine) return; const { s, g, m } = platine, t = ctx.currentTime; coupe.m = m; platine = null; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t+d); s.stop(t+d+.05); }

  // ---------- Bruitages ----------
  const bruits = {}, GAIN = { fanfare:.95, clic:.8, souffle:.8, magie:.95 };
  function fx(n) { const b = bruits[n]; if (!b || !ctx || ctx.state !== 'running') return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = GAIN[n] || 1; if (['pop','clic','toc','plouf','voilier','dauphin'].includes(n)) s.playbackRate.value = .94+Math.random()*.12; s.connect(g).connect(sortie); s.start(); }
  let mot; function moteur(nom) { if (mot) { const m = mot; mot = null; m.g.gain.setTargetAtTime(0,ctx.currentTime,.2); m.s.stop(ctx.currentTime+1.4); }
    const b = bruits['m_'+nom]; if (!nom || !b || !ctx || ctx.state !== 'running') return; const t = ctx.currentTime, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = .12; s.loopEnd = 2.12; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(1,t+.45); s.playbackRate.setValueAtTime(.8,t); s.playbackRate.linearRampToValueAtTime(1.06,t+1.4); s.connect(g).connect(sortie); s.start(t,.12); mot = { s, g }; }
  return Object.assign(api, { init, dire, tais, texte, fx, moteur, niveau, mode: m => { mode = m; joue(); }, langue: l => { tais(); langue = l; cache.clear(); }, musique: on => { muet = !on; if (ctx) { volume(); if (muet) coupe(.6); else joue(); } }, get muet() { return muet; }, _: () => ({ ctx, sortie, platine, bruits, pistes }) });
})();

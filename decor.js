// Décor en papier découpé : ciel, nuages, banderole et petites illustrations. Tout est dessiné ici, sans image externe.
const DECOR = (() => {
  const $ = s => document.querySelector(s);
  const suite = g => () => (g = (g*16807) % 2147483647) / 2147483647;
  // un banc de nuages : une rangée d'arcs, comme découpée aux ciseaux
  function banc(l, h, graine, taille, creux = .5) { const r = suite(graine); let x = -taille*.6, y = h*creux, d = `M${x} ${h+40}V${y.toFixed(1)}`; while (x < l+taille) { const w = taille*(.55+r()*.75), ny = h*(creux-.24+r()*.48), c = Math.hypot(w,ny-y)*.56; d += `A${c.toFixed(1)} ${c.toFixed(1)} 0 0 1 ${(x+w).toFixed(1)} ${ny.toFixed(1)}`; x += w; y = ny; } return d+`V${h+110}Z`; }
  const svg = (l, h, c, cl = '') => `<svg class="${cl}" width="${l}" height="${h}" viewBox="0 0 ${l} ${h}" aria-hidden="true">${c}</svg>`;
  const feuille = (d, c) => `<path class="ombre" d="${d}" transform="translate(0 -7)"/><path class="${c}" d="${d}"/>`;
  // un petit nuage isolé, à deux épaisseurs
  const nuage = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="ombre" transform="translate(5 9)" d="M22 78a22 22 0 0 1 4-43 34 34 0 0 1 62-14 28 28 0 0 1 48 14 22 22 0 0 1 6 43z"/><path class="n2" d="M22 78a22 22 0 0 1 4-43 34 34 0 0 1 62-14 28 28 0 0 1 48 14 22 22 0 0 1 6 43z"/><path class="n1" d="M36 78a16 16 0 0 1 4-31 24 24 0 0 1 44-9 20 20 0 0 1 33 10 15 15 0 0 1 5 30z"/></g>`;
  const etoile = (x, y, r) => { let d = ''; for (let i=0;i<10;i++) { const a = -Math.PI/2+i*Math.PI/5, q = i%2 ? r*.5 : r; d += (i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1); } return d+'Z'; };

  function dessine() {
    const l = innerWidth, h = innerHeight, m = Math.min(l,h), t = Math.max(90, m*.2);
    const rs = m*.125; let ray = ''; for (let i=0;i<16;i++) ray += `<path d="M-${(rs*.13).toFixed(1)} -${(rs*1.16).toFixed(1)}L0 -${(rs*(i%2?1.42:1.62)).toFixed(1)}L${(rs*.13).toFixed(1)} -${(rs*1.16).toFixed(1)}Z" transform="rotate(${i*22.5})"/>`;
    const sx = l > h ? Math.min(l*.83, l/2+h*.56) : l*.15, sy = l > h ? h*.29 : h*.275, R = suite(7);
    let fils = ''; const n = Math.round(l/88)+2; for (let i=0;i<n;i++) { const x = (i+.5)*l/n+(R()-.5)*30, y = h*(.05+R()*.3), r = m*(.014+R()*.016); fils += `<g class="fil" style="--i:${i}"><path class="corde" d="M${x} -20V${y-r}"/><path class="et" d="${etoile(x,y,r)}"/></g>`; }
    const lr = m*.13, lx = l > h ? l*.15 : l*.2, ly = l > h ? h*.26 : h*.17;
    const loin = `<div class="derive d1">${svg(l,h,nuage(l > h ? l*.04 : l*.56,h*.17,m/760)+nuage(l*.72,l > h ? h*.09 : h*.68,m/900)+nuage(l*.86,h*.52,m/700)+nuage(l*.01,h*.57,m/640))}</div>`;
    const cote = rs*3.4; $('#ciel').innerHTML = `<i class="nuitee"></i><div class="jour" style="left:${sx-cote/2}px;top:${sy-cote/2}px"><svg class="rayons-s" width="${cote}" height="${cote}" viewBox="${-cote/2} ${-cote/2} ${cote} ${cote}">${ray}</svg></div>`+svg(l,h,`<g class="astre" transform="translate(${sx} ${sy})"><circle r="${rs}" class="s2"/><circle r="${rs*.82}" class="s1"/></g>`,'jour')+loin
      + svg(l,h,fils+`<path class="corde" d="M${lx} -20V${ly-lr}"/><g transform="translate(${lx} ${ly}) rotate(-18)"><path class="lune" d="M${lr*.35} -${lr*.94}A${lr} ${lr} 0 1 0 ${lr*.94} ${lr*.35}A${lr*.78} ${lr*.78} 0 0 1 ${lr*.35} -${lr*.94}Z"/><path class="l2" d="M-${lr*.52} ${lr*.02}q${lr*.13} ${lr*.13} ${lr*.26} 0M-${lr*.42} ${lr*.36}q${lr*.2} ${lr*.2} ${lr*.42} ${lr*.02}"/></g>`,'soiree')
      + `<div class="derive d2">${svg(l*1.12,h*.34,feuille(banc(l*1.12,h*.34,21,t*1.5,.42),'n3')+feuille(banc(l*1.12,h*.34,77,t*1.25,.68),'n2'),'bas')}</div>`;
    const hs = $('#sol').offsetHeight || h*.3; $('#sol').innerHTML = svg(l,hs,feuille(banc(l,hs*.6,5,t*1.1,.42),'n2')+`<g transform="translate(0 ${hs*.2})">${feuille(banc(l,hs*.6,63,t*.95,.4)+`M0 ${hs*.55}H${l}V${hs+20}H0Z`,'n1')}</g>`);
    { const v = Math.round(h*.66), rideau = g => svg(l,v,feuille(banc(l,v,g,t*1.5,.2),'n2')+feuille(banc(l,v,g+9,t*1.3,.3),'n1')); $('#volet').innerHTML = `<div class="haut">${rideau(31)}</div><div class="bas">${rideau(12)}</div>`; }
    { const c = ['#ee5f45','#2f8fa0','#fff7e6','#4fae8c'], q = suite(17); $('#cadeau .semis').innerHTML = [...Array(16)].map((_,i) => { const x = [3,79,17,92][i%4]+q()*5; return `<svg viewBox="-12 -12 24 24" style="left:${(l > h ? x : [6,62,30,84][i%4]+q()*8).toFixed(1)}%;--d:${(-i*15/16).toFixed(1)}s;--t:15s;width:${(m*(.06+q()*.05)).toFixed(0)}px;color:${c[i%4]}"><path d="${etoile(0,0,11)}"/></svg>`; }).join(''); }
    document.querySelectorAll('.nuage-socle').forEach(e => e.innerHTML = `<svg viewBox="0 0 160 84" aria-hidden="true">${nuage(0,0,1)}</svg>`);
  }
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { dessine(); if (dernier) logo(...dernier); }, 120); });

  // Avion de papier de la marque
  const AVION = `<svg class="avion" viewBox="0 0 150 110" aria-hidden="true"><g class="corps"><path fill="#c9432c" d="M12 24 34 20l16 30-24 4z"/><path fill="#ee5f45" d="M8 52c18-4 40-12 70-14 26-2 48 2 50 18 1 16-16 24-40 24-34 0-64-12-80-28z"/><path fill="#fff7e6" d="M19 58c24 6 60 10 107 4-6 12-20 18-38 18-30 0-54-9-69-22z"/><path fill="#9fd6d8" stroke="#fff7e6" stroke-width="4" d="M66 40c2-13 12-19 24-17 9 2 13 9 14 17z"/><circle cx="84" cy="35" r="10" fill="#f6c79b"/><path fill="#8a5a3a" d="M73 35a11.5 11.5 0 0 1 22-4l-7 1c-3 3-9 4-15 3z"/><circle cx="90" cy="35" r="1.7" fill="#1f3350"/><path fill="#f9bc3c" d="M40 62c18-3 40-2 56 4 5 2 4 8-2 8-22 1-44-1-58-6-4-2-1-5 4-6z"/><path fill="#d99718" d="M36 66c14 6 40 9 60 8-22 6-48 3-60-4z"/><circle cx="88" cy="90" r="8.5" fill="#1f3350"/><circle cx="88" cy="90" r="3.5" fill="#fff7e6"/><path stroke="#1f3350" stroke-width="4" d="M84 78l3 8"/><path fill="#1f3350" d="M126 50h8c4 0 6 3 6 6s-2 6-6 6h-8z"/></g><ellipse class="helice" cx="139" cy="56" rx="4" ry="27" fill="#1f3350"/></svg>`;
  let dernier;
  // le titre est écrit sur une banderole tirée par l'avion
  function logo(el, haut, nom) {
    dernier = [el, haut, nom]; el.replaceChildren(); const b = document.createElement('span'); b.className = 'toile'; const txt = document.createElement('span'); txt.className = 'lettres'; el.setAttribute('aria-label', haut+' '+nom);
    const mots = [[haut,'petit'],[nom,'grand']]; for (const [m,c] of mots) { const s = document.createElement('span'); s.className = c; for (const x of m.replace("'",'’')) { const i = document.createElement('i'); i.textContent = x===' ' ? '\u00a0' : x; s.append(i); } txt.append(s); } b.append(txt); el.append(b); el.insertAdjacentHTML('beforeend', AVION);
    el.style.fontSize = ''; { const libre = innerWidth > 620 ? innerWidth-2*(innerHeight<=560 ? 132 : 176) : innerWidth-20, w = el.offsetWidth+b.offsetHeight*.3; if (w > libre) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize)*libre/w+'px'; }
    const l = b.offsetWidth, h = b.offsetHeight, a = h*.07, n = 24, y = x => Math.sin(x/l*Math.PI*2.2+.6)*a; let d = '', e = ''; for (let i=0;i<=n;i++) { const x = l*i/n; d += (i?'L':'M')+x.toFixed(1)+' '+(a+y(x)).toFixed(1); e = 'L'+x.toFixed(1)+' '+(h-a+y(x)).toFixed(1)+e; }
    const q = h*.3, p = d.replace(/^M[^L]+/, `M${-q} ${a+y(0)+h*.05}`)+e.replace(/L[^L]+$/, `L${-q} ${h-a+y(0)+h*.05}L${-q*.15} ${h*.52+y(0)}Z`);
    b.insertAdjacentHTML('afterbegin', `<svg class="tissu" viewBox="0 0 ${l} ${h}" width="${l}" height="${h}" aria-hidden="true"><path class="ombre" transform="translate(0 7)" d="${p}"/><path d="${p}" fill="#fff7e6"/><path d="${d.replace(/L/g,'L')}" transform="translate(0 ${h*.075})" fill="none" stroke="#ee5f45" stroke-width="${h*.03}" stroke-dasharray="${h*.09} ${h*.06}"/><path d="M${l} ${a+y(l)+4}L${l+h*.5} ${h*.5}L${l} ${h-a+y(l)-4}" fill="none" stroke="#1f3350" stroke-width="2.5"/></svg>`);
    for (const i of txt.querySelectorAll('i')) { const x = i.offsetLeft+i.offsetWidth/2; i.style.setProperty('--y', y(x).toFixed(1)+'px'); i.style.setProperty('--r', (Math.cos(x/l*Math.PI*2.2+.6)*a*2.2*Math.PI/l*57).toFixed(1)+'deg'); }
  }
  return { dessine, logo, AVION };
})();
DECOR.dessine(); document.querySelector('.avion-c').innerHTML = DECOR.AVION;

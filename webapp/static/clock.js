/* Orologio sulle proiezioni (mai sugli inni). Cerca da solo un punto libero: misura dove sono
   davvero testi e immagini e si mette in un angolo vuoto; se non c'è posto resta nascosto. */
'use strict';
(() => {
  const el = $('#clock'), stage = $('#stage'), pix = {};
  let spot = null, told = '', seq = 0;
  const hhmm = () => new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const wanted = () => ST.clock_show !== false && !/^(none|hymn|wrapped)$/.test(cur.kind) && !zoomOn && (cur.iz || 1) <= 1;
  const hit = (a, b, m) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
  const R = (r) => ({ x: r.left, y: r.top, w: r.width, h: r.height });
  // immagine rimpicciolita, per sapere dove è liscia (sfondo) e dove c'è un disegno o una scritta
  function pixels(src) {
    if (!pix[src]) pix[src] = new Promise((ok) => { const im = new Image(); im.onerror = () => ok(null);
      im.onload = () => { const c = document.createElement('canvas'), w = c.width = 640, h = c.height = Math.max(1, Math.round(640 * im.naturalHeight / im.naturalWidth)), g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(im, 0, 0, w, h); try { ok({ w, h, r: im.naturalWidth / im.naturalHeight, d: g.getImageData(0, 0, w, h).data }); } catch (e) { ok(null); } }; im.src = src; });
    return pix[src];
  }
  // sotto il riquadro b l'immagine è liscia? (niente contorni netti; nelle diapositive anche quasi tinta unita, sennò è una foto)
  function smooth(p, box, b, even) {
    const x0 = Math.max(0, Math.floor((b.x - box.x) / box.w * p.w)), x1 = Math.min(p.w - 1, Math.ceil((b.x + b.w - box.x) / box.w * p.w));
    const y0 = Math.max(0, Math.floor((b.y - box.y) / box.h * p.h)), y1 = Math.min(p.h - 1, Math.ceil((b.y + b.h - box.y) / box.h * p.h));
    const lum = (x, y) => { const i = (y * p.w + x) * 4; return p.d[i] * .3 + p.d[i + 1] * .59 + p.d[i + 2] * .11; };
    let n = 0, k = 0, lo = [255, 255, 255], hi = [0, 0, 0]; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const l = lum(x, y); n++; if (even) for (let c = 0; c < 3; c++) { const v = p.d[(y * p.w + x) * 4 + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } if (Math.abs(l - lum(x + 1, y)) > 22 || Math.abs(l - lum(x, y + 1)) > 22) k++; }
    return !n || (k / n <= .004 && (!even || Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) <= 24));
  }
  // dove cade davvero l'immagine nel suo riquadro (contain, cover o stirata)
  const fitBox = (r, ratio, mode) => { if (!/contain|cover/.test(mode)) return r;
    const wide = r.w / r.h > ratio, byH = mode.includes('contain') ? wide : !wide, w = byH ? r.h * ratio : r.w, h = byH ? r.h : r.w / ratio;
    return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h }; };
  async function obstacles() {
    const W = stage.clientWidth, HH = stage.clientHeight, big = (r) => r.w * r.h > W * HH * .55, deck = cur.kind === 'deck',
      full = (r) => { const s = deck && $('#content').firstElementChild ? R($('#content').firstElementChild.getBoundingClientRect()) : { w: W, h: HH }; return r.w > s.w * .95 && r.h > s.h * .95; }, rects = [], flats = [];
    const cut = (a, b) => { const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y); return { x, y, w: Math.max(0, Math.min(a.x + a.w, b.x + b.w) - x), h: Math.max(0, Math.min(a.y + a.h, b.y + b.h) - y) }; };
    const pic = async (src, r, mode, back, clip) => { if (window.NO_MEDIA || !r.w || !r.h) return;
      const p = await pixels(src); if (!p) return;
      const b = fitBox(r, p.r, mode); const seen = clip ? cut(b, clip) : b; if (back || full(seen)) flats.push({ p, b, back, even: deck }); else rects.push(seen); };   // a tutto schermo = sfondo
    const url = (s) => { const m = /url\((["']?)(.*?)\1\)(?=,|$)/.exec(s || ''); return m && m[2]; };
    const walk = document.createTreeWalker($('#content'), NodeFilter.SHOW_TEXT), range = document.createRange();
    while (walk.nextNode()) if (walk.currentNode.data.trim()) { range.selectNodeContents(walk.currentNode); for (const r of range.getClientRects()) if (r.width && r.height) rects.push(R(r)); }
    const jobs = [];
    for (const e of $('#content').querySelectorAll('*')) {
      const t = e.tagName.toLowerCase(), r = R(e.getBoundingClientRect()); if (!r.w || !r.h) continue;
      if (t === 'img') jobs.push(pic(e.src, r, cur.style === 'image' ? 'contain!' : getComputedStyle(e).objectFit));
      else if (t === 'video') rects.push(e.videoWidth ? fitBox(r, e.videoWidth / e.videoHeight, 'contain') : r);
      else if (t === 'image') jobs.push(pic(e.href.baseVal, r, '', false, R(e.ownerSVGElement.getBoundingClientRect())));
      else if (/^(path|rect|ellipse|circle|line|polygon|polyline)$/.test(t)) { if (!e.closest('defs,clipPath,mask') && !big(r)) rects.push(r); }
      else if (!(e instanceof SVGElement)) { const cs = getComputedStyle(e), u = url(cs.backgroundImage);
        if (u) jobs.push(pic(u, r, cs.backgroundSize)); else if (!/^(transparent|rgba\(.*, 0\))$/.test(cs.backgroundColor) && !big(r)) rects.push(r); }
    }
    const bg = getComputedStyle($('#bg')), bu = url(bg.backgroundImage); if (bu) jobs.push(pic(bu, { x: 0, y: 0, w: W, h: HH }, bg.backgroundSize, true));
    await Promise.all(jobs);
    // una foto proiettata è contenuto anche dove è liscia
    if (cur.style === 'image') flats.splice(0).forEach((f) => rects.push(f.b));
    return { W, HH, rects, flats };
  }
  function find({ W, HH, rects, flats }) {
    const mg = HH * .025, gap = HH * .012;
    for (const back of flats.some((f) => f.back) ? [true, false] : [true])   // secondo giro: lo sfondo è una foto, va bene ovunque non ci sia testo
      for (const size of [3.8, 3]) {
        el.style.fontSize = size + 'cqh'; const w = el.offsetWidth, h = el.offsetHeight, right = W - mg - w, low = HH - mg - h, xs = [];
        for (let k = 0; k <= 20; k++) xs.push(mg + (right - mg) * k / 20);
        const at = [[right, mg], [mg, mg], [right, low], [mg, low], ...xs.map((x) => [x, mg]).reverse(), ...xs.map((x) => [x, low]).reverse()];
        // resta dov'era, se è ancora libero: così non salta da un angolo all'altro
        if (spot && spot.size === size) at.unshift([spot.fx * W, spot.fy * HH]);
        for (const [x, y] of at) { const b = { x, y, w, h };
          if (x < 0 || y < 0 || x + w > W || y + h > HH || rects.some((r) => hit(b, r, gap))) continue;
          const pad = { x: x - gap, y: y - gap, w: w + 2 * gap, h: h + 2 * gap };
          if (flats.some((f) => (back || !f.back) && hit(pad, f.b, 0) && !smooth(f.p, f.b, pad, f.even))) continue;
          return { x, y, size, fx: x / W, fy: y / HH }; }
      }
    return null;
  }
  const tell = (v) => { if (window.parent !== window && v !== told) { told = v; window.parent.postMessage({ clock: v }, '*'); } };
  window.placeClock = async () => {
    if (cur.overlay === 'congela' && !(PREVIEW && !ROOMVIEW)) return;   // la sala resta ferma
    const my = ++seq;
    if (!wanted()) { el.style.display = 'none'; tell(''); return; }
    // diapositive che scivolano o oggetti in movimento: si misura quando sono fermi
    const moving = $('#content').getAnimations({ subtree: true }).filter((a) => a.playState !== 'finished' && a.effect.getKeyframes().some((k) => k.transform && k.transform !== 'none'));
    if (moving.length) { el.style.display = 'none'; await Promise.all(moving.map((a) => a.finished.catch(() => {}))); if (my !== seq) return; }
    el.textContent = hhmm(); if (el.style.display !== 'block') { el.style.visibility = 'hidden'; el.style.display = 'block'; }
    const o = await obstacles(); if (my !== seq) return;
    const was = el.style.visibility === 'hidden'; const s = find(o);
    if (!s || !$('#content').childElementCount) { el.style.display = 'none'; tell(s ? '' : 'pieno'); return; }
    spot = s; el.style.fontSize = s.size + 'cqh'; el.style.left = s.x / o.W * 100 + '%'; el.style.top = s.y / o.HH * 100 + '%'; el.style.visibility = '';
    if (was) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease' });
    tell('ok');
  };
  setInterval(() => { const t = hhmm(); if (el.style.display === 'block' && el.textContent !== t) el.textContent = t; }, 1000);
  // foto, video e caratteri arrivano dopo: si ricontrolla
  ['load', 'loadedmetadata'].forEach((n) => $('#content').addEventListener(n, () => placeClock(), true));
  document.fonts.ready.then(() => placeClock());
})();

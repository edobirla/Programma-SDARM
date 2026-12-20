/* Condiviso fra pannello e uscita: i riquadri di ogni modello grafico
   (x, y, larghezza, altezza in frazioni dell'immagine del modello). */
window.BOX_DEFS = {
  // le posizioni di partenza combaciano con le grafiche in «grafiche lezione/»
  introduzione: [
    ['header', 'Titolo', '#4ade80', [0.08, 0.55, 0.84, 0.36]],
    ['date', 'Data', '#fb923c', [0.8044, 0.0211, 0.193, 0.0956]],
    ['photo', 'Foto della settimana', '#60a5fa', [0, 0.1474, 1, 0.3305]],
  ],
  // versetto chiave e nota introduttiva con una grafica tutta loro (se caricata)
  intro_versetto: [
    ['photo', 'Foto della settimana', '#60a5fa', [0, 0.1474, 1, 0.3305]],
    ['date', 'Data', '#fb923c', [0.8044, 0.0211, 0.193, 0.0956]],
    ['testo', 'Versetto chiave', '#3b82f6', [0.1, 0.52, 0.8, 0.29]],
    ['riferimento', 'Riferimento', '#ec4899', [0.25, 0.855, 0.5, 0.07]],
  ],
  intro_nota: [
    ['photo', 'Foto della settimana', '#60a5fa', [0, 0.1474, 1, 0.3305]],
    ['date', 'Data', '#fb923c', [0.8044, 0.0211, 0.193, 0.0956]],
    ['testo', 'Nota introduttiva', '#3b82f6', [0.07, 0.52, 0.86, 0.4]],
  ],
  domanda: [
    ['header', 'Titolo del giorno', '#4ade80', [0.03, 0.02, 0.55, 0.10]],
    ['date', 'Data', '#fb923c', [0.75, 0.02, 0.22, 0.10]],
    ['photo', 'Foto', '#60a5fa', [0.0, 0.16, 1.0, 0.35]],
    ['question', 'Domanda', '#c084fc', [0.05, 0.55, 0.90, 0.34]],
    ['riferimento', 'Riferimento', '#ec4899', [0.05, 0.9, 0.90, 0.07]],
  ],
  nota: [
    ['header', 'Titolo del giorno', '#4ade80', [0.03, 0.02, 0.55, 0.10]],
    ['date', 'Data', '#fb923c', [0.75, 0.02, 0.22, 0.10]],
    ['testo', 'Nota', '#3b82f6', [0.07, 0.15, 0.86, 0.70]],
  ],
  versetto_lezione: [
    ['header', 'Titolo del giorno', '#4ade80', [0.03, 0.02, 0.55, 0.10]],
    ['date', 'Data', '#fb923c', [0.75, 0.02, 0.22, 0.10]],
    ['testo', 'Versetto', '#3b82f6', [0.07, 0.15, 0.86, 0.58]],
    ['riferimento', 'Riferimento', '#ec4899', [0.25, 0.78, 0.50, 0.08]],
  ],
  versetto_bibbia: [
    ['testo', 'Versetto', '#3b82f6', [0.07, 0.10, 0.86, 0.60]],
    ['riferimento', 'Riferimento', '#ec4899', [0.25, 0.78, 0.50, 0.08]],
  ],
  // grafiche degli altri contenuti (sfondo, posizione e colore dei testi)
  testo: [['testo', 'Testo', '#cb86db', [0.07, 0.1, 0.86, 0.8]]],
  preghiera: [
    ['titolo', '«Preghiamo per»', '#ee7c90', [0.1, 0.22, 0.8, 0.08]],
    ['nome', 'Nome', '#ffffff', [0.06, 0.28, 0.88, 0.3]],
    ['motivo', 'Motivo', '#f2a3b3', [0.06, 0.6, 0.88, 0.22]],
  ],
  elenco_preghiere: [
    ['titolo', '«Preghiamo per»', '#ee7c90', [0.1, 0.06, 0.8, 0.08]],
    ['elenco', 'Elenco', '#ffffff', [0.14, 0.17, 0.72, 0.76]],
  ],
  timer: [
    ['testo', 'Testo', '#ffffff', [0.1, 0.24, 0.8, 0.1]],
    ['tempo', 'Tempo', '#ffffff', [0.15, 0.36, 0.7, 0.36]],
  ],
  attesa: [['testo', 'Scritta (facoltativa)', '#ffffff', [0.1, 0.4, 0.8, 0.2]]],
};
window.PROFILE_LABELS = { introduzione: 'Intro · titolo', intro_versetto: 'Intro · versetto chiave', intro_nota: 'Intro · nota', domanda: 'Domanda', nota: 'Nota', versetto_lezione: 'Versetto citato', versetto_bibbia: 'Versetto Bibbia',
  testo: 'Testi', preghiera: 'Una preghiera', elenco_preghiere: 'Elenco preghiere', timer: 'Timer', attesa: 'Schermata di attesa' };
window.FONTS = ['Helvetica', 'Helvetica Neue', 'Avenir Next', 'Futura', 'Gill Sans', 'Optima', 'Georgia', 'Palatino', 'Baskerville',
  'Times New Roman', 'Hoefler Text', 'Didot', 'Cochin', 'Arial', 'Verdana', 'Trebuchet MS', 'Montserrat', 'Lato', 'Open Sans', 'Raleway',
  'Playfair Display', 'Merriweather', 'Lora', 'Source Sans Pro', 'Roboto'];
/* introduzione senza modello: sfondo con la foto della settimana e riquadri
   propri (salvati a parte, così non si mescolano con quelli del modello) */
window.introBg = (photo) => (photo ? `linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.65)), url("/media?p=${encodeURIComponent(photo)}") center/cover` : 'linear-gradient(160deg,#3a2a1c,#6b4a2a 45%,#1d2433)');
window.plainIntro = (prof, name) => /^intro/.test(name) && !(prof && prof.template);
const INTRO_PLAIN = { date: [0.1, 0.08, 0.8, 0.1], header: [0.08, 0.26, 0.84, 0.6], testo: [0.08, 0.24, 0.84, 0.58], riferimento: [0.25, 0.85, 0.5, 0.08] };
window.boxesOf = (prof, name) => {
  const plain = window.plainIntro(prof, name);
  const saved = (prof && (plain ? prof.pboxes : prof.boxes)) || {};
  const out = {};
  (window.BOX_DEFS[name] || []).forEach(([k, , , d]) => { if (!(plain && k === 'photo')) out[k] = saved[k] || (plain ? INTRO_PLAIN[k] : d); });
  return out;
};

/* Disegna una diapositiva PowerPoint descritta dal motore (pptx_render).
   Il contenitore deve avere container-type: size: le dimensioni dei testi
   sono in cqh (frazioni dell'altezza), le posizioni in %. `edit` applica le
   modifiche fatte nell'app: {scale, scales: {indice: k}, texts: {indice: "testo"}}. */
/* il riquadro col testo dell'inno: quello con più pezzi di testo (non quelli di schema e layout) */
window.mainBox = (slide) => { let best = -1, main = -1; slide.forEach((s, i) => { const n = s.text && !s.m ? s.text.paras.reduce((a, p) => a + p.runs.length, 0) : 0; if (n > best) { best = n; main = i; } }); return main; };
const SLIDE_IMG = '/media?p=' + encodeURIComponent('@/cache/slides/');
window.slideHTML = (slide, idx, edit) => {
  const e = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const scale = (edit && ((edit.scales && edit.scales[idx]) || edit.scale)) || 1;   // ogni diapositiva ha la sua dimensione
  const override = edit && edit.texts && edit.texts[idx] != null ? edit.texts[idx] : null;
  const main = override != null ? window.mainBox(slide) : -1;
  // modifiche ai singoli riquadri (presentazioni e PDF): {"diapositiva.forma": {lines, f, k, c, a, b}}
  const boxes = (edit && edit.boxes) || {};
  // PDF: si vede la pagina originale; i testi modificati si tolgono dalla pagina e li disegna l'app
  const cut = slide.map((s, k) => (s.pt && boxes[idx + '.' + k] ? k : -1)).filter((k) => k >= 0);
  return slide.map((s0, i) => {
    if (s0.pt && !boxes[idx + '.' + i]) return '';
    if (s0.bgo && cut.length && s0.src) return window.NO_MEDIA ? '' : `<img alt="" src="/api/pdfcut?p=${encodeURIComponent(s0.src)}&n=${s0.n}&cut=${cut.join(',')}" style="position:absolute;inset:0;width:100%;height:100%">`;
    const bx = boxes[idx + '.' + i];
    const s = bx && bx.b ? Object.assign({}, s0, { x: bx.b[0], y: bx.b[1], w: bx.b[2], h: bx.b[3] }) : s0;
    const sc = scale * ((bx && bx.k) || 1);
    const pos = `position:absolute;left:${s.x * 100}%;top:${s.y * 100}%;width:${s.w * 100}%;height:${s.h * 100}%;`;
    const rot = s.rot ? `rotate(${s.rot}deg) ` : '', flip = s.flip ? `scale(${s.flip[0] ? -1 : 1},${s.flip[1] ? -1 : 1})` : '';
    const box = pos + (rot ? `transform:${rot};` : '');
    let html = '';
    // forma già disegnata dal motore (sfondi, sfumature, foto ritagliate, forme libere, contorni)
    // passi di Keynote: tutte le immagini una sopra l'altra; si vede l'ultima (la diapositiva completa)
    if (s0.stg != null) return `<div data-stg="${s0.stg}" style="position:absolute;inset:0;opacity:${s0.stg === slide.length - 1 ? 1 : 0}">${window.NO_MEDIA ? '' : s0.svg.split('{IMG}').join(SLIDE_IMG)}</div>`;
    if (s.svg) html += `<div style="${pos}${rot || flip ? `transform:${rot}${flip};` : ''}${s.fx ? `filter:${s.fx};` : ''}">${window.NO_MEDIA ? s.svg.replace(/<image[^>]*>/g, '') : s.svg.split('{IMG}').join(SLIDE_IMG)}</div>`;
    else {
      if (s.fill) html += `<div style="${box}background:${s.fill}"></div>`;
      if (s.img && !window.NO_MEDIA) html += `<img src="/media?p=${encodeURIComponent('@/cache/slides/' + s.img)}" alt="" style="${box}object-fit:fill">`;
    }
    if (s.text) {
      const t = s.text, pad = s.pad || [0, 0, 0, 0];
      let paras = t.paras;
      // testo modificato: righe semplici (vecchie modifiche) o righe con corsivo/grassetto/colore
      if (i === main) paras = window.linesToParas(Array.isArray(override) ? override : override.split('\n').map((line) => [{ t: line }]), t.paras, true);
      if (bx) {
        if (bx.lines) paras = window.linesToParas(bx.lines, t.paras, false);
        if (bx.f || bx.c || bx.a) paras = paras.map((p) => Object.assign({}, p, bx.a ? { a: bx.a } : {},
          { runs: p.runs.map((r) => Object.assign({}, r, bx.f ? { f: bx.f } : {}, bx.c ? { c: bx.c } : {})) }));
      }
      const para = (p, j) => {
        const st = `text-align:${p.a};font-size:calc(${p.s * sc * 100}cqh * var(--af, 1));min-height:1em;flex-shrink:0;`
          + (p.lha ? `line-height:calc(${p.lha * sc * 100}cqh * var(--af, 1));` : p.lh ? `line-height:${p.lh};` : '')
          + (p.sb ? `margin-top:${p.sb * sc * 100}cqh;` : '') + (p.sa ? `margin-bottom:${p.sa * sc * 100}cqh;` : '')
          + (p.ml || p.ind ? `padding-left:${p.ml * 100}cqw;text-indent:${p.ind * 100}cqw;` : '');
        const bu = p.bu ? `<span style="display:inline-block;text-indent:0;${p.ind < 0 ? `min-width:${-p.ind * 100}cqw;` : 'margin-right:.4em;'}color:${p.bu.c};font-size:${p.bu.s * 100}%">${e(p.bu.t)}</span>` : '';
        return `<div data-pi="${j}" style="${st}">${bu}${p.runs.map((r) => `<span style="font-size:${(r.s / (p.s || r.s || 1)) * 100}%;font-family:'${e(r.f)}','Helvetica Neue',Helvetica,sans-serif;${r.b ? 'font-weight:700;' : ''}${r.i ? 'font-style:italic;' : ''}${r.cap ? 'text-transform:uppercase;' : ''}${r.u ? 'text-decoration:underline;' : ''}${r.bl ? `vertical-align:${r.bl * 100}%;font-size:${(r.s / (p.s || r.s || 1)) * 66}%;` : ''}${r.c ? 'color:' + r.c : ''}">${e(r.t)}</span>`).join('')}</div>`;
      };
      html += `<div class="sl-text${t.fit ? ' af' : ''}" style="${box}display:flex;flex-direction:column;justify-content:${t.anchor};padding:${pad[1] * 100}cqh ${pad[2] * 100}cqw ${pad[3] * 100}cqh ${pad[0] * 100}cqw;box-sizing:border-box;white-space:${t.nowrap ? 'pre' : 'pre-wrap'};overflow-wrap:break-word">`
        + paras.map(para).join('') + '</div>';
    }
    // forma animabile: un contenitore grande quanto la diapositiva, che ruota/ingrandisce attorno al centro della forma
    return s.id && html ? `<div data-sp="${s.id}" data-bb="${s.x} ${s.y} ${s.w} ${s.h}" style="position:absolute;inset:0;pointer-events:none;transform-origin:${(s.x + s.w / 2) * 100}% ${(s.y + s.h / 2) * 100}%">${html}</div>` : html;
  }).join('');
};

/* righe scritte nell'editor → paragrafi: ogni riga prende lo stile del paragrafo
   originale nella stessa posizione (punto elenco, rientri, carattere) */
window.linesToParas = (lines, orig, plain) => lines.map((runs, j) => {
  const p0 = orig[Math.min(j, orig.length - 1)] || {}, r0 = (p0.runs && p0.runs.find((r) => r.t.trim())) || (orig[0] && orig[0].runs[0]) || { s: 0.08, f: '', c: '#fff' };
  return Object.assign({}, p0, plain ? { bu: null, a: p0.a || 'center' } : {}, { s: r0.s, runs: runs.map((r) => Object.assign({}, r0, r.i == null ? {} : { i: r.i, b: r.b }, { t: r.t, c: r.c || r0.c })) });
});
/* riquadri con «adatta il testo alla forma»: se il testo esce, si rimpicciolisce
   finché ci sta (come fa PowerPoint). Vale ovunque si disegnino diapositive. */
window.fitSlideText = (all) => document.querySelectorAll(all ? '.sl-text.af' : '.sl-text.af:not([data-fit])').forEach((el) => {
  if (!el.clientHeight) return;                    // non ancora visibile: si riprova dopo
  el.dataset.fit = 1; el.style.removeProperty('--af');
  if (el.scrollHeight <= el.clientHeight + 1) return;
  let lo = 0.25, hi = 1;
  for (let k = 0; k < 7; k++) { const mid = (lo + hi) / 2; el.style.setProperty('--af', mid); if (el.scrollHeight <= el.clientHeight + 1) lo = mid; else hi = mid; }
  el.style.setProperty('--af', lo);
});
if (window.MutationObserver) {
  let queued = false;
  new MutationObserver(() => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; window.fitSlideText(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('resize', () => window.fitSlideText(true));
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => window.fitSlideText(true));
}

/* orologio sul logo dell'animazione di attesa: ore intorno e lancette sopra, senza cerchio.
   ponytail: misure del logo in church-idle-loop.mp4 (1920×1080, centro 960,497); con un video diverso vanno ritoccate qui */
window.CLOCK_DIALS = [['lineette', 'Lineette'], ['quattro', '3, 6, 9, 12'], ['dodici', 'Tutti i numeri']];
window.idleClockStyle = (st) => (st.idle_clock === undefined ? 'lineette' : st.idle_clock);
window.HAND_COLOR = '#2f7de1';
window.logoClock = (dial, color, small) => {
  const col = /^#[0-9a-f]{6}$/i.test(color) ? color : HAND_COLOR, [r, g, b] = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
  const edge = r * .3 + g * .59 + b * .11 < 90 ? '#fff' : '#14191c';   // bordo a contrasto: si vede sia sul logo sia sul fondo scuro
  const X = 960, Y = 497, d = new Date(), m = d.getMinutes() * 6 + d.getSeconds() / 10, h = (d.getHours() % 12) * 30 + m / 12; let out = '';
  for (let i = 1; dial && i <= 12; i++) {
    const q = i % 3 === 0, a = i * Math.PI / 6;
    if (dial === 'dodici' || (dial === 'quattro' && q)) out += `<text x="${(X + 375 * Math.sin(a)).toFixed(1)}" y="${(Y - 375 * Math.cos(a)).toFixed(1)}" dy=".355em" text-anchor="middle" font-size="${q ? 76 : 60}" font-weight="600" fill="#fff">${i}</text>`;
    else out += `<line x1="${X}" y1="${Y - 400}" x2="${X}" y2="${Y - (q ? 340 : 362)}" transform="rotate(${i * 30} ${X} ${Y})" stroke="#fff" stroke-width="${q ? 13 : 8}" stroke-linecap="round"/>`;
  }
  const hand = (k, len, w, deg) => `<g data-hand="${k}" transform="rotate(${deg} ${X} ${Y})">${[[edge, w + 12], [col, w]].map(([c, sw]) => `<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y - len}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`).join('')}</g>`;
  if (dial) out += hand('h', 185, 24, h) + hand('m', 300, 15, m) + `<circle cx="${X}" cy="${Y}" r="20" fill="${col}" stroke="${edge}" stroke-width="6"/>`;
  return `<svg viewBox="${small ? '520 57 880 880' : '0 0 1920 1080'}" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%;font-family:-apple-system,system-ui,sans-serif" role="img" aria-label="Orologio">${small ? `<image href="/assets/logo-bianco.png" x="740" y="313" width="440" height="368"/>` : ''}${out}</svg>`;
};
// le lancette camminano da sole, senza ridisegnare il resto
setInterval(() => document.querySelectorAll('[data-hand]').forEach((g) => { const d = new Date(), m = d.getMinutes() * 6 + d.getSeconds() / 10;
  g.setAttribute('transform', `rotate(${g.dataset.hand === 'm' ? m : (d.getHours() % 12) * 30 + m / 12} 960 497)`); }), 1000);

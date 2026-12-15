/* Riepilogo dell'anno: le schede (uguali nel pannello e sui proiettori). I numeri arrivano da
   /api/wrapped (stats.py); le schede senza dati non compaiono. Misure in cqh = frazioni dello schermo. */
'use strict';
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (n) => Number(n).toLocaleString('it-IT', { useGrouping: 'always' });
  const N = (n) => `<span data-n="${n}">${num(n)}</span>`;
  const P = (n, one, many) => (n === 1 ? one : many);
  const of = (n, one, many) => num(n) + ' ' + P(n, one, many);
  const hours = (s) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60);
    return h >= 10 ? `${N(Math.round(s / 3600))}<small>ore</small>` : h ? `${N(h)}<small>${P(h, 'ora', 'ore')}</small>${m ? ` ${N(m)}<small>min</small>` : ''}` : `${N(Math.max(1, m))}<small>${P(m, 'minuto', 'minuti')}</small>`; };
  const hoursTxt = (s) => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? of(h, 'ora', 'ore') + (m && h < 10 ? ' e ' + of(m, 'minuto', 'minuti') : '') : of(Math.max(1, m), 'minuto', 'minuti'); };
  const date = (iso) => new Date(iso + 'T12:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' });
  // parole lunghe: più piccole, così stanno sempre nello schermo
  const fitWord = (t, max) => Math.min(max, Math.round(230 / Math.max(6, t.length) * 10) / 10);
  const hymn = (h) => (h.num ? String(h.num).replace(/^0+/, '') + ' · ' : '') + h.name;
  const card = (look, body, kicker) => `<div class="wr ${look}"><i></i><i></i><i></i>${kicker ? `<div class="wr-k">${kicker}</div>` : ''}${body}</div>`;
  const big = (look, k, value, label, note) => card(look, `<div class="wr-big">${value}</div><div class="wr-l">${label}</div>${note ? `<div class="wr-note">${note}</div>` : ''}`, k);
  const bars = (rows, one, many) => { const top = Math.max(...rows.map((r) => r[1]));
    return `<div class="wr-rows">${rows.map(([t, v], i) => `<div style="--d:${i * .12}s"><b>${i + 1}</b><span class="t">${esc(t)}</span><span class="v">${of(v, one, many)}</span><em style="width:${v / top * 100}%"></em></div>`).join('')}</div>`; };

  window.wrappedCards = (d) => {
    const h = d.hymns, m = d.music, v = d.verses, out = [], MESI = ['G', 'F', 'M', 'A', 'M', 'G', 'L', 'A', 'S', 'O', 'N', 'D'];
    out.push(card('a center', `<div class="wr-logo"></div><div class="wr-year">${d.year}</div><div class="wr-l">Il nostro anno insieme</div>${d.days ? `<div class="wr-note">${of(d.days, 'giorno', 'giorni')} di lode, Parola e preghiera</div>` : ''}`));
    if (h.n) {
      out.push(big('b', 'Abbiamo cantato', N(h.n), P(h.n, 'inno', 'inni'), h.distinct < h.n ? `${of(h.distinct, 'inno diverso', 'inni diversi')}, alcuni più di una volta` : 'Mai lo stesso due volte'));
      if (h.top.length > 2) out.push(card('c', bars(h.top.map((x) => [hymn(x), x.count]), 'volta', 'volte'), 'Gli inni più cantati'));
      if (h.topics.length) { const t = h.topics[0], rest = h.topics.slice(1).map((x) => esc(x[0]));
        out.push(card('d', `<div class="wr-word" style="font-size:${fitWord(t[0], 22)}cqh">${esc(t[0])}</div><div class="wr-l">${of(t[1], 'inno', 'inni')} su questo argomento</div>${rest.length ? `<div class="wr-note">Poi: ${rest.join(' · ')}</div>` : ''}`, 'Il tema che abbiamo cantato di più')); }
      if (h.open.length || h.close.length) out.push(card('e', `<div class="wr-two">${[['Per aprire', h.open[0]], ['Per chiudere', h.close[0]]].filter((x) => x[1]).map(([l, x]) => `<div><span>${l}</span><b>${esc(x.name)}</b><span>${x.num ? 'Inno ' + String(x.num).replace(/^0+/, '') + ' · ' : ''}${of(x.count, 'volta', 'volte')}</span></div>`).join('')}</div>`, 'Gli inni che hanno aperto e chiuso il culto'));
      if (h.books.length > 1) out.push(card('f', bars(h.books, 'inno', 'inni'), 'Da quali innari'));
    }
    if (m.secs >= 60) out.push(big('g', 'Musica suonata', hours(m.secs), m.tracks > 1 ? `con ${of(m.tracks, 'brano diverso', 'brani diversi')}` : 'di musica', m.top[0] ? `Il più ascoltato: <b>${esc(m.top[0].name)}</b>, ${of(m.top[0].count, 'volta', 'volte')}` : ''));
    if (v.n) out.push(big('h', 'Abbiamo letto', N(v.n), P(v.n, 'versetto', 'versetti') + ' della Bibbia', `${v.top[0].count > 1 ? `Il più letto: <b>${esc(v.top[0].name)}</b> · ` : ''}Il libro più aperto: <b>${esc(v.books[0][0])}</b>`));
    if (d.lesson.n) out.push(big('b', 'Scuola del Sabato', N(d.lesson.n), P(d.lesson.n, 'domanda studiata', 'domande studiate') + ' insieme', `in ${of(d.lesson.days, 'giorno', 'giorni')} di lezione`));
    if (h.n && h.months.filter(Boolean).length > 1) { const top = Math.max(...h.months);
      out.push(card('a', `<div class="wr-months">${h.months.map((x, i) => `<div style="--d:${i * .05}s"><span>${x || ''}</span><em style="height:${x / top * 100}%" class="${x === top ? 'max' : ''}"></em><b>${MESI[i]}</b></div>`).join('')}</div>
        ${h.record ? `<div class="wr-note">Il giorno con più inni: <b>${date(h.record.date)}</b>, ${num(h.record.n)}</div>` : ''}`, 'Inni, mese per mese')); }
    const tiles = [[d.prayers, 'richiesta di preghiera', 'richieste di preghiera'], [d.decks.slides, 'diapositiva proiettata', 'diapositive proiettate'], [d.video.n, 'video guardato', 'video guardati'], [d.pauses, 'pausa con il timer', 'pause con il timer']].filter((x) => x[0]);
    if (tiles.length > 1) out.push(card('c', `<div class="wr-tiles">${tiles.map(([n, a, b]) => `<div><b>${N(n)}</b><span>${P(n, a, b)}</span></div>`).join('')}</div>`, 'E poi ancora'));
    if (h.sung > 9 && h.never) out.push(big('d', 'Ancora da scoprire', N(h.never), `${P(h.never, 'inno che non abbiamo', 'inni che non abbiamo')} ancora cantato`, `${esc(h.book)} · un buon proposito per il ${d.year + 1}`));
    const sum = [[h.n, 'inni'], [v.n, 'versetti'], [d.lesson.n, 'domande della lezione'], [Math.round(m.secs / 3600), 'ore di musica'], [d.prayers, 'preghiere'], [d.days, 'giorni insieme']].filter((x) => x[0]);
    if (sum.length > 2) out.push(card('h', `<div class="wr-tiles">${sum.map(([n, l]) => `<div><b>${N(n)}</b><span>${l}</span></div>`).join('')}</div><div class="wr-l">A Dio la gloria</div>`, `Il nostro ${d.year}`));
    return out;
  };
  window.wrappedHTML = (d, i) => wrappedCards(d)[i] || '';
  // i numeri salgono fino al valore vero (solo sui proiettori e in anteprima)
  window.countUp = (root) => root.querySelectorAll('[data-n]').forEach((el) => { const n = +el.dataset.n, t0 = performance.now(), D = Math.min(1600, 500 + n * 25);
    const f = (t) => { const k = Math.min(1, Math.max(0, t - t0) / D); el.textContent = num(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
    setTimeout(() => { el.textContent = num(n); }, D + 100); });   // finestra in secondo piano: il valore finale c'è comunque
})();

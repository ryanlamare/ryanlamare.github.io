/* Part 5 draft charts (12 Jan 2027 talk). Every chart that reads part5_full_data.js (build/p5_full.py) counts awards by
   the year they were issued, through the release cut-off (the last year is partial, noted under each chart); the 2016
   take-off and the deadline rushes count them by when the case was filed. The repeat-player, big-firm, 2008-crash and
   coefficient backups still use numbers copied from analysis/output/tables at eb3bdfd (filings through 2015), named on
   each block. Uses the chart helpers
   defined in index.html (el, tip, frame, C). Ink for context, red for the highlight. */
(function () {
  const axisY = (svg, X0, X1, Y, ticks, fmt) => ticks.forEach(v => {
    el('line', { x1: X0, x2: X1, y1: Y(v), y2: Y(v), stroke: C.rule, 'stroke-width': 1 }, svg);
    el('text', { x: X0 - 12, y: Y(v) + 5, 'text-anchor': 'end', 'font-size': 15, fill: C.muted }, svg, fmt(v));
  });
  const line = (svg, pts, X, Y, col, nm, unit) => {
    el('path', { d: pts.map((p, j) => (j ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join(''), fill: 'none', stroke: col,
      'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
    pts.forEach(p => {
      tip(el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 4.5, fill: col, stroke: C.paper, 'stroke-width': 2 }, svg), `${nm}, ${p[0]}: ${p[1]}${unit}`);
      tip(el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 13, fill: 'transparent' }, svg), `${nm}, ${p[0]}: ${p[1]}${unit}`);
    });
  };
  const seam = (svg, x, m, H, label) => {
    el('line', { x1: x, x2: x, y1: m.t, y2: H - m.b, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, svg);
    el('text', { x: x + 8, y: m.t + 16, 'font-size': 14, fill: C.muted }, svg, label);
  };
  const upto = (svg, x, y) => { if (window.P5F && P5F.partial)   // the last award year runs only to the cut-off
    el('text', { x, y, 'text-anchor': 'end', 'font-size': 13, fill: C.muted }, svg, `${P5F.last_year}: January to ${P5F.last_month}`); };

  /* how employees with a money claim win, by award year: money, or a win without money (P5F.mwins) */
  if (document.getElementById('ch-wins') && window.P5F) {
    const d = P5F.mwins, W = 1088, H = 400, svg = frame('ch-wins', W, H), m = { l: 56, r: 170, t: 12, b: 36 }, y1 = 80;
    const bw = (W - m.l - m.r) / d.length, Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 20, 40, 60, 80], v => v + '%');
    d.forEach(([yr, mon, non, n], j) => {
      const x = m.l + j * bw + 2, w = bw - 4;
      tip(el('rect', { x, y: Y(mon), width: w, height: Y(0) - Y(mon), fill: C.ink }, svg), `${yr}: ${mon}% won money (${n} awards)`);
      tip(el('rect', { x, y: Y(mon + non) + 1, width: w, height: Y(mon) - Y(mon + non) - 1, fill: C.red }, svg), `${yr}: ${non}% won something other than money`);
      if (yr % 5 === 0) el('text', { x: x + w / 2, y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, yr);
    });
    const last = d[d.length - 1], xl = m.l + d.length * bw + 10;
    el('text', { x: xl, y: Y(last[1] / 2) + 5, 'font-size': 16, 'font-weight': 700, fill: C.ink }, svg, 'Won money');
    el('text', { x: xl, y: Y(last[1] + last[2] / 2) + 5, 'font-size': 16, 'font-weight': 700, fill: C.red }, svg, 'Won, but no money');
    upto(svg, W - m.r, H - m.b + 46);
  }

  /* numbers from the coded file into [data-p5] (part5_full_data.js, build/p5_full.py) */
  if (window.P5F) {
    const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const get = p => p.split('.').reduce((o, k) => o[k], P5F);
    document.querySelectorAll('[data-p5]').forEach(e => {
      const v = get(e.dataset.p5);
      e.textContent = typeof v !== 'number' ? (/^\d{4}-\d\d-\d\d$/.test(v) ? `${MON[+v.slice(5, 7) - 1]} ${v.slice(0, 4)}` : v)
        : e.dataset.fix ? v.toFixed(+e.dataset.fix)
        : (Number.isInteger(v) && v > 1900 && v < 2100) ? String(v) : v.toLocaleString('en-US');   // data-fix="2": odds ratios such as 0.90
    });
  }
  const xyears = (svg, X, x0, x1, y) => { for (let v = Math.ceil(x0 / 5) * 5; v <= x1; v += 5)
    el('text', { x: X(v), y, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, v); };
  const stack = (svg, d, X0, bw, Y, parts, yr) => d.forEach((row, j) => {   // parts: [[index, colour, label], ...] bottom up
    const x = X0 + j * bw + 2, w = bw - 4; let y0 = 0;
    parts.forEach(([i, col, lab], q) => {
      const v = row[i]; if (!v) return;
      tip(el('rect', { x, y: Y(y0 + v), width: w, height: Math.max(0, Y(y0) - Y(y0 + v) - (q ? 1 : 0)), fill: col }, svg), `${row[0]}: ${v} awards ${lab}`);
      y0 += v;
    });
  });

  /* discrimination claims by year filed, and the counterfactual without the 1999 rule (P5F.disc): from 2000 the
     discrimination cases keep their 1995-98 ratio to the other cases that are not record clearing; the band runs
     between the lowest and highest yearly ratio of 1995-98 */
  if (document.getElementById('ch-disc') && window.P5F) {
    const D = P5F.disc, s = D.series, x0 = s[0][0], x1 = P5F.last_year;
    const W = 1088, H = 400, svg = frame('ch-disc', W, H), m = { l: 56, r: 120, t: 12, b: 36 };
    const y1 = Math.ceil(Math.max(...s.map(p => p[1]), ...D.cf.map(p => p[3])) / 10) * 10;
    const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, Array.from({ length: y1 / 10 + 1 }, (_, i) => i * 10), v => v);
    xyears(svg, X, x0, x1, H - m.b + 26);
    el('line', { x1: X(1999.5), x2: X(1999.5), y1: m.t, y2: H - m.b, stroke: C.red, 'stroke-width': 2 }, svg);
    el('text', { x: X(1999.5) + 10, y: m.t + 18, 'font-size': 15, 'font-weight': 700, fill: C.red }, svg, '1999: discrimination claims no longer have to be arbitrated');
    el('line', { x1: X(1991), x2: X(1991), y1: m.t, y2: H - m.b, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, svg);
    el('text', { x: X(1991) + 10, y: H - m.b - 44, 'font-size': 15, 'font-weight': 700, fill: C.ink }, svg, '1991: Gilmer');
    el('text', { x: X(1991) + 10, y: H - m.b - 24, 'font-size': 14, fill: C.muted }, svg, 'brokers’ discrimination claims');
    el('text', { x: X(1991) + 10, y: H - m.b - 6, 'font-size': 14, fill: C.muted }, svg, 'go to arbitration');
    seam(svg, X(2007.5), { t: m.t + 40, b: m.b }, H, 'Coded by Claude from 2008');
    const g = el('g', { class: 'cf' }, svg), P = pts => pts.map((p, j) => (j ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[1])).join('');
    tip(el('path', { d: P(D.cf.map(p => [p[0], p[2]]).concat(D.cf.slice().reverse().map(p => [p[0], p[3]]))) + 'Z',
      fill: C.red, 'fill-opacity': 0.12 }, g), 'Range from the lowest to the highest 1995-98 ratio');
    const s99 = s.find(p => p[0] === 1999);
    el('path', { d: P([s99].concat(D.cf.map(p => [p[0], p[1]]))), fill: 'none', stroke: C.red, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }, g);
    D.cf.forEach(p => tip(el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 10, fill: 'transparent' }, g), `Without the 1999 rule, ${p[0]}: about ${Math.round(p[1])}`));
    const lc = D.cf[D.cf.length - 1], lo = s[s.length - 1];
    el('text', { x: X(x1) + 12, y: Y(lc[1]) - 2, 'font-size': 15, 'font-weight': 700, fill: C.red }, g, 'Without the');
    el('text', { x: X(x1) + 12, y: Y(lc[1]) + 16, 'font-size': 15, 'font-weight': 700, fill: C.red }, g, '1999 rule');
    line(svg, s, X, Y, C.ink, 'Awards with a discrimination claim', '');
    el('text', { x: X(x1) + 12, y: Y(lo[1]) + 5, 'font-size': 15, 'font-weight': 700, fill: C.ink }, svg, 'Observed');
    upto(svg, X(x1), H - m.b + 46);
  }

  /* backup: was it the 1999 rule? Each common claim type's change in awards a year, 1992-98 to 1999-2005, hand-coded file
     (P5F.types.series: [type, % change, a year before, a year after], sorted; other_row: all awards with no discrimination
     claim, drawn as an outline) */
  if (document.getElementById('ch-types') && window.P5F) {
    const T = P5F.types, rows = T.series.concat([null, T.other_row]);
    const NM = { discrimination: 'Discrimination', wrongful_term: 'Wrongful termination', compensation: 'Pay and commissions',
      defamation: 'Defamation', contract: 'Breach of contract', fraud_misrep: 'Fraud or misrepresentation',
      reformation_u5: 'Clearing a record, with other claims', other_all: 'All other awards' };
    const pct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';
    const W = 1088, H = 400, svg = frame('ch-types', W, H), m = { l: 330, r: 80, t: 8, b: 36 };
    const lo = -100, hi = Math.ceil(Math.max(...rows.filter(Boolean).map(p => p[1])) / 50) * 50;
    const X = v => m.l + (v - lo) / (hi - lo) * (W - m.l - m.r), ph = (H - m.t - m.b) / rows.length, bh = ph * 0.62;
    for (let v = lo; v <= hi; v += 50) {
      el('line', { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: v ? C.rule : C.ink, 'stroke-width': v ? 1 : 1.5 }, svg);
      el('text', { x: X(v), y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, pct(v));
    }
    rows.forEach((r, j) => {
      if (!r) return;
      const [u, v, a, b] = r, yc = m.t + (j + .5) * ph, hot = u === 'discrimination', agg = u === 'other_all';
      const col = hot ? C.red : C.ink;
      el('text', { x: m.l - 16, y: yc + 5, 'text-anchor': 'end', 'font-size': 16, 'font-weight': hot || agg ? 700 : 400, fill: col }, svg, NM[u] || u);
      tip(el('rect', { x: Math.min(X(0), X(v)), y: yc - bh / 2, width: Math.abs(X(v) - X(0)), height: bh,
        fill: agg ? 'none' : col, stroke: agg ? col : 'none', 'stroke-width': 2 }, svg), `${NM[u] || u}: ${a} awards a year in 1992-98, ${b} in 1999-2005`);
      el('text', { x: X(v) + (v < 0 ? -8 : 8), y: yc + 5, 'text-anchor': v < 0 ? 'end' : 'start', 'font-size': 15, 'font-weight': 700, fill: col }, svg, pct(v));
    });
  }

  /* backup: do brokers win more often? Share of awards the broker won by year filed (P5F.wins.series: [year, all awards,
     awards that are not record clearing]); the second line shows at step 2 (.nr in part4.css) */
  if (document.getElementById('ch-winrate') && window.P5F) {
    const s = P5F.wins.series, x0 = s[0][0], x1 = P5F.last_year;
    const W = 1088, H = 400, svg = frame('ch-winrate', W, H), m = { l: 64, r: 170, t: 12, b: 36 };
    const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - v / 100 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 20, 40, 60, 80, 100], v => v + '%');
    xyears(svg, X, x0, x1, H - m.b + 26);
    seam(svg, X(2007.5), { t: m.t + 40, b: m.b }, H, 'Coded by Claude from 2008');
    const L = s[s.length - 1], g = el('g', { class: 'nr' }, svg);
    line(svg, s.map(p => [p[0], p[1]]), X, Y, C.red, 'All awards', '%');
    el('text', { x: X(x1) + 12, y: Y(L[1]) + 5, 'font-size': 15, 'font-weight': 700, fill: C.red }, svg, 'All awards');
    line(g, s.map(p => [p[0], p[2]]), X, Y, C.ink, 'Leaving out record clearing', '%');
    el('text', { x: X(x1) + 12, y: Y(L[2]) + 5, 'font-size': 15, 'font-weight': 700, fill: C.ink }, g, 'Leaving out');
    el('text', { x: X(x1) + 12, y: Y(L[2]) + 23, 'font-size': 15, 'font-weight': 700, fill: C.ink }, g, 'record clearing');
    upto(svg, X(x1), H - m.b + 46);
  }

  /* what filled the forum: cases by year filed and what the broker asked for (P5F.mix: [year, record clearing,
     discrimination, other]) */
  if (document.getElementById('ch-mix') && window.P5F) {
    const d = P5F.mix.series, W = 1088, H = 400, svg = frame('ch-mix', W, H), m = { l: 64, r: 20, t: 12, b: 36 };
    const y1 = Math.ceil(Math.max(...d.map(p => p[1] + p[2] + p[3])) / 200) * 200, bw = (W - m.l - m.r) / d.length;
    const Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, Array.from({ length: y1 / 200 + 1 }, (_, i) => i * 200), v => v.toLocaleString('en-US'));
    stack(svg, d, m.l, bw, Y, [[3, C.ink, 'other disputes'], [2, C.muted, 'with a discrimination claim'], [1, C.red, 'asking only to clear a record']]);
    svg.querySelectorAll('rect').forEach(r => r.classList.add('mb', ...(r.getAttribute('fill') === C.red ? ['rr'] : [])));
    d.forEach((p, j) => { if (p[0] % 5 === 0) el('text', { x: m.l + (j + .5) * bw, y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, p[0]); });
    upto(svg, W - m.r, H - m.b + 46);
    /* click 2 (Ryan, 7 Dec 2026; the customer-complaint call moved to the next slide the same day): the bars fade and a line follows the awards that are not record clearing, with the
       averages the call quotes (mix.nonrec_early over win.early, mix.nonrec_recent over win.recent) */
    const tg = el('g', { class: 'mtr' }, svg), cx = j => m.l + (j + .5) * bw, nr = d.map(p => p[2] + p[3]);
    el('path', { d: nr.map((v, j) => (j ? 'L' : 'M') + cx(j) + ' ' + Y(v)).join(''), fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }, tg);
    nr.forEach((v, j) => tip(el('circle', { cx: cx(j), cy: Y(v), r: 4, fill: C.ink, stroke: C.paper, 'stroke-width': 1.5 }, tg), `${d[j][0]}: ${v} awards not clearing a record`));
    const span = w => { const [a, b] = w.split('-'); return [+a, +(a.slice(0, 2) + b)]; };
    [[P5F.win.early, P5F.mix.nonrec_early], [P5F.win.recent, P5F.mix.nonrec_recent]].forEach(([w, v]) => {
      const [a, b] = span(w), ja = d.findIndex(p => p[0] === a), jb = d.findIndex(p => p[0] === b);
      el('line', { x1: cx(ja) - bw / 2, x2: cx(jb) + bw / 2, y1: Y(v), y2: Y(v), stroke: C.red, 'stroke-width': 3 }, tg);
      el('text', { x: (cx(ja) + cx(jb)) / 2, y: Y(Math.max(...nr.slice(ja, jb + 1))) - 24, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: C.red }, tg, `${v} a year, ${w}`);
    });
  }

  /* what a request to clear a record was about (P5F.shift: [award year, about the firm's termination notice, only about a
     customer's complaint]), as shares of each year's requests; the complaint share sits on the baseline. Each click keeps the
     years its call is about and fades the rest (part4.css): 1 the hand-coded years (.sk), 2 the seam window the call quotes
     (.sw), 3 the years from shift.cross (.sx); 4 shows every year */
  if (document.getElementById('ch-shift') && window.P5F) {
    const d = P5F.shift.series, W = 1088, H = 400, svg = frame('ch-shift', W, H), m = { l: 64, r: 20, t: 34, b: 36 };
    const bw = (W - m.l - m.r) / d.length, Y = v => H - m.b - v / 100 * (H - m.t - m.b);
    const yr = (w, end) => { const [a, b] = w.split('-'); return end ? +(a.slice(0, 2) + b) : +a; };
    const w0 = yr(P5F.shift.seam_pre_w), w1 = yr(P5F.shift.seam_post_w, true);
    axisY(svg, m.l, W - m.r, Y, [0, 25, 50, 75, 100], v => v + '%');
    d.forEach((p, j) => {
      const n = p[1] + p[2], sc = 100 * p[2] / n, x = m.l + j * bw + bw * .12, w = bw * .76;
      const g = el('g', { class: ['sb', p[0] < 2008 ? 'sk' : 'sf', p[0] >= w0 && p[0] <= w1 ? 'sw' : '', p[0] >= P5F.shift.cross ? 'sx' : ''].join(' ').trim() }, svg);
      tip(el('rect', { x, y: Y(100), width: w, height: Y(sc) - Y(100), fill: C.ink }, g), `${p[0]}: ${p[1]} of ${n} requests about the firm's termination notice`);
      tip(el('rect', { x, y: Y(sc), width: w, height: Y(0) - Y(sc), fill: C.red }, g), `${p[0]}: ${p[2]} of ${n} requests only about a customer's complaint`);
      if (p[0] % 5 === 0) el('text', { x: x + w / 2, y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, p[0]);
    });
    const sx = m.l + d.findIndex(p => p[0] === 2008) * bw;      // the seam: hand coding to Claude's coding
    el('line', { x1: sx, x2: sx, y1: m.t - 30, y2: H - m.b, stroke: C.muted, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, svg);
    el('text', { x: sx - 10, y: m.t - 12, 'text-anchor': 'end', 'font-size': 15, fill: C.muted }, svg, 'Hand-coded');
    el('text', { x: sx + 10, y: m.t - 12, 'font-size': 15, fill: C.muted }, svg, 'Coded by Claude');
    upto(svg, W - m.r, H - m.b + 46);
  }

  /* the old disputes: awards that are not record clearing, by year filed (P5F.mix: [year, record clearing, discrimination, other]) */
  if (document.getElementById('ch-old') && window.P5F) {
    const d = P5F.mix.series, W = 1088, H = 400, svg = frame('ch-old', W, H), m = { l: 64, r: 20, t: 12, b: 36 };
    const y1 = Math.ceil(Math.max(...d.map(p => p[2] + p[3])) / 50) * 50, bw = (W - m.l - m.r) / d.length;
    const Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, Array.from({ length: y1 / 50 + 1 }, (_, i) => i * 50), v => v);
    stack(svg, d, m.l, bw, Y, [[3, C.ink, 'other disputes'], [2, C.muted, 'with a discrimination claim']]);
    d.forEach((p, j) => { if (p[0] % 5 === 0) el('text', { x: m.l + (j + .5) * bw, y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, p[0]); });
    seam(svg, m.l + d.findIndex(p => p[0] === 2008) * bw, m, H, 'Coded by Claude from 2008');
    upto(svg, W - m.r, H - m.b + 46);
  }

  /* when record clearing took off: filings by quarter, AdvisorLaw with its affiliates on top (P5F.when: ['YYYYQn', AdvisorLaw, others]).
     Each dated marker appears at its click (.mk1-.mk3, shown by the slide's .at1-.at3) */
  if (document.getElementById('ch-when') && window.P5F) {
    const d = P5F.when.series, W = 1088, H = 400, svg = frame('ch-when', W, H), m = { l: 56, r: 20, t: 12, b: 36 };
    const y1 = Math.ceil((Math.max(...d.map(p => p[1] + p[2])) + 40) / 50) * 50, bw = (W - m.l - m.r) / d.length;   // headroom for the labels
    const Y = v => H - m.b - v / y1 * (H - m.t - m.b), q = s => d.findIndex(p => p[0] === s);
    axisY(svg, m.l, W - m.r, Y, Array.from({ length: y1 / 50 + 1 }, (_, i) => i * 50), v => v);
    // no shading for filing quarters whose awards are still coming in (Ryan, 7 Dec 2026: he says so in the talk)
    d.forEach(([lab, a, o], j) => {
      const x = m.l + j * bw + 1.5, w = bw - 3;
      if (o) tip(el('rect', { x, y: Y(o), width: w, height: Y(0) - Y(o), fill: C.ink }, svg), `Filed ${lab.replace('Q', ' Q')}: ${o} by other lawyers or none`);
      if (a) tip(el('rect', { x, y: Y(o + a), width: w, height: Math.max(0, Y(o) - Y(o + a) - 1), fill: C.red }, svg), `Filed ${lab.replace('Q', ' Q')}: ${a} by AdvisorLaw or its affiliates`);
      if (lab.endsWith('Q1') && +lab.slice(0, 4) % 2 === 0) el('text', { x: x + 2 * bw - 1.5, y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, lab.slice(0, 4));
    });
    const mark = (cls, x, top, lines, anchor, ly, tx = x + (anchor === 'end' ? -8 : 8)) => {
      const g = el('g', { class: cls }, svg);
      el('line', { x1: x, x2: x, y1: top, y2: H - m.b, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g);
      lines.forEach((t, i) => el('text', { x: tx, y: ly + i * 18, 'text-anchor': anchor, 'font-size': 15,
        'font-weight': i ? 500 : 700, fill: i ? C.muted : C.ink }, g, t));
      return g;
    };
    // 6 June 2016 (when.link_rule): every firm's website must link to BrokerCheck; AdvisorLaw's first case follows (when.adv_first)
    mark('mk1', m.l + (q('2016Q2') + 0.75) * bw, Y(y1) - 4, ['June 2016', 'Every firm must link', 'to BrokerCheck'], 'end', Y(y1) + 12);
  }

  /* who brings the record-clearing cases (P5F.firm: [year, AdvisorLaw, its affiliates, other lawyers, no lawyer]) */
  if (document.getElementById('ch-firm') && window.P5F) {
    const d = P5F.firm.series, W = 680, H = 400, svg = frame('ch-firm', W, H), m = { l: 56, r: 10, t: 12, b: 36 };
    const y1 = Math.ceil(Math.max(...d.map(p => p[1] + p[2] + p[3] + p[4])) / 200) * 200, bw = (W - m.l - m.r) / d.length;
    const Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, Array.from({ length: y1 / 200 + 1 }, (_, i) => i * 200), v => v.toLocaleString('en-US'));
    stack(svg, d, m.l, bw, Y, [[4, C.rule, 'with no lawyer'], [3, C.ink, 'with another law firm'], [2, '#DD8A8A', 'brought by its affiliates'], [1, C.red, 'brought by AdvisorLaw']]);
    d.forEach((p, j) => { if (p[0] % 2 === 0) el('text', { x: m.l + (j + .5) * bw, y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, p[0]); });
    upto(svg, W - m.r, H - m.b + 46);
  }

  /* who the brokers are: one line per linked broker, registration spells in years from the award (P5F.bc.lanes from
     build/p5_bc.py: [years in the industry at the award, [[begin, end, at a firm they named], ...]]). Spells at a firm
     they named are redrawn in red at step 2 (.nf); the years before the award fade at step 3 (.pre), both in part4.css */
  if (document.getElementById('ch-bc') && window.P5F && P5F.bc) {
    const B = P5F.bc, W = 680, H = 400, svg = frame('ch-bc', W, H), m = { l: 14, r: 14, t: 26, b: 52 };
    const lanes = B.lanes.slice().sort((a, b) => Math.min(...a[1].map(s => s[0])) - Math.min(...b[1].map(s => s[0])));
    const X = v => m.l + (v - B.x0) / (B.x1 - B.x0) * (W - m.l - m.r), pitch = (H - m.t - m.b) / lanes.length, bh = pitch * .62;
    for (let v = B.x0; v <= B.x1; v += 10) {
      el('line', { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: C.rule, 'stroke-width': 1 }, svg);
      el('text', { x: X(v), y: H - m.b + 22, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, v > 0 ? '+' + v : v);
    }
    el('text', { x: (m.l + W - m.r) / 2, y: H - m.b + 44, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, 'Years from the award');
    const g = el('g', {}, svg), nf = el('g', { class: 'nf' }, svg);
    const bar = (grp, y, b, e, col) => [[b, Math.min(e, 0), 'pre'], [Math.max(b, 0), e, 'post']].forEach(([u, w, cl]) => {
      if (w > u) el('rect', { x: X(u), y, width: Math.max(1, X(w) - X(u)), height: bh, fill: col, class: cl }, grp);
    });
    lanes.forEach(([yrs, sp], j) => {
      const y = m.t + j * pitch + (pitch - bh) / 2;
      tip(el('rect', { x: m.l, y: m.t + j * pitch, width: W - m.l - m.r, height: pitch, fill: 'transparent' }, svg),
        `A broker with ${Math.round(yrs)} years in the industry at the award`);
      sp.forEach(([b, e, n]) => { bar(g, y, b, e, C.ink); if (n) bar(nf, y, b, e, C.red); });
    });
    el('line', { x1: X(0), x2: X(0), y1: m.t - 6, y2: H - m.b, stroke: C.red, 'stroke-width': 2, 'stroke-dasharray': '5 4' }, svg);
    el('text', { x: X(0), y: m.t - 12, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: C.red }, svg, 'Award');
  }

  /* hearings by phone or video, by award year (P5F.mode: [year, record clearing by phone, money by phone, money by video,
     record clearing by video]) */
  if (document.getElementById('ch-mode') && window.P5F) {
    const d = P5F.mode.series, x0 = d[0][0], x1 = d[d.length - 1][0];
    const W = 1088, H = 400, svg = frame('ch-mode', W, H), m = { l: 56, r: 190, t: 12, b: 36 };
    const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - v / 100 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 25, 50, 75, 100], v => v + '%');
    for (let v = x0; v <= x1; v += 2) el('text', { x: X(v), y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, v);
    [[3, C.ink], [4, C.red]].forEach(([i, col]) => el('path', { d: d.map((p, j) => (j ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[i])).join(''),
      fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, svg));
    line(svg, d.map(p => [p[0], p[2]]), X, Y, C.ink, 'Money cases heard by phone', '%');
    line(svg, d.map(p => [p[0], p[1]]), X, Y, C.red, 'Record clearing heard by phone', '%');
    const L = d[d.length - 1];
    const labs = [[L[1], C.red, 'Record clearing,', 'by phone'], [L[2], C.ink, 'Money cases,', 'by phone'],
      [L[3], C.ink, 'Money cases,', 'by video'], [L[4], C.red, 'Record clearing,', 'by video']].map(r => [Y(r[0])].concat(r.slice(1)))
      .sort((a, b) => a[0] - b[0]);
    labs.forEach((r, i) => { if (i) r[0] = Math.max(r[0], labs[i - 1][0] + 38); });   // keep the two-line labels apart
    const over = labs[labs.length - 1][0] - (H - m.b - 22);   // and clear of the year labels
    if (over > 0) labs.forEach(r => { r[0] -= over; });
    labs.forEach(([y, col, t, h]) => {
      el('text', { x: X(x1) + 14, y: y - 2, 'font-size': 15, 'font-weight': 700, fill: col }, svg, t);
      el('text', { x: X(x1) + 14, y: y + 16, 'font-size': 15, 'font-weight': 700, fill: col }, svg, h);
    });
    upto(svg, X(x1), H - m.b + 46);
  }

  /* repeat players: predicted money-win rate by the firm's earlier awards (64_repeat_player.csv;
     margins in quality_reports/2026-11-19_shocks_and_value.md section 5) */
  if (document.getElementById('ch-rp')) {
    const d = [[0, 51], [10, 44], [50, 40], [150, 37]];
    const W = 1088, H = 380, svg = frame('ch-rp', W, H), m = { l: 56, r: 60, t: 20, b: 60 }, y1 = 60;
    const lx = v => Math.log1p(v), X = v => m.l + lx(v) / lx(150) * (W - m.l - m.r), Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 20, 40, 60], v => v + '%');
    d.forEach(p => el('text', { x: X(p[0]), y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, p[0]));
    el('text', { x: (W + m.l - m.r) / 2, y: H - 4, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, "The firm's earlier awards in the forum");
    line(svg, d, X, Y, C.ink, 'Employee wins money', '%');
    d.forEach(p => el('text', { x: X(p[0]), y: Y(p[1]) - 16, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: C.ink }, svg, p[1] + '%'));
  }

  /* the big firms' share of employee awards, by period filed (64_segments_period.csv) */
  if (document.getElementById('ch-firms')) {
    const d = [['1989-93', 50.9], ['1994-98', 33.7], ['1999-2003', 33.4], ['2004-08', 36.1], ['2009-15', 34.9]];
    const W = 1088, H = 380, svg = frame('ch-firms', W, H), m = { l: 56, r: 20, t: 20, b: 40 }, y1 = 60;
    const bw = (W - m.l - m.r) / d.length, Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 20, 40, 60], v => v + '%');
    d.forEach((p, j) => {
      const x = m.l + j * bw + bw * .22, w = bw * .56, yy = Y(p[1]);
      tip(el('path', { d: `M${x} ${H - m.b}V${yy + 4}Q${x} ${yy} ${x + 4} ${yy}H${x + w - 4}Q${x + w} ${yy} ${x + w} ${yy + 4}V${H - m.b}Z`, fill: j ? C.ink : C.red }, svg),
        `Filed ${p[0]}: ${p[1]}% of employee awards against the big firms`);
      el('text', { x: x + w / 2, y: yy - 10, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: j ? C.ink : C.red }, svg, Math.round(p[1]) + '%');
      el('text', { x: x + w / 2, y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, p[0]);
    });
  }

  /* who used the forum after the crash: awards by year filed and type of case (61_buckets_year.csv) */
  if (document.getElementById('ch-crash')) {
    const yrs = [2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015];
    const cust = [652, 1002, 880, 788, 756, 685, 628, 450], firm = [230, 355, 464, 390, 364, 287, 205, 191], emp = [183, 189, 202, 186, 190, 185, 214, 219];
    const W = 1088, H = 400, svg = frame('ch-crash', W, H), m = { l: 64, r: 210, t: 12, b: 36 }, y1 = 1100;
    const X = v => m.l + (v - 2008) / 7 * (W - m.l - m.r), Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 250, 500, 750, 1000], v => v.toLocaleString('en-US'));
    yrs.forEach(v => el('text', { x: X(v), y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, v));
    line(svg, yrs.map((y, j) => [y, cust[j]]), X, Y, C.muted, 'Customers against firms', ' awards');
    line(svg, yrs.map((y, j) => [y, firm[j]]), X, Y, C.red, 'Firms against brokers', ' awards');
    line(svg, yrs.map((y, j) => [y, emp[j]]), X, Y, C.ink, 'Employees against firms', ' awards');
    [['Customers against firms', cust[7], C.muted], ['Firms against brokers', firm[7] - 22, C.red], ['Employees against firms', emp[7] + 30, C.ink]]
      .forEach(([t, v, col]) => el('text', { x: X(2015) + 12, y: Y(v) + 5, 'font-size': 16, 'font-weight': 700, fill: col }, svg, t));
  }
  /* any request to clear a record, by award year, one continuous series (P5F.expung: the hand-coded file and Claude's rows pooled by year) */
  if (document.getElementById('ch-exp') && window.P5F) {
    const d = P5F.expung, W = 1088, H = 400, svg = frame('ch-exp', W, H), m = { l: 56, r: 30, t: 12, b: 36 }, x0 = 1989, x1 = P5F.last_year, y1 = 100;
    const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 20, 40, 60, 80, 100], v => v + '%');
    for (let v = 1990; v <= x1; v += 5) el('text', { x: X(v), y: H - m.b + 26, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, v);
    seam(svg, X(2007.5), m, H, 'Coded by Claude from 2008');
    const pts = d.map(r => [r[0], r[1]]);
    line(svg, pts.filter(p => p[0] <= 2007), X, Y, C.ink, 'Asked to clear a record', '%');
    el('path', { d: `M${X(2007)} ${Y(pts.find(p => p[0] === 2007)[1])}L${X(2008)} ${Y(pts.find(p => p[0] === 2008)[1])}`, stroke: C.red, 'stroke-width': 2.5, fill: 'none' }, svg);
    line(svg, pts.filter(p => p[0] >= 2008), X, Y, C.red, 'Asked to clear a record', '%');
    [[1995, 'above'], [2006, 'above'], [x1, 'below']].forEach(([yr, pos]) => {
      const v = pts.find(p => p[0] === yr)[1];
      el('text', { x: X(yr), y: Y(v) + (pos === 'above' ? -14 : 26), 'text-anchor': yr === x1 ? 'end' : 'middle', 'font-size': 16, 'font-weight': 700, fill: yr >= 2008 ? C.red : C.ink }, svg, Math.round(v) + '%');
    });
    upto(svg, W - m.r, H - m.b + 46);
  }

  /* coefficient teaser: winning anything (logit, discrimination-paper controls), by time window (P5.coef from 62_power.csv) */
  if (document.getElementById('ch-coef') && window.P5) {
    const d = P5.coef, W = 1088, H = 360, svg = frame('ch-coef', W, H), lo = -1.2, hi = 1.6, m = { l: 300, r: 40, t: 30, b: 40 };
    const X = v => m.l + (v - lo) / (hi - lo) * (W - m.l - m.r);
    const terms = [...new Set(d.map(r => r.term))], rowH = (H - m.t - m.b) / (d.length + 1);
    for (let v = -1; v <= 1.5; v += 0.5) {
      el('line', { x1: X(v), x2: X(v), y1: m.t - 10, y2: H - m.b, stroke: v === 0 ? C.ink : C.rule, 'stroke-width': v === 0 ? 1.5 : 1 }, svg);
      el('text', { x: X(v), y: H - m.b + 24, 'text-anchor': 'middle', 'font-size': 14, fill: C.muted }, svg, v.toFixed(1));
    }
    let k = 0;
    terms.forEach((t, ti) => {
      el('text', { x: 20, y: m.t + rowH * (k + 0.5) + 6 + ti * rowH * 0.5, 'font-size': 17, 'font-weight': 700, fill: ti ? C.red : C.ink }, svg, t);
      d.filter(r => r.term === t).forEach(r => {
        const y = m.t + rowH * (k + 0.5) + ti * rowH * 0.5, col = ti ? C.red : C.ink;
        el('text', { x: m.l - 16, y: y + 5, 'text-anchor': 'end', 'font-size': 15, fill: C.muted }, svg, r.window);
        el('line', { x1: X(r.lo), x2: X(r.hi), y1: y, y2: y, stroke: col, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
        tip(el('circle', { cx: X(r.b), cy: y, r: 7, fill: col, stroke: C.paper, 'stroke-width': 2 }, svg),
          `${t}, ${r.window}: ${r.b} (95% interval ${r.lo} to ${r.hi}), ${r.n} cases`);
        k++;
      });
    });
    el('text', { x: X(0) - 8, y: m.t - 14, 'text-anchor': 'end', 'font-size': 14, fill: C.muted }, svg, 'Less likely to win');
    el('text', { x: X(0) + 8, y: m.t - 14, 'font-size': 14, fill: C.muted }, svg, 'More likely to win');
  }

  /* the deadline rushes: employee awards by the week the case was filed around each deadline, against the usual weekly rate (P5F.rush) */
  if (document.getElementById('ch-bunch') && window.P5F) {
    const W = 1088, H = 380, svg = frame('ch-bunch', W, H), gap = 60, pw = (W - gap) / 2, m = { l: 46, t: 36, b: 40 }, y1 = 220;
    P5F.rush.forEach((r, i) => {
      const x0 = i * (pw + gap), bw = (pw - m.l) / r.weeks.length, Y = v => H - m.b - Math.min(v, y1) / y1 * (H - m.t - m.b);
      el('text', { x: x0 + m.l, y: 18, 'font-size': 17, 'font-weight': 700, fill: C.ink }, svg, (i ? 'New rules, 16 Oct 2023' : 'New fees, 14 Sep 2020'));
      [0, 100, 200].forEach(v => {
        el('line', { x1: x0 + m.l, x2: x0 + pw, y1: Y(v), y2: Y(v), stroke: C.rule, 'stroke-width': 1 }, svg);
        el('text', { x: x0 + m.l - 8, y: Y(v) + 5, 'text-anchor': 'end', 'font-size': 14, fill: C.muted }, svg, v);
      });
      r.weeks.forEach(([rel, v], j) => {
        const x = x0 + m.l + j * bw + 1, w = bw - 2, hot = rel >= -4 && rel <= -1;
        tip(el('rect', { x, y: Y(v), width: w, height: Y(0) - Y(v), fill: hot ? C.red : C.ink }, svg), `${rel < 0 ? -rel + ' weeks before' : rel === 0 ? 'deadline week' : rel + ' weeks after'}: ${v} filings`);
        if (rel % 4 === 0) el('text', { x: x + w / 2, y: H - m.b + 22, 'text-anchor': 'middle', 'font-size': 13, fill: C.muted }, svg, rel === 0 ? 'deadline' : (rel > 0 ? '+' : '') + rel + ' wk');
      });
      el('line', { x1: x0 + m.l, x2: x0 + pw, y1: Y(r.base), y2: Y(r.base), stroke: C.ink, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, svg);
      el('text', { x: x0 + pw, y: Y(r.base) - 8, 'text-anchor': 'end', 'font-size': 14, fill: C.ink }, svg, `usual week: ${r.base}`);
      el('text', { x: x0 + m.l + 10, y: m.t + 22, 'font-size': 17, 'font-weight': 700, fill: C.red }, svg, `+${r.excess} extra filings`);
    });
  }
  /* ---- part 5 around record clearing (5 Dec 2026): build/p5_old4.py (P5F.old4) and build/p5_exp.py (P5F.exp) ---- */

  /* the four old questions: one small chart per paper (#ch-q1..q4). bars(): groups of bars with 95% whiskers */
  const miniFrame = (id, title, legend) => {
    const W = 250, H = 244, svg = frame(id, W, H), m = { l: 34, r: 4, t: legend ? 44 : 28, b: 40 };
    el('text', { x: 0, y: 12, 'font-size': 13, fill: C.muted }, svg, title);
    if (legend) legend.forEach(([t, col], i) => {
      el('rect', { x: i * 118, y: 21, width: 11, height: 11, fill: col }, svg);
      el('text', { x: i * 118 + 16, y: 31, 'font-size': 12.5, fill: C.muted }, svg, t);
    });
    return { svg, W, H, m };
  };
  const bars = (id, title, legend, groups, y1, step, unit) => {
    const { svg, W, H, m } = miniFrame(id, title, legend), Y = v => H - m.b - v / y1 * (H - m.t - m.b);
    for (let v = 0; v <= y1; v += step) {
      el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: C.rule, 'stroke-width': 1 }, svg);
      el('text', { x: m.l - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: C.muted }, svg, v + unit);
    }
    const gw = (W - m.l - m.r) / groups.length;
    groups.forEach((g, j) => {
      const k = g.bars.length, bw = Math.min(30, gw * 0.7 / k), x0 = m.l + j * gw + (gw - k * bw - (k - 1) * 4) / 2;
      g.bars.forEach((b, i) => {
        const x = x0 + i * (bw + 4), xc = x + bw / 2;
        tip(el('rect', { x, y: Y(b.pct), width: bw, height: Y(0) - Y(b.pct), fill: b.col }, svg),
          `${g.label}, ${b.name}: ${b.pct}% (95% interval ${b.lo} to ${b.hi}; ${b.n.toLocaleString('en-US')} cases)`);
        el('line', { x1: xc, x2: xc, y1: Y(b.lo), y2: Y(b.hi), stroke: C.ink, 'stroke-width': 1.5 }, svg);
        el('text', { x: xc, y: Y(b.hi) - 5, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: b.col }, svg, Math.round(b.pct));
      });
      el('text', { x: m.l + (j + .5) * gw, y: H - m.b + 18, 'text-anchor': 'middle', 'font-size': 13, fill: C.muted }, svg, g.label);
      if (g.sub) el('text', { x: m.l + (j + .5) * gw, y: H - m.b + 34, 'text-anchor': 'middle', 'font-size': 11.5, fill: C.muted }, svg, g.sub);
    });
  };
  if (document.getElementById('ch-q1') && window.P5F && P5F.old4) {
    const O = P5F.old4, lab = { '1989-2008': 'Before 2008', '2008-26': 'Since 2008' };
    /* 1. gender: the 2013 paper's Table 2, odds ratios for a male claimant on a log scale, the line at 1 = no gap */
    {
      const { svg, W, H, m } = miniFrame('ch-q1', "Men's odds of winning money ÷ women's");
      const lo = .5, hi = 2.5, Y = v => H - m.b - (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * (H - m.t - m.b);
      [.5, 1, 1.5, 2, 2.5].forEach(v => {
        el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: v === 1 ? C.ink : C.rule, 'stroke-width': v === 1 ? 1.5 : 1, 'stroke-dasharray': v === 1 ? '5 4' : '' }, svg);
        el('text', { x: m.l - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: C.muted }, svg, v);
      });
      el('text', { x: m.l - 6, y: Y(1) + 16, 'text-anchor': 'end', 'font-size': 10.5, fill: C.muted }, svg, 'no gap');
      const rows = O.gender.rows, gw = (W - m.l - m.r) / rows.length, cols = [C.muted, C.ink, C.red];
      const names = [['The paper', '1988-2008'], ['Our rerun', '1988-2008'], ['Since 2008', '2008-26']];
      rows.forEach((r, j) => {
        const g = r.male_claimant, xc = m.l + (j + .5) * gw;
        el('line', { x1: xc, x2: xc, y1: Y(g.lo), y2: Y(g.hi), stroke: cols[j], 'stroke-width': 2.5, 'stroke-linecap': 'round' }, svg);
        tip(el('circle', { cx: xc, cy: Y(g.or), r: 6, fill: cols[j], stroke: C.paper, 'stroke-width': 2 }, svg),
          `${names[j][0]}: men had ${g.or.toFixed(2)} times women's odds (95% interval ${g.lo.toFixed(2)} to ${g.hi.toFixed(2)}; ${r.n.toLocaleString('en-US')} cases)`);
        el('text', { x: xc + 9, y: Y(g.or) + 4, 'font-size': 12.5, 'font-weight': 700, fill: cols[j] }, svg, g.or.toFixed(2));
        el('text', { x: xc, y: H - m.b + 18, 'text-anchor': 'middle', 'font-size': 13, fill: C.muted }, svg, names[j][0]);
        el('text', { x: xc, y: H - m.b + 34, 'text-anchor': 'middle', 'font-size': 11.5, fill: C.muted }, svg, names[j][1]);
      });
    }
    /* 2. repeat player firms: employees' money-win rate against big firms and the rest */
    const per = ['1989-2008', '2008-26'];
    bars('ch-q2', '% of employees who won money', [['Big firms', C.red], ['Other firms', C.ink]],
      per.map(p => ({ label: lab[p], bars: [true, false].map(b => Object.assign({ col: b ? C.red : C.ink, name: b ? 'big firms' : 'other firms' },
        O.firms.bars.find(r => r.per === p && r.big === b))) })), 60, 20, '%');
    /* 3. civil rights: share of money cases with a discrimination claim */
    bars('ch-q3', '% of cases with a discrimination claim', null,
      O.disc.bars.map((r, j) => ({ label: r.per, bars: [Object.assign({ col: j === 2 ? C.red : C.ink, name: 'discrimination claim' }, r)] })), 20, 5, '%');
    /* 4. attorneys: employees' money-win rate with and without a lawyer, where the firm had one */
    bars('ch-q4', '% of employees who won money', [['With a lawyer', C.ink], ['Without one', C.red]],
      per.map(p => ({ label: lab[p], bars: [true, false].map(c => Object.assign({ col: c ? C.ink : C.red, name: c ? 'with a lawyer' : 'without a lawyer' },
        O.lawyers.bars.find(r => r.per === p && r.lawyer === c))) })), 60, 20, '%');
  }

  /* how it got cheap: share of record-clearing cases with a token money claim, by the year filed (P5F.exp.token.series:
     [year, awards, % with a token claim, % one arbitrator]); September 2020 = full fees on every request */
  if (document.getElementById('ch-token') && window.P5F && P5F.exp) {
    const T = P5F.exp.token, d = T.series, W = 560, H = 400, svg = frame('ch-token', W, H), m = { l: 56, r: 10, t: 12, b: 36 };
    const bw = (W - m.l - m.r) / d.length, Y = v => H - m.b - v / 100 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 25, 50, 75, 100], v => v + '%');
    const g4 = el('g', { class: 'mk4' }, svg);
    d.forEach(([yr, n, tok], j) => {
      const x = m.l + j * bw + bw * .18, w = bw * .64, hot = yr >= 2016 && yr <= 2020, g = yr > 2020 ? g4 : svg;
      tip(el('rect', { x, y: Y(tok), width: w, height: Y(0) - Y(tok), fill: hot ? C.red : C.ink }, g), `Filed ${yr}: ${tok}% of ${n} record-clearing awards claimed a token sum`);
      el('text', { x: x + w / 2, y: Y(tok) - 7, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: hot ? C.red : C.ink }, g, Math.round(tok));
      if (yr % 2 === 0) el('text', { x: x + w / 2, y: H - m.b + 24, 'text-anchor': 'middle', 'font-size': 14, fill: C.muted }, svg, yr);
    });
    const i20 = d.findIndex(p => p[0] === 2020), xf = m.l + (i20 + 0.7) * bw;
    const g = el('g', { class: 'mk3' }, svg);
    el('line', { x1: xf, x2: xf, y1: Y(d[i20][2]) + 4, y2: H - m.b, stroke: C.ink, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, g);   // starts below the 2020 bar's label
    el('text', { x: xf + 8, y: Y(64), 'font-size': 15, 'font-weight': 700, fill: C.ink }, g, 'September 2020');   // clear of the 2018-20 bar labels
    el('text', { x: xf + 8, y: Y(64) + 18, 'font-size': 15, fill: C.muted }, g, 'Full fees on every request');
  }

  /* who decides: requests granted and heard by three arbitrators, by six-month filing window counted from 16 October 2023
     (P5F.exp.panels.windows); no shading for windows whose awards are still coming in (Ryan, 7 Dec 2026) */
  if (document.getElementById('ch-panels') && window.P5F && P5F.exp) {
    const d = P5F.exp.panels.windows, W = 560, H = 400, svg = frame('ch-panels', W, H), m = { l: 56, r: 10, t: 12, b: 50 };
    const bw = (W - m.l - m.r) / d.length, Y = v => H - m.b - v / 100 * (H - m.t - m.b);
    axisY(svg, m.l, W - m.r, Y, [0, 25, 50, 75, 100], v => v + '%');
    const g4 = el('g', { class: 'mk4' }, svg);
    d.forEach((w, j) => {
      const x = m.l + j * bw + bw * .2, bwid = bw * .6, col = w.after ? C.red : C.ink, g = w.after ? g4 : svg;
      tip(el('rect', { x, y: Y(w.granted), width: bwid, height: Y(0) - Y(w.granted), fill: col }, g),
        `Filed from ${w.label}: ${w.granted}% granted, ${w.three}% heard by three arbitrators (${w.n} awards)`);
      el('text', { x: x + bwid / 2, y: Y(w.granted) + 22, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: C.paper }, g, Math.round(w.granted));   // inside the bar: the three-arbitrator line runs just above the bar tops
      const [mo, yr] = w.label.split(' ');
      el('text', { x: x + bwid / 2, y: H - m.b + 22, 'text-anchor': 'middle', 'font-size': 14, fill: C.muted }, svg, mo);
      el('text', { x: x + bwid / 2, y: H - m.b + 40, 'text-anchor': 'middle', 'font-size': 14, fill: C.muted }, svg, yr);
    });
    const pts = d.map((w, j) => [m.l + (j + .5) * bw, Y(w.three)]), r = d.findIndex(w => w.after);
    const path = (g, q) => {
      el('path', { d: q.map((p, j) => (j ? 'L' : 'M') + p[0] + ' ' + p[1]).join(''), fill: 'none', stroke: C.muted, 'stroke-width': 2.5 }, g);
      q.forEach(p => tip(el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: C.muted, stroke: C.paper, 'stroke-width': 2 }, g), `${p[2]}: ${p[3]}% heard by three arbitrators`));
    };
    const lab = pts.map((p, j) => [p[0], p[1], `Filed from ${d[j].label}`, d[j].three]);
    path(svg, lab.slice(0, r > 0 ? r : lab.length));
    if (r > 0) {
      path(g4, lab.slice(r - 1)); g4.querySelector('circle').remove();   // the joining point is already drawn
      const xr = m.l + r * bw, g3 = el('g', { class: 'mk3' }, svg);
      el('line', { x1: xr, x2: xr, y1: m.t, y2: H - m.b, stroke: C.red, 'stroke-width': 2 }, g3);
      el('text', { x: xr + 8, y: m.t + 16, 'font-size': 15, 'font-weight': 700, fill: C.red }, g3, '16 October 2023');
      el('text', { x: xr + 8, y: m.t + 34, 'font-size': 14, fill: C.muted }, g3, 'three drawn at random');
    }
  }

  /* brokers who come back: share granted on a broker's first, second, and third or later award (P5F.exp.repeat.bars) */
  if (document.getElementById('ch-repeat') && window.P5F && P5F.exp) {
    const d = P5F.exp.repeat.bars, W = 680, H = 400, svg = frame('ch-repeat', W, H), m = { l: 56, r: 10, t: 16, b: 56 };
    const Y = v => H - m.b - v / 100 * (H - m.t - m.b), gw = (W - m.l - m.r) / d.length;
    axisY(svg, m.l, W - m.r, Y, [0, 25, 50, 75, 100], v => v + '%');
    const names = ['First award', 'Second award', 'Third or later'];
    d.forEach((b, j) => {
      const w = gw * .5, x = m.l + j * gw + (gw - w) / 2, xc = x + w / 2, col = j === 2 ? C.red : C.ink;
      tip(el('rect', { x, y: Y(b.pct), width: w, height: Y(0) - Y(b.pct), fill: col }, svg),
        `${names[j]}: ${b.pct}% granted (95% interval ${b.lo} to ${b.hi}; ${b.n.toLocaleString('en-US')} awards)`);
      el('line', { x1: xc, x2: xc, y1: Y(b.lo), y2: Y(b.hi), stroke: C.ink, 'stroke-width': 2 }, svg);
      el('text', { x: xc, y: Y(b.hi) - 8, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: col }, svg, b.pct + '%');
      el('text', { x: xc, y: H - m.b + 24, 'text-anchor': 'middle', 'font-size': 15, fill: C.ink }, svg, names[j]);
      el('text', { x: xc, y: H - m.b + 44, 'text-anchor': 'middle', 'font-size': 13, fill: C.muted }, svg, b.n.toLocaleString('en-US') + ' awards');
    });
  }

  /* backups: the three paper reruns as odds ratios on a log scale, one row per source (the paper, the rerun on the
     hand-coded file, the awards since 2008), two panels side by side; the second panel (.gl) shows at a later step.
     panels: [field, title, lo, hi, ticks, axis label] */
  const orChart = (id, rows, names, panels) => {
    const W = 1088, H = 400, svg = frame(id, W, H), gap = 70, pw = (W - gap) / 2, lab = 200, cols = [C.muted, C.ink, C.red];
    panels.forEach(([k, t, lo, hi, ticks, axl], p) => {
      const g = el('g', p ? { class: 'gl' } : {}, svg), x0 = p * (pw + gap), X = v => x0 + lab + (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo)) * (pw - lab - 10);
      el('text', { x: x0, y: 22, 'font-size': 18, 'font-weight': 700, fill: C.ink }, g, t);
      ticks.forEach(v => {
        el('line', { x1: X(v), x2: X(v), y1: 50, y2: H - 50, stroke: v === 1 ? C.ink : C.rule, 'stroke-width': v === 1 ? 1.5 : 1, 'stroke-dasharray': v === 1 ? '5 4' : '' }, g);
        el('text', { x: X(v), y: H - 28, 'text-anchor': 'middle', 'font-size': 14, fill: C.muted }, g, v);
      });
      el('text', { x: X(1), y: H - 8, 'text-anchor': 'middle', 'font-size': 13, fill: C.muted }, g, axl);
      rows.forEach((r, j) => {
        const o = r[k], y = 50 + (j + .5) * (H - 100) / rows.length;
        el('text', { x: x0, y: y + 5, 'font-size': 15, fill: cols[j], 'font-weight': j ? 700 : 500 }, g, names[j]);
        el('line', { x1: X(o.lo), x2: X(o.hi), y1: y, y2: y, stroke: cols[j], 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
        tip(el('circle', { cx: X(o.or), cy: y, r: 7, fill: cols[j], stroke: C.paper, 'stroke-width': 2 }, g),
          `${names[j]}: ${o.or.toFixed(2)} (95% interval ${o.lo.toFixed(2)} to ${o.hi.toFixed(2)}; ${r.n.toLocaleString('en-US')} cases)`);
        el('text', { x: X(o.or), y: y - 14, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: cols[j] }, g, o.or.toFixed(2));
      });
    });
  };
  if (window.P5F && P5F.old4) {
    const O = P5F.old4;
    /* the 2013 gender paper: odds for a man (claimant, then the claimant's lawyer); lawyer panel at step 3 */
    if (document.getElementById('ch-gender'))
      orChart('ch-gender', O.gender.rows, ['The paper, 1988-2008', 'Our rerun, 1988-2008', 'Since 2008'], [
        ['male_claimant', 'A woman claimant', .5, 2.5, [.5, 1, 1.5, 2, 2.5], "Men's odds ÷ women's (1 = no gap)"],
        ['male_claimant_lawyer', "A woman as the claimant's lawyer", .5, 2.5, [.5, 1, 1.5, 2, 2.5], "Men's odds ÷ women's (1 = no gap)"]]);
    /* the 2016 repeat-player paper: odds of an award for 10 more awards of firm experience, between and within firms */
    if (document.getElementById('ch-rp16'))
      orChart('ch-rp16', O.repeat.rows, ['The paper, 1989-2008', 'Our rerun, 1989-2008', 'Since 2008'], [
        ['between', 'Firms with more awards, against the rest', .8, 1.25, [.8, .9, 1, 1.1, 1.25], 'Odds of an award, 10 more awards (1 = no effect)'],
        ['within', 'The same firm, as its awards add up', .8, 1.25, [.8, .9, 1, 1.1, 1.25], 'Odds of an award, 10 more awards (1 = no effect)']]);
    /* the 2020 attorney paper: odds of an award with a lawyer on the employee's side, then on the firm's */
    if (document.getElementById('ch-atty'))
      orChart('ch-atty', O.atty.rows, ['The paper, 1986-2007', 'Our rerun, 1989-2008', 'Since 2008'], [
        ['ee_lawyer', 'The employee has a lawyer', .5, 4, [.5, 1, 2, 4], 'Odds of an award, with ÷ without (1 = no effect)'],
        ['er_lawyer', 'The firm has a lawyer', .05, 2, [.05, .1, .25, .5, 1, 2], 'Odds of an award, with ÷ without (1 = no effect)']]);
  }
})();

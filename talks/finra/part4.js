/* Part 4 animations (12 Jan 2027 talk). Numbers: part4_data.js (build/p4_numbers.py). Pages and
   boxes: part4_regions.js (build/p4_images.py). Every slide listens for the deck engine's 'step'
   event and sets its state for that step, so stepping back undoes a step and print mode can jump
   to the last one. Ink for context, red for the highlight (brand tokens). */
(function () {
  const P4 = window.P4, R = window.P4R, NS = 'http://www.w3.org/2000/svg';
  const fmt = n => n.toLocaleString('en-US');
  const $ = (sel, root = document) => root.querySelector(sel);
  const get = p => p.split('+').reduce((s, q) => s + q.split('.').reduce((o, k) => o[k], P4), 0);   // 'a+b' sums

  /* numbers into [data-n] and [data-pct="a|b|digits"] */
  document.querySelectorAll('[data-n]').forEach(e => { e.textContent = fmt(get(e.dataset.n)); });
  document.querySelectorAll('[data-pct]').forEach(e => {
    const [a, b, d] = e.dataset.pct.split('|');
    e.textContent = (100 * get(a) / get(b)).toFixed(d === undefined ? 1 : +d) + '%';
  });

  /* match marks on comparison cards */
  const OK = '<svg viewBox="0 0 20 20" aria-label="same"><path d="M3.5 10.5l4.2 4.2 8.8-9.4" fill="none" stroke="#1B1C19" stroke-width="3"/></svg>';
  const NO = '<svg viewBox="0 0 20 20" aria-label="different"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" fill="none" stroke="#CE1E32" stroke-width="3"/></svg>';
  document.querySelectorAll('.mk.ok').forEach(e => { e.innerHTML = OK; });
  document.querySelectorAll('.mk.no').forEach(e => { e.innerHTML = NO; });

  /* ---------- the zoom viewer ----------
     <div class="zv" data-pages="r1 r2" data-plan='{"0":"page:r1","1":"r_case"}'
          data-hl='[["r_case",1,1]]'>   -- [region, first step, badge number (0 = none)]
     Pages stack top to bottom at the viewer's width; a step pans and zooms to its box (or a whole
     page), the box for that step turns red, earlier boxes stay in ink. */
  function viewer(zv) {
    const slide = zv.closest('.slide'), VW = zv.clientWidth || 1083, VH = zv.clientHeight || 311;
    const keys = zv.dataset.pages.split(' '), plan = JSON.parse(zv.dataset.plan), hl = JSON.parse(zv.dataset.hl || '[]');
    const zin = document.createElement('div'); zin.className = 'zin'; zv.appendChild(zin);
    const GAP = 28, off = {}; let y = 0;
    keys.forEach(k => {
      const pg = R.pages[k], h = VW * pg.h / pg.w;
      const img = new Image(); img.src = pg.src; img.className = 'zpg'; img.alt = zv.dataset.alt || 'award page';
      img.style.cssText = `top:${y}px;width:${VW}px;height:${h}px`; zin.appendChild(img);
      off[k] = { y, h }; y += h + GAP;
    });
    zin.style.width = VW + 'px'; zin.style.height = (y - GAP) + 'px';
    const box = key => {
      if (key.startsWith('page:')) { const o = off[key.slice(5)]; return { x: 0, y: o.y, w: VW, h: o.h, page: 1 }; }
      const r = R.r[key], o = off[r.p];
      return { x: r.x / 100 * VW, y: o.y + r.y / 100 * o.h, w: r.w / 100 * VW, h: r.h / 100 * o.h };
    };
    const boxes = hl.map(([key, from, nb]) => {
      const b = box(key), d = document.createElement('div');
      d.className = 'zhl'; d.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;
      if (nb) d.innerHTML = `<b>${nb}</b>`;
      zin.appendChild(d); return { d, from };
    });
    const steps = Object.keys(plan).map(Number).sort((a, b) => a - b);
    slide.addEventListener('step', e => {
      const at = e.detail.at, k = steps.filter(s => s <= at).pop();
      const b = box(plan[k]);
      const s = b.page ? Math.min(VW / b.w, (VH - 16) / b.h)
                       : Math.min(VW * .9 / b.w, VH * .5 / b.h, 2.6);
      let tx = VW / 2 - s * (b.x + b.w / 2), ty = VH / 2 - s * (b.y + b.h / 2);
      if (!b.page) {   // keep the pages filling the frame: never pan past a page edge
        const o = b.y + b.h / 2, pg = Object.values(off).find(q => o >= q.y && o <= q.y + q.h);
        tx = Math.min(0, Math.max(VW - s * VW, tx));
        if (pg && s * pg.h >= VH) ty = Math.min(-s * pg.y, Math.max(VH - s * (pg.y + pg.h), ty));
      }
      if (e.detail.enter) zin.style.transition = 'none';   // arriving on the slide: jump to the step's view, no zoom
      zin.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; zin.style.setProperty('--s', s);
      if (e.detail.enter) { void zin.offsetWidth; zin.style.transition = ''; }
      boxes.forEach(({ d, from }) => { d.classList.toggle('on', at >= from); d.classList.toggle('cur', at === from); });
    });
  }
  document.querySelectorAll('.zv').forEach(viewer);

  /* ---------- the whole award at once: every page side by side, each part coloured by who read it ----------
     <div class="ov" data-pages="r1 r2" data-boxes='[["r_case","p"],["r_claims","c",1]]'>  -- p parser, c Claude,
     1 = a script checks it. Pages fill the box's height (316px in part4.css). */
  const TICKW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10.5l4.2 4.2 8.8-9.4" fill="none" stroke="#E9E2D2" stroke-width="3"/></svg>';
  document.querySelectorAll('.ov').forEach(ov => {
    const keys = ov.dataset.pages.split(' '), GAP = 18;
    const H = Math.min(316, (1088 - GAP * (keys.length - 1)) / keys.reduce((a, k) => a + R.pages[k].w / R.pages[k].h, 0));
    ov.style.gap = GAP + 'px';
    ov.innerHTML = ov.dataset.pages.split(' ').map(k => {
      const pg = R.pages[k];
      return `<div class="op" data-k="${k}" style="width:${(H * pg.w / pg.h).toFixed(1)}px;height:${H.toFixed(1)}px"><img src="${pg.src}" alt=""></div>`;
    }).join('');
    JSON.parse(ov.dataset.boxes).forEach(([key, who, ck]) => {
      const r = R.r[key];
      ov.querySelector(`.op[data-k="${r.p}"]`).insertAdjacentHTML('beforeend',
        `<span class="ob ${who}" style="left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%">${ck ? `<i class="ck">${TICKW}</i>` : ''}</span>`);
    });
  });
  document.querySelectorAll('.arow .ok, .key3 i.k').forEach(e => { e.innerHTML = TICKW; });

  /* ---------- waffle: one square per comparison, the named groups placed last, in order ---------- */
  function waffle(host, { cols, cell, gap, groups, title }) {
    const n = groups.reduce((s, g) => s + g.n, 0), rows = Math.ceil(n / cols), p = cell + gap;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', cols * p - gap); svg.setAttribute('height', rows * p - gap);
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', title);
    const by = {}; let k = 0;
    groups.forEach(g => {
      by[g.key] = [];
      const grp = document.createElementNS(NS, 'g');
      const t = document.createElementNS(NS, 'title'); t.textContent = g.tip; grp.appendChild(t);
      for (let j = 0; j < g.n; j++, k++) {
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', (k % cols) * p); r.setAttribute('y', Math.floor(k / cols) * p);
        r.setAttribute('width', cell); r.setAttribute('height', cell); r.setAttribute('class', 'u');
        grp.appendChild(r); by[g.key].push(r);
      }
      svg.appendChild(grp);
    });
    host.appendChild(svg);
    return state => Object.keys(by).forEach(key => by[key].forEach(r => r.setAttribute('class', 'u ' + (state[key] || ''))));
  }

  const B = P4.blind, tl = $('#p4-check1 .tl-wf');
  if (tl) {
    const set = waffle(tl, { cols: 120, cell: 5.5, gap: 2, title: `${fmt(B.comparisons)} comparisons`,
      groups: [{ key: 'same', n: B.same, tip: `Same answer: ${fmt(B.same)}` },
               { key: 'diff', n: B.differ_raw, tip: `Different answers: ${B.differ_raw}` }] });
    $('#p4-check1').addEventListener('step', e => set({ same: 'same', diff: e.detail.at >= 2 ? 'diff' : 'same' }));
  }

  /* worries 3 and 4 (#p4-consist, #p4-neon): one square per comparison, same size on both; the differences turn red at
     click 1 (part4_data.js consist56, audit_data.js neon) */
  const pair = (id, cls, n, diff, same) => {
    const host = $(`#${id} .${cls}`);
    if (!host) return;
    const set = waffle(host, { cols: 120, cell: 7.1, gap: 2, title: `${fmt(n)} comparisons`,
      groups: [{ key: 'same', n: n - diff, tip: `${same}: ${fmt(n - diff)}` }, { key: 'diff', n: diff, tip: `Different: ${diff}` }] });
    $('#' + id).addEventListener('step', e => set({ same: 'same', diff: e.detail.at >= 1 ? 'diff' : 'same' }));
  };
  const C = P4.consist56, N = window.AUD && AUD.neon;
  pair('p4-consist', 'cn-wf', C.comparisons, C.comparisons - C.same, 'Same answer both times');
  if (N) pair('p4-neon', 'nn-wf', N.comparisons, N.differ, 'Same answer as the file');

  /* where the 106 differences come from: n squares per row */
  document.querySelectorAll('.ub .sq').forEach(e => {
    const n = get(e.dataset.k); e.innerHTML = '<i></i>'.repeat(n);
  });

  /* every quoted sentence in the claims pass as a square; the ones the script could not find sit last. Click 1 rings them
     in red, click 2 turns them back to ink with the rest (each was in the award: claims.failed_split, failed_reworded) */
  const cv = $('#p4-dots canvas');
  if (cv) {
    const Q = P4.claims, W = 1000, H = 372, dpr = 2, cols = 200, c = W / cols, rows = Math.ceil(Q.quotes / cols), ch = H / rows;
    const tall = H + 34;
    cv.width = W * dpr; cv.height = tall * dpr; cv.style.width = W + 'px'; cv.style.height = tall + 'px';
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', `${fmt(Q.quotes)} quoted sentences; the script could not find ${Q.quotes_failed}, and none was made up`);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue('--ink').trim(), red = css.getPropertyValue('--red').trim();
    const first = Q.quotes - Q.quotes_failed, font = getComputedStyle(document.body).fontFamily;
    function draw(at) {
      ctx.clearRect(0, 0, W, tall);
      for (let q = 0; q < Q.quotes; q++) {
        ctx.fillStyle = at === 1 && q >= first ? red : ink;
        ctx.fillRect((q % cols) * c, Math.floor(q / cols) * ch, c - 1, ch - 1);
      }
      if (!at) return;
      const x0 = (first % cols) * c, x1 = ((Q.quotes - 1) % cols + 1) * c, y = (rows - 1) * ch;
      ctx.strokeStyle = ctx.fillStyle = at === 1 ? red : ink; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(x0 - 6, y - 5, x1 - x0 + 11, ch + 9, 7); ctx.stroke();
      ctx.font = `700 17px ${font}`; ctx.textBaseline = 'middle';
      ctx.fillText(at === 1 ? `The ${Q.quotes_failed} the script couldn't find` : `All ${Q.quotes_failed} were in the award`, x1 + 16, y + ch / 2 + 9);
    }
    let now = 0; draw(0);
    $('#p4-dots').addEventListener('step', e => draw(now = e.detail.at));
    document.fonts.ready.then(() => draw(now));
  }
})();

/* How the coding runs (runner_data.js, build/p4_runner.py): numbers into [data-r]; the batch of 40;
   the two batches an audit draws 12 from (a fixed seed, so the drawn squares never move). */
(function () {
  const R = window.RUN;
  if (!R) return;
  const get = p => p.split('.').reduce((o, k) => o[k], R);
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  document.querySelectorAll('[data-r]').forEach(e => {
    const v = get(e.dataset.r);
    e.textContent = typeof v !== 'number' ? (/^\d{4}-\d\d-\d\d$/.test(v) ? `${+v.slice(8)} ${MON[+v.slice(5, 7) - 1]}` : v)
      : Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(1);
  });
  const TICK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10.5l4.2 4.2 8.8-9.4" fill="none" stroke="#E9E2D2" stroke-width="3"/></svg>';
  const bq = document.querySelector('#p4-batch .bq');
  if (bq) bq.innerHTML = Array.from({ length: R.batch_size }, (_, k) => `<i style="--k:${k}">${TICK}</i>`).join('');
  const fb = document.querySelector('#p4-batch .fbar .bar i');
  if (fb) fb.style.width = (100 * R.status.rows / (R.status.rows + R.status.queue)).toFixed(1) + '%';
  const aq = document.querySelector('#p4-audit .aq');
  if (aq) {
    const n = R.batch_size * R.audit_every, pick = new Set();
    let seed = 20261121; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    while (pick.size < R.audit_draw) pick.add(Math.floor(rnd() * n));
    const sq = k => `<i class="${pick.has(k) ? 'pick' : ''}" style="--k:${[...pick].indexOf(k) + 1}"></i>`;
    aq.innerHTML = Array.from({ length: R.audit_every }, (_, b) =>
      '<div class="bk">' + Array.from({ length: R.batch_size }, (_, k) => sq(b * R.batch_size + k)).join('') + '</div>').join('');
  }
})();

/* How the codebook was written: FINRA's file as a grid, its fees column, and the rulings chart
   (codebook_data.js, written by build/p3_codebook.py). */
(function () {
  const B = window.CB;
  if (!B) return;
  const get = p => p.split('.').reduce((o, k) => o[k], B);
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  document.querySelectorAll('[data-cb]').forEach(e => {
    const v = get(e.dataset.cb);
    e.textContent = typeof v === 'number' ? v.toLocaleString('en-US')
      : /^\d{4}-\d\d-\d\d$/.test(v) ? `${+v.slice(8)} ${MON[+v.slice(5, 7) - 1]}` : v;
  });
  const kg = document.querySelector('#p3-decode .kg');
  if (kg) {
    const k0 = B.key.fees_col - 1;
    let seed = 3175; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const fill = Array.from({ length: B.key.cols }, () => 0.2 + 0.75 * rnd());
    let h = '';
    for (let r = 0; r < 34; r++) for (let c = 0; c < B.key.cols; c++) h += `<i class="${c === k0 ? 'k' : rnd() < fill[c] ? 'f' : ''}"></i>`;
    kg.insertAdjacentHTML('beforeend', h);
    kg.style.setProperty('--c', k0);
    const kz = document.querySelector('#p3-decode .kz');
    if (kz) { kz.style.setProperty('--c', k0); kz.insertAdjacentHTML('beforeend', B.key.fees_sample.map(v => `<i>${v || '&nbsp;'}</i>`).join('')); }
  }
  const top = Math.max(...Object.values(B.key.fees));
  document.querySelectorAll('#p3-decode .fr').forEach((r, j) => {
    const n = B.key.fees[r.dataset.c];
    r.querySelector('.n').textContent = n.toLocaleString('en-US');
    r.querySelector('.bar i').style.width = (100 * n / top).toFixed(1) + '%';
    r.style.setProperty('--k', j);
  });
  addEventListener('DOMContentLoaded', () => {
    const M = window.MM;
    if (!M || !document.getElementById('ch-rules')) return;
    document.querySelectorAll('[data-mm]').forEach(e => { e.textContent = M[e.dataset.mm]; });
    // slide 15: the share of answers the blind audits disagreed on, ordinary disputes only (mismatch_data.js, build/p3_mismatch.py).
    // It replaced the count of codebook fixes on 23 Dec 2026: the fixes slowed partly because Claude was told to stop asking
    const PT = M.points.map(p => [p.coded, p.pct]), W = 1088, H = 378, svg = frame('ch-rules', W, H), m = { l: 60, r: 110, t: 30, b: 50 };
    const X = v => m.l + v / 8000 * (W - m.l - m.r), Y = v => H - m.b - v / 12 * (H - m.t - m.b);
    for (let v = 0; v <= 12; v += 2) {
      el('line', { x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v), stroke: C.rule, 'stroke-width': 1 }, svg);
      el('text', { x: m.l - 12, y: Y(v) + 5, 'text-anchor': 'end', 'font-size': 15, fill: C.muted }, svg, `${v}%`);
    }
    for (let v = 0; v <= 8000; v += 1000)
      el('text', { x: X(v), y: H - m.b + 24, 'text-anchor': 'middle', 'font-size': 15, fill: C.muted }, svg, v.toLocaleString('en-US'));
    el('text', { x: W - m.r, y: H - 2, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 600, fill: C.muted }, svg, 'Awards coded');
    el('text', { x: m.l - 12, y: m.t - 14, 'font-size': 15, 'font-weight': 600, fill: C.muted }, svg, 'Answers they disagreed on');
    el('text', { x: m.l, y: H - 2, 'font-size': 15, 'font-weight': 600, fill: C.muted }, svg, 'A conservative test: it leaves out the easier cases, where a broker only wants their record cleared');
    el('path', { d: 'M' + PT.map(p => `${X(p[0])} ${Y(p[1])}`).join('L'), fill: 'none', stroke: C.ink, 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    M.points.forEach(p => tip(el('circle', { cx: X(p.coded), cy: Y(p.pct), r: 6, fill: C.ink, stroke: C.paper, 'stroke-width': 1.5 }, svg),
      `Audits ${p.rounds[0]} to ${p.rounds[1]}: ${p.pct}% of answers, ${p.awards} awards`));
    const first = PT[0], end = PT[PT.length - 1];
    el('text', { x: X(first[0]), y: Y(first[1]) - 13, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: C.ink }, svg, M.first);
    el('text', { x: X(end[0]) + 12, y: Y(end[1]) + 6, 'font-size': 20, 'font-weight': 700, fill: C.ink }, svg, M.last);
    // the bump, audits 22 to 27: the auditor was wrong on 47 of 99 disagreements, many on scanned pages it could not read
    const bump = PT[4], note = el('g', { class: 'rq rq3' }, svg);
    el('path', { d: `M${X(bump[0])} ${Y(bump[1]) - 8}V${Y(6.4)}`, stroke: C.muted, 'stroke-width': 1.5 }, note);
    el('text', { x: X(bump[0]) - 6, y: Y(7) + 6, 'font-size': 17, 'font-weight': 600, fill: C.muted }, note, "The audits couldn't read some scanned pages, so I fixed the audits");
    // Ryan's own messages to Claude, placed at the awards coded that day: 7 Aug from quality_reports/
    // 2026-08-07_viability_concerns_for_adjudication.md, 9 Dec from the chat (trimmed)
    const at = x => { const i = PT.findIndex(p => p[0] >= x), a = PT[i - 1], b = PT[i]; return [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])]; };
    [[1, at(220), 11, 'I thought it was pretty simple but apparently not', '7 Aug'],
     [2, at(300), 9, "I'm beginning to think this is an impossible task", '7 Aug'],
     [4, end, 5, 'youre so much better than everything else lol', '9 Dec']].forEach(([k, p, v, words, day]) => {
      const g = el('g', { class: `rq rq${k}` }, svg), last = k === 4, tx = last ? X(p[0]) - 22 : X(1000);
      el('path', { d: `M${X(p[0])} ${Y(p[1])}L${tx + (last ? 8 : -8)} ${Y(v)}`, fill: 'none', stroke: C.red, 'stroke-width': 1.5 }, g);
      el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 7, fill: C.red, stroke: C.paper, 'stroke-width': 1.5 }, g);
      const t = el('text', { x: tx, y: Y(v) + 6, 'text-anchor': last ? 'end' : 'start', 'font-size': 21, 'font-weight': 700, fill: C.red }, g, `\u201c${words}\u201d`);
      el('tspan', { dx: 10, 'font-size': 15, 'font-weight': 600, fill: C.muted }, t, `me, ${day}`);
    });
  });
})();

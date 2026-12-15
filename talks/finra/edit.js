/* Edit mode for the talk deck. Two ways in, and nothing shows when the deck is opened any other way (presenting, as a
   file, ?print):
   - local (Ryan, 23 Nov 2026): served by build/edit_server.py ("Edit deck.command", port 8817). Save posts the edits
     to the server, which writes them into index.html.
   - site (Ryan, 9 Dec 2026): ryanlamare.com/talks/finra/?edit, in a browser that holds the site editor's GitHub token
     (localStorage lm_gh_cfg_v1). Save reads talks/finra/index.html from GitHub, places each edit exactly as
     edit_server.py does, and commits it; GitHub Pages has it live in about a minute. An edit that cannot be placed goes
     to talks/finra/EDITS_PENDING.md. build/site_sync.py pull brings the site's edits back into talk/deck.
   Edit -> click any text and type -> Save. Arrows on the bar step through the slide; numbers that come from the build
   scripts stay linked (type over one only if you mean to fix it by hand). */
(function () {
  /* ---- placing edits: a port of build/edit_server.py apply(), kept to the same rules (9 Dec 2026) ----
     An edit is {slide, before, after}, slide counted from 1 in document order. It is written only where its before text
     appears exactly once inside that slide's <section>; every other edit comes back in pending. */
  const ENT = {};                                  // Python's html.entities.codepoint2name above 127
  '160 nbsp 161 iexcl 162 cent 163 pound 164 curren 165 yen 166 brvbar 167 sect 168 uml 169 copy 170 ordf 171 laquo 172 not 173 shy 174 reg 175 macr 176 deg 177 plusmn 178 sup2 179 sup3 180 acute 181 micro 182 para 183 middot 184 cedil 185 sup1 186 ordm 187 raquo 188 frac14 189 frac12 190 frac34 191 iquest 192 Agrave 193 Aacute 194 Acirc 195 Atilde 196 Auml 197 Aring 198 AElig 199 Ccedil 200 Egrave 201 Eacute 202 Ecirc 203 Euml 204 Igrave 205 Iacute 206 Icirc 207 Iuml 208 ETH 209 Ntilde 210 Ograve 211 Oacute 212 Ocirc 213 Otilde 214 Ouml 215 times 216 Oslash 217 Ugrave 218 Uacute 219 Ucirc 220 Uuml 221 Yacute 222 THORN 223 szlig 224 agrave 225 aacute 226 acirc 227 atilde 228 auml 229 aring 230 aelig 231 ccedil 232 egrave 233 eacute 234 ecirc 235 euml 236 igrave 237 iacute 238 icirc 239 iuml 240 eth 241 ntilde 242 ograve 243 oacute 244 ocirc 245 otilde 246 ouml 247 divide 248 oslash 249 ugrave 250 uacute 251 ucirc 252 uuml 253 yacute 254 thorn 255 yuml 338 OElig 339 oelig 352 Scaron 353 scaron 376 Yuml 402 fnof 710 circ 732 tilde 913 Alpha 914 Beta 915 Gamma 916 Delta 917 Epsilon 918 Zeta 919 Eta 920 Theta 921 Iota 922 Kappa 923 Lambda 924 Mu 925 Nu 926 Xi 927 Omicron 928 Pi 929 Rho 931 Sigma 932 Tau 933 Upsilon 934 Phi 935 Chi 936 Psi 937 Omega 945 alpha 946 beta 947 gamma 948 delta 949 epsilon 950 zeta 951 eta 952 theta 953 iota 954 kappa 955 lambda 956 mu 957 nu 958 xi 959 omicron 960 pi 961 rho 962 sigmaf 963 sigma 964 tau 965 upsilon 966 phi 967 chi 968 psi 969 omega 977 thetasym 978 upsih 982 piv 8194 ensp 8195 emsp 8201 thinsp 8204 zwnj 8205 zwj 8206 lrm 8207 rlm 8211 ndash 8212 mdash 8216 lsquo 8217 rsquo 8218 sbquo 8220 ldquo 8221 rdquo 8222 bdquo 8224 dagger 8225 Dagger 8226 bull 8230 hellip 8240 permil 8242 prime 8243 Prime 8249 lsaquo 8250 rsaquo 8254 oline 8260 frasl 8364 euro 8465 image 8472 weierp 8476 real 8482 trade 8501 alefsym 8592 larr 8593 uarr 8594 rarr 8595 darr 8596 harr 8629 crarr 8656 lArr 8657 uArr 8658 rArr 8659 dArr 8660 hArr 8704 forall 8706 part 8707 exist 8709 empty 8711 nabla 8712 isin 8713 notin 8715 ni 8719 prod 8721 sum 8722 minus 8727 lowast 8730 radic 8733 prop 8734 infin 8736 ang 8743 and 8744 or 8745 cap 8746 cup 8747 int 8756 there4 8764 sim 8773 cong 8776 asymp 8800 ne 8801 equiv 8804 le 8805 ge 8834 sub 8835 sup 8836 nsub 8838 sube 8839 supe 8853 oplus 8855 otimes 8869 perp 8901 sdot 8968 lceil 8969 rceil 8970 lfloor 8971 rfloor 9001 lang 9002 rang 9674 loz 9824 spades 9827 clubs 9829 hearts 9830 diams'.split(' ').forEach((v, i, a) => { if (i % 2) ENT[+a[i - 1]] = v; });
  const FORMS = [                                  // the ways a browser's copy of some HTML can differ from index.html
    x => x,
    x => [...x].map(c => { const k = c.codePointAt(0); return k > 127 && ENT[k] ? `&${ENT[k]};` : c; }).join(''),
    x => x.replace(/<(path|line|circle|rect|polyline|polygon)\b([^>]*)><\/\1>/g, '<$1$2/>'),
  ];
  const count = (s, t) => (t ? s.split(t).length - 1 : s.length + 1);   // Python's str.count
  function place(src, edits) {
    let applied = 0, already = 0;
    const pending = [];
    [...edits].sort((a, b) => b.slide - a.slide).forEach(e => {
      const secs = [...src.matchAll(/<section\b[\s\S]*?<\/section>/g)];
      const n = +e.slide;
      if (!(n >= 1 && n <= secs.length)) { pending.push(e); return; }
      const m = secs[n - 1], start = m.index, end = m.index + m[0].length, sec = m[0];
      for (const f of FORMS) {
        const before = f(e.before), after = f(e.after);
        // sent again after it was saved: every copy of the old text sits inside the new text (5 Dec 2026)
        // 9 Dec 2026: and the new text sits there once, so an edit whose old text is gone is not dropped just because its
        // new text (a word, say) appears elsewhere on the slide; it goes to EDITS_PENDING.md instead
        if (after && count(sec, after) === 1 && count(sec, before) === count(after, before)) { already++; return; }
        if (count(sec, before) === 1) { src = src.slice(0, start) + sec.split(before).join(after) + src.slice(end); applied++; return; }
      }
      pending.push(e);
    });
    return { src, applied, already, pending };
  }
  const two = n => String(n).padStart(2, '0');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pendingNote(pending, d) {               // the same entry edit_server.py writes
    const when = `${two(d.getDate())} ${MON[d.getMonth()]} ${d.getFullYear()} ${two(d.getHours())}:${two(d.getMinutes())}`;
    return pending.map(e => `\n## Slide ${e.slide} (${when})\nBefore:\n\`\`\`html\n${e.before}\n\`\`\`\nAfter:\n\`\`\`html\n${e.after}\n\`\`\`\n`).join('');
  }

  /* ---- the site's GitHub save, the same calls the site's /edit.js makes ---- */
  const GH = 'lm_gh_cfg_v1';
  const toB64 = s => { const b = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(t); };
  const fromB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const api = (c, path) => `https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  const hdr = c => ({ Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
  /* a token error lets the page ask for a new token and save again, keeping what was typed (15 Dec 2026: the saved
     token expired mid-edit). 401: a token GitHub no longer knows; fine-grained tokens expire, after 30 days by default */
  const tokenErr = m => Object.assign(new Error(m), { token: true });
  const EXPIRED = 'GitHub no longer accepts the saved token (401); it has most likely expired';
  async function ghGet(c, path) {                  // the time stamp keeps a cached copy from coming back
    const r = await fetch(`${api(c, path)}?ref=${encodeURIComponent(c.branch)}&t=${Date.now()}`, { headers: hdr(c) });
    if (r.status === 404) return { sha: null, text: '' };
    if (r.status === 401) throw tokenErr(EXPIRED);
    if (r.status === 403) throw tokenErr('GitHub would not let the saved token read the deck (403)');
    if (!r.ok) throw new Error(`GitHub read failed (${r.status})`);
    const j = await r.json();
    return { sha: j.sha, text: fromB64(j.content) };
  }
  async function ghPut(c, path, text, sha, message) {
    const body = { message, content: toB64(text), branch: c.branch };
    if (sha) body.sha = sha;
    const r = await fetch(api(c, path), { method: 'PUT', headers: hdr(c), body: JSON.stringify(body) });
    if (r.status === 409) return false;            // changed on GitHub since it was read: read it again
    if (r.status === 401) throw tokenErr(EXPIRED);
    if (r.status === 403 || r.status === 404) throw tokenErr(`The saved token can read the site but not write to it (${r.status}); it needs Contents: Read and write on ryanlamare.github.io`);
    if (!r.ok) throw new Error(`GitHub save failed (${r.status})`);
    return true;
  }
  async function saveSite(c, dir, edits, now) {
    const slides = [...new Set(edits.map(e => +e.slide))].sort((a, b) => a - b).join(', ');
    let r;
    for (let tries = 0; ; tries++) {
      const f = await ghGet(c, dir + 'index.html');
      if (!f.sha) throw new Error(`${dir}index.html is not on GitHub`);
      r = place(f.text, edits);
      if (!r.applied || await ghPut(c, dir + 'index.html', r.src, f.sha, `${dir.replace(/\/$/, '')}: edit slide${slides.includes(',') ? 's' : ''} ${slides} on the page (?edit)`)) break;
      if (tries === 2) throw new Error('GitHub kept changing under the save; reload and try again');
    }
    for (let tries = 0; r.pending.length; tries++) {
      const p = await ghGet(c, dir + 'EDITS_PENDING.md');
      if (await ghPut(c, dir + 'EDITS_PENDING.md', p.text + pendingNote(r.pending, now || new Date()), p.sha, `${dir.replace(/\/$/, '')}: edits for Claude to place`)) break;
      if (tries === 2) throw new Error('could not record the edits it could not place');
    }
    return r;
  }

  if (typeof module === 'object' && module.exports) { module.exports = { place, pendingNote, saveSite, ghGet }; return; }

  /* ---- the page ---- */
  const LOCAL = location.port === '8817';
  const SITE = !LOCAL && /[?&]edit\b/.test(location.search) &&
    (/(^|\.)ryanlamare\.com$/.test(location.hostname) || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.port === '8000'));
  if (!(LOCAL || SITE) || /[?&]print\b/.test(location.search)) return;
  const DIR = location.pathname.replace(/^\//, '').replace(/[^/]*$/, '');      // talks/finra/
  const cfg = () => { let c = {}; try { c = JSON.parse(localStorage.getItem(GH)) || {}; } catch (e) { /* none saved */ }
    return { owner: c.owner || 'ryanlamare', repo: c.repo || 'ryanlamare.github.io', branch: c.branch || 'main', token: c.token || '' }; };

  const BOUND = '[data-n],[data-r],[data-cb],[data-pct],[data-p5],[data-au],[data-p2]';
  const SKIP = 'svg,canvas,.zv,.ov,.chartbox,.wf,.kg,.kz,.bq,.aq,.sq,.ticks,.draft,script,style';
  const slides = [...document.querySelectorAll('.slide')];
  const clean = el => {        // the element's HTML as written in index.html: linked numbers empty, step classes dropped
    const c = el.cloneNode(true);
    c.querySelectorAll(BOUND).forEach(b => { b.textContent = ''; });
    c.querySelectorAll('[class]').forEach(x => { x.classList.remove('shown', 'now'); if (!x.className) x.removeAttribute('class'); });
    return c.innerHTML;
  };
  const blocks = [];
  slides.forEach((s, i) => s.querySelectorAll('*').forEach(el => {
    if (el.closest(SKIP) || el.matches(BOUND) || (el.parentElement && el.parentElement.closest('[data-ed]'))) return;
    if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    el.dataset.ed = i + 1; blocks.push(el);
  }));

  const css = document.createElement('style');
  css.textContent = `
    body.editing [contenteditable=true]{cursor:text}
    body.editing [contenteditable=true]:hover{outline:1.5px dashed rgba(206,30,50,.55);outline-offset:5px}
    body.editing [contenteditable=true]:focus{outline:2px solid #CE1E32;outline-offset:5px}
    body.editing .edchg{outline:2px dashed #2F6FDE!important;outline-offset:5px}`;
  /* 5 Dec 2026 (Ryan: boxes turned black and changed colour): markers sit 5px outside each box, never on its border;
     the editable outline shows on hover only; typing no longer tints the box; blue = changed, not saved yet */
  css.textContent += `
    #edbar{position:fixed;right:14px;bottom:14px;z-index:999;display:flex;gap:6px;align-items:center;font:600 13px/1 system-ui,sans-serif}
    #edbar button{border:1.5px solid #1B1C19;background:#E9E2D2;color:#1B1C19;padding:7px 12px;font:inherit;cursor:pointer}
    #edbar button.hot{background:#CE1E32;border-color:#CE1E32;color:#fff}
    #edbar .msg{background:#1B1C19;color:#E9E2D2;padding:7px 10px;display:none;max-width:60vw;line-height:1.35}
    #edbar:not(.on) .ed{display:none}`;
  document.head.appendChild(css);
  const bar = document.createElement('div');
  bar.id = 'edbar';
  bar.innerHTML = '<span class="msg"></span><button class="ed" data-a="prev" title="Step back">&#9664;</button>' +
    '<button class="ed" data-a="next" title="Step forward">&#9654;</button><button class="ed hot" data-a="save">Save</button>' +
    (SITE ? '<button class="ed" data-a="token" title="Paste a new GitHub token">Token</button>' : '') +
    '<button data-a="edit">Edit</button>';
  document.body.appendChild(bar);
  const msg = (t, ms) => { const m = bar.querySelector('.msg'); m.textContent = t; m.style.display = t ? 'block' : 'none';
    if (ms) setTimeout(() => { m.style.display = 'none'; }, ms); };

  /* On the site without a token in this browser, the bar offers only Connect: a visitor who adds ?edit can change
     nothing, since a save needs a token with write access to the site repo. */
  /* the token is kept under the key the site's own /edit.js uses, so a new one here serves both editors */
  function askToken(lead) {
    const t = (prompt((lead || '') + 'Paste a GitHub token: fine-grained, ryanlamare.github.io only, Contents: Read and write ' +
      '(github.com/settings/tokens?type=beta). It stays in this browser only.') || '').trim();
    if (!t) return false;
    let c = {}; try { c = JSON.parse(localStorage.getItem(GH)) || {}; } catch (e) { /* none saved */ }
    localStorage.setItem(GH, JSON.stringify(Object.assign({ owner: 'ryanlamare', repo: 'ryanlamare.github.io', branch: 'main' }, c, { token: t })));
    return true;
  }
  if (SITE && !cfg().token) {
    bar.innerHTML = '<span class="msg"></span><button data-a="connect">Connect</button>';
    bar.addEventListener('click', () => { if (askToken()) location.reload(); });
    return;
  }

  let on = false;
  const orig = new Map();
  const changed = () => blocks.filter(el => orig.has(el) && clean(el) !== orig.get(el));
  function setMode(v) {
    on = v;
    document.body.classList.toggle('editing', on);
    bar.classList.toggle('on', on);
    bar.querySelector('[data-a=edit]').textContent = on ? 'Done' : 'Edit';
    blocks.forEach(el => {
      if (on && !orig.has(el)) orig.set(el, clean(el));
      el.contentEditable = on ? 'true' : 'false';
    });
    try { sessionStorage.setItem('deck-editing', on ? '1' : ''); } catch (e) { /* storage may be off */ }
    msg(on ? 'Click any text to change it. Blue outline = changed, not saved yet' : '', 3500);
  }
  let saving = false;
  function save(retried) {
    retried = retried === true;                     // a click or a key passes an event, never true
    if (saving) return;                             // one save at a time
    const els = changed();
    const edits = els.map(el => ({ slide: +el.dataset.ed, before: orig.get(el), after: clean(el) }));
    if (!edits.length) { msg('Nothing to save', 2000); return; }
    saving = true;
    msg('Saving…');
    const sent = () => els.forEach(el => { orig.set(el, clean(el)); el.classList.remove('edchg'); });
    if (SITE) {
      // no reload: GitHub Pages takes about a minute to serve the new file, so a reload now would show the old one
      saveSite(cfg(), DIR, edits)
        .then(r => {
          sent(); saving = false;
          const n = r.applied + r.already;
          msg(r.pending.length ? `Saved ${n}; ${r.pending.length} could not be placed and went to EDITS_PENDING.md for Claude`
            : `Saved ${n}. Live in about a minute`, r.pending.length ? 0 : 6000);
        })
        .catch(err => {
          saving = false;
          // a refused token: take a new one now and try once more, so nothing typed is lost to a reload
          if (err.token && !retried && askToken(err.message + '. Your edits are still on the page.\n\n')) { save(true); return; }
          msg('Save failed: ' + err.message + (err.token ? '. Press Token to paste a new one; your edits are still here' : ''));
        });
      return;
    }
    fetch('/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ edits }) })
      .then(r => r.json())
      .then(r => {
        // what was sent now counts as saved, so the reload asks nothing and a second Save sends nothing (5 Dec 2026)
        sent();
        msg(r.pending ? `Saved ${r.applied}; ${r.pending} sent to EDITS_PENDING.md for Claude` : `Saved ${r.applied + (r.already || 0)}`);
        setTimeout(() => location.reload(), r.pending ? 2500 : 700);
      })
      .catch(() => { saving = false; msg('Save failed: is the edit server still running?'); });
  }
  const key = k => dispatchEvent(new KeyboardEvent('keydown', { key: k }));
  addEventListener('click', e => {
    const b = e.target.closest('#edbar button');
    if (b) {
      e.stopImmediatePropagation();
      ({ edit: () => { if (on && changed().length && !confirm('Leave edit mode without saving?')) return; setMode(!on); },
         prev: () => key('ArrowLeft'), next: () => key('ArrowRight'), save: () => save(),
         token: () => { if (askToken()) msg('Token saved. Press Save', 4000); } })[b.dataset.a]();
      return;
    }
    if (on) e.stopImmediatePropagation();          // clicks place the cursor instead of turning the slide
  }, true);
  addEventListener('keydown', e => {
    if (on && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); return; }
    if (!(on && e.target.isContentEditable)) return;
    e.stopImmediatePropagation();                   // typing never turns the slide
    if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape') e.target.blur();
  }, true);
  addEventListener('paste', e => {
    if (!(on && e.target.closest && e.target.closest('[contenteditable=true]'))) return;
    e.preventDefault();
    document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
  }, true);
  addEventListener('input', e => { const el = e.target.closest && e.target.closest('[data-ed]');
    if (el) el.classList.toggle('edchg', clean(el) !== orig.get(el)); }, true);
  addEventListener('beforeunload', e => { if (on && changed().length) { e.preventDefault(); e.returnValue = ''; } });
  let again = false;
  try { again = LOCAL && sessionStorage.getItem('deck-editing') === '1'; } catch (e) { /* storage may be off */ }
  if (again || /[?&]edit\b/.test(location.search)) setMode(true);
})();

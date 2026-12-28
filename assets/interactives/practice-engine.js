/*
  "Check your understanding" practice engine. Self-contained: no libraries, no network, nothing is stored or sent.

  A section page (for example practice-1-2.html) loads this file and calls
    Practice.start({ page: '../../section-1-2.html', problems: [ { title, review, make }, ... ] })
  - title:  short name of the problem;  review: xml:id of the subsection to read again
  - make(): returns ONE random problem
      { q, inputs, test, hints, sol, key }
      q       question (HTML)
      inputs  [{ label, kind: 'num' | 'list' | 'angle' | 'choice', options: [html, ...] }]
      test(v) v has one value per input: a number, an array of numbers ('list'), radians ('angle', where
              the word undefined gives Infinity), or an option index ('choice').
              Return null when correct, or a message that explains the mistake.
      hints   [html, ...]   sol  html   key  the correct values (used for testing)
*/
const Practice = (function () {
  const css = `
  :root { --bg:#fff; --panel:#f7f9fc; --ink:#071b35; --muted:#42536b; --line:#d7e0eb; --f:#187E87; --g:#B63F4C; --h:#9a5a0c;
    --gold:#ffda00; --btn:#071b35; --btn-ink:#fff; --chip:#eef2f7; --okbg:#e8f5f3; --nobg:#fbeeef; --hbg:#fdf5e8; }
  :root[data-theme="dark"] { --bg:#0b1422; --panel:#13213a; --ink:#e6ebf2; --muted:#a9b6c8; --line:#24375a; --f:#4fc3cc; --g:#f07c8a; --h:#f0b45a;
    --btn:#ffda00; --btn-ink:#071b35; --chip:#16253d; --okbg:#10302f; --nobg:#35192a; --hbg:#33280f; }
  * { box-sizing:border-box; }
  html,body { margin:0; background:var(--bg); color:var(--ink); font-family:"Poppins",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif; font-size:15px; line-height:1.5; }
  body { padding:12px 14px; }
  .row { display:flex; gap:7px; flex-wrap:wrap; align-items:center; }
  button { font:inherit; font-size:14px; font-weight:600; cursor:pointer; border:1px solid var(--line); border-radius:9px; padding:7px 13px; background:var(--bg); color:var(--ink); }
  button.main, nav button[aria-current="true"] { background:var(--btn); color:var(--btn-ink); border-color:var(--btn); }
  button:disabled { opacity:.45; cursor:default; }
  nav button { min-width:44px; padding:6px 10px; }
  nav button.done::after { content:" ✓"; }
  nav button.done:not([aria-current="true"]) { border-color:var(--f); color:var(--f); }
  :is(button,input,a):focus-visible { outline:3px solid var(--gold); outline-offset:1px; }
  .score { margin-left:auto; font-size:13px; color:var(--muted); }
  h2 { font-size:17px; margin:14px 0 4px; } h2:focus { outline:none; }
  .q { background:var(--panel); border:1px solid var(--line); border-radius:10px; padding:12px 14px; margin-bottom:12px; }
  .m { font-family:Cambria, "Times New Roman",serif; font-size:1.13em; white-space:nowrap; }
  .big { display:block; text-align:center; font-size:1.35em; margin:8px 0 2px; }
  sup, sub { line-height:0; font-size:.72em; }
  .fr { display:inline-flex; flex-direction:column; vertical-align:middle; text-align:center; line-height:1.25; margin:0 2px; }
  .fr > span:first-child { border-bottom:1.4px solid currentColor; padding:0 4px 1px; } .fr > span:last-child { padding:2px 4px 0; }
  .q svg, .sol svg { display:block; margin:6px auto 0; max-width:100%; }
  .tb { border-collapse:collapse; margin:8px auto 2px; } .tb :is(th,td) { padding:4px 13px; text-align:center; font-weight:400; } .tb tr:first-child > * { border-bottom:1.4px solid currentColor; } .tb th { border-right:1.4px solid currentColor; }
  .tp { display:inline-block; transform:scaleY(2.1); vertical-align:middle; line-height:1; margin:0 1px; }
  .rt { white-space:nowrap; } .rt > sup { margin-right:-5px; font-size:.6em; vertical-align:.75em; } .rt > .rad { border-top:1.4px solid currentColor; padding:0 2px; }
  .cs { display:inline-grid; grid-template-columns:auto auto; gap:2px 18px; border-left:2px solid currentColor; border-radius:7px 0 0 7px; padding:2px 0 2px 10px; vertical-align:middle; text-align:left; }
  .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
  .answers label.t { display:inline-flex; align-items:center; gap:8px; margin:0 18px 10px 0; }
  .answers input[type=text] { font:inherit; font-size:16px; width:120px; padding:6px 9px; border:1px solid var(--muted); border-radius:8px; background:var(--bg); color:var(--ink); }
  .answers input.list { width:200px; }
  fieldset { border:0; padding:0; margin:0 0 10px; } legend { padding:0; margin-bottom:5px; }
  .opts { display:flex; flex-wrap:wrap; gap:7px; }
  .opts label { display:flex; gap:7px; align-items:center; border:1px solid var(--line); border-radius:9px; padding:6px 12px; cursor:pointer; }
  .opts label:has(:checked) { border-color:var(--f); background:var(--chip); }
  .opts input { accent-color:var(--f); margin:0; }
  .box { border-left:4px solid; border-radius:0 8px 8px 0; padding:8px 12px; margin-top:10px; }
  .box p { margin:0 0 6px; } .box p:last-child { margin:0; }
  .ok { border-color:var(--f); background:var(--okbg); } .no { border-color:var(--g); background:var(--nobg); }
  .hint { border-color:var(--h); background:var(--hbg); } .sol { border-color:var(--muted); background:var(--panel); }
  a { color:var(--f); font-weight:600; }`;

  // ---------- helpers for writing problems ----------
  const X = '<i>x</i>';
  const n = v => String(+(+v).toFixed(4)).replace('-', '−');              // number with a real minus sign
  const par = v => v < 0 ? `(${n(v)})` : n(v);                             // parentheses around negatives
  const M = h => `<span class="m">${h}</span>`;
  const frac = (a, b) => `<span class="fr"><span>${a}</span><span class="sr"> over </span><span>${b}</span></span>`;
  // brackets that grow when there is a fraction inside
  const paren = (h, l = '(', r = ')') => h.includes('class="fr"') ? `<span class="tp">${l}</span>${h}<span class="tp">${r}</span>` : l + h + r;
  const root = (k, h) => `<span class="rt">${k > 2 ? `<sup>${k}</sup>` : ''}<span aria-hidden="true">√</span><span class="sr">root of </span><span class="rad">${h}</span></span>`;
  const pow = (h, k) => k === 1 ? h : `${h}<sup>${typeof k === 'number' ? n(k) : k}</sup>`;
  const term = (a, k, first) => {
    if (!a) return '';
    const m = Math.abs(a), s = a < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
    return s + (m === 1 && k ? '' : m) + (k ? pow(X, k) : '');
  };
  const poly = terms => terms.filter(t => t[0]).map((t, i) => term(t[0], t[1], !i)).join('') || '0';
  const cases = rows => `<span class="cs">${rows.map(r => `<span>${r[0]}</span><span>if ${r[1]}</span>`).join('')}</span>`;
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[int(0, a.length - 1)];
  const nz = m => int(1, m) * pick([1, -1]);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);

  // A graph on the window from -6 to 6.
  // curves [{ P: [[x, y], ...], c: color, dash }], dots [[x, y, color]], rings (open circles) [[x, y, color]], names [[x, y, text, color]]
  function graph(curves, label, { dots = [], rings = [], names = [], size = 245, ynum = true } = {}) {
    let grid = '', num = '';
    for (let i = -6; i <= 6; i++) { grid += `M${i} -6V6M-6 ${i}H6`; if (i && i % 2 === 0 && Math.abs(i) < 6) num += `<text x="${i}" y=".62" text-anchor="middle">${n(i)}</text>${ynum ? `<text x="-.18" y="${.17 - i}" text-anchor="end">${n(i)}</text>` : ''}`; }
    const id = 'c' + Math.random().toString(36).slice(2, 8), y = v => (-Math.max(-30, Math.min(30, v))).toFixed(3);
    return `<svg viewBox="-6.2 -6.2 12.4 12.4" width="${size}" height="${size}" role="img" aria-label="${label}"><clipPath id="${id}"><path d="M-6 -6H6V6H-6z"/></clipPath><path d="${grid}" stroke="var(--line)" stroke-width=".03"/><path d="M-6 0H6M0 -6V6" stroke="var(--muted)" stroke-width=".06"/><g font-size=".52" fill="var(--muted)">${num}</g><g clip-path="url(#${id})">${curves.map(C => `<path d="M${C.P.map(p => p[0].toFixed(3) + ' ' + y(p[1])).join('L')}" fill="none" stroke="var(--${C.c || 'f'})" stroke-width="${C.dash ? .12 : .17}"${C.dash ? ' stroke-dasharray=".3 .22"' : ''}/>`).join('')}${rings.map(d => `<circle cx="${d[0]}" cy="${-d[1]}" r=".19" fill="var(--panel)" stroke="var(--${d[2] || 'f'})" stroke-width=".1"/>`).join('')}${dots.map(d => `<circle cx="${d[0]}" cy="${-d[1]}" r=".22" fill="var(--${d[2] || 'f'})"/>`).join('')}</g>${names.map(t => `<text x="${t[0]}" y="${-t[1]}" font-size=".75" font-style="italic" fill="var(--${t[3] || 'f'})" stroke="var(--panel)" stroke-width=".16" paint-order="stroke">${t[2]}</text>`).join('')}</svg>`;
  }
  // points of the graph of f from a to b, and a smooth function whose turning points are exactly the points T = [[x, y], ...]
  const curve = (f, a = -7, b = 7, m = 260) => Array.from({ length: m + 1 }, (_, i) => { const x = a + (b - a) * i / m; return [x, f(x)]; });
  const smooth = (T, k = 1.6) => x => {
    const z = T.length - 1, up = (i, j) => Math.sign(T[i][1] - T[j][1]) || 1;
    if (x <= T[0][0]) return T[0][1] + k * up(1, 0) * (x - T[0][0]) ** 2;
    if (x >= T[z][0]) return T[z][1] + k * up(z - 1, z) * (x - T[z][0]) ** 2;
    const i = T.findIndex((p, j) => j < z && x <= T[j + 1][0]), [a, b] = T[i], [c, d] = T[i + 1], t = (x - a) / (c - a);
    return b + (d - b) * t * t * (3 - 2 * t);
  };

  // ---------- reading answers (no eval) ----------
  function num(s) {
    s = s.replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/^\((.*)\)$/, '$1');
    s = s.replace(/°$/, '');                                              // 300° is read as 300
    s = s.replace(/^([+-]?)\$/, '$1').replace(/^[+-]?\d{1,3}(,\d{3})+$/, t => t.replace(/,/g, ''));   // $ and thousands commas, as in $1,200
    const m = /^([+-]?(?:\d+\.?\d*|\.\d+))(?:\/([+-]?\d+\.?\d*))?$/.exec(s);
    if (!m) return NaN;
    const v = m[2] === undefined ? +m[1] : +m[1] / +m[2];
    return Number.isFinite(v) ? v : NaN;
  }
  function list(s) {
    s = s.replace(/[−–—]/g, '-').replace(/x\s*=/gi, '').replace(/\band\b|\bor\b|;/gi, ',').replace(/[{}]/g, '');
    const out = [];
    for (const p of s.split(',').map(t => t.trim()).filter(Boolean)) {
      const pm = /^(?:±|\+\/-|\+-)(.*)$/.exec(p), v = num(pm ? pm[1] : p);
      if (Number.isNaN(v)) return null;
      for (const w of pm ? [v, -v] : [v]) if (!out.some(o => Math.abs(o - w) < 1e-9)) out.push(w === 0 ? 0 : w);
    }
    return out.length ? out : null;
  }

  // an exact angle in radians: 5pi/6, -π/4, (2/3)pi, 0, or the word undefined. Decimals and degrees are not accepted.
  function angle(s) {
    s = s.toLowerCase().replace(/[−–—]/g, '-').replace(/π/g, 'pi').replace(/[\s()*]/g, '');
    if (/^(undefined|undef|dne|none|doesnotexist)$/.test(s)) return Infinity;
    if (/^[+-]?0$/.test(s)) return 0;
    const m = /^([+-]?)(\d+)?(?:\/(\d+))?pi(?:\/(\d+))?$/.exec(s);
    if (!m || (m[3] && !m[2])) return NaN;
    const v = (m[1] === '-' ? -1 : 1) * +(m[2] || 1) / +(m[3] || 1) / +(m[4] || 1) * Math.PI;
    return Number.isFinite(v) ? v : NaN;
  }

  // ---------- the page ----------
  function start({ page, problems }) {
    document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
    const sync = () => {
      let dark = false;
      try { dark = window.parent.document.documentElement.classList.contains('dark-mode'); }
      catch (e) { dark = matchMedia('(prefers-color-scheme: dark)').matches; }
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    sync();
    try { new MutationObserver(sync).observe(window.parent.document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}

    document.body.innerHTML = `<nav class="row" aria-label="Problems"></nav><h2 tabindex="-1"></h2><div class="q"></div><form><div class="answers"></div>
      <div class="row"><button class="main" type="submit">Check</button><button type="button" id="hint">Hint</button><button type="button" id="sol">Show solution</button><button type="button" id="new">New numbers</button></div></form>
      <div id="fb" aria-live="polite"></div><div id="hints" aria-live="polite"></div><div id="solbox" aria-live="polite"></div>`;
    // on a narrow screen, a long line of math can continue on the next line, but only before an = sign
    const breaks = h => h.replace(/ = (?![^<]*>)/g, ' <wbr>= ');
    const $ = s => document.querySelector(s), nav = $('nav');
    const S = problems.map(p => ({ p, cur: null, solved: false, trouble: false }));
    let at = 0;

    const fresh = s => {
      let c, i = 0; do c = s.p.make(); while (s.cur && c.q === s.cur.q && ++i < 30);
      s.cur = c; s.hints = 0; s.tries = 0; s.over = false; s.shown = false; s.fb = ''; s.vals = c.inputs.map(() => '');
    };
    S.forEach((s, i) => { nav.insertAdjacentHTML('beforeend', `<button type="button">${i + 1}</button>`); nav.lastChild.onclick = () => go(i, true); });
    nav.insertAdjacentHTML('beforeend', '<span class="score"></span>');

    function read() {
      return S[at].cur.inputs.map((f, i) => {
        if (f.kind === 'choice') { const r = document.querySelector(`input[name=f${i}]:checked`); return r ? r.value : ''; }
        return $('#f' + i).value;
      });
    }
    function draw() {
      const s = S[at], c = s.cur, solved = S.filter(t => t.solved).length;
      [...nav.querySelectorAll('button')].forEach((b, i) => {
        b.setAttribute('aria-current', i === at); b.classList.toggle('done', S[i].solved);
        b.setAttribute('aria-label', `Problem ${i + 1}: ${S[i].p.title}${S[i].solved ? ', solved' : ''}`);
      });
      $('.score').textContent = `Solved ${solved} of ${S.length}`;
      $('h2').textContent = `${at + 1}. ${s.p.title}`; $('.q').innerHTML = c.q;
      $(".answers").innerHTML = c.inputs.map((f, i) => f.kind === 'choice'
        ? `<fieldset><legend>${f.label}</legend><div class="opts">${f.options.map((o, j) => `<label><input type="radio" name="f${i}" value="${j}"${s.vals[i] === String(j) ? ' checked' : ''}${s.over ? ' disabled' : ''}><span>${o}</span></label>`).join('')}</div></fieldset>`
        : `<label class="t"><span>${f.label}</span><input type="text" id="f${i}" class="${f.kind}" autocomplete="off" spellcheck="false"${s.over ? ' disabled' : ''}></label>`).join('');
      c.inputs.forEach((f, i) => { if (f.kind !== 'choice') $('#f' + i).value = s.vals[i]; });
      $('button.main').disabled = s.over; $('#hint').disabled = s.over || s.hints >= c.hints.length;
      $('#hint').textContent = s.hints ? 'Another hint' : 'Hint'; $('#sol').disabled = s.shown || !(s.tries || s.hints);
      $('#sol').title = $('#sol').disabled && !s.shown ? 'Try the problem or use a hint first' : '';
      $('#fb').innerHTML = s.fb;
      $('#hints').innerHTML = c.hints.slice(0, s.hints).map((h, i) => `<div class="box hint"><b>Hint ${i + 1}.</b> ${breaks(h)}</div>`).join('');
      $('#solbox').innerHTML = s.shown ? `<div class="box sol"><p><b>Solution.</b></p>${breaks(c.sol)}</div>` : '';
      const nx = $('#next'); if (nx) nx.onclick = () => { let i = at; do i = (i + 1) % S.length; while (S[i].solved && i !== at); go(i, true); };
    }
    const link = p => `<a href="${page}#${p.review}" target="_parent">${p.title}</a>`;
    function finish() {
      const t = S.filter(s => s.trouble).map(s => link(s.p));
      return `<p><b>You solved all ${S.length} problems!</b> ${t.length ? `These took more than one try or some help, so read them again: ${t.join(', ')}.` : 'And every one on the first try. Excellent work.'}</p>`;
    }
    function go(i, focus) { if (S[at].cur && !S[at].over) S[at].vals = read(); at = i; if (!S[at].cur) fresh(S[at]); draw(); if (focus) $('h2').focus(); }

    $('form').onsubmit = e => {
      e.preventDefault(); const s = S[at], c = s.cur; if (s.over) return;
      s.vals = read();
      const v = c.inputs.map((f, i) => s.vals[i] === '' ? null : f.kind === 'num' ? num(s.vals[i]) : f.kind === 'list' ? list(s.vals[i]) : f.kind === 'angle' ? angle(s.vals[i]) : +s.vals[i]);
      const no = h => { s.fb = `<div class="box no">${h}</div>`; };
      // an empty or unreadable answer does not count as a try
      if (s.vals.some(t => !String(t).trim())) no(c.inputs.length > 1 ? 'Please answer every part first.' : 'Please write an answer first.');
      else if (v.some(t => t === null || Number.isNaN(t))) no(c.inputs.some(f => f.kind === 'angle') ? 'I could not read that. Write an exact angle in <b>radians</b> with pi, like <b>5pi/6</b> or <b>−pi/4</b>, not a decimal or degrees.' : 'I could not read that. Write numbers like <b>4</b>, <b>−3</b>, or <b>5/2</b>' + (c.inputs.some(f => f.kind === 'list') ? ', separated by commas.' : '.'));
      else {
        const msg = c.test(v); s.tries++;
        if (msg === null) {
          s.over = true; s.solved = true; if (s.tries > 1 || s.hints) s.trouble = true;
          const all = S.every(t => t.solved);
          s.fb = `<div class="box ok"><p><b>Correct!</b> ${s.tries === 1 && !s.hints ? 'On the first try.' : 'Good work.'}</p>${all ? finish() : '<button type="button" id="next">Next problem</button>'}</div>`;
        } else {
          s.trouble = true;
          no(`<p><b>Not yet.</b> ${msg}</p>${s.tries > 1 ? `<p>You can read this part again: ${link(s.p)}.</p>` : ''}`);
        }
      }
      draw(); if (s.over && $('#next')) $('#next').focus();
    };
    $('#hint').onclick = () => { const s = S[at]; s.vals = read(); s.hints++; draw(); };
    $('#sol').onclick = () => {
      const s = S[at]; if (!s.over) { s.vals = read(); s.trouble = true; s.over = true; s.fb = '<div class="box hint">Read the solution, then press <b>New numbers</b> and solve one yourself.</div>'; }
      s.shown = true; draw();
    };
    $('#new').onclick = () => { fresh(S[at]); draw(); const f = $('.answers input'); if (f) f.focus(); };
    go(0);
  }
  return { start, X, n, par, M, frac, paren, root, pow, term, poly, cases, int, pick, nz, shuffle, gcd, num, list, angle, graph, curve, smooth };
})();

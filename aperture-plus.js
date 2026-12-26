// Aperture 2.0 layer: instant site search (Cmd/Ctrl+K or "/"), find dock and reading progress.
// Runs on every public page except the full-screen editors. Styles live in aperture-plus.css (shadow DOM).
(() => {
  if (window.aperturePlus) return;
  window.aperturePlus = { ready: false };
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (/^\/(studio|camp-studio)$/.test(path)) return;
  if (!document.body || !Element.prototype.attachShadow || typeof HTMLDialogElement !== 'function') return;

  const ICON_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/></svg>';
  const ICON_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m0 0-6 6m6-6 6 6"/></svg>';

  const host = document.createElement('aperture-plus');
  const root = host.attachShadow({ mode: 'open' });
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/aperture-plus.css?v=20261230';
  css.onerror = () => host.remove();
  root.append(css);

  const wrap = document.createElement('div');
  wrap.className = 'ap-root';
  wrap.innerHTML =
    '<span class="ap-progress" aria-hidden="true"></span>' +
    '<div class="ap-dock">' +
      '<button type="button" class="ap-btn ap-top" aria-label="Back to top" title="Back to top">' + ICON_UP + '</button>' +
      '<button type="button" class="ap-btn ap-search" aria-label="Search Aperture" aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K" title="Search Aperture (Ctrl or Cmd + K)">' +
        ICON_SEARCH + '<span class="ap-label">Search Aperture</span><kbd class="ap-kbd" aria-hidden="true">⌘K</kbd>' +
      '</button>' +
    '</div>' +
    '<dialog class="ap-dialog" aria-label="Search Aperture">' +
      '<div class="ap-head">' + ICON_SEARCH +
        '<input class="ap-input" type="text" role="combobox" aria-expanded="true" aria-controls="ap-list" aria-autocomplete="list" aria-label="Search camps, projects, guides and pages" placeholder="Search camps, projects, guides and pages…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">' +
        '<button type="button" class="ap-esc" aria-label="Close search">Esc</button>' +
      '</div>' +
      '<div class="ap-meta"><span class="ap-meta-label">Popular</span><span class="ap-count" role="status" aria-live="polite"></span></div>' +
      '<ul class="ap-list" id="ap-list" role="listbox" aria-label="Search results"></ul>' +
      '<p class="ap-empty" hidden></p>' +
      '<div class="ap-foot">' +
        '<span class="ap-keys" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>↵</kbd> open <kbd>esc</kbd> close</span>' +
        '<a class="ap-findlink" href="/find">Find your program →</a>' +
      '</div>' +
    '</dialog>';
  root.append(wrap);
  document.body.append(host);

  const $ = (s) => wrap.querySelector(s);
  const dialog = $('.ap-dialog'), input = $('.ap-input'), list = $('.ap-list'), empty = $('.ap-empty');
  const metaLabel = $('.ap-meta-label'), countEl = $('.ap-count'), topBtn = $('.ap-top'), searchBtn = $('.ap-search');

  const POPULAR = ['/find', '/camps', '/pricing', '/guides', '/studio', '/internship-prep', '/college-prep', '/school-help', '/pathways', '/wonders'];
  const GROUP_CLASS = {
    Start: 'g-start', Camp: 'g-camp', Guide: 'g-guide', Program: 'g-program', Programs: 'g-program',
    Tool: 'g-tool', Lab: 'g-lab', Pathway: 'g-pathway', Advance: 'g-advance', Coaching: 'g-program', Help: 'g-tool'
  };

  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let prepared = null;
  let loading = false;
  const waiting = [];
  let rows = [], active = -1, popularRows = null;

  function prepare() {
    if (prepared) return true;
    const raw = window.apertureSearchIndex;
    if (!Array.isArray(raw)) return false;
    prepared = raw.map((r) => ({
      t: r[0], u: r[1], d: r[2] || '', g: r[3] || 'Page', p: r[5] || 0,
      nt: norm(r[0]), nk: norm(r[4]), nd: norm(r[2]), ng: norm(r[3] + ' ' + r[1].replace(/[/?=]+/g, ' ')), ngu: norm(r[1].replace(/[/?=]+/g, ' '))
    }));
    return true;
  }

  function loadIndex(done) {
    if (prepare()) { done(); return; }
    waiting.push(done);
    if (loading) return;
    loading = true;
    const s = document.createElement('script');
    s.src = '/search-index.js?v=20261230';
    s.async = true;
    s.onload = () => {
      loading = false;
      const list = waiting.splice(0);
      if (prepare()) list.forEach((f) => f());
      else showUnavailable();
    };
    s.onerror = () => { loading = false; waiting.length = 0; showUnavailable(); };
    document.head.append(s);
  }

  // Bounded edit distance (allows one transposition) for typo tolerance.
  function near(a, b) {
    const la = a.length, lb = b.length;
    const limit = la >= 7 ? 2 : 1;
    if (Math.abs(la - lb) > limit) return false;
    const d = [];
    for (let i = 0; i <= la; i++) d[i] = [i];
    for (let j = 0; j <= lb; j++) d[0][j] = j;
    for (let i = 1; i <= la; i++) {
      let rowMin = 99;
      for (let j = 1; j <= lb; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
        d[i][j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > limit) return false;
    }
    return d[la][lb] <= limit;
  }
  function nearAny(tok, words) {
    for (const w of words) if (w.length >= 3 && near(tok, w)) return true;
    return false;
  }

  function score(x, tokens) {
    let total = 0;
    for (const tok of tokens) {
      let best = 0;
      if (x.nt === tok) best = 34;
      else if (x.nt.startsWith(tok)) best = 28;
      else if ((' ' + x.nt).includes(' ' + tok)) best = 21;
      else if (x.nt.includes(tok)) best = 14;
      if (!best) {
        if ((' ' + x.nk).includes(' ' + tok)) best = 11;
        else if (x.nk.includes(tok)) best = 8;
        else if (x.ng.includes(tok)) best = 6;
        else if (x.nd.includes(tok)) best = 4;
        else if (x.ngu.includes(tok)) best = 2;
      }
      if (!best && tok.length >= 4) {
        const tw = x.nt.split(' '), kw = x.nk.split(' ');
        if (nearAny(tok, tw)) best = 14;
        else if (nearAny(tok, kw)) best = 9;
      }
      if (!best) return 0;
      total += best;
    }
    return total;
  }

  function runSearch(q) {
    const tokens = norm(q).split(' ').filter(Boolean).slice(0, 6);
    if (!tokens.length) return null;
    const found = [];
    for (const x of prepared) {
      const sc = score(x, tokens);
      if (sc) found.push([sc + (x.p || 0), x]);
    }
    found.sort((a, b) => b[0] - a[0] || b[1].p - a[1].p || a[1].t.localeCompare(b[1].t));
    return { tokens, rows: found.slice(0, 24).map((r) => r[1]), total: found.length };
  }

  function getPopular() {
    if (popularRows) return popularRows;
    const byHref = new Map();
    for (const x of prepared) if (!byHref.has(x.u)) byHref.set(x.u, x);
    popularRows = POPULAR.map((h) => byHref.get(h)).filter(Boolean);
    return popularRows;
  }

  function addHighlighted(el, text, tokens) {
    if (!tokens || !tokens.length) { el.textContent = text; return; }
    const parts = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).filter((t) => t.length >= 2);
    if (!parts.length) { el.textContent = text; return; }
    const re = new RegExp('(' + parts.join('|') + ')', 'ig');
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) el.append(text.slice(last, m.index));
      const mark = document.createElement('mark');
      mark.textContent = m[0];
      el.append(mark);
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    if (last < text.length) el.append(text.slice(last));
  }

  function paint(rowsIn, tokens, label, countText) {
    rows = rowsIn;
    active = -1;
    metaLabel.textContent = label;
    countEl.textContent = countText;
    list.textContent = '';
    list.hidden = rows.length === 0;
    rows.forEach((x, i) => {
      const li = document.createElement('li');
      li.className = 'ap-item';
      li.setAttribute('role', 'presentation');
      const a = document.createElement('a');
      a.className = 'ap-row';
      a.id = 'ap-opt-' + i;
      a.href = x.u;
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', 'false');
      a.tabIndex = -1;
      a.dataset.i = i;
      const badge = document.createElement('span');
      badge.className = 'ap-badge ' + (GROUP_CLASS[x.g] || '');
      badge.textContent = x.g;
      const main = document.createElement('span');
      main.className = 'ap-main';
      const title = document.createElement('span');
      title.className = 'ap-title';
      addHighlighted(title, x.t, tokens);
      main.append(title);
      if (x.d) {
        const desc = document.createElement('span');
        desc.className = 'ap-desc';
        desc.textContent = x.d;
        main.append(desc);
      }
      const go = document.createElement('span');
      go.className = 'ap-go';
      go.setAttribute('aria-hidden', 'true');
      go.textContent = '↵';
      a.append(badge, main, go);
      li.append(a);
      list.append(li);
    });
    move(1, false);
    input.setAttribute('aria-activedescendant', active >= 0 ? 'ap-opt-' + active : '');
  }

  function showUnavailable() {
    rows = []; active = -1;
    list.textContent = '';
    list.hidden = true;
    metaLabel.textContent = 'Search';
    countEl.textContent = '';
    empty.hidden = false;
    empty.textContent = 'Search is unavailable right now. ';
    const a = document.createElement('a');
    a.href = '/guides';
    a.textContent = 'Open the project catalog';
    empty.append(a, ' instead.');
    input.removeAttribute('aria-activedescendant');
  }

  function update() {
    if (!prepared) return;
    const q = input.value.trim();
    if (!q) {
      const popular = getPopular();
      paint(popular, null, 'Popular', '');
      empty.hidden = true;
      return;
    }
    const res = runSearch(q);
    if (res && res.rows.length) {
      paint(res.rows, res.tokens, 'Results', res.total > res.rows.length ? 'Top ' + res.rows.length + ' of ' + res.total : res.total + (res.total === 1 ? ' match' : ' matches'));
      empty.hidden = true;
      return;
    }
    paint([], res ? res.tokens : null, 'Results', '0 matches');
    empty.hidden = false;
    empty.textContent = '';
    empty.append('No match for “' + q + '”. Try a shorter word, like “robot”, “python” or “college”. ');
    const a = document.createElement('a');
    a.href = '/find';
    a.textContent = 'Find your program';
    empty.append(a, ' instead.');
  }

  function move(delta, scroll = true) {
    const n = rows.length;
    if (!n) { active = -1; input.setAttribute('aria-activedescendant', ''); return; }
    active = (active + delta + n) % n;
    const els = list.querySelectorAll('.ap-row');
    els.forEach((el, i) => el.setAttribute('aria-selected', i === active ? 'true' : 'false'));
    input.setAttribute('aria-activedescendant', 'ap-opt-' + active);
    if (scroll && els[active]) els[active].scrollIntoView({ block: 'nearest' });
  }

  function go(i) {
    const x = rows[i];
    if (!x) return;
    dialog.close();
    location.assign(x.u);
  }

  function openDialog(query) {
    if (dialog.open) {
      if (typeof query === 'string') { input.value = query; if (prepared) update(); }
      input.focus();
      input.select();
      return;
    }
    dialog.showModal();
    input.value = typeof query === 'string' ? query : '';
    if (prepared) { update(); input.focus(); return; }
    rows = []; active = -1;
    list.textContent = '';
    list.hidden = true;
    empty.hidden = true;
    metaLabel.textContent = 'Search';
    countEl.textContent = 'Loading…';
    input.focus();
    loadIndex(() => { if (dialog.open) update(); });
  }

  function toggle() { if (dialog.open) dialog.close(); else openDialog(); }

  input.addEventListener('input', update);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); if (active >= 0) go(active); }
    else if (e.key === 'Escape' && input.value) { e.preventDefault(); e.stopPropagation(); input.value = ''; update(); }
  });
  dialog.addEventListener('cancel', (e) => { if (input.value) { e.preventDefault(); input.value = ''; update(); } });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  list.addEventListener('pointermove', (e) => {
    const row = e.target.closest && e.target.closest('.ap-row');
    if (!row) return;
    const i = Number(row.dataset.i);
    if (i === active) return;
    active = i;
    list.querySelectorAll('.ap-row').forEach((el, j) => el.setAttribute('aria-selected', j === active ? 'true' : 'false'));
    input.setAttribute('aria-activedescendant', 'ap-opt-' + active);
  });
  wrap.querySelector('.ap-esc').addEventListener('click', () => dialog.close());
  searchBtn.addEventListener('click', openDialog);
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }));
  searchBtn.addEventListener('pointerenter', () => loadIndex(() => {}), { once: true });

  function isTyping(t) {
    if (!t || t.nodeType !== 1) return false;
    const tag = t.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
  }
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      toggle();
      return;
    }
    if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !dialog.open && !isTyping(e.target)) {
      e.preventDefault();
      openDialog();
    }
  }, true);

  // Back-to-top visibility, and tuck the dock away when a visible footer or the end of the page
  // reaches the dock's corner, so the dock never covers bottom links.
  const dock = $('.ap-dock');
  const footers = [...document.querySelectorAll('footer')].filter((f) => f.getClientRects().length > 0);
  function onScroll() {
    const doc = document.documentElement;
    const long = doc.scrollHeight > window.innerHeight + 700;
    host.classList.toggle('is-scrolled', long && window.scrollY > 700);
    const nearBottom = window.scrollY + window.innerHeight >= doc.scrollHeight - 300;
    const onFooter = footers.some((f) => f.getBoundingClientRect().top < window.innerHeight - 56);
    dock.classList.toggle('ap-out', nearBottom || onFooter);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // Warm the index during idle time so the first search is instant.
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => loadIndex(() => {}), { timeout: 3500 });
  else setTimeout(() => loadIndex(() => {}), 1500);

  window.aperturePlus = { ready: true, open: openDialog };
})();

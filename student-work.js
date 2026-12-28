(() => {
  'use strict';
  const section = document.getElementById('student-work');
  if (!section) return;
  const grid = document.getElementById('sw-grid');
  const quotesWrap = document.getElementById('sw-quotes-wrap');
  const quotes = document.getElementById('sw-quotes');
  const quotesNote = document.getElementById('sw-quotes-note');
  const note = document.getElementById('sw-note');
  const headLink = section.querySelector('.sw-head-link');

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const str = (value) => (typeof value === 'string' ? value.trim() : '');

  function emptyState() {
    const box = el('div', 'sw-empty');
    const icon = el('span', 'sw-empty-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg width="28" height="28" viewBox="0 0 28 28" fill="none"><rect x="3" y="5" width="22" height="18" rx="4" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="11" r="2" fill="currentColor"/><path d="m5.5 20 5.2-5.2a1.5 1.5 0 0 1 2.1 0l2.2 2.2 2.4-2.4a1.5 1.5 0 0 1 2.1 0L23 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    box.append(
      icon,
      el('span', 'sw-empty-badge', 'Coming soon'),
      el('h3', null, 'The first projects are on their way.'),
      el('p', null, 'Learners are building and testing right now. Each camp adds new work here — a screenshot, the decision behind it and what changed.'),
    );
    const cta = el('a', 'sw-empty-cta', 'See the practice portfolio');
    cta.href = '/portfolio';
    const arrow = el('span', null, '→');
    arrow.setAttribute('aria-hidden', 'true');
    cta.append(' ', arrow);
    box.append(cta);
    return box;
  }

  function card(student) {
    const name = str(student.name);
    const age = student.age != null && String(student.age).trim() ? String(student.age).trim() : '';
    const project = str(student.project);
    const decision = str(student.decision);
    const image = str(student.image);
    if (!name || !decision) return null;

    const figure = el('figure', 'sw-card');
    const shot = el('div', 'sw-shot');
    if (image) {
      const img = document.createElement('img');
      img.src = image;
      img.alt = str(student.imageAlt) || `${name}'s ${project || 'project'} screenshot`;
      img.loading = 'lazy';
      img.decoding = 'async';
      shot.append(img);
    }
    const body = el('figcaption', 'sw-body');
    if (project) body.append(el('p', 'sw-project', project));
    body.append(el('h3', 'sw-name', age ? `${name}, ${age}` : name));
    body.append(el('p', 'sw-decision', decision));
    figure.append(shot, body);
    return figure;
  }

  function quoteCard(item) {
    const quote = str(item.quote);
    const source = str(item.source);
    if (!quote) return null;
    const wrap = el('article', 'sw-quote');
    wrap.append(el('blockquote', null, `“${quote}”`));
    if (source) wrap.append(el('cite', null, `— ${source}`));
    return wrap;
  }

  function render(data) {
    const students = Array.isArray(data && data.students) ? data.students : [];
    const testimonials = Array.isArray(data && data.testimonials) ? data.testimonials : [];

    const cards = students.map(card).filter(Boolean);
    if (grid) {
      grid.replaceChildren();
      grid.classList.toggle('sw-grid-empty', cards.length === 0);
      if (cards.length) grid.append(...cards);
      else grid.append(emptyState());
    }
    if (headLink) headLink.hidden = cards.length === 0;

    const quoteCards = testimonials.slice(0, 2).map(quoteCard).filter(Boolean);
    if (quotesWrap && quotes) {
      quotes.replaceChildren(...quoteCards);
      quotesWrap.hidden = quoteCards.length === 0;
      if (quotesNote) {
        const noteText = str(data && data.testimonialsNote);
        const href = str(data && data.testimonialsHref);
        const linkText = str(data && data.testimonialsLinkText) || 'Read the review summaries';
        quotesNote.replaceChildren();
        if (noteText) quotesNote.append(noteText + ' ');
        if (href) {
          const link = el('a', null, linkText);
          link.href = href;
          const arrow = el('span', null, ' →');
          arrow.setAttribute('aria-hidden', 'true');
          link.append(arrow);
          quotesNote.append(link);
        }
        quotesNote.hidden = !quotesNote.textContent.trim();
      }
    }

    if (note) {
      const noteText = str(data && data.note);
      note.textContent = noteText;
      note.hidden = !noteText;
    }
  }

  fetch('/student-work.json', { cache: 'no-cache' })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error('student-work.json ' + res.status))))
    .then(render)
    .catch(() => render({ students: [], testimonials: [] }));
})();

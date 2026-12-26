/* Keep the storefront usable when the active pathway or viewport changes. */
(() => {
  'use strict';
  const home = document.querySelector('#edition');
  if (!home) return;
  const q = s => home.querySelector(s);
  const nav = q('.pl-nav'), bar = q('.pl-bar'), shop = q('#shop');
  if (!nav || !bar || !shop || q('.ax-toggle')) return;
  const narrow = matchMedia('(max-width: 1000px)');
  const menu = document.createElement('button');
  menu.type = 'button';
  menu.className = 'ax-toggle';
  menu.textContent = 'Menu';
  if (!nav.id) nav.id = 'ax-links';
  menu.setAttribute('aria-controls', nav.id);
  nav.before(menu);
  function expand(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('ax-open', open);
  }
  function close() { expand(false); }
  close();
  const opened = () => menu.getAttribute('aria-expanded') === 'true';
  menu.onclick = () => expand(!opened());
  bar.addEventListener('keydown', e => {
    if (e.key === 'Escape' && opened()) {
      close();
      menu.focus();
      e.preventDefault();
    }
  });
  function dismiss(e) {
    if (opened() && !nav.contains(e.target) && !menu.contains(e.target)) close();
  }
  document.addEventListener('focusin', dismiss);
  document.addEventListener('pointerdown', dismiss);
  function resize() {
    const hiding = narrow.matches && nav.contains(document.activeElement);
    close();
    if (hiding) menu.focus({preventScroll:true});
    if (!narrow.matches && document.activeElement === menu) nav.querySelector('a,button')?.focus();
  }
  if (narrow.addEventListener) narrow.addEventListener('change', resize);
  else narrow.addListener(resize);
  window.addEventListener('popstate', close);
  nav.addEventListener('click', e => { if (e.target.closest('a,button')) close(); });

  // The original skip button targets a hidden hero on the storefront.
  shop.tabIndex = -1;
  function landmark() {
    const store = home.classList.contains('shopping') && !shop.hidden;
    const skip = q('.pl-skip');
    if (skip) {
      skip.dataset.jump = store ? 'shop' : 'pl-current';
      skip.textContent = store ? 'Skip to programs' : 'Skip to selected pathway';
    }
    if (store) shop.setAttribute('role', 'main');
    else shop.removeAttribute('role');
  }
  landmark();
  new MutationObserver(landmark).observe(home, {attributes:true,attributeFilter:['class']});
  home.addEventListener('click', e => {
    const btn = e.target.closest('[data-scroll]');
    if (!btn) return;
    const dest = document.getElementById(btn.dataset.scroll);
    if (dest && home.contains(dest)) {
      if (!dest.hasAttribute('tabindex')) dest.tabIndex = -1;
      dest.focus({preventScroll:true});
    }
  });

  // Make the graph and both sliders understandable without sight.
  q('#decisionLab progress')?.setAttribute('aria-label','Hours of demand met out of six');
  function unit(control, suffix) {
    if (!control) return;
    const report = () => control.setAttribute('aria-valuetext', control.value + suffix);
    control.addEventListener('input', report);
    report();
  }
  unit(q('#battery'), ' megawatt hours');
  unit(q('#viewer input[type=range]'), ' degrees');
  q('#viewer h3')?.setAttribute('aria-live','polite');
  q('#viewer canvas')?.setAttribute('role','img');
  for (const [id, label] of [['citySim','energy simulation'],['causeList','cause list']]) {
    const trigger = q('[aria-controls="'+id+'"]');
    if (!trigger) continue;
    const sync = () => {
      if (trigger.getAttribute('aria-expanded') === 'true') trigger.setAttribute('aria-label','Close '+label);
      else trigger.removeAttribute('aria-label');
    };
    sync();
    new MutationObserver(sync).observe(trigger,{attributes:true,attributeFilter:['aria-expanded']});
  }
  const rail = q('.storeRail');
  if (rail) {
    rail.setAttribute('role','region');
    rail.setAttribute('aria-label','Program cards');
    rail.tabIndex = 0;
    // Override scripted smooth scrolling when the visitor requests less motion.
    home.querySelectorAll('.railHead button').forEach((btn,i) => {
      btn.addEventListener('click', event => {
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches || !rail.firstElementChild) return;
        event.stopImmediatePropagation();
        rail.scrollLeft += (i ? 1 : -1) * (rail.firstElementChild.offsetWidth + 20);
      },true);
    });
  }
})();

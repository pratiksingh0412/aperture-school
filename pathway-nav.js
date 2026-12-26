// Share the existing resource links and keep the archive's fragment routes intact.
(() => {
  'use strict';
  const edition = document.getElementById('edition');
  const network = document.querySelector('.ap-network');
  const links = document.querySelector('#affiliations.atg-strip');
  if (!network || !links || document.getElementById('pathway-nav')) return;

  // Contact serves this same CSS externally under its stricter style policy.
  const css = `/* pathway-nav:start */
#pathway-nav {
  position:relative; background:#fff; color:#283947; border-bottom:1px solid #e0e2e5;
  font:600 14px/1.4 "DM Sans",system-ui,sans-serif; letter-spacing:normal;
}
#pathway-nav[hidden]{display:none!important}
#pathway-nav .pathway-row {
  position:relative; display:flex; align-items:center; justify-content:space-between;
  width:min(1180px,92%); margin:auto;
}
#pathway-nav details {position:static; margin:0; padding:0; border:0; background:none; color:inherit}
#pathway-nav .pathway-back, #pathway-nav summary {
  display:flex; align-items:center; gap:8px; cursor:pointer; font:inherit;
  min-height:41px; margin:0; padding:0; border:none; color:inherit;
  background:none; text-decoration:none; list-style:none;
}
#pathway-nav .pathway-back span {font:400 18px/1 system-ui}
#pathway-nav summary::-webkit-details-marker {display:none}
#pathway-nav summary::after {
  content:""; width:6px; height:6px; border:solid currentColor;
  border-width:0 1.5px 1.5px 0; transform:translateY(-2px) rotate(45deg); margin-right:3px;
}
#pathway-nav details[open] summary::after {transform:translateY(2px) rotate(225deg)}
#pathway-nav .pathway-panel {
  position:absolute; top:100%; right:0; width:min(720px,100%); box-sizing:border-box;
  z-index:50; max-height:58vh; max-height:58dvh; overflow:auto; overscroll-behavior:contain;
  padding:18px; background:#fff; border:1px solid #e0e2e5; border-radius:0 0 12px 12px;
  box-shadow:0 14px 30px #13293f1f; text-align:left;
}
#pathway-nav .ap-network, #pathway-nav #affiliations.atg-strip {
  display:grid; grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));
  align-items:start; gap:12px 24px; width:100%; margin:0; padding:0;
  border:none; background:none; color:inherit;
}
#pathway-nav .ap-network>div, #pathway-nav #affiliations :is(nav,.aff-programs) {
  display:flex; flex-flow:row wrap; align-items:center; justify-content:start;
  gap:0 16px; background:none; padding:0; margin:0; width:100%; border:none;
}
#pathway-nav #affiliations.atg-strip {
  grid-template-columns:1fr; margin-top:14px; padding-top:14px; border-top:1px solid #e0e2e5;
}
#pathway-nav .ap-network b, #pathway-nav #affiliations strong {
  flex:1 0 100%; color:#596576; text-align:left; font:600 12px/1.5 system-ui,sans-serif;
  text-transform:none; letter-spacing:normal;
}
#pathway-nav .ap-network>div b::after {content:none}
#pathway-nav .pathway-panel :is(.ap-network,#affiliations) a {
  display:inline-flex; align-items:center; color:#155753; font:600 14px/1.4 system-ui,sans-serif;
  min-height:36px; white-space:normal; padding:0; text-decoration:none;
}
#pathway-nav #affiliations .mentor-credit {text-align:left; color:#596576; font:400 13px/1.5 system-ui,sans-serif}
#pathway-nav :is(a,summary):hover {text-decoration:underline!important; text-underline-offset:3px}
#pathway-nav :is(a,summary):focus-visible {outline:2px solid #14635d!important; outline-offset:2px}
@media print {#pathway-nav {display:none!important}}

:root:has(#school-panel) {
 --pine:#101c2f;--ink:#171c25;--muted:#4f5867;--paper:#f7f8fb;--soft:#f1f4f9;--rule:#e3e6ed;--lime:#ffcf75;--focus:#005bc7;
}
body:has(#school-panel) header {background:#fff}
body:has(#school-panel) .brand svg circle{fill:#0b1b33}
body:has(#school-panel) .brand svg g{fill:#ffcf75}
#school-panel {overflow-wrap:anywhere}
#app .cl-school .winter-track {background:#09101d;border:0;border-radius:20px;gap:22px;padding:clamp(22px,3vw,42px)}
#app .cl-school .winter-track h1{font:680 clamp(30px,3.5vw,48px)/1.07 "DM Sans",system-ui,sans-serif;letter-spacing:-.047em}
#app .cl-school .winter-track p{font:450 16px/1.46 "DM Sans",system-ui,sans-serif;letter-spacing:-.01em}
#app .cl-school .winter-track p+p{font-size:14px;color:#dce1ec}
#app .cl-school .winter-track .intro-action{border-radius:50px;padding:13px 18px;font:650 15px/1.3 "DM Sans",system-ui,sans-serif;text-align:center;background:#ffcf75}
#app .cl-school .winter-track aside span{font-size:14px}
#app .cl-school .winter-start a{border:1px solid #d8dee6;border-radius:16px;overflow:hidden}
#app .cl-school .winter-start b{font:680 22px/1.2 "DM Sans",system-ui,sans-serif;letter-spacing:-.035em}
@media(max-width:540px){
 body:has(#pathway-nav) >header nav:not(.expanded) {gap:6px!important}
 body:has(#pathway-nav) >header nav:not(.expanded) .brand{gap:6px!important;min-width:0!important;flex:1 1 auto!important;font-size:22px!important}
 body:has(#pathway-nav) >header nav:not(.expanded) .brand small{letter-spacing:0!important;font-size:8px!important}
 body:has(#pathway-nav) >header nav:not(.expanded) .brand img{width:30px!important;height:30px!important}
 body:has(#pathway-nav) >header nav:not(.expanded) a.nav-book,body:has(#pathway-nav) >header nav:not(.expanded) #menu-toggle{padding-inline:11px!important;font-size:13px!important}
 #app .cl-school .winter-track{gap:16px}
 #app .cl-school .winter-track p{margin:10px 0}
 #app .cl-school .winter-track aside{gap:5px}
}
/* pathway-nav:end */`;

  const bar = document.createElement('div');
  bar.id = 'pathway-nav';
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'Pathways and resources');
  bar.innerHTML = `<div class="pathway-row">
    <a class="pathway-back" href="/"><span aria-hidden="true">←</span>All pathways</a>
    <details><summary>Resources</summary><div class="pathway-panel"></div></details>
  </div>`;
  const menu = bar.querySelector('details');
  const panel = bar.querySelector('.pathway-panel');
  const summary = bar.querySelector('summary');
  const original = links.closest('details.ap-paths');

  function sync() {
    bar.hidden = !!edition && !edition.hidden;
    if (!bar.hidden && !bar.isConnected) {
      if (!document.querySelector('meta[http-equiv="Content-Security-Policy" i]')) {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.append(style);
      }
      network.before(bar);
      panel.append(network, links);
      original?.remove();
    }
    menu.open = !bar.hidden && (location.hash === '#affiliations' ||
      (!location.hash && new URLSearchParams(location.search).get('section') === 'affiliations'));
  }
  sync();
  if (edition) new MutationObserver(sync).observe(edition, {attributes:true, attributeFilter:['hidden']});
  window.addEventListener('hashchange', sync);
  window.addEventListener('popstate', sync);
  document.addEventListener('click', event => {
    if (event.target.closest('[data-section="affiliations"]')) menu.open = true;
    else if (menu.open && !menu.contains(event.target)) menu.open = false;
  }, true);
  document.addEventListener('focusin', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
})();

// Keep the full navigator out of lab startup. The home page opens the map in place.
(()=>{
  const script=document.currentScript,origin=script?.dataset.route;
  // Aperture 2.0 layer: instant search, find dock and reading progress on every public page.
  if(origin&&!document.querySelector('script[data-aperture-plus]')&&!/^\/(studio|camp-studio)(\/|$)/.test(location.pathname)){
    const plus=document.createElement('script');plus.src='/aperture-plus.js?v=20261230';plus.defer=true;plus.dataset.aperturePlus='';document.head.append(plus);
  }
  if(!origin||document.querySelector('aperture-paths')||!Element.prototype.attachShadow)return;
  const host=document.createElement('aperture-paths');
  const root=host.attachShadow({mode:'open'});
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='/path-explorer.css?v=c9a23c91665d';
  const outlet=document.createElement('div');
  outlet.hidden=true;
  css.onload=()=>{outlet.hidden=false};
  css.onerror=()=>{host.remove()};
  root.append(css,outlet);
  const main=document.querySelector('body > main')||document.querySelector('main');
  function position(){
    const home=document.querySelector('body > #edition:not([hidden])');
    const onHome=home&&location.pathname==='/'&&!location.hash;
    const anchor=onHome?home.querySelector('#pl-current'):main;
    const demo=onHome&&home.querySelector('#apTry');
    if(demo){
      if(demo.nextElementSibling!==host)demo.after(host);
    }else if(script.hasAttribute('data-quiet')&&main){
      if(main.nextElementSibling!==host)main.after(host);
    }else if(anchor&&anchor.previousElementSibling!==host)anchor.before(host);
    if(!host.isConnected)document.body.append(host);
    host.toggleAttribute('landing',!!onHome);
  }
  host.dataset.route=origin;
  position();
  // Put the actual practices beside the project choice. Only the public option ID is read.
  if(origin==='pricing'&&script.dataset.practices){
    const select=document.querySelector('select#camp'),info=document.getElementById('projectInfo');
    if(select&&info){
      const labels=JSON.parse(script.dataset.practices);
      const summary=document.createElement('p');
      summary.id='project-practices';
      info.append(summary);
      const sync=()=>{
        const id=select.value;
        const found=Object.prototype.hasOwnProperty.call(labels,id);
        summary.hidden=!found;
        summary.replaceChildren();
        if(found){
          const link=document.createElement('a');
          link.href='/school-map?course='+id;
          link.textContent='See skill map →';
          summary.append('Skills · '+labels[id]+'  ',link);
        }
      };
      sync();
      document.addEventListener('change',sync);
      new MutationObserver(sync).observe(select,{childList:true});
    }
  }
  let loading=false;
  function load(){
    if(loading)return;
    loading=true;
    const asset=document.createElement('script');
    asset.src='/path-explorer.js?v=bd509d3865aa';asset.async=true;
    asset.onerror=()=>host.remove();
    host.addEventListener('aperture:mounted',()=>{
      window.addEventListener('hashchange',position);
      window.addEventListener('popstate',position);
      const edition=document.getElementById('edition');
      if(edition)new MutationObserver(position).observe(edition,{attributes:true,attributeFilter:['hidden']});
    },{once:true});
    document.head.append(asset);
  }
  if(origin==='index'){load();return}
  outlet.innerHTML='<section aria-label="Aperture connections"><div class="strip"><div class="inner"><div class="summary"><strong></strong></div><button id="expand" aria-expanded="false" aria-controls="connections">Explore map<span aria-hidden="true">+</span></button></div></div><div id="connections" hidden></div></section>';
  const button=root.getElementById('expand');
  outlet.querySelector('strong').textContent=script.dataset.label;
  button.addEventListener('click',()=>{
    host.dataset.open='yes';
    button.setAttribute('aria-busy','true');
    button.textContent='Loading map…';
    load();
  },{once:true});
})();

// Orthogonal world axes, a tilted camera and a perspective divide. View state
// is transient and intentionally separate from all credit and selection rules.
(() => {
  'use strict';
  const el=id=>document.getElementById(id), rad=Math.PI/180;
  let orbit=new URLSearchParams(location.search).get('mode')==='orbit';
  function create(type,attrs,parent,text){
    const e=document.createElementNS('http://www.w3.org/2000/svg',type);
    for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
    if(text!=null)e.textContent=text;
    parent.append(e);return e;
  }
  window.apertureOrbit=({key,cards,edges,blocks,verbs,redraw})=>{
    const ids=[...cards.keys()].filter(id=>id!==key);
    const drawing=el('drawing'), holder=el('orbit'), scene=el('orbitScene');
    const shell=el('projection'), pick=el('orbitPick'), angle=el('orbitAngle');
    shell.hidden=!ids.length;
    drawing.hidden=false;holder.hidden=true;
    if(!ids.length)return;
    const colors={mint:'#78ebc5',blue:'#91c5ff',gold:'#ffda92'};
    const center=cards.get(key);
    const paint=()=>{
      const fragment=document.createDocumentFragment();
      const defs=create('defs',{},fragment);
      for(const [k,color] of Object.entries(colors)){
        const g=create('radialGradient',{id:'sphere-'+k,cx:'.32',cy:'.23',r:'.8'},defs);
        for(const [offset,stop] of [[0,'#fff'],[.33,color],[.76,color],[1,'#263e56']])
          create('stop',{offset,'stop-color':stop},g);
      }
      function project(theta,radius=218){
        const x=Math.cos(theta)*radius, depth=Math.sin(theta)*radius;
        const y=depth*.68,z=depth*.733,scale=800/(800-z);
        return {x:320+x*scale,y:205+y*scale,z,scale};
      }
      const selected=pick.selectedIndex, rotation=Number(angle.value)*rad;
      for(const r of [115,218]){
        const points=Array.from({length:97},(_,i)=>{const p=project(i*Math.PI/48,r);return p.x+','+p.y});
        create('polyline',{points:points.join(' '),fill:'none',stroke:'#425d79','stroke-width':2,'stroke-dasharray':r===218?'6 6':'2 7'},fragment);
      }
      const nodes=ids.map((id,i)=>({...project(rotation+(i-selected)*Math.PI*2/ids.length+Math.PI/2),id,i}));
      const hub={x:320,y:205,z:0,scale:1.25,id:key,i:-1};
      for(const n of nodes){
        const incoming=edges.some(e=>e.source===n.id&&e.target===key);
        const [a,b]=incoming?[n,hub]:[hub,n];
        const theta=Math.atan2(b.y-a.y,b.x-a.x),len=Math.hypot(b.x-a.x,b.y-a.y)-b.scale*27-9;
        const g=create('g',{transform:'translate('+a.x+' '+a.y+') rotate('+theta/rad+')',opacity:n.i===selected?1:.52},fragment);
        const fill=colors[cards.get(n.id).color];
        create('path',{d:'M0 0 H'+len,stroke:fill,'stroke-width':n.i===selected?4:2},g);
        create('path',{d:'M'+len+' 0 l-13 -7 v14Z',fill},g);
      }
      for(const n of [...nodes,hub].sort((a,b)=>a.z-b.z)){
        const g=create('g',{transform:'translate('+n.x+' '+n.y+') scale('+n.scale+')'},fragment);
        const c=cards.get(n.id);
        if(n.i===selected)create('circle',{r:34,fill:'none',stroke:'white','stroke-width':2},g);
        create('circle',{r:26,fill:'url(#sphere-'+c.color+')'},g);
        create('text',{'text-anchor':'middle',y:8,'font-size':24,'font-weight':750,fill:'#091321'},g,n.i===-1?'◆':n.i+1);
        if(n.i!==-1){
          create('title',{},g,c.title+' · '+c.detail);
          g.style.cursor='pointer';
          g.onclick=()=>{pick.selectedIndex=n.i;angle.value='0';show()};
        }
      }
      scene.replaceChildren(fragment);
    };
    function show(){
      const id=pick.value, e=edges.find(e=>e.source===id||e.target===id);
      const row=el('orbitRelationship');
      const name=k=>cards.get(k).title+' ('+cards.get(k).detail+')';
      row.textContent=name(e.source)+' '+(verbs[e.type]||e.type)+' '+name(e.target)+'. ';
      const link=blocks.get(id);
      if(link?.href){
        const a=document.createElement('a');
        a.href=link.href;a.textContent=link.title+' ↗';row.append(a);
      }
      paint();
    }
    function setMode(on){
      orbit=on;drawing.hidden=on;holder.hidden=!on;
      el('flatMode').setAttribute('aria-pressed',String(!on));
      el('orbitMode').setAttribute('aria-pressed',String(on));
      if(on)show();else redraw();
    }
    angle.value='0';
    pick.replaceChildren(...ids.map((id,i)=>new Option((i+1)+' · '+cards.get(id).title+' · '+cards.get(id).detail,id)));
    el('orbitHub').textContent='◆ '+center.title+' · '+center.detail;
    el('flatMode').onclick=()=>setMode(false);
    el('orbitMode').onclick=()=>setMode(true);
    pick.onchange=()=>{angle.value='0';show()};
    angle.oninput=paint;
    el('orbitReset').onclick=()=>{angle.value='0';paint()};
    setMode(orbit);
  };
})();

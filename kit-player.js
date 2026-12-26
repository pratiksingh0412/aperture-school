'use strict';
(()=>{
  // Pinned releases begin
  const releases = [
    {"slug":"orbit-signals","size":5757,"sha":"9cf12654d30aee7f3b2333135292d2205999b601e57f2f7b384e6c3298189a39","files":{"START HERE.txt":[58,710,1255],"evidence.csv":[5316,70,80],"index.html":null,"lab.css":null,"lab.js":null}},
    {"slug":"brick-span","size":5367,"sha":"5e49a9c9ac958dd1232217bbb3a3a8b9b56d3e9ed37b046c28ccef18048dd591","files":{"START HERE.txt":[55,751,1329],"evidence.csv":[4941,70,80],"index.html":null,"lab.css":null,"lab.js":null}},
    {"slug":"brickbot-rally","size":213775,"sha":"25d47d784accbca423e1ff7abcbdc98890706e2321f9db151cc744fcd81efb56","files":{"START HERE.txt":[59,1456,2696],"THREE-LICENSE.txt":null,"bonus/harbor-crane/START HERE.txt":null,"bonus/harbor-crane/evidence.csv":null,"bonus/harbor-crane/index.html":null,"bonus/harbor-crane/lab.css":null,"bonus/harbor-crane/lab.js":null,"bonus/harbor-crane/manifest.csv":null,"controller.js":null,"game.js":null,"hardware/SPIKE-Prime-log.csv":[199332,268,941],"hardware/calibrate.js":null,"hardware/index.html":null,"hardware/print.css":null,"index.html":null,"model.js":null,"observations.csv":[209348,75,84],"private.css":null,"rules.js":null}},
    {"slug":"buzzer-lab","size":200739,"sha":"7c0fa4b6657d9b8d8bd4408b99fe6a4fd68465115526e136fabf6d501af809f4","files":{"START HERE.txt":[55,1392,2522],"THREE-LICENSE.txt":null,"controller.js":null,"game.js":null,"index.html":null,"model.js":null,"observations.csv":[197204,75,84],"private.css":null,"rules.js":null}},
    {"slug":"neon-run","size":213587,"sha":"932faa449e72af9f4bb09b141d787954d1020b1930655285e0cb6855ac4ccfba","files":{"START HERE.txt":[53,1432,2615],"THREE-LICENSE.txt":null,"bonus/lunar-freight/START HERE.txt":null,"bonus/lunar-freight/evidence.csv":null,"bonus/lunar-freight/index.html":null,"bonus/lunar-freight/lab.css":null,"bonus/lunar-freight/lab.js":null,"bonus/lunar-freight/route_check.py":null,"bonus/python-expedition/START HERE.txt":null,"bonus/python-expedition/evidence.csv":null,"bonus/python-expedition/expedition.py":null,"bonus/python-expedition/index.html":null,"bonus/python-expedition/lab.css":null,"bonus/python-expedition/lab.js":null,"controller.js":null,"game.js":null,"index.html":null,"model.js":null,"observations.csv":[208965,75,84],"private.css":null,"rules.js":null}},
    {"slug":"checkpoint-circuit","size":207737,"sha":"143dd226a1b85cf1a1af53d918d2559a6a8d2777600dd392d300517801c086a7","files":{"START HERE.txt":[63,1446,2670],"THREE-LICENSE.txt":null,"bonus/checkpoint-circuit/Checkpoints.luau":null,"bonus/checkpoint-circuit/Checkpoints.test.luau":null,"bonus/checkpoint-circuit/START HERE.txt":null,"bonus/checkpoint-circuit/STUDIO.txt":null,"bonus/checkpoint-circuit/evidence.csv":null,"bonus/checkpoint-circuit/index.html":null,"bonus/checkpoint-circuit/lab.css":null,"bonus/checkpoint-circuit/lab.js":null,"controller.js":null,"game.js":null,"index.html":null,"model.js":null,"observations.csv":[203279,75,84],"private.css":null,"rules.js":null}}
  ];
  // Pinned releases end
  const catalog = {
    'orbit-signals':{name:'Orbit Signals',play:'/orbit-play'},
    'brick-span':{name:'Brick Span',play:'/span-play'},
    'brickbot-rally':{name:'Brickbot Rally',extras:[
      ['Optional SPIKE Prime guide','hardware/index.html'],
      ['Harbor Lift','bonus/harbor-crane/index.html']
    ]},
    'buzzer-lab':{name:'Buzzer Lab'},
    'neon-run':{name:'Neon Run',extras:[
      ['Python Expedition','bonus/python-expedition/index.html'],
      ['Lunar Freight','bonus/lunar-freight/index.html']
    ]},
    'checkpoint-circuit':{name:'Checkpoint Circuit',extras:[
      ['Checkpoint logic','bonus/checkpoint-circuit/index.html'],
      ['Optional Luau setup','bonus/checkpoint-circuit/STUDIO.txt']
    ]}
  };
  const textFiles={
    'START HERE.txt':'Getting started guide',
    'observations.csv':'Observations sheet',
    'evidence.csv':'Evidence sheet',
    'hardware/SPIKE-Prime-log.csv':'SPIKE Prime test log'
  };
  const id=key=>document.getElementById(key);
  const element=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n};
  const picker=id('archive'),pick=id('pick'),feedback=id('feedback'),panel=id('verified');
  const listing=id('contents'),guide=id('readme'),play=id('browser');
  const links=new Set();
  // Invalidate any earlier selection before starting an asynchronous file check.
  let generation=0;
  function clear(){
    generation++;
    for(const url of links)URL.revokeObjectURL(url);
    links.clear();
    picker.value='';
    panel.hidden=true;
    document.body.classList.remove('matched');
    id('launch').classList.remove('ready');
    pick.querySelector('span').textContent='Choose a ZIP';
    for(const name of ['kit-title','capability','paths','file-note','materials','feedback'])id(name).replaceChildren();
    id('local-file').querySelector('code')?.remove();
    play.hidden=true;play.removeAttribute('href');play.textContent='';
    listing.open=false;listing.querySelector('ul').replaceChildren();listing.querySelector('summary').textContent='';
    guide.hidden=true;guide.open=false;guide.querySelector('pre').replaceChildren();
  }
  function save(data,path){
    const type=path.endsWith('.csv')?'text/csv;charset=utf-8':'text/plain;charset=utf-8';
    const a=document.createElement('a');
    const url=URL.createObjectURL(new Blob([data],{type}));links.add(url);
    a.href=url;a.download=path.split('/').at(-1);
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>{URL.revokeObjectURL(url);links.delete(url)},60000);
  }
  async function offer(path,span,bytes,ticket){
    const [start,length,plain]=span;
    if(!Object.hasOwn(textFiles,path)||plain>65536||start+length>bytes.byteLength)throw Error('Invalid file metadata');
    // This is a text range from a known release, never a script or an HTML document.
    const content=new Blob([new Uint8Array(bytes,start,length)]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const data=await new Response(content).arrayBuffer();
    if(ticket!==generation)return;
    if(data.byteLength!==plain)throw Error('Unexpected guide length');
    if(path==='START HERE.txt'){
      guide.querySelector('pre').textContent=new TextDecoder().decode(data);
      guide.hidden=false;
    }
    const button=element('button',textFiles[path]);
    button.type='button';
    const hint=element('span',path.endsWith('.csv')?'CSV ↓':'TXT ↓');
    button.append(hint);
    button.onclick=()=>{if(ticket===generation)save(data,path)};
    id('materials').append(button);
  }
  async function show(record,bytes,ticket){
    const item=catalog[record.slug];
    const local=file=>element('code',record.slug+'/'+file);
    id('kit-title').textContent=item.name;
    id('local-file').append(local('index.html'));
    if(item.play){
      play.href=item.play;play.textContent='Open '+item.name+' online →';play.hidden=false;
      id('local-heading').textContent='Or use the offline copy';
    }else id('local-heading').textContent='Launch on your computer';
    id('capability').textContent=item.play?'Keep your edited version separate from the original ZIP.':'Use a current browser for the 3D view. A flat view works without WebGL 2.';
    for(const [label,file] of item.extras||[]){
      const line=element('p',label);
      line.append(local(file));
      id('paths').append(line);
    }
    const names=Object.keys(record.files);
    listing.querySelector('summary').textContent='View all '+names.length+' files';
    listing.querySelector('ul').replaceChildren(...names.map(n=>element('li',n)));
    feedback.textContent='';
    document.body.classList.add('matched');
    pick.querySelector('span').textContent='Another ZIP';
    panel.hidden=false;id('kit-title').focus();
    try{
      for(const [path,span] of Object.entries(record.files)){
        if(ticket!==generation)return;
        if(span)await offer(path,span,bytes,ticket);
      }
    }catch{
      if(ticket===generation)id('file-note').textContent='To read the guide and logs, extract the ZIP on your computer. Look for START HERE.txt.';
    }
  }
  const mismatch='This file doesn’t match a current kit. Keep your work and choose the original, unedited ZIP.';
  async function check(files){
    const file=files?.[0],count=files?.length;
    clear();
    const ticket=generation;
    if(count!==1){feedback.textContent='Choose one kit ZIP at a time.';return}
    if(!window.crypto?.subtle){feedback.textContent='Use the secure site in a current browser, or extract your original ZIP on your computer.';return}
    if(!/\.zip$/i.test(file.name)||!file.size){
      feedback.textContent='Choose the original download ending in .zip.';return;
    }
    const candidates=releases.filter(r=>r.size===file.size&&r.size<=524288);
    if(!candidates.length){feedback.textContent=mismatch;return}
    feedback.textContent='Checking this copy on your device…';
    try{
      const bytes=await file.arrayBuffer();
      if(ticket!==generation)return;
      const digest=await crypto.subtle.digest('SHA-256',bytes);
      if(ticket!==generation)return;
      const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
      const release=candidates.find(r=>r.sha===hex&&bytes.byteLength===r.size);
      if(!release){feedback.textContent=mismatch;return}
      await show(release,bytes,ticket);
    }catch{
      if(ticket===generation){
        clear();feedback.textContent='The browser could not check this file. Choose the original ZIP saved on your device.';
      }
    }
  }
  pick.disabled=false;
  pick.onclick=()=>picker.click();
  picker.onchange=()=>{if(picker.files.length)check(picker.files)};
  id('clear').onclick=()=>{clear();pick.focus()};
  document.addEventListener('dragover',e=>{
    if(!e.dataTransfer.types.includes('Files'))return;
    e.preventDefault();e.dataTransfer.dropEffect='copy';
    id('launch').classList.add('ready');
  });
  document.addEventListener('dragleave',e=>{if(!e.relatedTarget)id('launch').classList.remove('ready')});
  document.addEventListener('drop',e=>{
    e.preventDefault();
    id('launch').classList.remove('ready');
    if(e.dataTransfer.files.length)check(e.dataTransfer.files);
  });
  window.addEventListener('pagehide',clear);
})();

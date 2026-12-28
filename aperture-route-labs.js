
function campPage(){return programsLive.campsPage()}
function setupCamps(){programsLive.mountCamps()}
// Encore Signal — an original two-bar composition and animated performance.
// The Web Audio player and downloaded project use the same in-memory score.
function mountEncoreStudio() {
  'use strict';
  const root=document.querySelector('#beat-studio');
  if(!root||root.dataset.encore==='on')return;
  root.dataset.encore='on';
  const notes=['C4','D4','E4','G4','A4','C5'];
  const frequency=[261.626,293.665,329.628,391.995,440,523.251];
  const rhythms=['Rest','Single','Double'];
  const starter=[[0,1],[0,1],[0,0],[0,1],[0,1],[4,2],[3,1],[0,1]];
  const fresh=()=>starter.map(pair=>pair.slice());
  let score=fresh(),bpm=108,selected=2,free=false;
  const pad=n=>String(n).padStart(2,'0');
  const clamp=(n,m,M)=>Math.max(m,Math.min(M,n));
  const tau=Math.PI*2;
  const svg=(contents)=>`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">${contents}</svg>`;
  const round=n=>Math.round(n*10)/10;
  const pt=(x,y)=>[round(x),round(y)];
  const at=(p,dx,dy)=>pt(p[0]+dx,p[1]+dy);
  const ray=(p,l,degrees)=>at(p,l*Math.sin(degrees*tau/360),l*Math.cos(degrees*tau/360));
  const mark=(p,r,color,opacity=1)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${round(r)}" fill="${color}" opacity="${round(opacity)}"/>`;
  const line=(d,color,w,opacity=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${round(w)}" stroke-linejoin="round" stroke-linecap="round" opacity="${round(opacity)}"/>`;
  const shape=(d,color,opacity=1)=>`<path d="${d}" fill="${color}" opacity="${round(opacity)}"/>`;
  const gradient=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const glow=(id,a,b)=>`<radialGradient id="${id}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
  const oval=(x,y,rx,ry,c,opacity=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${opacity}"/>`;

  // A proscenium, reflected light, balcony rails and individual audience lights.
  function theatre(){
    let scene=`<defs>${gradient('enWall','#040b1b','#142a4d','#1b2239')}${gradient('enFloor','#533f47','#18263e','#071126')}${glow('enLamp','#ffde95','#f3b663')}${glow('enPool','#f8c387','#fdcda1')}${glow('enDusk','#536b97','#1b3455')}${gradient('enBeam','#ffe4b4','#ffcb7e','#ebaa71')}</defs>`+
      shape('M0 0H480V360H0Z','url(#enWall)')+oval(240,161,244,240,'url(#enDusk)',.88);
    let seed=7775;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<63;i++){
      const x=rnd()*480;
      scene+=line(`M${round(x)} 0v264`,i%3?'#334168':'#020919',.4+rnd()*5,.2);
    }
    for(let j=0;j<4;j++){
      const x=20+j*20,k=253-j*4;
      scene+=line(`M${x} 259 Q${x} ${-31+j*21} 240 ${14+j*18} Q${480-x} ${-31+j*21} ${480-x} 259`,j%2?'#7a684d':'#0d192f',j%2?1.5:12,.7);
      for(let i=0;i<4;i++)scene+=line(`M${x+2} ${k-i*17}h10M${480-x-2} ${k-i*17}h-10`,'#edbd74',1.1,.8);
    }
    for(const s of [-1,1]){
      const side=s===1?480:0;
      for(let j=0;j<3;j++){
        const y=142+j*38;
        const dx=-s*(106+j*12);
        scene+=shape(`M${side} ${y} q${dx/2} -22 ${dx} -12v19q${-dx/2} -10 ${-dx} 14Z`,'#0a1428');
        scene+=line(`M${side} ${y+1}q${dx/2} -22 ${dx} -12`,'#d2a96f',1.5,.9);
        for(let i=0;i<38;i++){
          const t=rnd();
          scene+=mark(pt(side+t*dx,y-3-44*t+32*t*t-rnd()*16),rnd()*1.1+.35,rnd()<.65?'#f3c383':'#91ccfc',rnd()*.7+.15);
        }
      }
    }
    scene+=shape('M0 260 Q240 213 480 260V360H0Z','url(#enFloor)')+oval(240,269,220,38,'url(#enPool)',.87);
    for(let j=-7;j<=7;j++)scene+=line(`M${240+j*29} 248L${240+j*108} 352`,'#0b1728',.8,.35);
    for(let i=0;i<4;i++)scene+=line(`M0 ${285+i*5}Q240 ${319+i*5} 480 ${285+i*5}`,i===1?'#efc980':'#192644',i===1?1.3:2.4,.85);
    for(let j=0;j<7;j++){
      const x=39+j*67,y=45+Math.abs(j-3)*11;
      const t=240+(x-240)*.31;
      scene+=shape(`M${x-4} ${y}H${x+4}L${round(t+62)} 271L${round(t-62)} 271Z`,'url(#enBeam)',j%2?.11:.06);
      scene+=mark([x,y],32,'url(#enLamp)',.85)+mark([x,y],4,'#ffedb1')+mark([x,y],2.3,'#fffcf2');
    }
    for(let i=0;i<178;i++){
      const y=rnd()*214+44;
      scene+=mark(pt(101+rnd()*279,y),rnd()*.77+.25,i%3?'#ffde92':'#e0f5ff',.18+rnd()*.67);
    }
    for(let i=0;i<23;i++){
      const x=i*22-2,y=round(297-11*((x-240)/240)**2);
      scene+=mark([x,y],5,'url(#enLamp)',.7)+mark([x,y],1,'#ffdf95');
    }
    return scene;
  }

  // Hip position, torso angle, planted ankle positions and the angles of the
  // upper and lower arms. The knees are solved from the hip and ankle targets.
  const poses=[
    [185,198,-4,163,269,199,269,-18,-19,28,43],
    [192,197,4,161,267,206,269,-68,-55,59,78],
    [199,201,8,182,269,225,269,-96,-71,88,100],
    [216,219,21,179,269,226,269,-62,-53,14,101],
    [248,152,-7,179,175,318,163,-112,-116,146,138],
    [274,219,24,237,269,278,269,-72,-49,58,67],
    [280,196,-5,256,267,283,269,-105,-122,128,148],
    [287,197,-7,273,269,309,269,-46,-32,152,178]
  ];
  const interpolate=(a,b,t)=>a+(b-a)*t;
  const safePose=[246,198,3,235,269,265,269,-46,-22,49,41];
  const keyPose=(i,leap)=>i===4&&!leap?safePose:poses[i];
  function movement(i,t,leap){
    const start=keyPose(i,leap),end=keyPose(Math.min(i+1,7),leap);
    const ease=t*t*(3-2*t);
    const pose=start.map((v,j)=>interpolate(v,end[j],ease));
    // The airborne centre of mass follows a parabola through the jump.
    if(leap&&(i===3||i===4))pose[1]=152+67*(i===3?1-t:t)**2;
    return pose;
  }
  function knee(hip,ankle){
    const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],d=Math.max(1,Math.hypot(dx,dy));
    const bend=Math.sqrt(Math.max(0,37.4**2-d*d/4));
    return at(hip,dx/2+dy*bend/d,dy/2-dx*bend/d);
  }
  function figure(data){
    const [x,y,lean,ax,ay,bx,by,u,v,w,z]=data;
    const hip=pt(x,y),neck=ray(hip,45,180-lean),head=at(neck,3,-12);
    const left=at(hip,-3,0),right=at(hip,3,0);
    const back=pt(ax,ay),front=pt(bx,by);
    const skin='#c9845c',light='#ffe0a0',shade='#18253b',velvet='#061122',silk='#ffd492';
    const piece=(a,b,r,s,color)=>{
      const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
      const p=(start,size)=>at(start,-dy*size/d,dx*size/d);
      return shape(`M${p(a,r)}L${p(b,s)}L${p(b,-s)}L${p(a,-r)}Z`,color)+mark(a,r,color)+mark(b,s,color);
    };
    const leg=(start,foot,far)=>{
      const k=knee(start,foot),fabric=far?shade:velvet;
      const toe=at(foot,foot[0]<x-41?-11:10,foot[1]<258?4.5:2.25);
      return line(`M${start}L${k}L${foot}`,light,7.1,.8)+piece(start,k,7.4,4.3,fabric)+
        piece(k,foot,4.6,2.65,fabric)+piece(foot,toe,3,1.7,fabric)+line(`M${foot}L${toe}`,silk,1.4)+
        line(`M${at(start,-3,0)}L${at(k,-1,0)}`,far?'#3f536a':'#314761',1.3);
    };
    const arm=(a,j,k,far)=>{
      const b=ray(a,26,j),c=ray(b,23,k),d=ray(c,8,k+3),tone=far?'#a7684c':skin;
      return line(`M${a}L${b}L${c}L${d}`,light,4.8,.9)+piece(a,b,4.65,3.2,tone)+
        piece(b,c,3.34,1.8,tone)+piece(c,d,2.3,.84,tone)+piece(a,ray(a,12,j),5.1,4,velvet)+mark(c,2.26,light);
    };
    const a=at(neck,-4,5),b=at(neck,5,4),belt=ray(hip,9,180-lean);
    return arm(a,u,v,true)+leg(left,back,true)+leg(right,front,false)+
      piece(at(neck,0,11),head,4.45,4.7,skin)+
      shape(`M${at(a,-5,-4)}Q${at(neck,0,9)} ${at(b,5,-4)} Q${at(b,10,11)} ${at(b,4,18)} L${at(hip,10,-3)} Q${at(hip,2,15)} ${at(hip,-10,1)} L${at(a,-5,13)}Z`,velvet)+
      line(`M${a}L${at(b,4,10)}L${at(b,-3,24)}L${at(hip,3,-2)}`,'#385478',2,.88)+
      line(`M${at(a,-4,-2)}L${at(hip,-8,-4)}`,silk,1.55)+
      line(`M${at(belt,-10,-2)}L${at(belt,9,2)}`,silk,3.7)+
      shape(`M${at(belt,-7,-3)}q-26 -9 -46 6q-18 14 -39 2q19 19 42 5q22 -13 43 -6Z`,'#e4a33e',.96)+
      line(`M${at(belt,-7,-3)}q-26 -9 -46 6q-18 14 -39 2`,light,1.6)+
      oval(head[0],head[1],9.1,11,skin)+
      shape(`M${at(head,7,-2)}l4 6h-5Z`,skin)+
      shape(`M${at(head,-4,9)} q-9 -5 -5 -15q6 -12 17 -1l2 3q-10 -3 -14 13Z`,velvet)+
      mark(at(head,-9,-8),6.6,velvet)+mark(at(head,-4.5,4),1.7,light)+
      line(`M${at(head,-13,-12)}q6 -6 9 1`,silk,1.1)+arm(b,w,z,false);
  }
  function lights(data,beat,loud){
    const [x,y]=data;
    const a=round(x);
    const color=loud?'#ffdc8d':'#94abc7';
    return shape(`M${a-12} 23H${a+12}L${a+86} 272H${a-86}Z`,color,loud?.13:.05)+
      oval(a,272,85,10,color,loud?.28:.12)+oval(a,272,44,5,'#101229',y<177?.14:.42)+
      Array.from({length:8},(_,j)=>mark([107+38*j,320],j===beat?4.3:2.7,
        j===beat?'#fff4c8':'#a1b7ca',j===beat?1:.6)).join('');
  }
  const stage=theatre();

  // Synthesize one beat of original mono PCM. Browser playback and Scratch
  // both use the exact sample count, including the rest after the note.
  const rate=22050;
  function tone([pitch,mode],speed){
    const len=Math.round(rate*60/speed),pcm=new Int16Array(len);
    if(!mode)return pcm;
    const f=frequency[pitch];
    for(let j=0;j<mode;j++){
      const first=Math.round(j*len/mode),end=Math.round((j+1)*len/mode);
      for(let i=first;i<end;i++){
        const t=(i-first)/rate,angle=tau*f*t;
        const env=clamp(t/.006,0,1)*clamp((end-i-1)/(rate*.055),0,1);
        const chime=Math.sin(angle+.11*Math.sin(angle*2)*Math.exp(-16*t))*Math.exp(-4*t)+
          .3*Math.sin(angle*2.001)*Math.exp(-7*t)+.14*Math.sin(angle*3)*Math.exp(-10*t);
        const pulse=Math.sin(tau*(51*t+1.3*(1-Math.exp(-38*t))))*Math.exp(-22*t);
        pcm[i]=Math.round(26400*env*(j?.85:1)*(.52*chime+.25*pulse));
      }
    }
    return pcm;
  }
  const utf=s=>new TextEncoder().encode(s);
  const words=n=>{const a=new Uint8Array(n);return [a,new DataView(a.buffer)]};
  function wav(data){
    const [a,v]=words(44+data.byteLength);
    a.set(utf('RIFF'));v.setUint32(4,a.length-8,true);a.set(utf('WAVEfmt '),8);
    v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,rate,true);v.setUint32(28,2*rate,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
    a.set(utf('data'),36);v.setUint32(40,data.byteLength,true);
    data.forEach((val,i)=>v.setInt16(44+i*2,val,true));
    return a;
  }

  // Scratch addresses assets by the MD5 of their actual contents. This is
  // just its file naming convention. No credentials, hashing service or uploads.
  function md5(bytes){
    const len=Math.ceil((bytes.length+9)/64)*64;
    const [p,v]=words(len);
    p.set(bytes);p[bytes.length]=128;
    v.setUint32(len-8,bytes.length*8,true);
    const seed=[0x67452301,0xefcdab89,0x98badcfe,0x10325476];
    const amounts=[7,12,17,22,5,9,14,20,4,11,16,23,6,10,15,21];
    const constants=Array.from({length:64},(_,i)=>Math.floor(4294967296*Math.abs(Math.sin(i+1))));
    for(let base=0;base<len;base+=64){
      let [a,b,c,d]=seed;
      for(let i=0;i<64;i++){
        const round=i>>4,n=amounts[4*round+(i&3)];
        let fn,offset;
        if(!round){fn=(b&c)|(~b&d);offset=i}
        else if(round===1){fn=(d&b)|(~d&c);offset=i*5+1}
        else if(round===2){fn=b^c^d;offset=i*3+5}
        else{fn=c^(b|~d);offset=i*7}
        const t=a+fn+constants[i]+v.getUint32(base+4*(offset%16),true)|0;
        const next=b+((t<<n)|(t>>>(32-n)))|0;
        a=d;d=c;c=b;b=next;
      }
      seed[0]=(seed[0]+a)|0;seed[1]=(seed[1]+b)|0;
      seed[2]=(seed[2]+c)|0;seed[3]=(seed[3]+d)|0;
    }
    return seed.map(x=>[0,8,16,24].map(n=>((x>>>n)&255).toString(16).padStart(2,'0')).join('')).join('');
  }
  // Write a self-contained, uncompressed ZIP. Its members are all generated
  // right here. The only inputs are integer pitch, beat type and tempo.
  function archive(files){
    const local=[],directory=[];
    const table=Uint32Array.from({length:256},(_,i)=>{
      for(let j=0;j<8;j++)i=(i>>>1)^((i&1)?0xedb88320:0);
      return i;
    });
    let pos=0,dirLength=0;
    for(const [filename,bytes] of files){
      let crc=-1;
      for(const b of bytes)crc=(crc>>>8)^table[(crc^b)&255];
      const name=utf(filename);
      const [h,v]=words(30),[c,d]=words(46);
      v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);
      v.setUint16(12,33,true);v.setUint32(14,~crc,true);
      v.setUint32(18,bytes.length,true);v.setUint32(22,bytes.length,true);
      v.setUint16(26,name.length,true);
      d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);
      c.set(h.subarray(4),6);d.setUint32(42,pos,true);
      local.push(h,name,bytes);directory.push(c,name);
      pos+=h.length+name.length+bytes.length;dirLength+=c.length+name.length;
    }
    const [end,last]=words(22);
    last.setUint32(0,0x06054b50,true);
    last.setUint16(8,files.size,true);last.setUint16(10,files.size,true);
    last.setUint32(12,dirLength,true);last.setUint32(16,pos,true);
    return new Blob([...local,...directory,end],{type:'application/x.scratch.sb3'});
  }

  function project(){
    const files=new Map(),blocks={},costumes=[],sounds=[],samples=new Map();
    const art=(name,source)=>{
      const bytes=utf(svg(source)),assetId=md5(bytes),md5ext=assetId+'.svg';
      files.set(md5ext,bytes);
      return {name,assetId,md5ext,bitmapResolution:1,dataFormat:'svg',rotationCenterX:240,rotationCenterY:180};
    };
    const common={variables:{},lists:{},broadcasts:{},comments:{},currentCostume:0,volume:100};
    const backdrop={...common,isStage:true,name:'Stage',blocks:{},costumes:[art('Midnight theatre',stage)],sounds:[],
      layerOrder:0,tempo:bpm,videoTransparency:50,videoState:'off',textToSpeechLanguage:null};
    const dancer={...common,isStage:false,name:'Dancer',blocks,costumes,sounds,
      layerOrder:1,visible:true,x:0,y:0,size:100,direction:90,draggable:false,rotationStyle:"don't rotate"};
    let previous=null;
    function block(id,opcode,inputs={}){
      blocks[id]={opcode,next:null,parent:previous,inputs,fields:{},shadow:false,topLevel:!previous};
      if(previous)blocks[previous].next=id;
      else Object.assign(blocks[id],{x:64,y:64});
      previous=id;
    }
    function menu(id,opcode,input,child,name){
      const shadow=id+'menu';
      block(id,opcode,{[input]:[1,shadow]});
      blocks[shadow]={opcode:child,next:null,parent:id,inputs:{},fields:{[input]:[name,null]},shadow:true,topLevel:false};
    }
    block('start','event_whenflagclicked');
    const leap=canLeap();
    for(const [i,pair] of score.entries()){
      const [pitch,rhythm]=pair;
      const key=rhythm?notes[pitch]+' '+rhythms[rhythm].toLowerCase():'Rest';
      const label='Beat '+(i+1);
      const pose=keyPose(i,leap);
      costumes.push(art(label,lights(pose,i,rhythm)+figure(pose)));
      menu('show'+i,'looks_switchcostumeto','COSTUME','looks_costume',label);
      if(!rhythm){
        block('rest'+i,'control_wait',{DURATION:[1,[4,String(60/bpm)]]});
        continue;
      }
      if(!samples.has(key)){
        const pcm=tone(pair,bpm),bytes=wav(pcm),assetId=md5(bytes),md5ext=assetId+'.wav';
        files.set(md5ext,bytes);
        sounds.push({name:key,assetId,md5ext,rate,sampleCount:pcm.length,dataFormat:'wav',format:''});
        samples.set(key,true);
      }
      menu('sound'+i,'sound_playuntildone','SOUND_MENU','sound_sounds_menu',key);
    }
    const doc={targets:[backdrop,dancer],monitors:[],extensions:[],
      meta:{semver:'3.0.0',vm:'0.2.0',agent:'Aperture School of Technology'}};
    files.set('project.json',utf(JSON.stringify(doc)));
    return archive(files);
  }

  // A steady count gives the dancer a reference pitch. Beat five must rise.
  function assess(){
    if(free){
      if(!score.some(([,r])=>r))return {at:0,text:'Every beat is silent. Put a note on one beat to get started.'};
      if(!score.some(([p,r],i)=>r!==starter[i][1]||(r&&p!==starter[i][0])))
        return {at:selected,text:'Give the cue your own sound. Change a note or rhythm, then play all eight beats.'};
      return {ok:true,text:'Your remix is ready. Try another tempo or take the project into Scratch.'};
    }
    for(let i=0;i<4;i++){
      const [pitch,r]=score[i];
      if(r!==1)return {at:i,text:'Beat '+(i+1)+(r?' has two hits.':' is silent.')+' Choose Single to keep the count steady.'};
      if(pitch!==score[0][0])return {at:i,text:'Match beat '+(i+1)+' to '+notes[score[0][0]]+', the note on beat 1.'};
    }
    if(score[0][0]===notes.length-1)return {at:0,text:'C5 is the highest note. Use a lower note for the count so beat 5 can rise.'};
    if(score[4][1]!==1)return {at:4,text:'Give beat 5 one clear hit. Select Single, then pick a higher note.'};
    if(score[4][0]<=score[0][0])return {at:4,text:'Beat 5 needs a lift. Choose a note above '+notes[score[0][0]]+' to cue the jump.'};
    return {ok:true,text:'She caught the jump. Four steady counts and a higher fifth note gave her a clear cue.'};
  }
  const canLeap=()=>free?!!score[4][1]:!!assess().ok;
  const paths={
    play:'M6 4l13 8-13 8Z',
    stop:'M5 5h14v14H5Z',
    sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
    reset:'M4 6v6h6M4 12a8 8 0 1 1 2 6',
    down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'
  };
  const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="${paths[id]}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="${id==='play'||id==='stop'?'currentColor':'none'}"/></svg>`;
  const keyButtons=(items,type)=>items.map((name,i)=>`<button type="button" data-${type}="${i}" aria-pressed="false">${name}</button>`).join('');
  root.innerHTML=`
  <section class="es-shell" aria-label="Encore Signal" aria-describedby="beat-goal">
    <div class="es-hero">
      <div class="es-theatre">
        <svg aria-hidden="true" viewBox="0 32 480 306" preserveAspectRatio="xMidYMid meet">
          ${stage}<g id="beat-figure"></g>
        </svg>
        <button id="beat-stop" type="button" hidden aria-label="Stop performance">${icon('stop')}Stop</button>
      </div>
      <div class="es-copy">
        <div class="es-mode" role="group" aria-label="Choose a project mode">
          <button type="button" id="beat-cue" aria-pressed="true">Cue challenge</button>
          <button type="button" id="beat-remix" aria-pressed="false">Free remix</button>
        </div>
        <h2 id="beat-heading">Cue the <em>leap.</em></h2>
        <p id="beat-goal">Give the dancer four single beats on the same note. On beat 5, play one higher note to signal her jump.</p>
        <p id="beat-result" aria-hidden="true" hidden></p>
        <div class="es-tempo">
          <label for="beat-tempo">Tempo</label>
          <input id="beat-tempo" type="range" min="72" max="144" step="2" value="108" aria-valuetext="108 beats per minute">
          <span id="beat-tempo-value">108 BPM</span>
        </div>
      </div>
    </div>
    <div class="es-console">
      <div class="es-track-title">
        <h3>Choose a beat</h3><span id="beat-progress">Two bars · 4/4</span>
      </div>
      <div class="es-sequence" role="group" aria-label="Eight beats, two bars" aria-describedby="beat-keys">
        ${starter.map((_,i)=>`<button type="button" data-pad="${i}" aria-pressed="false">
          <span>${pad(i+1)}</span> <b></b> <span class="es-signal" aria-hidden="true"></span>
        </button>`).join('')}
      </div>
      <div class="es-edit">
        <div role="group" aria-labelledby="beat-note-label">
          <h3 id="beat-note-label">Beat 3 · Note</h3>
          <div class="es-bank es-notes">${keyButtons(notes,'pitch')}</div>
        </div>
        <div role="group" aria-label="Rhythm">
          <h3>Rhythm</h3>
          <div class="es-bank es-rhythms">${keyButtons(rhythms,'rhythm')}</div>
        </div>
      </div>
      <div id="beat-feedback" role="status" aria-atomic="true"></div>
      <div class="es-transport">
        <button id="beat-play" type="button">${icon('play')}Play cue</button>
        <button id="beat-hear" type="button">${icon('sound')}Hear beat</button>
        <button id="beat-retry" type="button">${icon('reset')}Reset</button>
        <button id="beat-export" type="button">${icon('down')}Export .sb3</button>
      </div>
      <div class="ap-editor-links"><span>Your eight beats</span><a href="/studio?mode=scratch&project=music" id="beat-blocks">Edit as Scratch blocks ↗</a></div>
      <p id="beat-file" role="status" aria-atomic="true"></p>
      <details>
        <summary>Keyboard controls and Scratch export</summary>
        <p id="beat-keys">Focus a beat and use ← or → to move. Use ↑ or ↓ to change pitch, or press R to cycle through rest, single and double hits. Tab to any control and press Enter or Space.</p>
        <p>A single hit sounds once. A double hit splits the same time into two notes. A rest keeps the beat silent. Each bar has four beats. The last three beats are yours to compose.</p>
        <p>Choose <b>Export .sb3</b> to save the performance on this device. In the Scratch editor, save any open work first. Choose <b>File → Load from your computer</b>, select your .sb3 file, then click the green flag.</p>
        <p>Select Dancer to change the sound and pose blocks. Sounds are recorded at the tempo selected here. Change the tempo here and export again to make new sounds.</p>
      </details>
    </div>
  </section>`;
  const id=part=>root.querySelector('#beat-'+part);
  const all=what=>Array.from(root.querySelectorAll('[data-'+what+']'));
  const pads=all('pad'),pitches=all('pitch'),rhythmKeys=all('rhythm');
  const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const noteName=([p,r])=>r?notes[p]+' · '+rhythms[r]:'Rest';
  const label=()=>free?'Play remix':'Play cue';
  function show(text,kind='hint'){
    const box=id('feedback');
    box.dataset.tone=kind;
    if(box.textContent!==text)box.textContent=text;
    id('result').hidden=kind!=='win'&&kind!=='retry';
    id('result').textContent=text;
    id('result').dataset.tone=kind;
  }
  function paint(pose,i){
    id('figure').innerHTML=lights(pose,i,score[i][1])+figure(pose);
  }
  function selection(){
    const [pitch,rhythm]=score[selected];
    pads.forEach((b,i)=>press(b,i===selected));
    pitches.forEach((b,i)=>press(b,i===pitch&&!!rhythm));
    rhythmKeys.forEach((b,i)=>press(b,i===rhythm));
    id('note-label').textContent='Beat '+(selected+1)+' · Note';
    id('hear').disabled=!rhythm;
  }
  function updateEditor(){
    id('blocks').href='/studio?mode=scratch&project=music&score='+score.map(v=>v.join('')).join('')+'&bpm='+bpm+'&beat='+selected+'&remix='+(free?1:0);
  }
  function display(hint){
    updateEditor();
    pads.forEach((b,i)=>{
      const [n,r]=score[i];
      b.querySelector('b').textContent=r?notes[n]:'Rest';
      b.setAttribute('aria-description','Beat '+(i+1)+'. '+rhythms[r]+'.');
      b.dataset.hits=r;b.dataset.pos=n;
    });
    selection();
    id('tempo').value=bpm;
    id('tempo').setAttribute('aria-valuetext',bpm+' beats per minute');
    id('tempo-value').textContent=bpm+' BPM';
    id('file').textContent='';
    const check=assess();
    if(hint)show(hint);
    else if(!check.ok)show(check.text);
    else show(free?'Your remix is ready to hear. Play it from the top.':'The count is in place. Play the cue to see the jump.');
  }
  let current=null,audio=null,serial=0,undo=null,previousWin='';
  function stop(){
    serial++;
    const job=current;
    if(!job)return;
    cancelAnimationFrame(job.frame);
    if(job.source){
      try{job.source.stop()}catch{}
      job.source.disconnect();
    }
    current=null;
    id('stop').hidden=true;
    pads.forEach(b=>b.classList.remove('es-playing'));
    id('play').innerHTML=icon('play')+label();
    id('progress').textContent='Two bars · 4/4';
  }
  function move(i,focus=false){
    selected=(i+8)%8;selection();updateEditor();
    if(focus)pads[selected].focus({preventScroll:true});
  }
  function edit(){
    stop();undo=null;
    id('retry').innerHTML=icon('reset')+'Reset';
    display();paint(keyPose(selected,canLeap()),selected);
  }
  function changePitch(i){
    score[selected][0]=i;
    if(!score[selected][1])score[selected][1]=1;
    edit();
  }
  function changeRhythm(i){
    score[selected][1]=i;edit();
  }
  function setMode(mode){
    if(free===mode)return;
    free=mode;stop();press(id('cue'),!free);press(id('remix'),free);
    id('heading').innerHTML=free?'Write the <em>encore.</em>':'Cue the <em>leap.</em>';
    id('goal').textContent=free?'Make the last eight beats your own. Change a note or rhythm, then play the full remix.':
      'Give the dancer four single beats on the same note. On beat 5, play one higher note to signal her jump.';
    id('play').innerHTML=icon('play')+label();
    display();paint(keyPose(selected,canLeap()),selected);
  }
  function finish(job){
    stop();
    if(job.preview){
      show('Beat '+(job.start+1)+' · '+noteName(score[job.start])+'. '+(job.silent?'Visual preview only. Sound is unavailable.':''));
      return;
    }
    const check=assess();
    const alt=job.silent?' Sound is unavailable. The visual cue still plays.':'';
    if(!free)window.aperturePassport?.record('game','cue',!!check.ok);
    if(!check.ok){
      move(check.at);show(check.text+alt,'retry');return;
    }
    show(check.text+alt,'win');
    const summary=(free?'Made an eight-beat remix':'Cued the leap with four steady beats and a higher note')+' at '+bpm+' BPM.';
    const signature=JSON.stringify([free,score,bpm]);
    if(previousWin!==signature){
      previousWin=signature;
      document.dispatchEvent(new CustomEvent('aperture:solved',{detail:{summary}}));
    }
  }

  async function perform(preview){
    if(current){
      const sameMode=current.preview===preview;
      stop();
      if(sameMode){show('Stopped. Change a beat or play again.');return}
    }
    const token=++serial;
    const job=current={start:preview?selected:0,preview,leap:canLeap(),silent:true,frame:0,source:null};
    id('play').innerHTML=preview?icon('play')+label():icon('stop')+'Stop';
    if(!preview){
      const theatre=root.querySelector('.es-theatre');
      const bounds=theatre.getBoundingClientRect();
      if(bounds.top<0||bounds.bottom>innerHeight)theatre.scrollIntoView({block:'start',behavior:'instant'});
      id('stop').hidden=id('play').getBoundingClientRect().bottom<=innerHeight;
    }
    const voices=(preview?[score[selected]]:score).map(pair=>tone(pair,bpm));
    const segment=voices[0].length/rate;
    const duration=segment*voices.length;
    try{
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio){
        if(!audio||audio.state==='closed')audio=new Audio();
        if(audio.state!=='running')await Promise.race([audio.resume(),new Promise(resolve=>setTimeout(resolve,500))]);
        if(token!==serial)return;
        if(audio.state==='running'){
          const buffer=audio.createBuffer(1,voices[0].length*voices.length,rate);
          const channel=buffer.getChannelData(0);
          voices.forEach((pcm,i)=>{for(let j=0;j<pcm.length;j++)channel[i*pcm.length+j]=pcm[j]/32768});
          const source=audio.createBufferSource();
          source.buffer=buffer;source.connect(audio.destination);
          job.t0=audio.currentTime+.024;
          source.start(job.t0);
          job.silent=false;job.source=source;
        }
      }
    }catch{/* A blocked or unavailable audio device still allows a visual performance. */}
    if(token!==serial)return;
    const begin=performance.now();
    let previous=-1,lastPaint=-100;
    show(job.silent?'Visual performance. Sound is unavailable.':preview?'Playing beat '+(job.start+1)+'.':'Listen for the downbeat on 5.');
    function frame(time){
      if(token!==serial)return;
      const wall=(time-begin)/1000;
      if(!job.silent&&audio.state!=='running'){stop();show('Sound was interrupted. Play again to restart the performance.');return}
      const sec=Math.max(0,job.silent?wall:audio.currentTime-job.t0);
      const local=Math.min(voices.length-1,Math.floor(sec/segment)),i=job.start+local;
      const t=clamp(sec/segment-local,0,1);
      const changed=i!==previous;
      if(changed){
        pads.forEach((b,j)=>b.classList.toggle('es-playing',j===i));
        id('progress').textContent='Beat '+(i+1)+' · '+noteName(score[i]);
        previous=i;
      }
      if(changed||(!reduced.matches&&!preview&&time-lastPaint>=32)){
        const pose=reduced.matches||preview?keyPose(i,job.leap):movement(i,t,job.leap);
        paint(pose,i);lastPaint=time;
      }
      if(sec>=duration){finish(job);return}
      if(wall>duration+3){stop();show('Playback paused. Play the cue again to restart.');return}
      job.frame=requestAnimationFrame(frame);
    }
    frame(begin);
  }
  pads.forEach((button,i)=>{
    button.addEventListener('click',()=>move(i));
    button.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      const key=e.key.toLowerCase();
      if(key==='arrowright'||key==='arrowleft')move(i+(key==='arrowright'?1:-1),true);
      else if(key==='arrowup'||key==='arrowdown'){
        move(i);changePitch(clamp(score[i][0]+(key==='arrowup'?1:-1),0,notes.length-1));
      }else if(key==='r'){
        move(i);changeRhythm((score[i][1]+1)%3);
      }else return;
      e.preventDefault();
    });
  });
  pitches.forEach((b,i)=>b.addEventListener('click',()=>changePitch(i)));
  rhythmKeys.forEach((b,i)=>b.addEventListener('click',()=>changeRhythm(i)));
  id('tempo').oninput=e=>{bpm=clamp(Number(e.target.value),72,144);edit()};
  id('play').onclick=()=>perform(false);
  id('stop').onclick=()=>{stop();show('Stopped. Change a beat or play again.');id('play').focus({preventScroll:true})};
  id('hear').onclick=()=>perform(true);
  id('cue').onclick=()=>setMode(false);
  id('remix').onclick=()=>setMode(true);
  id('retry').onclick=()=>{
    stop();
    if(undo){({bpm,score,selected}=undo);undo=null}
    else{undo={score,bpm,selected};score=fresh();bpm=108;selected=2}
    id('retry').innerHTML=icon('reset')+(undo?'Undo reset':'Reset');
    display();paint(poses[1],1);
  };
  id('export').onclick=()=>{
    try{
      const url=URL.createObjectURL(project());
      const a=document.createElement('a');
      a.download='Encore-Signal-'+bpm+'bpm.sb3';a.href=url;
      root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      id('file').textContent='Your .sb3 file is ready. In the Scratch editor, choose File → Load from your computer, then click the green flag.';
    }catch{
      id('file').textContent='This browser could not prepare the file. Try the project in a browser that allows local downloads.';
    }
  };
  const ctl=new AbortController();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&current){stop();show('Paused while you were away. Press Play to start from the top.')}
  },{signal:ctl.signal});
  window.addEventListener('pagehide',()=>{stop();if(audio?.state==='running')audio.suspend().catch(()=>{})},{signal:ctl.signal});
  const params=new URLSearchParams(location.search);
  const original=apertureProjects.beat(params);
  if(original){
    score=original[0].match(/../g).map(pair=>[+pair[0],+pair[1]]);bpm=original[1];
    if(/^[0-7]$/.test(params.get('beat')))selected=+params.get('beat');
    if(params.get('remix')==='1')setMode(true);
    display();paint(keyPose(selected,canLeap()),selected);
  }else{display();paint(poses[1],1)}
  return ()=>{ctl.abort();stop();if(audio&&audio.state!=='closed')audio.close().catch(()=>{})}
}
// A fictional, local-only sonar simulation. No learner accounts or remote score service.
var  deepSeaLab=(()=>{
  const scenarios=[
    {id:'ice',title:'Beneath the ice',data:[60,75,90,null,120],order:[0,3,1,2]},
    {id:'rift',title:'The blue rift',data:[40,60,null,100,120],order:[2,0,3,1]},
    {id:'rise',title:'Return current',data:[120,null,90,75,60],order:[1,3,0,2]}
  ];
  function mission(index=0){
    const s=scenarios[index%scenarios.length],hole=s.data.indexOf(null);
    const packets=s.data.map((depth,i)=>({time:i*15,depth})).filter(p=>p.depth!==null);
    return {...s,hole,packets,target:(s.data[hole-1]+s.data[hole+1])/2};
  }
  const rect=(g,x,y,w,h,r,color)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=color;g.fill()};
  function ocean(canvas,reduce){
    const g=canvas.getContext('2d'),W=940,H=638;
    canvas.width=W*2;canvas.height=H*2;g.scale(2,2);
    const back=document.createElement('canvas');back.width=canvas.width;back.height=canvas.height;
    const c=back.getContext('2d');c.scale(2,2);
    let seed=90210;
    function rnd(){seed=48271*seed%2147483647;return seed/2147483647}
    const gradient=(ctx,x1,y1,x2,y2,...colors)=>{const grad=ctx.createLinearGradient(x1,y1,x2,y2);colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));return grad};
    const dot=(ctx,x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()};
    const shape=(ctx,pts,fill)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
    const bloom=(ctx,x,y,r,col)=>{const halo=ctx.createRadialGradient(x,y,0,x,y,r);halo.addColorStop(0,col);halo.addColorStop(1,'transparent');dot(ctx,x,y,r,halo)};
    c.fillStyle=gradient(c,0,0,0,H,'#0c7590','#0b5276','#073756','#051934','#030e22');c.fillRect(0,0,W,H);
    bloom(c,478,0,390,'#65f2f8bd');
    for(let i=0;i<36;i++){
      let x=220+rnd()*500,r=rnd()*68;
      shape(c,[[x,0],[x+10+r,0],[x-50+r,520],[x-254,520]],gradient(c,x,0,x-20,480,'#abefff13','#7ae1ff04','#2c8bab00'))
    }
    for(let i=0;i<7;i++){
      let y=10+i*2;let pts=[[0,0],[W,0]];
      for(let x=W;x>=-20;x-=25)pts.push([x,y+14*rnd()+15*Math.sin(x*.011+i)+Math.max(0,Math.abs(W/2-x)-248)*.25*rnd()]);
      shape(c,pts,['#cef8ff50','#baf1ff30','#a6e5ff26','#8fd2ec27','#0063854a','#0d517c52','#0e44603d'][i]);
    }
    for(let i=0;i<70;i++){
      const x=rnd()*W,y=30+rnd()*78;
      c.fillStyle='#d8ffff37'; c.fillRect(x,y,4+rnd()*52,.4+rnd());
    }
    for(let layer=0;layer<4;layer++){
      const ridge=[[0,H],[W,H]];
      for(let x=W;x>=-25;x-=17){
        const edge=(Math.abs(x-W/2)/(W/2))**2.8;
        const y=490+layer*49-290*edge+65*Math.sin(x/138+layer*2)+rnd()*35;
        ridge.push([x,y])
      }
      shape(c,ridge,['#0d3850a1','#072e47','#051c32','#031124'][layer])
    }
    for(let i=0;i<85;i++){
      const x=rnd()*W,y=H-rnd()*92-103*(Math.abs(x-W/2)/(W/2))**2.7;
      const h=5+rnd()*37;
      c.beginPath();c.moveTo(x,y+60);c.quadraticCurveTo(x+19,y,x,y-h);
      c.lineWidth=1+rnd()*2;c.strokeStyle='#0c3340';c.stroke();
      dot(c,x,y-h,1+rnd()*2,'#34c2c2ab');bloom(c,x,y-h,11,'#22fbb539')
    }
    for(let i=0;i<22;i++){
      const x=520+rnd()*240,y=100+rnd()*85,r=2+rnd()*4;
      shape(c,[[x-r,y],[x+1,y-r*.4],[x+r,y],[x+1,y+r*.4]],'#04334d83');
      shape(c,[[x+r*.75,y],[x+1.65*r,y-r*.55],[x+1.6*r,y+r*.55]],'#04334d83')
    }
    const bubbles=Array.from({length:90},()=>[rnd()*W,rnd()*H,1+rnd()*2,rnd()]);
    let y=250,v=0,tick=0,frame=0,last=0,tx=0,model,visible=true,active=true;
    const depthY=d=>116+(d-30)*3.6;
    function draw(now){
      if(!active||!visible||document.hidden)return;
      const dt=Math.min(Math.max((now-last)/1000,0),.04);last=now;
      if(!reduce)tick+=dt;
      const dest=depthY(model.depth);
      if(reduce)y=dest;else{v+=((dest-y)*54-v*13.5)*dt;y+=v*dt}
      g.drawImage(back,0,0,W,H);
      for(const [x0,y0,r,a] of bubbles){
        const x=x0+Math.sin(tick*.32+y0)*13,by=H-(y0+tick*(7+a*17))%H;
        dot(g,x,by,r*.62,'#a0f3ff75')
      }
      // Grid and recovered sensor trail.
      for(let depth=40;depth<=140;depth+=20){
        const yy=depthY(depth);
        g.fillStyle='#c3f8ff2b';g.fillRect(94,yy,774,1.25);
        g.fillStyle='#ccf6ff';g.font='500 19px ui-monospace,monospace';g.fillText(depth+'m',19,yy+6)
      }
      const beaconX=165+model.hole*148;
      const points=model.known.map(({time,depth})=>[165+time/15*148,depthY(depth)]);
      g.lineWidth=3;g.setLineDash([7,8]);g.strokeStyle='#8cfff7ba';g.beginPath();
      points.forEach(([x,py],i)=>i?g.lineTo(x,py):g.moveTo(x,py));g.stroke();g.setLineDash([]);
      points.forEach(([x,py])=>{bloom(g,x,py,25,'#47f9e263');dot(g,x,py,7,'#87fff0')});
      const lock=model.phase===3;
      const x=model.phase>=2?beaconX:180+Math.min(model.known.length,3)*103;
      tx=reduce||!tx?x:tx+(x-tx)*(1-Math.exp(-dt*6));
      if(model.phase>0)for(let i=0;i<3;i++){
        const p=(tick*.34+i/3)%1;
        g.beginPath();g.arc(beaconX,lock?depthY(model.target):y,20+p*155,0,Math.PI*2);g.lineWidth=2;
        g.strokeStyle='rgba(109,255,230,'+(.68*(1-p))+')';g.stroke()
      }
      const dy=y+(reduce?0:Math.sin(tick*1.55)*4);
      g.save();g.translate(tx,dy);g.rotate(reduce?0:Math.max(-.19,Math.min(.19,v/2100))+.014*Math.sin(tick*1.3));
      const beam=gradient(g,63,5,350,40,'#f5ffffaa','#b7f9ff24','#a3eeff00');
      shape(g,[[71,7],[345,-49],[374,116],[71,16]],beam);
      bloom(g,0,2,160,lock?'#29ffc762':'#27cfff55');
      rect(g,-52,31,99,10,4,'#072439');rect(g,-48,25,10,12,2,'#b4d9df');rect(g,24,25,10,12,2,'#a1c3cf');
      rect(g,-77,-17,22,36,8,'#112739');rect(g,-89,-11,13,24,5,'#e19a37');rect(g,-19,-43,28,19,6,'#b87722');
      rect(g,-5,-61,4,24,1,'#c9edf1');dot(g,-3,-60,4,'#fdb560');bloom(g,-3,-60,18,'#ff8a548a');
      rect(g,-65,-31,134,65,30,gradient(g,0,-31,0,34,'#fff4bb','#ffbe44','#d16e0c','#50261b'));
      rect(g,-51,-22,38,7,3,'#fff0a6');rect(g,-48,5,32,11,5,'#5d3d1f');
      for(let i=0;i<3;i++)rect(g,-43+9*i,7,5,7,2,'#191f2e');
      dot(g,39,-1,33,'#b46014');dot(g,39,-1,30,'#132838');dot(g,39,-1,25,gradient(g,16,-23,62,22,'#b5faff','#1284a4','#061934','#03223a'));
      dot(g,46,-14,6,'#eaffffbf');dot(g,69,12,6,'#fffde9');bloom(g,69,12,20,'#e1fafbbd');
      for(let i=0;i<7;i++){
        const p=(tick*.6+i/7)%1;dot(g,-95-p*106,Math.sin(tick*3+i)*10-p*26,1.5+(1-p)*3,'#b0fbff96')
      }
      g.restore();
      if(lock){g.beginPath();g.arc(beaconX,depthY(model.target),57,0,Math.PI*2);g.strokeStyle='#fff4b0';g.lineWidth=3;g.stroke()}
      if(!reduce)frame=requestAnimationFrame(draw)
    }
    function wake(){cancelAnimationFrame(frame);if(model)frame=requestAnimationFrame(draw)}
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(e=>{visible=e[0].isIntersecting;wake()}):null;
    observer?.observe(canvas);document.addEventListener('visibilitychange',wake);
    return {set(data){model=data;wake()},close(){active=false;cancelAnimationFrame(frame);observer?.disconnect();document.removeEventListener('visibilitychange',wake)}}
  }
  function markup(){
    return `<section class="ds" aria-label="Deep-Sea Rescue">
      <div class="ds-head"><div><span class="ds-kicker">Ocean lab &nbsp; / &nbsp; Free mission</span><h1>Deep-Sea Rescue</h1></div>
      <div class="ds-util"><button data-sea-audio aria-pressed="false">Sound off</button><button data-sea-retry>Restart</button></div></div>
      <div class="ds-play"><div class="ds-view"><canvas aria-hidden="true"></canvas><span class="ds-station" data-sea-location></span><span class="ds-read" data-sea-read></span><span class="ds-social" data-sea-signal></span></div>
      <div class="ds-room"><div data-sea-state></div><div data-sea-buttons></div><p data-sea-message role="status"></p><div data-sea-extra></div></div></div>
      <details class="ds-how"><summary>How to play</summary><p>Tap the four transmissions in the order they were sent. Spot the gap, then guide the yellow search drone to an estimated depth. Use the slider or the arrow keys to adjust the depth. There’s no countdown. You can retry as often as you like.</p><p>This is a fictional signal puzzle. No login, personal details or sound needed.</p></details>
      <div class="ds-next"><div><small>For families · Three live sessions</small><h2>Build your own rescue console.</h2><p>Make a sensor timeline, test a lost signal and present your mission log with a coach. ${campSeason.schedule} · ${campSeason.amount()} per learner.</p></div><div><label>Choose dates<select data-sea-week></select></label><a class="lp-cta" data-sea-request>Request Your Camp Spot ↗</a><a href="/camps">Compare all 35 projects →</a></div></div>
    </section>`;
  }

  function mount(root,index=0){
    const get=t=>root.querySelector('[data-sea-'+t+']');
    const panel=get('buttons'),message=get('message'),extra=get('extra');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const world=ocean(root.querySelector('canvas'),reduced);
    let run=mission(index),phase=0,depth=60,known=[],mistakes=0,hints=0,activeSound=false,ctx=null;
    const weeks=campSeason.remaining();
    get('week').replaceChildren(...(weeks.length?weeks.map(d=>new Option(d.label+' · '+d.time,d.id)):[new Option('Ask for new dates','')]));
    function dates(){get('request').href=campSeason.link('ocean',get('week').value);if(!get('week').value)get('request').textContent='Ask for new dates ↗'}
    get('week').onchange=dates;dates();
    function tone(hz){
      if(!activeSound||!ctx)return;
      const o=ctx.createOscillator(),a=ctx.createGain(),now=ctx.currentTime;o.type='sine';o.frequency.value=hz;
      a.gain.setValueAtTime(.0001,now);a.gain.exponentialRampToValueAtTime(.055,now+.012);a.gain.exponentialRampToValueAtTime(.0001,now+.29);
      o.connect(a);a.connect(ctx.destination);o.start(now);o.stop(now+.3)
    }
    get('audio').onclick=()=>{
      try{ctx??=new AudioContext();ctx.resume();activeSound=!activeSound;get('audio').setAttribute('aria-pressed',activeSound);get('audio').textContent=activeSound?'Sound on':'Sound off';tone(880)}
      catch{get('audio').textContent='No audio'}
    };
    function refresh(){
      world.set({depth,known,phase,hole:run.hole,target:run.target});
      get('location').textContent='Dive 0'+(index+1)+'  /  '+run.title;
      get('read').textContent=depth+' m';
      get('signal').textContent=phase===3?'✓ Signal restored':phase===2?'Search mode':known.length+' / 4 packets';
    }
    const dataLine=()=>`<div class="ds-data">${run.data.map((d,i)=>`<span><small>${i*15} s</small><b>${d===null?(phase===3?'≈ '+run.target:'?'):d}${d!==null||phase===3?' m':''}</b></span>`).join('')}</div>`;
    function miss(msg){mistakes++;message.textContent=msg;tone(164)}
    function draw(focus=false){
      refresh();
      const copy=[
        ['Restore the timeline','A research sub went silent. Tap its messages from earliest to latest. Use the time stamp, not the depth.'],
        ['Find the missing ping','One transmission arrives every 15 seconds. Which time stamp is missing?'],
        ['Guide the beacon','Assume a steady rate between the two readings around the gap. Set the search depth for '+run.hole*15+' seconds.'],
        ['Signal restored','Your beacon reached the search zone at '+run.target+' m. That depth is an estimate. The original packet is still missing.']
      ][phase];
      get('state').innerHTML=`<div class="ds-progress">${[0,1,2].map(i=>`<i class="${i<=phase?'on':''}"></i>`).join('')}</div>
      <small>${phase<3?'Mission '+(phase+1)+' of 3':'Dive complete'}</small><h2 tabindex="-1">${copy[0]}</h2><p>${copy[1]}</p>`;
      message.textContent='';extra.innerHTML=phase<3?'<button class="ds-help" data-hint>Get a hint</button>':'';
      const hint=extra.querySelector('button');
      if(hint)hint.onclick=()=>{hints++;message.textContent=[
        'Start with the smallest unused number ending in s. Tap '+run.packets[known.length].time+' s next.',
        'Count up from 0 in steps of 15. Which value is absent from the four time stamps?',
        'Add '+run.data[run.hole-1]+' m and '+run.data[run.hole+1]+' m, then divide by two. One packet is missing, so you inferred its depth.'
      ][phase]};
      if(phase===0){
        panel.innerHTML=`<div class="ds-packets">${run.order.map(n=>`<button data-packet="${n}"><b>${run.packets[n].time} s</b><span>${run.packets[n].depth} m deep</span></button>`).join('')}</div>`;
        for(const b of panel.querySelectorAll('[data-packet]'))b.onclick=()=>{
          const n=Number(b.dataset.packet);
          if(n!==known.length){miss('An earlier message is still waiting. Keep the signals you already restored.');return}
          known.push(run.packets[n]);depth=known.at(-1).depth;b.disabled=true;b.querySelector('span').textContent='✓ Recovered';tone(390+110*n);
          if(known.length===4){phase++;draw(true)}else{refresh();message.textContent=known.length+' of 4 ordered. Find the next time stamp.'}
        };
      }else if(phase===1){
        panel.innerHTML=`<div class="ds-data">${known.map(p=>`<span><small>${p.time} s</small><b>${p.depth} m</b></span>`).join('')}</div>
          <div class="ds-choice">${[15,30,45].map(t=>`<button data-gap="${t}">${t} s</button>`).join('')}</div>`;
        for(const b of panel.querySelectorAll('[data-gap]'))b.onclick=()=>{
          if(+b.dataset.gap!==run.hole*15){miss('You have a reading at '+b.dataset.gap+' seconds. Look for the longer gap.');return}
          phase=2;depth=run.data[run.hole-1];tone(620);draw(true)
        };
      }else if(phase===2){
        panel.innerHTML=`${dataLine()}<label class="ds-gauge">Search depth <output>${depth} m</output><input type="range" min="30" max="140" step="1" value="${depth}" aria-label="Search depth in meters" data-depth></label>
          <div class="ds-choice"><button data-trim="-1" aria-label="One meter shallower">−1 m</button><button data-trim="1" aria-label="One meter deeper">+1 m</button></div>
          <div class="ds-tag">Log this depth as</div><div class="ds-choice"><button data-kind="read">Measured</button><button data-kind="model">Estimated</button></div>`;
        const slider=panel.querySelector('[data-depth]');
        slider.oninput=()=>{depth=Number(slider.value);panel.querySelector('output').textContent=depth+' m';message.textContent='';refresh()};
        for(const b of panel.querySelectorAll('[data-trim]'))b.onclick=()=>{slider.value=depth+Number(b.dataset.trim);slider.oninput()};
        for(const b of panel.querySelectorAll('[data-kind]'))b.onclick=()=>{
          if(b.dataset.kind==='read'){miss('The sub sent no reading at this time. Which label acknowledges that gap?');return}
          if(depth!==run.target){miss('Your beacon is too '+(depth<run.target?'shallow. Move deeper.':'deep. Move up.')+' Aim halfway between the neighboring depths.');return}
          phase=3;tone(990);draw(true)
        }
      }else{
        const result='Recovered 4 signals. '+mistakes+' retries · '+hints+' hints.';
        panel.innerHTML=`${dataLine()}<p>${result}</p><div class="ds-win"><button data-next-dive>${index===2?'Replay first dive':'Next dive →'}</button><button data-log>Save log ↓</button></div>`;
        panel.querySelector('[data-next-dive]').onclick=()=>{index=(index+1)%scenarios.length;restart()};
        panel.querySelector('[data-log]').onclick=()=>{
          const log=['Deep-Sea Rescue · Simulated dive',run.title,result,'','Time (s),Depth (m),Source',...run.data.map((d,i)=>[i*15,d??run.target,d===null?'Estimated':'Measured'].join(',')),'','Assumption: Constant rate between adjacent observations.','The real depth at '+run.hole*15+' s remains unknown.'].join('\n');
          const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([log],{type:'text/plain'}));a.download='rescue-'+run.id+'.txt';root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
        }
      }
      if(focus)get('state').querySelector('h2').focus({preventScroll:true})
    }
    function restart(){run=mission(index);phase=0;depth=run.packets[0].depth;known=[];mistakes=hints=0;draw(true)}
    get('retry').onclick=restart;draw();
    return ()=>{world.close();if(ctx)ctx.close()}
  }
  return {markup,mount,mission}
})();
var  skylineLab=(()=>{
const gates=[[[3,20,29]],[[4,33,40],[8,37,44]],[[5,25,29],[11,25,29]],[[3,23,27],[8,33,37],[10,16,20]],[[7,38,40],[10,44,46],[15,34,36]],[[7,48,48],[12,63,63],[16,39,39]]],python="\"\"\"Aperture · Skyline Relay. Run with Python 3. No packages or internet needed.\"\"\"\nGATES = [[[3,20,29]],[[4,33,40],[8,37,44]],[[5,25,29],[11,25,29]],[[3,23,27],[8,33,37],[10,16,20]],[[7,38,40],[10,44,46],[15,34,36]],[[7,48,48],[12,63,63],[16,39,39]]]\n\ndef height(tick, speed, gravity, delay):\n    steps = max(0, tick - delay)\n    return max(0, speed * steps - gravity * steps * (steps - 1) // 2)\n\ndef score(level, speed, gravity, delay):\n    if not 1 <= level <= len(GATES):\n        raise ValueError(\"Choose a course from 1 to 6.\")\n    if speed not in range(6, 17) or gravity not in range(1, 4) or delay not in range(5):\n        raise ValueError(\"Set speed 6-16, gravity 1-3 and delay 0-4.\")\n    rows = []\n    for tick, low, high in GATES[level-1]:\n        y = height(tick, speed, gravity, delay)\n        status = \"below\" if y < low else \"above\" if y > high else \"clear\"\n        rows.append((tick, low, high, y, status))\n    return rows\n\ndef run():\n    solved = set()\n    print(\"SKYLINE RELAY | Match the height of every gate.\")\n    print(\"Your lift starts at speed, then drops by gravity each step.\")\n    print(\"After launch, the first step adds the full speed.\")\n    while len(solved) < len(GATES):\n        print(\"Cleared:\", sorted(solved), \"| Gates are [tick, minimum, maximum].\")\n        current = next(n for n in range(1, 7) if n not in solved)\n        print(\"Course\", current, GATES[current-1])\n        command = input(\"Speed (6-16), gravity (1-3), delay (0-4), e.g. 7 2 0. Q quits: \")\n        if command.lower().strip() == \"q\":\n            return\n        try:\n            speed, gravity, delay = map(int, command.split())\n            rows = score(current, speed, gravity, delay)\n        except ValueError as error:\n            print(\"Try again.\", error)\n            continue\n        for tick, low, high, y, status in rows:\n            print(f\"Step {tick:2} | target {low}-{high} | height {y} | {status}\")\n        if all(row[-1] == \"clear\" for row in rows):\n            print(\"Course clear!\")\n            solved.add(current)\n        else:\n            print(\"Use the first miss to choose a different launch.\")\n    print(\"City link restored. Remix the GATES table and test your new course.\")\n\nif __name__ == \"__main__\":\n    run()\n",pixel="Skyline Relay · PixelPAD 2D companion\nUse a new private project. Add a small original sprite to a class named Courier.\nPut exactly one Courier in the room. Use the Start and Loop tabs of that object.\nOpen the output console. Choose the course and adjust speed, gravity and delay in Start.\nPress the up arrow to run each attempt. Keep a note of the first failed gate.\nPressing up again restarts the same trial. Re-run the project after changing Start.\nThe screen positions are scaled for display. Gate checks use the model units.\nThis is a source recipe. Test it in PixelPAD before teaching.\n\n--- START ---\nself.course = 1\nself.speed = 7\nself.gravity = 2\nself.delay = 0\nself.gates = [[[3,20,29]],[[4,33,40],[8,37,44]],[[5,25,29],[11,25,29]],[[3,23,27],[8,33,37],[10,16,20]],[[7,38,40],[10,44,46],[15,34,36]],[[7,48,48],[12,63,63],[16,39,39]]]\nself.x = -160\nself.y = -70\nself.frame = 0\nself.running = False\nself.clear = 0\nprint(self.gates[self.course - 1])\n\n--- LOOP ---\nif key_was_pressed(\"arrowUp\"):\n    self.running = True\n    self.frame = 0\n    self.clear = 0\n\nif self.running:\n    if self.frame % 8 == 0:\n        tick = self.frame // 8\n        steps = max(0, tick - self.delay)\n        height = max(0, self.speed * steps - self.gravity * steps * (steps - 1) // 2)\n        self.x = -160 + 18 * tick\n        self.y = -70 + 2 * height\n        for gate in self.gates[self.course - 1]:\n            if gate[0] == tick:\n                if gate[1] <= height and height <= gate[2]:\n                    self.clear = self.clear + 1\n                    print(\"Gate cleared\", tick, height)\n                else:\n                    print(\"Missed at step\", tick, \"height\", height)\n        if tick == 17:\n            self.running = False\n            print(\"Gates cleared\", self.clear, \"of\", len(self.gates[self.course - 1]))\n    self.frame = self.frame + 1\n\n--- END ---\nRemix. Add an original gate marker at x = -160 + 18 * tick.\nFor a companion challenge, add a second route that uses a different gravity.\nEditor references\nhttps://pixelpad.io/docs/?c=start-loop\nhttps://pixelpad.io/docs/?c=input\n";

  const focus=['Variables','Loops','Conditionals','Functions','Regression tests','Optimization'];
  const target=[
    'Predict a height after three ticks. Change one number and test it.',
    'A loop repeats the same motion. Match both the early and late gate.',
    'Delay the launch. Use a condition so the courier stays at ground level before takeoff.',
    'Separate your height function from the rule that checks all three gates.',
    'Record the result at each gate. Changing the last gate must not break the first two.',
    'All three heights must be exact. Find a pattern, or write loops to test the 165 possible combinations.'
  ];
  const height=(t,v,g,d)=>{const steps=Math.max(0,t-d);return Math.max(0,v*steps-g*steps*(steps-1)/2)};
  const run=(i,v,g,d)=>gates[i].map(([t,lo,hi])=>{const y=height(t,v,g,d);return [t,lo,hi,y,y<lo?'below':y>hi?'above':'clear']});
  const markup=()=>`<section class="wk sk"><div class="wk-head"><div><small>Python lab / PixelPAD companion</small><h1>Skyline Relay</h1><p>Fly a courier across six rooftop routes. Set a launch, pass through the gold gates and take the Python game home.</p></div><a href="/camps?theme=games">Explore game camps ↗</a></div>
    <nav class="ap-editor-links" aria-label="Open this course in Code Studio"><span>Edit this flight</span><a data-open-py href="/studio?mode=python">Python IDE ↗</a><a data-open-pixel href="/studio?mode=pixelpad">PixelPAD practice ↗</a></nav>
    <div class="wk-tabs">${focus.map((n,i)=>`<button data-course="${i}">${i+1} · ${n}</button>`).join('')}</div>
    <div class="sk-board"><div><div class="sk-window"><canvas width="1300" height="720" aria-label="Simulation of your launch path. Gate heights and results appear below."></canvas></div>
    <div class="sk-report"></div><div class="sk-log" role="status"></div></div>
    <div class="sk-tune"><small class="sk-count"></small><h2></h2><p class="sk-goal"></p>
    ${[['speed',6,16,7],['gravity',1,3,2],['delay',0,4,0]].map(([id,min,max,val])=>`<label><code>${id} = <output>${val}</output></code><input aria-label="${id}" type="range" step="1" data-control="${id}" min="${min}" max="${max}" value="${val}"></label>`).join('')}
    <div class="sk-actions"><button data-run>Launch ▶</button><button data-reset>Reset</button><button data-next hidden>Next →</button></div></div></div>
    <div class="wk-board"><article><small>From play to Python</small><h2>Change the flight rule.</h2>
       <p>You rise by the launch speed on the first tick. Each later tick adds less lift, until you fall. A delay keeps the courier on the roof before takeoff.</p>
       <div class="wk-sheet"><div>Flight model</div><pre class="sk-code"></pre></div>
       <p class="wk-muted">The sliders use a simulation. Open Python IDE above to run your settings as Python or download the standalone game. Try <code>python3 skyline_relay.py</code>.</p>
       <button data-py>Get the Python game ↓</button>
    </article><aside><small>PixelPAD 2D</small><h2>Bring your own character.</h2><p>Create a Courier object with an original sprite. Put the setup code in Start and the motion in Loop. Use the up arrow to launch. Read the gate results in the console.</p>
       <button data-pixel>Get Start + Loop code ↓</button><p class="wk-muted">The recipe needs a PixelPAD project. Test it in the editor before sharing.</p><a href="https://pixelpad.io/docs/?c=start-loop" target="_blank" rel="noopener noreferrer">PixelPAD guide ↗</a>
       <h3>Advanced challenge</h3><p>Find every solution to course six, then prove why no other setting works. Write a test for a gate exactly on its boundary.</p>
       <a href="/internship-lab?case=retry">Try a Python bug report →</a></aside></div>
     <div class="wk-session"><div><small>Live camp · Python Game Lab</small><h2>Make your own game.</h2><p>Three sessions on Google Meet · ${campSeason.hours} · ${campSeason.amount()} per learner</p></div><div><a href="${campSeason.link('python',campSeason.featured()?.id)}">Request Your Camp Spot ↗</a><a href="/camps">See all dates →</a></div></div></section>`;
  function mount(root){
    const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
    const cn=q('canvas'),ctx=cn.getContext('2d'),knobs=all('[data-control]'),solved=new Set(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i=0,frame=0,values;
    const restore=apertureProjects.flight(new URLSearchParams(location.search));
    const key='aperture-skyline-cleared-v1';
    const cleared={};
    // A return visit restores only routes with still-reproducible passing inputs.
    try{
      const previous=JSON.parse(sessionStorage.getItem(key)||'{}');
      for(let n=0;n<gates.length;n++){
        const v=previous[n];if(!Array.isArray(v)||v.length!==3)continue;
        const valid=apertureProjects.flight(new URLSearchParams({course:n+1,speed:v[0],gravity:v[1],delay:v[2]}));
        if(valid&&run(n,...valid.slice(1)).every(row=>row[4]==='clear')){solved.add(n);cleared[n]=valid.slice(1)}
      }
    }catch{}
    const x=t=>48+t*70,y=h=>635-h*7;
    function paint(time,rows=null){
      const g=ctx,grad=g.createLinearGradient(0,0,0,720);grad.addColorStop(0,'#070f2b');grad.addColorStop(.63,'#363775');grad.addColorStop(1,'#f19270');g.fillStyle=grad;g.fillRect(0,0,1300,720);
      for(let s=0;s<99;s++){g.fillStyle='#defaffaf';g.fillRect(s*737%1300,s*3127%376,1+s%3,1+s%3)}
      const sunset=g.createRadialGradient(1060,180,4,1060,180,178);sunset.addColorStop(0,'#fff0af');sunset.addColorStop(.56,'#ffbc6c');sunset.addColorStop(.57,'#ffae6566');sunset.addColorStop(1,'#fd966300');g.fillStyle=sunset;g.fillRect(876,0,380,365);
      for(let layer=0;layer<3;layer++)for(let n=0;n<20;n++){
        const top=290+layer*100+((n+4)*1291+layer*113)%209;
        g.fillStyle=['#6761a8','#323965','#131f43'][layer];const left=n*74-layer*12;g.fillRect(left,top,70,720-top);
        for(let m=0;m<24;m++){g.fillStyle=(m+n)%4?'#82acde49':'#ffdaa7ad';g.fillRect(left+6+(m%4)*15,top+12+Math.floor(m/4)*19,9,6)}
      }
      g.fillStyle='#0a192f';g.fillRect(0,635,1300,85);
      g.fillStyle='#bbe6ed';g.font='600 27px monospace';g.fillText('ROUTE 0'+(i+1),34,50);
      for(let t=0;t<=17;t++){g.fillStyle='#f1f7ff96';g.fillRect(x(t),630,2,19);g.fillText(t,x(t)-10,691)}
      for(const [t,lo,hi] of gates[i]){
        const hit=rows?.find(r=>r[0]===t),color=hit?(hit[4]==='clear'?'#93ffcb':'#ff9799'):'#ffdb84';
        g.fillStyle=color;g.globalAlpha=.21;g.fillRect(x(t)-12,y(hi)-11,24,y(lo)-y(hi)+22);g.globalAlpha=1;
        g.fillRect(x(t)-27,y(hi)-12,54,6);g.fillRect(x(t)-27,y(lo)+6,54,6);
        g.font='bold 30px monospace';g.fillStyle='#10162fcf';g.fillRect(x(t)-57,y(hi)-61,114,41);g.fillStyle=color;g.textAlign='center';g.fillText(lo===hi?lo:lo+'–'+hi,x(t),y(hi)-30);g.textAlign='left'
      }
      const pos=t=>{const a=Math.floor(t),f=t-a;return Math.max(28,y((1-f)*height(a,...values)+f*height(a+1,...values)))};
      if(time>0){
        g.beginPath();g.lineWidth=6;g.strokeStyle='#a6eeff';g.moveTo(x(0),y(0));for(let t=0;t<=time;t+=.1)g.lineTo(x(t),pos(t));g.stroke()
      }
      g.save();g.translate(x(time),pos(time)-2);g.fillStyle='#f8c060';g.beginPath();g.roundRect(-29,-19,58,32,12);g.fill();g.fillStyle='#083454';g.fillRect(-8,-12,27,16);g.fillStyle='#7df7e8';g.fillRect(0,-10,16,6);g.fillRect(-46,-11,17,9);g.fillStyle='#f7f6ff';g.fillRect(-31,-24,54,5);g.restore()
    }
    function show(rows){
      const header=`<div><b>Tick</b><b>Target height</b><b>Your height</b></div>`;
      q('.sk-report').innerHTML=header+gates[i].map(([t,l,h],j)=>`<div><span>${t}</span><span>${l===h?l:l+'–'+h}</span><span>${rows?rows[j][3]+' · '+rows[j][4]:'—'}</span></div>`).join('')
    }
    function reset(defaults=false){
      cancelAnimationFrame(frame);
      if(defaults)knobs.forEach(k=>k.value=k.defaultValue);
      values=knobs.map(k=>+k.value);knobs.forEach(k=>k.parentElement.querySelector('output').textContent=k.value);
      const params='&course='+(i+1)+'&speed='+values[0]+'&gravity='+values[1]+'&delay='+values[2];
      q('[data-open-py]').href='/studio?mode=python&project=flight'+params;
      q('[data-open-pixel]').href='/studio?mode=pixelpad&project=courier'+params;
      q('[data-next]').hidden=true;q('[data-run]').disabled=false;
      q('.sk-count').textContent='Course '+(i+1)+' of 6 · '+solved.size+' cleared';
      q('.sk-tune h2').textContent=focus[i];q('.sk-goal').textContent=target[i];all('[data-course]').forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
      q('.sk-code').textContent=knobs.map(k=>k.dataset.control+' = '+k.value).join('\n')+'\n\ny = 0\nfor tick in range(1, 18):\n    if tick > delay:\n        y = max(0, y + speed)\n        speed -= gravity\n    print(tick, y)';
      q('.sk-log').textContent='Set the flight variables, then launch.';paint(0);show()
    }
    q('[data-run]').onclick=()=>{
      const rows=run(i,...values),failed=rows.find(r=>r[4]!=='clear'),start=performance.now();
      q('[data-run]').disabled=true;q('[data-next]').hidden=true;q('.sk-log').textContent='In flight…';
      function draw(now){
        const t=reduced?17:Math.min(17,Math.max(0,(now-start)/110));
        paint(t,t===17?rows:null);
        if(t<17){frame=requestAnimationFrame(draw);return}
        show(rows);q('[data-run]').disabled=false;
        if(i===0)window.aperturePassport?.record('python','flight',!failed);
        if(failed)q('.sk-log').textContent='At tick '+failed[0]+' you were '+failed[4]+' the gate. Change one variable and compare.';
        else{
          cleared[i]=values.slice();
          try{sessionStorage.setItem(key,JSON.stringify(cleared))}catch{}
          solved.add(i);q('.sk-count').textContent='Course '+(i+1)+' of 6 · '+solved.size+' cleared';
          q('.sk-log').textContent=solved.size===6?'All six routes cleared. Now try the Python version.':'Route clear. Try another course.';
          q('[data-next]').hidden=solved.size===6
        }
      }
      frame=requestAnimationFrame(draw)
    };
    const save=(name,text)=>{const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));root.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)};
    q('[data-py]').onclick=()=>save('skyline_relay.py',python);
    q('[data-pixel]').onclick=()=>save('pixelpad-courier.txt',pixel);
    q('[data-next]').onclick=()=>{i=gates.findIndex((_,n)=>!solved.has(n));reset(true)};
    all('[data-course]').forEach((b,j)=>b.onclick=()=>{i=j;reset(true)});
    q('[data-reset]').onclick=()=>reset(true);knobs.forEach(k=>k.oninput=()=>reset());
    if(restore){i=restore[0]-1;knobs.forEach((k,n)=>k.value=restore[n+1]);reset()}
    else reset(true);
    return ()=>cancelAnimationFrame(frame)
  }
  return {markup,mount,run,height,gates,python,pixel}
})();
var  practiceDesk=(()=>{
  const examples=[
 [
  "retry",
  "Software engineering",
  "The retry that doubled a booking",
  "An enrollment service sometimes delivers the same confirmation twice. Operations wants an accurate count before the afternoon report.",
  "45 min",
  "starter.py",
  "events = [\n    (\"u01\", \"booked\"), (\"u02\", \"booked\"),\n    (\"u01\", \"booked\"), (\"u02\", \"void\"),\n    (\"u03\", \"booked\"), (\"u02\", \"void\")\n]\n\ndef active_count(events):\n    # Reported bug. A repeated event changes the total.\n    total = 0\n    for booking, state in events:\n        if state == \"booked\":\n            total += 1\n    return total\n\nif __name__ == \"__main__\":\n    print(active_count(events))",
  "How many active bookings remain after the ordered events? Every event describes the current state of one booking ID.",
  "active IDs",
  "Change the Python function. Include tests for a repeat, a void, a rebooking, an empty list and two customers with similar IDs. Write a five-line review note about memory use.",
  "Now a delayed booked event arrives after a void. What information do you need to avoid reviving a canceled booking?",
  "A set can remember an ID, but it cannot prove which event is newer. What would you change at the source?",
  0
 ],
 [
  "funnel",
  "Data analytics",
  "Did the new checkout improve conversion?",
  "Marketing reports five successful checkouts. Finance sees fewer paid customers. Reconcile the two counts before recommending a launch.",
  "50 min",
  "events.csv",
  "visitor,event,source\nA,view,mobile\nB,view,mobile\nA,paid,mobile\nA,paid,mobile\nC,view,web\nD,view,web\nD,paid,web\nE,paid,web\nF,view,mobile\nF,paid,mobile\nG,view,web",
  "What percentage of distinct visitors with a view also have a payment? Count each viewer once. Exclude payments with no matching view.",
  "%",
  "Write SQL or Python to reconcile the totals. Show each channel’s numerator and denominator. Attach a chart and define the conversion window you would request before comparing weeks.",
  "The same visitor can switch devices. Describe an identity rule and how it could bias the result.",
  "Which result can you defend from this file, and which causal claim needs another experiment?",
  1
 ],
 [
  "quality",
  "Machine learning",
  "A model that misses urgent requests",
  "A support queue uses a score to flag urgent cases. Every missed urgent case costs five points and every false alarm costs one. Decide whether the threshold should change.",
  "60 min",
  "holdout.csv",
  "id,score,urgent\nA,0.94,1\nB,0.87,0\nC,0.78,1\nD,0.68,0\nE,0.63,1\nF,0.51,0\nG,0.32,1\nH,0.15,0",
  "Flag a case when its score is at least 0.70. What is the total weighted cost?",
  "cost points",
  "Build a confusion matrix for 0.70 and 0.60. Show false positives, false negatives, recall and cost. Propose an evaluation on fresh data before changing production.",
  "The team can check only four cases per shift. Compare taking the four highest scores with fixed thresholds.",
  "Why could a threshold tuned on these eight cases perform poorly next week?",
  1
 ],
 [
  "release",
  "Program management",
  "The demo date cannot move",
  "A product team has two people, eight working days and a demo at the end of day eight. Decide which work can overlap without skipping review.",
  "40 min",
  "release.csv",
  "task,duration_days,depends_on\nbrief,1,-\ndesign,2,brief\ndata,3,brief\nbuild,2,design+data\ntest,1,build\ndemo,1,test",
  "Each task needs one worker. Tasks start the day after their dependencies finish. What is the earliest demo completion day?",
  "day",
  "Draw a two-person plan. Name the critical path and owner of each handoff. Draft an update with a release decision, a risk and a fallback.",
  "Data arrives two days late. Compare a smaller validated dataset with moving the date. Keep a complete test in both plans.",
  "What evidence would justify accepting the smaller scope? Who makes the final call?",
  2
 ],
 [
  "latency",
  "Reliability engineering",
  "The average hides a slowdown",
  "A release looks healthy on average, but the slowest requests now delay the dashboard. The service objective is a 95th percentile below 500 ms.",
  "55 min",
  "requests.csv",
  "request,duration_ms\nA,112\nB,107\nC,99\nD,221\nE,1300\nF,120\nG,106\nH,180\nI,130\nJ,115\nK,520\nL,100\nM,105\nN,143\nO,155\nP,155\nQ,230\nR,263\nS,157\nT,108",
  "Use nearest rank. Sort the durations, then take the item at position ceil(0.95 × count), counting from one. What is p95?",
  "ms",
  "Write a small program that reports count, median, p95, maximum and the IDs that missed the objective. Add a rollback rule and a chart showing why the mean is insufficient.",
  "A retry appears as a second request. Explain the difference between per-attempt and user-perceived latency.",
  "What would you log to isolate the delay without collecting personal information?",
  3
 ],
 [
  "capacity",
  "Product operations",
  "An impossible support backlog",
  "There are 120 open tickets. Every day 32 arrive and three reviewers can close 14 each. Leadership wants the queue below 50 in five working days.",
  "40 min",
  "queue.csv",
  "metric,value\nopening_backlog,120\ndaily_arrivals,32\nreviewers,3\ndaily_closures_per_reviewer,14\ntarget_day,5\nexclusive_target,50",
  "Assume arrivals are handled on the same day. With no staffing changes, how many tickets are open at the end of day five?",
  "tickets",
  "Model the baseline and two alternatives. Calculate the smallest extra daily capacity needed, set an escalation trigger and draft a one-paragraph decision memo.",
  "One reviewer is unavailable on day three. Keep quality checks and recalculate the gap.",
  "How would you know whether faster closure simply created more reopens?",
  2
 ],
 [
  "activities",
  "Activities list",
  "Who did what?",
  "A team ran a community coding night. An applicant needs a concise account of their own work without taking credit for the whole team.",
  "25 min",
  "roles.csv",
  "activity,team_total,personal_contribution\nworkshops,8,3\nregistrations,96,unknown\nlesson_drafts,10,4\nfeedback_forms,30,12",
  "What share of the workshops did the applicant personally lead?",
  "%",
  "Write a 150-character practice entry using one action, its scope and evidence. Keep total registration separate from personal impact.",
  "A teammate co-led two sessions. Adjust the wording so it credits the collaboration.",
  "How would you substantiate this account if an interviewer asked?",
  -1
 ],
 [
  "portfolio",
  "Engineering portfolio",
  "When the prototype fails in public",
  "A delivery robot completed 7 of 10 trials before calibration and 9 of 10 afterward. Two afternoon runs occurred in different lighting.",
  "35 min",
  "trials.csv",
  "version,successes,trials\nbefore,7,10\nafter,9,10",
  "How many percentage points did the observed success rate increase?",
  "percentage points",
  "Make a one-page portfolio case. Include a diagram, the failed run and what changed. Propose a controlled retest.",
  "The reviewer asks whether lighting rather than code explains the improvement.",
  "What can you claim confidently and what still needs testing?",
  -1
 ],
 [
  "program",
  "College research",
  "Two studios, one semester",
  "A student has six hours per week for one project and wants to learn both design and data visualization. These are fictional programs.",
  "30 min",
  "studios.csv",
  "studio,studio_hours,independent_hours,prerequisite\nA,4,3,none\nB,3,2,portfolio\nC,2,4,none",
  "How many studios fit the time limit if the applicant already has a portfolio?",
  "studios",
  "Pick two real program pages from the directory. Compare current offerings, requirements and project access. Save the official source, date and a specific question for each.",
  "The portfolio is unavailable. Recheck which of the example choices can still work.",
  "Which program feature connects to a project you have already begun?",
  -1
 ],
 [
  "interview",
  "Interview practice",
  "A project changed after feedback",
  "A student shortened a public form after watching volunteers struggle. The second group used the revised version.",
  "25 min",
  "testing.csv",
  "version,completed,participants\nfirst,4,10\nsecond,9,12",
  "What was the completion rate in the second test?",
  "%",
  "Record a private 60-second rehearsal or write notes. Identify the original problem, your contribution, the evidence and a limitation. Use your own real experience for applications.",
  "The second group used different devices. Explain why you would repeat the test.",
  "What decision would you make differently if you had one extra week?",
  -1
 ]
];
  const sources=["https://stripe.com/careers/listing/software-engineer-intern-summer/8128745","https://www.amazon.jobs/en/jobs/10592140/amazon-intern-program-2027-data-analytics","https://www.amazon.jobs/en/jobs/10575248/program-manager-intern-summer-2027","https://www.amazon.jobs/en/jobs/10513277/software-development-engineer-intern-may-2027-2-month-amazon-university-talent-acquisition"];

  const capabilities=['Stripe engineering internship','Amazon data and analytics internship','Amazon program management internship','Amazon software engineering internship'];
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const save=(file,s)=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s+'\n'],{type:'text/plain;charset=utf-8'}));a.download=file;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
  };
  const results={
    retry:src=>{
      const m=new Map(Array.from(src.matchAll(/\("([^"]+)", "([^"]+)"\)/g),r=>[r[1],r[2]]));
      return [...m.values()].filter(x=>x==='booked').length
    },
    funnel:(_,r)=>{
      const views=new Set(r.filter(a=>a[1]==='view').map(a=>a[0]));
      return 100*new Set(r.filter(a=>a[1]==='paid'&&views.has(a[0])).map(a=>a[0])).size/views.size
    },
    quality:(_,r)=>r.reduce((s,[,v,urgent])=>s+(+v>=.7?(+urgent?0:1):5*(+urgent)),0),
    release:(_,r)=>{
      const finish=new Map([['-',0]]);
      for(const [id,d,dep] of r)finish.set(id,+d+Math.max(...dep.split('+').map(k=>finish.get(k))));
      return finish.get('demo')
    },
    latency:(_,r)=>r.map(a=>+a[1]).sort((a,b)=>a-b)[Math.ceil(.95*r.length)-1],
    capacity:(_,r)=>+r[0][1]+(+r[1][1]-r[2][1]*r[3][1])*r[4][1],
    activities:(_,r)=>100*r[0][2]/r[0][1],
    portfolio:(_,r)=>100*(r[1][1]/r[1][2]-r[0][1]/r[0][2]),
    program:(_,r)=>r.filter(a=>+a[1]+Number(a[2])<=6).length,
    interview:(_,r)=>100*r[1][1]/r[1][2]
  };
  const cues={retry:'Trace each ID separately. Repeating an event may leave the state unchanged.',funnel:'Start from unique viewers. Count the overlap with distinct paid IDs.',quality:'Count false alarms separately from missed urgent cases. The two errors carry different weights.',release:'A task with two predecessors waits for the slower one. Use both people where possible.',latency:'Preserve both copies of 155. Round the rank up before choosing the value.',capacity:'Subtract daily closures from arrivals, then apply the net change to the initial queue.',activities:'Divide your workshops by all workshops, then multiply by 100.',portfolio:'Subtract the earlier percentage from the later percentage.',program:'Add the two time columns for each studio and include exact fits.',interview:'Use the second group only. Divide completions by participants.'};
  // Each variation derives its result from the starter rows and a second brief.
  // The two methods ask different questions about the same decision.
  function alternative(label,method,question,unit,result,hint,reason){
    return {label,method,question,unit,result,hint,reason}
  }
  const percent=(part,total)=>100*part/total;
  const changes={
    retry(starter){
      const versions=new Map();
      for(const [,key,state] of starter.matchAll(/\("([^"]+)", "([^"]+)"\)/g))versions.set(key,{rev:3,state});
      const late=[['u02',2,'booked'],['u04',1,'booked'],['u04',1,'booked']];
      let stale=0;
      for(const [key,rev,state] of late){
        const prior=versions.get(key);
        if(!prior||rev>prior.rev)versions.set(key,{rev,state});
        else if(rev<prior.rev)stale++;
      }
      const active=[...versions.values()].filter(v=>v.state==='booked').length;
      return {
        evidence:"The last event for each ID decides it. u01 and u03 are booked. u02 ends with a void.",
        bridge:'Pick one event in your project. What would break if the same event arrived twice?',
        twist:'Treat the last state of each original ID as revision 3. Three confirmations arrive, in order. One is u02 at revision 2. The other two are u04 at revision 1.',
        options:[
          alternative('Latest state','Keep only the highest revision for each ID. This makes the live count cheap to read.',
            'After these three confirmations, how many IDs are active?','IDs',active,
            'An earlier revision cannot undo a later void. Add a new ID only once.',
            'The void for u02 stands. Only the first u04 event adds a booking.'),
          alternative('Event audit','Retain the full history. Label each event as new, late or an exact repeat.',
            'How many incoming confirmations are strictly older than the revision already held for that ID?','late events',stale,
            'Compare revision numbers within each ID. Equal revisions are repeats.',
            'The u02 event is older. The second u04 has the same revision as the first.')
        ],
        review:'The Python starter checks two examples. Record your own test evidence for the five cases below.',
        items:['A repeat leaves the count unchanged.','A void removes an active booking.','A new booking after a void restores the ID.','Empty input returns zero.','Two similar IDs stay separate.','My note explains how memory grows.']
      }
    },
    funnel(_,rows){
      const viewers=new Map(),payers=new Set();
      for(const [id,event,channel] of rows){
        const customer=id==='D'?'A':id;
        if(event==='view'&&!viewers.has(customer))viewers.set(customer,channel);
        if(event==='paid')payers.add(customer);
      }
      const converted=[...payers].filter(id=>viewers.has(id));
      return {
        evidence:"A, D and F paid among six viewers. The extra payment from A is a repeat and E has no recorded view.",
        bridge:'Choose a milestone in your project. How would you distinguish repeat attempts from different people?',
        twist:'A and D belong to the same customer. Every other ID is distinct. Read the rows from top to bottom and keep excluding payments without a view.',
        options:[
          alternative('Merge identities','Group the rows by customer before counting viewers and buyers.',
            'What percentage of the remaining distinct viewers paid?','%',percent(converted.length,viewers.size),
            'Merge both payments and views. The number of people changes on both sides of the fraction.',
            'Two paying customers remain among five viewers. This estimate depends on the identity match.'),
          alternative('First channel','Credit a payment to the device that recorded the customer’s first view.',
            'How many distinct paying customers now count toward mobile?','buyers',converted.filter(k=>viewers.get(k)==='mobile').length,
            'Read the first view for the combined A and D account. Count a customer only once.',
            'The shared account first appeared on mobile. F also started there. E still lacks a view.')
        ],
        items:['I reconciled duplicate and unmatched payments.','My chart labels each channel’s buyers and viewers.','I defined the observation window and one possible source of bias.']
      }
    },
    quality(_,rows){
      const ranked=[...rows].sort((a,b)=>Number(b[1])-Number(a[1]));
      const tally=selected=>rows.reduce((cost,row)=>cost+(selected.includes(row)?(row[2]==='0'?1:0):(row[2]==='1'?5:0)),0);
      return {
        evidence:"B costs one point as a false alarm. The missed urgent cases E and G cost five each.",
        bridge:'Name one false alarm and one missed signal in your project. Would you value those mistakes equally?',
        twist:'Only four review slots remain. An urgent case outside the review list costs 5 points. An unnecessary review costs 1. Correct decisions cost zero.',
        options:[
          alternative('Rank by score','Take the four highest scores, even if the fourth falls below the old threshold.',
            'What is the total cost of reviewing exactly the top four?','points',tally(ranked.slice(0,4)),
            'Sort by score. Count unneeded reviews in the top four and urgent requests outside them.',
            'B and D cost one point each. Missed cases E and G cost five each.'),
          alternative('Raise the cutoff','Review only scores of 0.80 or above. Leave unused slots empty.',
            'How much does this stricter rule cost?','points',tally(ranked.filter(row=>Number(row[1])>=.8)),
            'Check how many of the urgent cases fall below 0.80. Each one costs five.',
            'Only A and B get reviewed. B is a false alarm, and C, E and G go unseen.')
        ],
        items:['I counted both kinds of error at each threshold.','I compared recall and cost against reviewer capacity.','I named fresh data to test before changing the rule.']
      }
    },
    release(_,rows){
      const day=delta=>results.release('',rows.map(([task,duration,parents])=>[task,+duration+(task==='data'?delta:0),parents]));
      return {
        evidence:"Design and data can overlap. Data finishes on day 4, so the build takes days 5 and 6. Testing and the demo take the last two days.",
        bridge:'Identify one handoff in your project. Which deadline could move if the handoff slipped?',
        twist:'Full data preparation takes two extra days. A smaller validated sample could instead be ready after two days of data work. Both options need the original design, build, test and demo.',
        options:[
          alternative('Keep full scope','Let design and data run together. Delay the build until both inputs are ready.',
            'If the team waits for the full dataset, on which day does the demo finish?','day',day(2),
            'Start data after the brief. Give it five days, then schedule the build, test and demo.',
            'Data finishes on day 6. The build takes days 7 and 8, testing day 9 and the demo day 10.'),
          alternative('Narrow the scope','Use the validated sample for the demo and record the limits of the smaller release.',
            'With two days of data work, on which day can the demo finish?','day',day(2-Number(rows.find(row=>row[0]==='data')[1])),
            'Design and data start together after the brief and each takes two days. Wait for both.',
            'Both inputs are ready on day 3. Build on days 4 and 5, test on day 6 and demo on day 7.')
        ],
        items:['I mapped dependencies and the critical path.','I assigned each handoff to one of the two people.','My recommendation names a decision owner, a test and a fallback.']
      }
    },
    latency(_,rows){
      const visits=rows.filter(([key])=>!['E','K'].includes(key));
      const times=Object.fromEntries(rows);
      visits.push(['combined',+times.E+80+Number(times.K)]);
      return {
        evidence:"The 19th of 20 sorted requests is K at 520 ms. Only E took longer. The service misses its target.",
        bridge:'Choose one retry in your project. How long did the person using it actually wait?',
        twist:'E and K are consecutive attempts by one visitor, with an 80 ms delay between them. Every other request is a separate visit. Count the delay in the combined visit.',
        options:[
          alternative('Measure the tail','Replace the two attempts with their combined duration, then apply nearest rank to the visits.',
            'What is the new 95th percentile across visits?','ms',results.latency('',visits),
            'The sample loses one row. Round the new rank up, and include both attempts plus the delay.',
            'The new rank is 19 out of 19. The combined visit lasted 1,300 + 80 + 520 ms.'),
          alternative('Count good visits','Test every complete visit against the original service objective.',
            'How many visits took strictly less than 500 ms?','visits',visits.filter(v=>Number(v[1])<500).length,
            'Treat E and K as one long visit. Check each other row against the time limit.',
            'One of the 19 visits exceeds the limit. The retry joins the earlier request in that same visit.')
        ],
        items:['I reported the median, tail, maximum and sample size.','My chart distinguishes attempts from full visits.','I specified a rollback trigger and the minimum data to diagnose it.']
      }
    },
    capacity(_,rows){
      const {daily_closures_per_reviewer:rate,target_day:days,exclusive_target:limit}=Object.fromEntries(rows);
      const revised=results.capacity('',rows)+Number(rate);
      const extra=Math.max(0,revised-(Number(limit)-1));
      return {
        evidence:"The team closes 42 tickets while 32 arrive each day. After five days, 50 fewer tickets are open.",
        bridge:'Think of a teammate who owned an important step. How could you cover that work for one day?',
        twist:'The team learns on the morning of day 3 that one reviewer will miss that day. Maintain the same review standards and aim for fewer than 50 open tickets.',
        options:[
          alternative('Forecast the gap','Keep the existing schedule. Account for the missed shift before promising a date.',
            'How many tickets remain after day 5 with no extra coverage?','tickets',revised,
            'The lost shift removes one reviewer’s normal output for one day.',
            'The missed shift adds 14 open tickets to the original five-day forecast.'),
          alternative('Arrange coverage','Add an equal whole number of extra closures each day on days 3, 4 and 5.',
            'What is the smallest extra daily capacity that reaches the target?','per day',Math.ceil(extra/(days-2)),
            'Aim for 49 or fewer open tickets. Divide the remaining gap across three days and round up.',
            'The missed shift leaves 84 tickets. The team needs at least 35 extra closures spread over three days.')
        ],
        items:['I compared the baseline with two alternatives.','My plan keeps reviews intact and includes an escalation trigger.','My memo names a way to track reopened tickets.']
      }
    },
    activities(_,rows){
      const [,total,led]=rows.find(row=>row[0]==='workshops');
      return {
        evidence:"The applicant led 3 of 8 workshops. That share says nothing about who recruited the 96 participants.",
        bridge:'Name what you personally made in the project. Which part did someone else help you finish?',
        twist:'Two of the applicant’s three workshops were co-led with a teammate. Those sessions are already in the team total.',
        options:[
          alternative('Name your role','Describe the sessions you led alone and credit your co-leader separately.',
            'How many workshops did the applicant lead independently?','workshops',led-2,
            'Subtract the two shared sessions from the applicant’s three.',
            'One session was independent. The other two deserve shared credit.'),
          alternative('Show team context','Use the whole event as the denominator and identify the work done together.',
            'What percentage of all team workshops did the applicant co-lead?','%',percent(2,+total),
            'Divide the two co-led workshops by the total number of workshops held.',
            'Two shared workshops out of eight make a quarter of the event.')
        ],
        items:['My entry uses a specific action and its scope.','I credited shared work separately.','Every number can be traced to a record.']
      }
    },
    portfolio(_,rows){
      const [before,after]=rows;
      const matched=percent(after[1]-2,after[2]-2);
      return {
        evidence:"The observed success rate rose from 70% to 90%. The two groups had ten trials each, so one run changes the rate by ten percentage points.",
        bridge:'Pick one test from your project and a condition you would keep constant on a second run.',
        twist:'The two differently lit runs both occurred after calibration, and both succeeded. Compare only trials under the original lighting.',
        options:[
          alternative('Check the retest','Remove the two changed-light runs from both the successful runs and all attempts.',
            'What success rate remains after calibration under matched lighting?','%',matched,
            'Remove two from each after count before dividing.',
            'Seven of eight attempts under the original lighting succeeded.'),
          alternative('Compare the change','Compare the matched after rate with the original before rate.',
            'How many percentage points did the observed rate increase under matched lighting?','points',matched-percent(+before[1],+before[2]),
            'Subtract the original rate from the matched after rate. Use percentage points.',
            'The matched rates are 70% before and 87.5% after. This small sample still leaves uncertainty.')
        ],
        items:['I included one failed run and what I changed.','I separated observed improvement from its possible causes.','My retest keeps the important conditions fixed.']
      }
    },
    program(_,rows){
      const fits=hours=>rows.filter(([,a,b,prereq])=>+a+Number(b)<=hours&&prereq==='none').length;
      return {
        evidence:"Studio A needs seven hours. B needs five hours and a portfolio. C needs six hours with no prerequisite.",
        bridge:'Use a skill you practiced in your project to decide which studio to investigate.',
        twist:'The portfolio is unavailable this term. Independent work counts toward the weekly limit. A studio fits only if both the time and entry requirements are met.',
        options:[
          alternative('Check eligibility','Screen for the prerequisite before comparing the two time columns.',
            'How many studios can the student still take at six hours per week?','studios',fits(6),
            'Remove any studio requiring a portfolio. An exact six-hour fit still counts.',
            'Studio C fits exactly. Studio A takes seven hours and studio B requires a portfolio.'),
          alternative('Protect study time','Reserve one hour of the original six for another class and apply the same entry rules.',
            'How many options still work within five hours a week?','studios',fits(5),
            'Check both conditions. A result of zero is possible.',
            'Only studio B fits the new time limit. Its portfolio requirement still applies.')
        ],
        items:['I checked the weekly commitment and entry requirements.','I recorded two official sources and the date I checked each.','I wrote a specific question for each program.']
      }
    },
    interview(_,rows){
      const [before,after]=rows,phone=percent(after[1]-4,after[2]-4);
      return {
        evidence:"Nine of twelve people finished the second form. To compare versions fairly, check whether the groups had similar conditions.",
        bridge:'Recall one suggestion that changed your project. How did you test the revision?',
        twist:'Everyone in the first group used a phone. In the second group, four people used laptops and all four finished. The other participants used phones.',
        options:[
          alternative('Compare devices','Separate the laptop results from the second group before reporting the phone outcome.',
            'What percentage of phone users finished the revised form?','%',phone,
            'Remove all four laptop completions and participants before dividing.',
            'Five of the eight phone users in the second group completed the form.'),
          alternative('Explain the gain','Compare the two phone groups and identify what the test still cannot establish.',
            'How many percentage points did completion rise among phone users?','points',phone-percent(+before[1],+before[2]),
            'Compare the original 4 of 10 with the revised phone-only result.',
            'The phone rates were 40% and 62.5%. Device matching still leaves different people in the two groups.')
        ],
        items:['I described my specific contribution.','I quoted both a count and a comparison group.','I stated one limitation and what I would test next.']
      }
    }
  };
  // Only a single exact match in the public camp catalog can become a link.
  function incomingCamp(){
    const values=new URLSearchParams(location.search).getAll('from');
    if(values.length!==1||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values[0]))return;
    if(typeof campSeason==='undefined'||!Array.isArray(campSeason.tracks))return;
    return campSeason.tracks.find(track=>track.image===values[0]);
  }
  function page(college=false){
    const heading=college?'Make your work specific.':'Your first day on the team.';
    const intro=college?'Practice with a fictional case. Check a claim, question the evidence and draft an answer in your own words.':
      'Choose a team. Check the starter file, test a new requirement and prepare a handoff.';
    return `<section class="wk">
      <div class="wk-head"><div><small>${college?'Application studio':'Internship studio'} / Independent practice</small><h1>${heading}</h1>
        <p>${intro}</p></div>
        <div class="wk-direct"><a data-paths href="/pathways">All learning paths →</a><a href="${college?'/college-prep':'/coaching'}">${college?'Explore colleges':'Explore companies'} ↗</a></div>
      </div>
      <div class="wk-tabs" role="group" aria-label="${college?'Application cases':'Team assignments'}">${examples.filter(e=>(e[12]<0)===college).map((row,i)=>`<button type="button" data-ticket="${row[0]}"><span>${String(i+1).padStart(2,'0')}</span> ${row[1]}</button>`).join('')}</div>
      <div id="wk-case"></div>
      <div class="wk-credit">${college?'The sample figures are fictional. Check requirements with each college.':'Aperture created these practice problems using fictional data. The linked job descriptions illustrate job skills. Employers did not supply these exercises or endorse them.'}</div>
    </section>`
  }

  function mount(root){
    const el=s=>root.querySelector(s),buttons=[...root.querySelectorAll('[data-ticket]')];
    const drafts=new Map(),camp=incomingCamp();
    const blank=()=>({value:'',valid:null});
    const statusName=s=>s.valid==null?'Unchecked':s.valid?'Passed':'Retry';
    const testing=(text,ok,title)=>title+' — '+(ok==null?'Unchecked':ok?'Passed':'Try again')+(text?' · '+text:'');
    function change(id,update=true){
      const row=examples.find(r=>r[0]===id);
      const [,role,name,request,mins,filename,starter,question,unit,task,challenge,follow,source]=row;
      const college=source<0,lines=starter.split('\n').slice(1).map(x=>x.split(','));
      const accept=results[id](starter,lines),scenario=changes[id](starter,lines);
      const pitchLabel=id==='activities'?'My entry in 150 characters':'My practice answer';
      const pitchLimit=id==='activities'?150:900;
      if(!drafts.has(id))drafts.set(id,{base:blank(),attempts:[blank(),blank()],path:0,ticks:new Set(),note:'',pitch:''});
      const draft=drafts.get(id),current=()=>draft.attempts[draft.path],option=()=>scenario.options[draft.path];
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ticket===id)));
      if(update){
        const u=new URL(location.href);u.searchParams.set('case',id);
        if(!camp)u.searchParams.delete('from');
        history.replaceState(history.state,'',u)
      }
      el('#wk-case').innerHTML=`
        ${camp?`<div class="wk-bridge"><a data-camp-bridge href="/camps?project=${esc(camp.image)}">← ${esc(camp.name)}</a><span>${esc(scenario.bridge)}</span></div>`:''}
        <div class="wk-board"><article>
          <div class="wk-context"><small>${role} · ${mins}</small><a data-concept href="${window.apertureStudy?.guide?.('advanced-'+id)||'/guides?project=advanced-'+id}">Explore the concept →</a></div>
          <h2>${name}</h2><p>${esc(request)}</p>
          ${id==='retry'?`<a class="wk-invite" href="/studio?mode=python&amp;project=retry" data-open-ticket="retry"><b>Debug this booking in Python</b><span>Open the starter and run both checks →</span></a>`:''}
          <div class="wk-sheet"><div><strong>${filename}</strong><button type="button" data-starter>Download ↓</button></div>
          <pre tabindex="0" aria-label="Starter file">${esc(starter)}</pre></div>
          <div class="wk-stage"><span>1</span><h3>Check the starting point</h3></div>
          <form class="wk-form"><label for="wk-result">${esc(question)}</label><div>
            <input id="wk-result" type="number" step="any" required inputmode="decimal" autocomplete="off" aria-describedby="wk-unit wk-first-output"><span id="wk-unit">${unit}</span><button type="submit">Check</button></div>
          </form>
          <output role="status" data-outcome id="wk-first-output" for="wk-result"></output>
          <details class="wk-hint"><summary>Need a hint?</summary><p>${cues[id]}</p></details>
          <div class="wk-stage"><span>2</span><h3>What changes?</h3></div>
          <p data-requirement>${esc(scenario.twist)}</p>
          <div class="wk-approaches" role="group" aria-label="Choose how to investigate">
          ${scenario.options.map((o,i)=>`<button type="button" data-approach="${i}" aria-pressed="false" aria-controls="wk-method">${esc(o.label)}</button>`).join('')}
          </div>
          <div id="wk-method">
            <p data-method></p>
            <form class="wk-variation"><label for="wk-retest" data-question></label><div>
              <input type="number" id="wk-retest" step="any" required inputmode="decimal" autocomplete="off" aria-describedby="wk-new-unit wk-recheck">
              <span id="wk-new-unit"></span><button type="submit">Test again</button>
            </div></form>
            <output id="wk-recheck" data-recheck for="wk-retest" role="status"></output>
          </div>
        </article>
        <aside>
          <small>${college?'Your application exercise':'What your lead needs'}</small>
          <h2>${college?'Draft your response':'Prepare a handoff'}</h2>
          <p>${task}</p>
          <div class="wk-proof">
            <h3>Number checks</h3>
            <div class="wk-verdict"><span>Starting point</span><strong data-verified="first"></strong></div>
            <div class="wk-verdict"><span data-choice></span><strong data-verified="second"></strong></div>
          </div>
          <div class="wk-stage"><span>3</span><h3>Review your evidence</h3></div>
          <p class="wk-muted">${scenario.review||'Check each item yourself. Only the two calculations above are tested automatically.'}</p>
          <fieldset class="wk-list">
            <legend data-progress aria-live="polite"></legend>
            ${scenario.items.map((item,i)=>`<label><input type="checkbox" data-evidence="${i}" autocomplete="off"><span>${esc(item)}</span></label>`).join('')}
          </fieldset>
          <details><summary>Change the constraints</summary><p>${challenge}</p></details>
          <h3>Interview follow-up</h3><p id="wk-follow">${follow}</p>
          <div class="wk-caption"><label for="wk-pitch">${pitchLabel}</label><span data-pitch-count></span></div>
          <textarea id="wk-pitch" maxlength="${pitchLimit}" rows="3" autocomplete="off" aria-describedby="wk-follow" placeholder="${id==='activities'?'I led… and co-led…':'What I did, what I learned, what I would change…'}"></textarea>
          <label for="wk-note">My result, evidence and next step</label>
          <textarea id="wk-note" rows="4" maxlength="3000" autocomplete="off" placeholder="Keep names, contacts and private records out of your practice notes."></textarea>
          <button type="button" data-summary>Save practice notes ↓</button>
          <p class="wk-muted">Notes stay in this tab until you leave. Save a copy to keep your checks and writing.</p>
          ${college?'<a href="/colleges">Check official college pages ↗</a>':`<a class="wk-source" href="${sources[source]}" target="_blank" rel="noopener noreferrer">Role reference · ${capabilities[source]} ↗</a>`}
        </aside></div>
        <div class="wk-session"><div><small>One-to-one on Google Meet</small><h2>Get feedback on your work.</h2><p>Bring your draft for a 60-minute review. Add 30 minutes for a mock interview and a second attempt.</p></div><div><a href="/book?minutes=60${college?'&amp;focus=college':''}">60 min · $250 ↗</a><a href="/book?minutes=90${college?'&amp;focus=college':''}">90 min · $300 ↗</a></div></div>`;

      const input=el('#wk-result'),out=el('[data-outcome]'),retest=el('#wk-retest'),after=el('[data-recheck]');
      const memo=el('#wk-note'),pitch=el('#wk-pitch'),modes=[...root.querySelectorAll('[data-approach]')];
      const ticks=[...root.querySelectorAll('[data-evidence]')];
      function verdict(which,record){
        const line=el(`[data-verified="${which}"]`);
        line.textContent=statusName(record);line.dataset.state=statusName(record).toLowerCase();
      }
      function feedback(field,box,record,right,wrong){
        if(record.valid==null){
          box.textContent='';delete box.dataset.valid;field.removeAttribute('aria-invalid');return
        }
        box.textContent=record.valid?right:wrong;
        box.dataset.valid=String(record.valid);
        field.setAttribute('aria-invalid',String(!record.valid));
      }
      function baseReview(){
        feedback(input,out,draft.base,'Your number checks out. '+scenario.evidence,'Try again. '+cues[id]);
        verdict('first',draft.base);
      }
      function reviewChange(){
        const value=current(),route=option();
        const message=Math.abs(Number(value.value)-accept)<.00001&&accept!==route.result?'That is the starting result. ':'Try again. ';
        feedback(retest,after,value,'Correct. '+route.reason,message+route.hint);
        verdict('second',value);
      }
      function choose(i){
        draft.path=i;
        modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
        const route=option();
        el('[data-method]').textContent=route.method;
        el('[data-question]').textContent=route.question;
        el('#wk-new-unit').textContent=route.unit;
        el('[data-choice]').textContent=route.label;
        retest.value=current().value;
        reviewChange();
      }
      function wire(form,field,getRecord,answer,updateFeedback){
        field.oninput=()=>{const a=getRecord();a.value=field.value;a.valid=null;updateFeedback()};
        form.onsubmit=e=>{
          e.preventDefault();
          const a=getRecord();a.value=field.value;
          a.valid=Number.isFinite(field.valueAsNumber)&&Math.abs(field.valueAsNumber-answer())<.00001;
          updateFeedback()
        }
      }
      function progress(){
        el('[data-progress]').textContent=`Your review · ${draft.ticks.size} of ${ticks.length}`;
      }
      const showLength=()=>el('[data-pitch-count]').textContent=pitch.value.length+' / '+pitchLimit;
      input.value=draft.base.value;memo.value=draft.note;pitch.value=draft.pitch;
      memo.oninput=()=>{draft.note=memo.value};
      pitch.oninput=()=>{draft.pitch=pitch.value;showLength()};
      ticks.forEach((b,i)=>{
        b.checked=draft.ticks.has(i);
        b.onchange=()=>{if(b.checked)draft.ticks.add(i);else draft.ticks.delete(i);progress()}
      });
      modes.forEach((b,i)=>b.onclick=()=>choose(i));
      wire(el('.wk-form'),input,()=>draft.base,()=>accept,baseReview);
      wire(el('.wk-variation'),retest,current,()=>option().result,reviewChange);
      baseReview();choose(draft.path);progress();showLength();
      el('[data-starter]').onclick=()=>save(filename,starter);
      el('[data-summary]').onclick=()=>{
        const responses=scenario.options.flatMap((route,i)=>{
          const answer=draft.attempts[i];
          if(i!==draft.path&&!answer.value)return [];
          return [route.label+(draft.path===i?' · selected':''),route.method,route.question,
            'My new result — '+(answer.value||'Pending')+' '+route.unit,
            testing(answer.valid?route.reason:'',answer.valid,'Calculation')]
        });
        const review=scenario.items.map((text,i)=>(draft.ticks.has(i)?'[x] ':'[ ] ')+text).join('\n');
        save(id+'-practice.txt',[
          name,'Aperture • Independent exercise with fictional data',request,starter,question,
          'My calculation — '+(input.value||'Pending')+' '+unit,testing(out.textContent,draft.base.valid,'Starting point'),
          'New requirement',scenario.twist,...responses,task,'My own review\n'+review,
          challenge,follow,pitchLabel,pitch.value,'My result, evidence and next step',memo.value
        ].join('\n\n'))
      };
    }
    const wanted=new URLSearchParams(location.search).get('case');
    buttons.forEach(b=>b.onclick=()=>change(b.dataset.ticket));
    change((buttons.find(b=>b.dataset.ticket===wanted)||buttons[0]).dataset.ticket,false)
  }
  return {page,mount,results,examples}
})();
function collegePage() {
 return programsLive.prep(true)+`
 <section class="panel"><h2>Essay revision</h2><div class="grid"><div class="draft"><h3>Draft 1</h3><p>Robotics taught me perseverance and teamwork.</p></div><div class="draft"><h3>Draft 2</h3><p>Our rover missed the second turn in six trials. I covered its sensor with cardboard to test whether glare was the cause. My teammate logged the runs, and we changed the calibration together.</p></div></div><p><strong>Feedback.</strong> Describe a failed trial and specify what you did.</p><p><strong>Revision note.</strong> The student replaced a broad claim with an observed failure, their own action, and a teammate’s contribution.</p></section>
 <section class="grid">${card('Application calendar','Example milestones: request a recommendation, review the first draft, and check the actual program deadline.')}
 ${card('Activities and evidence','Robotics team · Calibration trials · Link to a trial log or demo.')}
 ${card('Kit contents','college-kit.md includes a revision log, application calendar, activities inventory, recommendation checklist, and portfolio evidence worksheet.')}</section>
 <section class="panel"><h2>My application checklist</h2>
 <p>Track milestones in this tab. Keep essays and identifying information in your own private storage.</p>
 <ul>${milestones.map(([key,label])=>`<li><label><input type="checkbox" data-milestone="${key}"> ${label}</label></li>`).join('')}</ul>
 <p id="milestone-status" aria-live="polite"></p></section>`;
}

function internships() {
 return programsLive.prep(false)+`<section class="consultation-roles">
  <a class="sch-text" href="#pathways/industry">How industry application support works →</a>
  <h2>Find a role to practice</h2>
  <p>These fictional exercises illustrate how a session can focus on your chosen role. Visit the employer’s careers page to check current openings.</p>
  <div class="controls">
   <label>Company or role <input data-search type="search"></label>
   <label>Sector <select data-filter><option>All</option>${roles.map(r=>`<option>${r[2]}</option>`).join('')}</select></label>
  </div>
  <div class="grid" id="results">
   ${roles.map(([company,role,sector],i)=>card(company+' · '+role,roleExamples[i][0],button('View role','#role/'+i),sector)).join('')}
  </div>
 </section>`;
}
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const labels=['1','2','3','Base'], targets=[[42,0],[42,32],[0,32],[0,0]], stops=[[0,0],...targets.slice(0,3)];
  const patch=[42,16],lengths=[42,32,42,32],corners=[0,90,90,90],variation=[-1,0,1];
  const tolerance=2,deadline=30,limit=1e-8;
  const rad=angle=>angle*Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const interpolate=(a,b,k)=>a.map((n,i)=>n+(b[i]-n)*k);
  const fixed=n=>(Math.abs(n)<.000001?0:n).toFixed(1);
  const positive=n=>(n>0?'+':'')+fixed(n);
  const inRange=error=>error<=tolerance+limit;
  const copy=p=>p.map(a=>a.slice());
  function crosses(a,d,length){
    const k=clamp((patch[0]-a[0])*d[0]+(patch[1]-a[1])*d[1],0,length);
    return dist([a[0]+k*d[0],a[1]+k*d[1]],patch)<=6;
  }
  function simulate(commands,speed,change){
    let xy=[0,0],yaw=0,seconds=0;
    const steps=commands.map(([turn,move],i)=>{
      const start=xy,heading=yaw,begin=seconds;
      yaw+=turn;
      const driveAt=begin+Math.abs(turn)/180;
      const unit=[Math.cos(rad(yaw)),Math.sin(rad(yaw))];
      const drift=i===1&&crosses(xy,unit,move)?4+(speed-6)+change:0;
      const actual=move+drift;
      xy=xy.map((n,j)=>n+actual*unit[j]);
      seconds=driveAt+actual/speed;
      const error=dist(xy,targets[i]);
      return {start,end:xy,heading,yaw,begin,driveAt,seconds,move,turn,drift,actual,error,hit:inRange(error)};
    });
    return {steps,seconds,change,error:steps[3].error,passed:steps.every(s=>s.hit)&&seconds<=deadline+limit};
  }
  function batch(commands,speed,predicted,id){
    const runs=variation.map(change=>simulate(commands,speed,change));
    return {commands:copy(commands),speed,predicted,id,runs,passed:runs.filter(t=>t.passed).length,worst:Math.max(...runs.map(t=>t.error))};
  }
  function pose(run,time){
    const i=run.steps.findIndex(step=>time<step.seconds);
    const index=i<0?3:i,s=run.steps[index],drive=time>=s.driveAt;
    const u=drive?clamp((time-s.driveAt)/(s.seconds-s.driveAt),0,1):0;
    const turn=drive?1:clamp((time-s.begin)/(s.driveAt-s.begin),0,1);
    const ended=run.steps.filter(step=>time>=step.seconds);
    const xy=interpolate(s.start,s.end,u);
    return {xy,yaw:s.heading+turn*(s.yaw-s.heading),index,drive,ended,
      trail:[[0,0],...ended.map(step=>step.end),xy],
      travel:ended.reduce((n,step)=>n+step.actual,0)+(i<0?0:u*s.actual),
      samples:ended.slice(0,3).filter(step=>step.hit).length};
  }
  const canvas=$('lunar'),ctx=canvas.getContext('2d',{alpha:false});
  const stage=document.createElement('canvas'),W=960,H=594;
  let g=ctx,flat=false,ratio=1,scale=1,cached='',current=null,prior=null,first=null,active=null,trial=0,time=0,rendered=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const project=([x,y],z=0)=>flat?[480+(x-21)*11.6*scale,292-(y-16)*11.6*scale]:[480+((x-21)+(y-16))*8.75*scale,350+((x-21)-(y-16))*3.81*scale-z*8.5*scale];
  function setLens(data){
    scale=1;
    if(!data)return;
    // Keep the same camera across all three trials, even after an unusually wide turn.
    const points=data.runs.flatMap(r=>r.steps.map(s=>project(s.end)));
    for(const [x,y] of points){
      const ox=Math.abs(x-480),oy=y-(flat?292:350);
      if(ox>400)scale=Math.min(scale,400/ox);
      if(oy>0)scale=Math.min(scale,(flat?235:179)/oy);
      else if(oy<0)scale=Math.min(scale,(flat?213:173)/-oy);
    }
  }
  function segment(pts,color,width=1,dash=[],close=false){
    g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);
    if(close)g.closePath();
    g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([]);
  }
  function face(pts,color,edge=null,w=1){
    g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fillStyle=color;g.fill();
    if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
  }
  function oval(x,y,rx,ry,color,edge=null,w=1){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);
    if(color){g.fillStyle=color;g.fill()}if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke()}
  }
  function gradient(x,y,x1,y1,stops){
    const fill=g.createLinearGradient(x,y,x1,y1);stops.forEach((color,i)=>fill.addColorStop(i/(stops.length-1),color));return fill;
  }
  function glow(x,y,r,color){
    const fill=g.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,color);fill.addColorStop(1,'rgba(0,0,0,0)');oval(x,y,r,r,fill);
  }
  function rand(seed){
    let n=seed;
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
  }
  function sky(r){
    g.fillStyle=gradient(0,0,0,160,['#030b24','#101c40','#3e4d70','#e0ae8b']);
    g.fillRect(0,0,W,180);glow(812,90,265,'#477abb77');glow(144,146,218,'#ffbd776c');
    for(let i=0;i<340;i++){
      const x=r()*960,y=r()*148,mag=r()**4;
      oval(x,y,.45+mag,.45+mag,'rgba(234,249,255,'+(.25+r()*.7)+')');
      if(mag>.965){segment([[x-4,y],[x+4,y]],'#ebfaffbb',.6);segment([[x,y-4],[x,y+4]],'#ebfaffbb',.6)}
    }
    g.save();g.translate(748,85);
    glow(0,0,125,'#69caffc7');
    oval(0,0,66,66,gradient(-41,-39,49,38,['#b9eaff','#4f9ed4','#155993','#082845']),'#cdf6ff',2);
    g.clip();
    for(let i=0;i<585;i++){
      const a=r()*Math.PI*2,radius=66*Math.sqrt(r()),x=Math.cos(a)*radius,y=Math.sin(a)*radius;
      const p=Math.sin(x/10)+Math.sin((x+y)/8)+Math.cos(y/9)+Math.sin(x/3.5)*.3;
      const ice=Math.abs(y)>55;
      if(p>1.1||ice)oval(x,y,1+r()*6,1+r()*3,ice?'#e4f6fead':p>2?'#b3b89499':'#78a693a8');
    }
    g.rotate(-.32);
    for(let i=0;i<48;i++){
      const x=r()*120-60,y=r()*116-58;
      g.strokeStyle='#effcff88';g.lineWidth=1+r()*2.9;g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+11,y-3,x+23,y+8,x+35,y);g.stroke();
    }
    const shade=g.createRadialGradient(-60,-43,12,-58,-30,121);shade.addColorStop(0,'#93caff20');shade.addColorStop(.52,'#0321540f');shade.addColorStop(.74,'#00122fdc');shade.addColorStop(1,'#000b24');
    oval(0,0,73,73,shade);g.restore();
    for(let level=0;level<3;level++){
      let x=-15,last=135;
      while(x<980){
        const nx=x+10+r()*57,ny=112+level*16+Math.sin(nx*.021+level)*11+r()*16;
        face([[x,last],[nx,ny],[nx,186],[x,186]],['#657499','#4c5b77','#374766'][level]);
        face([[x,last],[nx,ny],[x+7,182]],['#8996ab','#6c7790','#4b5b75'][level]);
        segment([[x,last],[nx,ny]],level===2?'#b3adc1':'#e2d0bd',1.25);
        x=nx;last=ny;
      }
    }
  }
  function crater(x,y,w,k,r,bright=false){
    const h=w*k;
    oval(x,y,w+2,h+2,bright?'#f0be78c7':'#a8b9cb6c');
    oval(x-.8,y-2,w+1,h+1,gradient(0,y-h,0,y+h,['#091529','#182642',bright?'#ae7852':'#536583']));
    for(let j=0;j<Math.min(w,38);j++){
      const theta=Math.PI*2*r(),sx=x+Math.cos(theta)*w,sy=y+Math.sin(theta)*h;
      oval(sx,sy,1.5*r()+.4,r()+.2,'#b1bfd15d');
    }
  }
  function habitat(x,y){
    g.save();g.translate(x,y);
    for(const [dx,dy,s] of [[12,5,.63],[54,1,.8],[-20,11,1]]){
      g.save();g.translate(dx,dy);g.scale(s,s);
      oval(4,5,38,8,'#05152c88');
      g.fillStyle='#243348';g.fillRect(-27,-13,54,18);
      g.fillStyle=gradient(-26,0,22,0,['#7c92a5','#e3d7c6','#6b7790','#344359']);
      g.beginPath();g.arc(0,-12,27,Math.PI,2*Math.PI);g.fill();
      for(let i=0;i<5;i++)segment([[-26+13*i,-12],[-22+i*11,-26],[-7+i*3.5,-37]],'#313e59',1.25);
      segment([[-27,-11],[27,-11]],'#ffd07e',2.5);
      for(let i=-20;i<21;i+=9){g.fillStyle='#b2f8ff';g.fillRect(i,-7,5,3)}
      g.restore();
    }
    segment([[26,0],[26,-49]],'#dbe2e4',2);segment([[22,-32],[30,-32]],'#b5bcce',2);
    glow(26,-50,11,'#ffc373d3');oval(26,-50,2,2,'#ffdc8e');g.restore();
  }
  function terrain(){
    const r=rand(12718);
    if(!flat)sky(r);
    const top=flat?0:158;
    g.fillStyle=gradient(0,top,0,H,flat?['#152942','#163252','#0b1930']:['#596986','#35455f','#27344c','#121f37']);
    g.fillRect(0,top,W,H-top);
    if(!flat){
      g.globalAlpha=.22;
      for(let i=0;i<200;i++){
        const x=r()*1090-90,y=top+r()*(H-top);
        face([[x,y],[x+r()*124,y+15],[x+r()*66,y+40]],i%2?'#75849d66':'#151d3440');
      }
      g.globalAlpha=1;
      for(const [x,y,w] of [[68,209,39],[235,240,26],[843,200,67],[295,532,49],[759,538,79],[88,471,37],[924,272,23],[512,308,27],[370,385,14],[41,553,11]])crater(x,y,w,.29,r);
      for(let i=0;i<2200;i++){
        const x=r()*W,y=top+(H-top)*r(),size=r()**3*4.8+.24;
        oval(x,y,size,size*.42,i%3?'#0d203c42':'#b8c3d048');
        if(size>3.2)segment([[x-size*.8,y],[x,y-size*.7],[x+size*.9,y]],'#d4dfed40',.8)
      }
      habitat(154,173);
    }
    const base=stops.map(p=>project(p));
    g.save();
    g.beginPath();g.rect(0,top,W,H-top);g.clip();
    for(let i=-48;i<=96;i+=4){
      const color=i%12===0?'#cadee531':'#bdcfea16';
      segment([project([i,-70]),project([i,100])],color,1);
      segment([project([-70,i]),project([100,i])],color,1);
    }
    g.restore();
    const [x,y]=project(patch);
    crater(x,y,62*scale,flat?.96:.4,r,true);
    for(let i=0;i<54;i++){
      const a=r()*Math.PI*2,ds=r()*53;
      oval(x+Math.cos(a)*ds*scale,y+Math.sin(a)*ds*scale*(flat?1:.4),r()*3+1,r()*1.5+.4,'#e0a561aa');
    }
    segment(base,'#0714298c',18*scale,[],true);segment(base,'#ffda8c',3.2,[11,10],true);
    for(let i=0;i<4;i++){
      const f=project(stops[i]),t=project(targets[i]),c=interpolate(f,t,.63);
      g.save();g.translate(...c);g.rotate(Math.atan2(t[1]-f[1],t[0]-f[0]));
      segment([[-7,-7],[1,0],[-7,7]],'#ffdf98',3.6);g.restore();
    }
    if(flat){
      g.fillStyle='#acd0eb';g.font='bold 21px DM, sans-serif';g.textAlign='center';
      g.fillText('42 cm',480,292-16*11.6*scale-23);g.fillText('32 cm',480-21*11.6*scale-77,292);
      segment([[82,102],[82,49],[73,62],[82,49],[91,62]],'#bce3f8',3);
      g.fillText('N',82,35);
    }
  }
  function pad(pos,hit,home){
    const [x,y]=project(pos),a=42*scale,b=a*(flat?1:.43),color=hit?'#7df8d2':home?'#ffcf7f':'#c1dbfe';
    g.save();g.translate(x,y);
    oval(0,5,a+2,b+2,'#081329');
    oval(0,0,a,b,'#182c48',color,3);
    oval(0,0,a*.74,b*.74,home?'#9a5f30':'#204b5d','#8499ab',2);
    oval(0,0,a*.61,b*.61,'#13263e',color,2);
    for(let n=0;n<8;n++){
      const t=n*Math.PI/4;
      segment([[Math.cos(t)*a*.9,Math.sin(t)*b*.9],[Math.cos(t)*a*1.05,Math.sin(t)*b*1.05]],color,3)
    }
    if(!home&&!hit){
      g.save();g.scale(scale,scale);
      if(flat){face([[-17,-17],[17,-17],[17,17],[-17,17]],'#ffd482','#ffefc8',2);segment([[0,-17],[0,17]],'#734323',6)}
      else{
        face([[-16,-25],[0,-33],[16,-25],[0,-17]],'#ffe4ac','#fff6e3');
        face([[-16,-25],[0,-17],[0,6],[-16,-2]],'#d1792e','#fba755');
        face([[16,-25],[0,-17],[0,6],[16,-2]],'#ffbb50','#fff0d2');
        segment([[-7,-28],[8,-21],[8,0]],'#764d2e',4);
        glow(0,-40,24,'#ffc25794');
      }
      g.restore();
    }else if(hit){segment([[-12,-4],[-3,4],[13,-10]],color,4)}
    g.restore();
  }
  function tag(x,y,word,color,size=30){
    g.save();g.font='bold '+size+'px DM, sans-serif';g.textAlign='center';g.textBaseline='middle';
    const w=g.measureText(word).width+28,h=size+14;
    x=clamp(x,w/2+6,W-w/2-6);y=clamp(y,h/2+5,H-h/2-5);
    g.fillStyle='#081731eb';g.strokeStyle=color;g.lineWidth=1.7;
    g.beginPath();
    if(g.roundRect)g.roundRect(x-w/2,y-h/2,w,h,11);
    else g.rect(x-w/2,y-h/2,w,h);
    g.fill();g.stroke();g.fillStyle=color;g.fillText(word,x,y+1);g.restore();
  }
  function rover(state){
    const [cx,cy]=project(state.xy),a=rad(state.yaw),cs=Math.cos(a),sn=Math.sin(a);
    const point=(x,y,z=0)=>project([state.xy[0]+cs*x-sn*y,state.xy[1]+sn*x+cs*y],z);
    const near=(-sn-cs)>=0?1:-1;
    function slab(x,y,z,l,w,h,colors,edge='#07182b'){
      const A=x-l/2,B=x+l/2,C=y-w/2,D=y+w/2;
      const bottom=[[A,C],[B,C],[B,D],[A,D]].map(([xx,yy])=>point(xx,yy,z));
      const roof=[[A,C],[B,C],[B,D],[A,D]].map(([xx,yy])=>point(xx,yy,z+h));
      if(!flat){
        for(const n of [near===1?2:0,(cs-sn)>=0?1:3]){
          const j=(n+1)%4;
          face([bottom[n],bottom[j],roof[j],roof[n]],colors[n%2+1],edge,1.1)
        }
      }
      face(roof,colors[0],edge,1.1)
    }
    function wheel(x,y){
      const f=state.travel/1.3;
      const ring=(offset,r)=>Array.from({length:24},(_,k)=>point(x+Math.cos(f+Math.PI*k/12)*r,y+offset,1.33+Math.sin(f+Math.PI*k/12)*r));
      const back=ring(-.65,1.36),front=ring(.65,1.36);
      face(back,'#0c1625');
      for(let i=0;i<24;i++){const k=(i+1)%24;face([back[i],back[k],front[k],front[i]],['#28384b','#0b1726','#152338'][i%3],'#435062',.65)}
      for(const sign of [-1,1]){
        if(sign!==near&&!flat)continue;
        face(ring(sign*.66,1.25),'#0a1323','#405369',1.25);
        face(ring(sign*.68,.88),'#e8a03f','#fdd276',1.45);
        face(ring(sign*.7,.59),'#223445','#162236',1);
        face(ring(sign*.73,.23),'#b9f4ff')
      }
    }
    oval(cx+4,cy+5,(flat?56:66)*scale,(flat?47:19)*scale,'#030917aa');
    for(const sign of [-near,near]){
      for(const x of [-3.1,0,3.1])wheel(x,sign*3.22);
      if(sign===-near){
        slab(0,0,1.25,7.9,5.6,1.15,['#495667','#142234','#233448']);
        slab(0,0,2.35,8.55,5.85,.52,['#ffd573','#db8123','#a95012']);
      }
    }
    slab(-.35,0,2.87,6.45,4.95,1.45,['#ffcf68','#bd611c','#f49827']);
    slab(-1.1,0,4.32,3.7,4.05,.18,['#163355','#1d2943','#314d73'],'#f8e1a7');
    for(let x=-2.45;x<.75;x+=.72)segment([point(x,-1.95,4.55),point(x,1.95,4.55)],'#9fd5ff',.85);
    for(let y=-1.5;y<2;y+=.8)segment([point(-2.8,y,4.55),point(.65,y,4.55)],'#99c8f5',.8);
    slab(2.58,0,2.95,2.55,4.2,2.25,['#ffe19a','#e79237','#223756']);
    slab(3.31,0,3.5,1.52,4.25,1.36,['#1c344b','#101e31','#0a1123']);
    if(!flat){
      const pole=point(-2.6,1.65,8.1);
      segment([point(-2.6,1.65,4.32),pole],'#152438',4);
      segment([point(-2.65,1.65,4.32),pole],'#ffd179',1.9);
      glow(...pole,13,'#ffd679d9');oval(...pole,3.5*scale,3.5*scale,'#ffdb77');
      if(cs-sn>=-.01){
        for(const y of [-1.12,1.12]){
          const eye=point(4.13,y,4.17);glow(...eye,12,'#58ecffda');
          oval(...eye,4.6*scale,5.5*scale,'#e1ffff','#5be6ff',1);
        }
      }
    }else{
      face([point(5.9,0),point(4.3,1.1),point(4.3,-1.1)],'#c2ffee','#13374b')
    }
  }
  function prepare(data){
    if(!ctx)return;
    setLens(data);
    ratio=clamp((canvas.clientWidth||640)*(window.devicePixelRatio||1)/W,1.15,3);
    const key=[flat,scale,ratio].join('-');
    if(cached===key)return;
    cached=key;
    canvas.width=stage.width=Math.round(W*ratio);canvas.height=stage.height=Math.round(H*ratio);
    g=stage.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);g.lineCap='round';g.lineJoin='round';terrain();
    g=ctx;g.setTransform(ratio,0,0,ratio,0,0);g.lineCap='round';g.lineJoin='round';
  }
  const parked={xy:[0,0],yaw:0,ended:[],trail:[],samples:0,travel:0};
  function draw(roverState){
    if(!ctx)return;
    g.drawImage(stage,0,0,W,H);
    if(roverState.trail.length>1){
      const pts=roverState.trail.map(p=>project(p));
      segment(pts,'#71f6d345',13);segment(pts,'#89ffdb',4);
    }
    for(let i=0;i<4;i++)pad(targets[i],roverState.ended[i]?.hit,i===3);
    for(const s of roverState.ended){
      const p=project(s.end);
      if(!s.hit){segment([p,project(targets[roverState.ended.indexOf(s)])],'#ff9b86',2,[4,3]);oval(...p,6,6,'#e76c44','#ffdab7',2)}
    }
    rover(roverState);
    const offsets=flat?[[50,27],[50,-25],[-50,-25],[-36,56]]:[[0,58],[74,0],[-78,-6],[-5,63]];
    for(let i=0;i<4;i++){
      const [x,y]=project(targets[i]),step=roverState.ended[i];
      tag(x+offsets[i][0],y+offsets[i][1],labels[i],step?(step.hit?'#90ffe2':'#ffb397'):i===3?'#ffd88d':'#e2efff',i===3?27:30);
    }
    const [x,y]=project(patch);
    if(flat)tag(x+128,y,'Slip','#ffcf96',25);
    else tag(x+16,y+69,'Slip','#ffcf96',24);
  }
  function refresh(){
    const data=active?.data||current;
    const run=data?.runs[trial],state=run?pose(run,time):parked;
    draw(state);
    $('trial').textContent=data?trial+1+' / 3':'— / 3';
    $('clock').textContent=fixed(time)+' s';
    $('collected').textContent=state.samples+' / 3';
    $('range').textContent=fixed(dist([0,0],state.xy))+' cm';
    if(active){
      const text=(active.paused?'Paused':state.drive?'Drive':'Turn')+' · '+labels[state.index];
      if($('phase').textContent!==text)$('phase').textContent=text;
    }
    const rowIndex=active?state.index:-1;
    if(rendered!==rowIndex){rendered=rowIndex;[...$('rows').children].forEach((el,i)=>el.classList.toggle('active',i===rowIndex))}
    if(!active&&run){
      $('scene-label').textContent='trial '+(trial+1);
      $('cursor').value=Math.round(1000*time/run.seconds);
      $('cursor').setAttribute('aria-valuetext','Trial '+(trial+1)+' · '+fixed(time)+' seconds · '+state.samples+' samples, '+fixed(dist([0,0],state.xy))+' cm from base');
      $('lunar').setAttribute('aria-label',$('cursor').getAttribute('aria-valuetext'));
      $('phase').textContent=time>=run.seconds?'Trial '+(trial+1)+(run.passed?' · Passed':' · Missed'):'Trial '+(trial+1)+' · Replay';
    }else if(!data){
      $('phase').textContent='Ready at base';
      $('lunar').setAttribute('aria-label','Moon rover at base with three fixed sample pads');
    }
  }
  const defaultClue=$('clue').textContent;
  $('rows').innerHTML=labels.map((label,i)=>{
    const options=(i?[75,80,85,90,95,100,105]:[0,5,10,15]).map(v=>'<option value="'+v+'"'+(v===corners[i]?' selected':'')+'>'+v+'°</option>').join('');
    const name=i===3?'base':'stop '+label;
    return '<div class="line"><label for="move-'+i+'">'+label+'</label><select id="turn-'+i+'" aria-label="Turn left before '+name+'">'+options+'</select><div class="stepper">'+
      '<button type="button" data-row="'+i+'" data-delta="-1" aria-label="Shorten drive to '+name+' by one centimeter">−</button>'+
      '<input id="move-'+i+'" type="number" inputmode="numeric" value="'+lengths[i]+'" step="1" min="'+(lengths[i]-12)+'" max="'+(lengths[i]+12)+'" aria-label="Drive to '+name+' in centimeters" required>'+
      '<button type="button" data-row="'+i+'" data-delta="1" aria-label="Lengthen drive to '+name+' by one centimeter">+</button></div></div>';
  }).join('');
  function commands(){return labels.map((_,i)=>[Number($('turn-'+i).value),$('move-'+i).valueAsNumber])}
  const speed=()=>Number($('speed').value);
  const predicted=()=>document.querySelector('input[name=prediction]:checked');
  function updateProgram(){
    $('v').textContent=speed()+' cm/s';
    $('speed').setAttribute('aria-valuetext',speed()+' centimeters per second');
    $('note').classList.remove('error');
    $('note').textContent=predicted()?'Ready to compare your prediction with all three returns.':'Predict a result before running. The guess never affects your score.';
    document.querySelectorAll('[data-delta]').forEach(b=>{
      const input=$('move-'+b.dataset.row);
      b.disabled=(b.dataset.delta==='1'&&input.valueAsNumber>=+input.max)||(b.dataset.delta==='-1'&&input.valueAsNumber<=+input.min);
    });
    if(current){
      const differs=JSON.stringify(current.commands)!==JSON.stringify(commands())||speed()!==current.speed;
      $('clue').textContent=differs?'Reviewing the last run. Start a new run to test your edited commands.':help(current);
    }
  }
  function locked(value){
    $('commands').disabled=$('forecast').disabled=$('reset').disabled=$('run').disabled=value;
    $('save').disabled=value||!current;
    $('playback').hidden=!value;$('review').hidden=value||!current;
    document.querySelectorAll('[data-replay]').forEach(b=>{b.disabled=value});
  }
  function help(data){
    const middle=data.runs[1],firstMiss=middle.steps.findIndex(step=>!step.hit);
    if(data.passed===3)return 'Three returns verified. Compare the farthest landing with the closest one. What stayed the same?';
    if(firstMiss===0)return 'Drift starts before the crater. Check the first heading and match the first drive to the 42 cm edge.';
    if(firstMiss===1){
      const s=middle.steps[1];
      if(s.turn!==90)return 'Stop 2 is directly across the short edge. Try one square corner and keep the same drive distance.';
      if(s.drift>0&&s.actual>32)return 'Check leg 2. You asked for '+s.move+' cm. Trial 2 traveled '+fixed(s.actual)+' cm. Shorten only that drive and retest.';
      return 'Compare the second drive with the 32 cm edge. Keep the corner fixed and change just the distance.';
    }
    if(firstMiss>=2)return 'The first miss is at '+(firstMiss===3?'base':'stop 3')+'. Check that turn, then compare its drive with the opposite edge.';
    if(data.runs.some(r=>r.seconds>deadline+limit))return 'At least one trip takes over 30 seconds. Try one speed step faster, then recheck drift at the crater.';
    return 'The middle trial fits, but one outer trial misses. Center the second drive so both slip variations fit the 2 cm limit.';
  }
  const loadName=r=>'Run '+r.id;
  const commandString=r=>r.commands.map(([t,d])=>t+'° / '+d+' cm').join(' → ');
  function card(r,caption){
    return '<article'+(r.passed===3?' class="clear"':'')+'><p class="test-kicker">'+caption+' · '+loadName(r)+'</p><h3>'+r.passed+' of 3 passed · worst return '+fixed(r.worst)+' cm</h3><p>'+r.speed+' cm/s · predicted '+r.predicted+' of 3</p><p>'+commandString(r)+'</p></article>';
  }
  function hintDetails(data){
    const s=data.runs[1].steps[1],observed=data.runs.map(r=>fixed(r.steps[1].actual));
    return 'Leg 2 at '+data.speed+' cm/s. Commanded '+s.move+' cm. Measured '+observed.join(', ')+' cm. '+(s.drift?'The wheel slip varies by 1 cm either side of the middle trial.':'The second leg missed the slip patch.');
  }
  function updateReport(){
    $('report').hidden=false;
    const passed=current.passed===3;
    $('verdict').textContent='Run '+current.id+' · '+current.passed+' of 3 successful returns. '+(current.predicted===current.passed?'Your prediction matched.':'You predicted '+current.predicted+' of 3.')+(passed?' All samples recovered on every trip.':'');
    $('comparison').innerHTML=(prior?card(prior,'Before'):'')+card(current,prior?'After':'First measurement');
    const rows=current.runs.map((r,i)=>{
      const errors=r.steps.map(s=>'<td'+(s.hit?'':' class="miss"')+'>'+fixed(s.error)+'</td>').join('');
      return '<tr><th scope="row"><button type="button" data-replay="'+i+'" aria-pressed="'+(i===trial)+'" aria-label="Inspect trial '+(i+1)+'">'+(i+1)+'<span class="long"> · View</span></button></th>'+errors+
        '<td'+(r.seconds<=deadline+limit?'':' class="miss"')+'>'+fixed(r.seconds)+'</td><td class="'+(r.passed?'hit':'miss')+'">'+(r.passed?'Pass':'Miss')+'</td></tr>';
    }).join('');
    $('readings').innerHTML='<table aria-label="Distance errors in centimeters and total time in seconds"><thead><tr><th scope="col">Trial</th><th scope="col"><span class="long">Stop </span>1</th><th scope="col"><span class="long">Stop </span>2</th><th scope="col"><span class="long">Stop </span>3</th><th scope="col">Base</th><th scope="col">Sec</th><th scope="col">Result</th></tr></thead><tbody>'+rows+'</tbody></table>';
    $('feedback').classList.toggle('clear',passed);
    $('feedback').innerHTML='<p>'+hintDetails(current)+'</p><p><strong>'+help(current)+'</strong></p>';
  }
  function reviewIndex(i){
    if(!current||active)return;
    trial=i;time=current.runs[i].seconds;
    document.querySelectorAll('[data-replay]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.replay)===i)));
    refresh();
  }
  function finish(){
    if(!active)return;
    cancelAnimationFrame(active.raf);
    prior=current;current=active.data;if(!first)first=current;
    active=null;
    trial=2;time=current.runs[trial].seconds;refresh();
    locked(false);updateReport();
    try{window.aperturePassport?.record('lego-drive','return',current.passed===3)}
    catch{$('verdict').textContent+=' Passport was unavailable. You can save the log here.'}
    document.querySelectorAll('[name=prediction]').forEach(el=>{el.checked=false});
    updateProgram();
    $('note').textContent=current.passed+' / 3 passed. Review the log below or predict another run.';
    $('log-title').focus({preventScroll:true});
    if(matchMedia('(max-width:900px)').matches||$('log-title').getBoundingClientRect().bottom>innerHeight-70)$('log').scrollIntoView({block:'start'});
  }
  function tick(t){
    if(!active||active.paused)return;
    if(!active.last)active.last=t;
    const delta=Math.min(110,t-active.last)*.001;
    active.last=t;
    const run=active.data.runs[trial];
    if(time<run.seconds){time=Math.min(time+delta*8,run.seconds);refresh()}
    else{
      active.hold+=delta;
      if(active.hold>=.52){
        if(trial===2){finish();return}
        trial++;time=0;active.hold=0;refresh();
      }
    }
    active.raf=requestAnimationFrame(tick);
  }
  function start(){
    if(active)return;
    for(let i=0;i<4;i++){
      const input=$('move-'+i);
      if(!input.checkValidity()){
        $('note').textContent='Use a whole distance between '+input.min+' and '+input.max+' cm for '+labels[i]+'.';
        $('note').classList.add('error');input.focus();return;
      }
    }
    if(!predicted()){
      $('note').textContent='Choose 0, 1, 2 or 3 successful returns first. Any prediction is fine.';
      $('note').classList.add('error');$('choices').querySelector('input').focus();return;
    }
    active={data:batch(commands(),speed(),Number(predicted().value),(current?.id||0)+1),last:0,hold:0,paused:false,raf:0};
    trial=0;time=0;
    locked(true);$('pause').textContent='Pause';$('clue').textContent='Playing at 8× speed. Watch the wheels cross the dusty patch on leg 2. The same commands repeat on every trip.';
    $('note').textContent='Testing three trips with the same commands.';
    prepare(active.data);refresh();
    if(!ctx||reduced.matches){finish();return}
    $('pause').focus({preventScroll:true});
    const box=canvas.getBoundingClientRect();
    if(box.top<0||box.bottom>innerHeight)canvas.closest('.world').scrollIntoView({block:'start'});
    active.raf=requestAnimationFrame(tick);
  }
  function pause(){
    if(!active)return;
    active.paused=!active.paused;
    $('pause').textContent=active.paused?'Resume':'Pause';
    if(active.paused)cancelAnimationFrame(active.raf);
    else{active.last=0;active.raf=requestAnimationFrame(tick)}
    refresh();
  }
  function abort(){
    if(!active)return;
    cancelAnimationFrame(active.raf);active=null;
    locked(false);prepare(current);
    if(current)reviewIndex(2);else{time=0;trial=0;refresh();$('clue').textContent=defaultClue}
    updateProgram();$('note').textContent='Run stopped. No result recorded.';$('run').focus();
  }
  function reportFile(){
    if(!current||active)return;
    // All data below are fixed labels or numerical simulation results. No executable code or remote assets.
    const summary=[...new Set([first,prior,current].filter(Boolean))].map(r=>{
      const trialLines=r.runs.map((run,i)=>{
        const entries=run.steps.map((s,j)=>'<tr><td>'+labels[j]+'</td><td>'+s.turn+'°</td><td>'+s.move+'</td><td>'+fixed(s.actual)+'</td><td>'+s.end.map(fixed).join(', ')+'</td><td>'+fixed(s.error)+'</td><td>'+(s.hit?'Reached':'Missed')+'</td></tr>').join('');
        return '<h3>Trial '+(i+1)+' · '+(run.passed?'Pass':'Miss')+' · '+fixed(run.seconds)+' seconds</h3><table><thead><tr><th>Goal</th><th>Left turn</th><th>Drive</th><th>Actual</th><th>End (x, y)</th><th>Error</th><th>Stop</th></tr></thead><tbody>'+entries+'</tbody></table>';
      }).join('');
      const observed=r.runs.flatMap(run=>run.steps.map(s=>s.end)),points=[...stops,...observed];
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.max(...ys),bottom=Math.min(...ys);
      const zoom=Math.min(420/(right-left),255/(top-bottom));
      const screen=([x,y])=>[60+(x-left)*zoom,42+(top-y)*zoom];
      const paths=r.runs.map((run,i)=>'<polyline points="'+[[0,0],...run.steps.map(s=>s.end)].map(p=>screen(p).join(',')).join(' ')+'" fill="none" stroke="'+['#814619','#007758','#264c91'][i]+'" stroke-width="2"/>').join('');
      const dots=targets.map((p,i)=>{const [x,y]=screen(p);return '<circle cx="'+x+'" cy="'+y+'" r="5" fill="#10234a"/><text text-anchor="middle" x="'+x+'" y="'+(y+(p[1]? -12:24))+'">'+labels[i]+'</text>'}).join('');
      return '<section><h2>Run '+r.id+' · '+r.passed+' of 3 passed</h2><p>Prediction '+r.predicted+' of 3 · Speed '+r.speed+' cm/s · Maximum base error '+fixed(r.worst)+' cm</p><svg viewBox="0 0 540 335" role="img" aria-label="Three measured routes and four fixed targets">'+paths+dots+'</svg><p>Map · brown 1, green 2, blue 3. Matching tracks overlap.</p><p>'+hintDetails(r)+'</p>'+trialLines+'</section>';
    }).join('');
    const page='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Moon Courier · Calibration log</title><style>body{font:16px/1.45 system-ui;color:#0a1a33;max-width:730px;margin:3vw auto;padding:0 12px}h1,h2{letter-spacing:-.04em}table{width:100%;border-collapse:collapse;font-size:clamp(10px,2vw,15px)}td,th{padding:5px 2px;border-bottom:1px solid #ccd4dc;text-align:left}svg{max-width:470px;display:block;margin:auto}section{margin:22px 0;border-top:2px solid #123}@media print{section{break-before:page}svg{width:275px}td,th{padding:1px}}</style><h1>Moon Courier · Calibration log</h1><p>Aperture School of Technology · Browser simulation. Positions and distances in cm. Starting at base (0, 0), facing stop 1. Targets (42, 0), (42, 32), (0, 32), base (0, 0).</p><p>Each stop must be within 2 cm. Return within 30 simulated seconds. Scores use unrounded measurements. Times include turns at 180° per second. On leg 2, the slip patch adds 4 cm at speed 6, adjusted by 1 cm per speed step with trial offsets −1, 0 and +1 cm.</p>'+summary+'<h2>Explain your test</h2><p>Where did drift begin? Use your worst landing and the fixed stops to explain what you changed.</p></html>';
    const href=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'})),link=document.createElement('a');
    link.href=href;link.download='moon-courier-run-'+current.id+'.html';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);
  }
  $('rows').addEventListener('click',e=>{
    const b=e.target.closest('[data-delta]');if(!b||active)return;
    const i=Number(b.dataset.row),input=$('move-'+i);
    input.value=clamp((Number.isFinite(input.valueAsNumber)?Math.round(input.valueAsNumber):lengths[i])+Number(b.dataset.delta),+input.min,+input.max);
    updateProgram();
  });
  $('program').addEventListener('input',updateProgram);
  $('reset').onclick=()=>{
    if(active)return;
    for(let i=0;i<4;i++){$('turn-'+i).value=corners[i];$('move-'+i).value=lengths[i]}
    $('speed').value=6;document.querySelectorAll('[name=prediction]').forEach(el=>el.checked=false);updateProgram();
    $('note').textContent='Starter commands restored. Previous results are kept.';
  };
  $('run').onclick=start;$('pause').onclick=pause;$('abort').onclick=abort;$('fast').onclick=finish;$('save').onclick=reportFile;
  $('readings').addEventListener('click',e=>{
    const b=e.target.closest('[data-replay]');if(!b||active)return;
    reviewIndex(Number(b.dataset.replay));$('cursor').focus({preventScroll:true});canvas.closest('.world').scrollIntoView({block:'start'});
  });
  $('cursor').oninput=()=>{if(current&&!active){time=current.runs[trial].seconds*Number($('cursor').value)/1000;refresh()}};
  for(const id of ['iso','top'])$(id).onclick=()=>{
    flat=id==='top';$('iso').setAttribute('aria-pressed',String(!flat));$('top').setAttribute('aria-pressed',String(flat));
    prepare(active?.data||current);refresh();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!active.paused)pause()});
  reduced.addEventListener?.('change',()=>{if(reduced.matches&&active)finish()});
  window.addEventListener('resize',()=>{prepare(active?.data||current);refresh()});
  if(!ctx){$('fallback').hidden=false;canvas.hidden=true;$('top').disabled=$('iso').disabled=true}
  document.fonts.ready.then(()=>{cached='';prepare(active?.data||current);refresh()});
  updateProgram();prepare(null);refresh();
})();

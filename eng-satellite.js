'use strict';
function mountSatellite(host) {
  // An orbital operations teaching model. Clock, charge and file transfers are
  // deterministic. Drawing speed never enters a resource or mission calculation.
  const CAPACITY=12, BUFFER=32, RESERVE=3.6, GOAL=40, SECONDS=5400, SPEED=600;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const initial={panelOffsetDeg:30,busW:3,captureEveryMin:2,radioKbps:512,passA:true,passB:true};
  const radios={256:4,512:6,1024:16};
  const tau=Math.PI*2, sin=Math.sin, cos=Math.cos;
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  const round=(x,n=3)=>Number(x.toFixed(n));
  const timeString=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
  function operatingMode(cfg,s) {
    const min=Math.floor(s/60);
    const sun=min<27||min>=63;
    const capture=(min<24||min>=64&&min<80)&&min%cfg.captureEveryMin===0;
    const pass=min>=30&&min<38?'A':min>=82&&min<90?'B':'';
    return {sun,capture,pass,permitted:pass==='A'?cfg.passA:pass==='B'?cfg.passB:false};
  }
  function flight(cfg) {
    // File units are integer bytes. A capture takes one full minute and either
    // fits completely or is discarded. A radio can stop mid-second on empty.
    const frames=[],byteRate=cfg.radioKbps*125,solarPeak=12*cos(cfg.panelOffsetDeg*Math.PI/180);
    let power=8.4,low=power,queue=0,sent=0,dropped=0,peak=0,solarWh=0,usedWh=0,
      curtailedWh=0,txTime=0,deadAt=null,reserveAt=null,overflowAt=null,images=0;
    for(let s=0;s<=SECONDS;s++){
      const mode=operatingMode(cfg,s),active=deadAt===null;
      const solar=active&&mode.sun?Math.max(0,solarPeak):0,imaging=active&&mode.capture;
      const rate=active&&mode.permitted?Math.min(byteRate,queue):0;
      const base=active?cfg.busW+(imaging?6:0):0,draw=base+(rate>0?radios[cfg.radioKbps]:0);
      frames.push({s,sun:mode.sun,imaging,pass:mode.pass,permitted:mode.permitted,rate,draw,solar,
        power,low,mb:queue/1e6,sent:sent/1e6,dropped:dropped/1e6,peak:peak/1e6,images,
        txTime,solarWh,usedWh,curtailedWh,deadAt,reserveAt,overflowAt});
      if(!active||s===SECONDS)continue;
      // Integrate full-power transmit time and idle time separately so energy
      // remains conserved even when the battery empties half-way through a step.
      function apply(seconds,watts){
        if(seconds<=0||deadAt!==null)return 0;
        const drain=watts-solar,dt=drain>0?Math.min(seconds,Math.max(0,power*3600/drain)):seconds;
        solarWh+=solar*dt/3600;usedWh+=watts*dt/3600;
        const unconstrained=power-drain*dt/3600;
        curtailedWh+=Math.max(0,unconstrained-CAPACITY);
        power=clamp(unconstrained,0,CAPACITY);low=Math.min(low,power);
        if(power+1e-9<RESERVE&&reserveAt===null)reserveAt=s+1;
        if(power<1e-10){power=0;low=0;deadAt=s+1}
        return dt
      }
      const transmit=rate/byteRate;
      if(rate>0){
        const dt=apply(transmit,draw),bytes=Math.min(rate,Math.floor(byteRate*dt+1e-6));
        queue-=bytes;sent+=bytes;txTime+=dt
      }
      apply(1-transmit,base);
      if(imaging&&deadAt===null&&(s+1)%60===0){
        images++;
        if(queue+2e6<=BUFFER*1e6){queue+=2e6;peak=Math.max(peak,queue)}
        else {dropped+=2e6;if(overflowAt===null)overflowAt=s+1}
      }
    }
    return frames
  }
  function radioGroup(key,title,options) {
    return '<fieldset><legend>'+title+'</legend><div class="sat-choices">'+options.map(([number,label])=>
      '<label><input type="radio" name="'+key+'" value="'+number+'"'+(number===initial[key]?' checked':'')+'><span>'+label+'</span></label>').join('')+'</div></fieldset>'
  }
  host.innerHTML=`
    <div class="sat-frame">
      <div class="sat-console">
        <div class="sat-stage">
          <canvas class="sat-space" role="img" aria-label="Satellite and live spacecraft instruments"></canvas>
          <div class="sat-hud">
            <span class="sat-status" data-state="ready">Ready to fly</span>
            <span class="sat-clock"><time>00:00</time> / 90 min</span>
          </div>
          <div class="sat-readouts">
            <div><span>Array</span><strong data-num="solar">—</strong></div>
            <div><span>Draw</span><strong data-num="draw">—</strong></div>
            <div><span>Battery</span><strong data-num="battery">—</strong></div>
            <div><span>Stored</span><strong data-num="storage">—</strong></div>
            <div><span>Received</span><strong data-num="sent">—</strong></div>
          </div>
        </div>
        <div class="sat-plots">
          <div class="sat-plot-key"><span><i></i>Battery · Wh</span><span><i></i>Storage · MB</span><span><i></i>Eclipse</span></div>
          <canvas class="sat-chart" role="img" aria-label="Battery and file storage traces across a 90-minute orbit"></canvas>
          <label class="sat-time"><span class="sat-sr">Inspect elapsed mission time in minutes</span><input type="range" min="0" max="90" step="1" value="0" aria-label="Inspect orbit minute"></label>
        </div>
        <div class="sat-play">
          <button data-action="run" type="button">Run orbit</button>
          <button data-action="reset" type="button">Reset</button>
          <span data-action="explain">90 min in 9 s</span>
        </div>
      </div>
      <div class="sat-panel">
        <div class="sat-objective">
          <h3>Bring 40 MB home</h3>
          <p>Lose no images. Keep at least 30% charge for the entire orbit.</p>
        </div>
        <form aria-label="Flight plan">
          <label class="sat-angle"><span>Panel angle from the sun</span> <b data-angle>30°</b>
            <input type="range" aria-label="Panel angle from the sun in degrees" name="panelOffsetDeg" min="0" max="90" value="30" step="5">
          </label>
          ${radioGroup('busW','Base power',[[2,'2 W'],[3,'3 W'],[6,'6 W']])}
          ${radioGroup('captureEveryMin','Time between photos',[[1,'1 min'],[2,'2 min'],[4,'4 min']])}
          ${radioGroup('radioKbps','Radio speed · kbps',[[256,'256'],[512,'512'],[1024,'1,024']])}
          <fieldset><legend>Ground contacts · minutes</legend>
            <div class="sat-contacts">
              <label><input name="passA" type="checkbox" checked><span>A · 30–38</span></label>
              <label><input name="passB" type="checkbox" checked><span>B · 82–90</span></label>
            </div>
          </fieldset>
        </form>
        <div class="sat-message"></div>
        <span class="sat-sr sat-voice" role="status" aria-live="polite" aria-atomic="true"></span>
      </div>
    </div>`;
  const $=sel=>host.querySelector(sel),form=$('form'),slider=$('.sat-time input'),runBtn=$('[data-action="run"]'),
    state=$('.sat-status'),clock=$('time'),explain=$('[data-action="explain"]'),message=$('.sat-message'),voice=$('.sat-voice'),
    scene=$('.sat-space'),chart=$('.sat-chart'),numbers=Array.from(host.querySelectorAll('[data-num]'));
  let plan={...initial},frames=flight(plan),second=0,phase='ready',raf=0,started=0,reference=null;
  const active=()=>frames[Math.floor(second)];
  const passed=f=>f.s===SECONDS&&f.sent>=GOAL&&f.dropped===0&&f.reserveAt===null&&f.deadAt===null;
  function assessment(f){
    if(f.deadAt!==null)return 'Power cut at '+timeString(f.deadAt)+'. Lower the base load or point the panels closer to the sun.';
    if(f.dropped>0)return f.dropped+' MB lost. The 32 MB store filled at '+timeString(f.overflowAt)+'. Try fewer photos or an earlier contact.';
    if(f.reserveAt!==null)return 'Below reserve at '+timeString(f.reserveAt)+'. Reduce the panel angle or base power.';
    if(f.sent<GOAL&&f.mb>0)return round(f.mb,2)+' MB still onboard. Enable both contacts or try a faster radio.';
    if(f.sent<GOAL)return 'Only '+round(f.sent,2)+' MB captured. Shorten the interval between photos.';
    return 'Delivered '+round(f.sent,2)+' MB. Nothing lost. Lowest charge '+f.low.toFixed(2)+' Wh ('+round(100*f.low/CAPACITY,1)+'%).';
  }
  function result(){
    const f=active();
    const rows=frames.filter(a=>a.s<=f.s&&(a.s%60===0||a.s===f.s)).map(a=>({
      second:a.s,batteryWh:round(a.power),storedMB:round(a.mb,6),sentMB:round(a.sent,6),lostMB:a.dropped,
      solarW:round(a.solar),loadW:a.draw,imaging:a.imaging,contact:a.pass?(a.permitted?a.pass:'off'):'',txKbps:round(a.rate*.008,4)
    }));
    return {status:phase,input:{...plan},output:{elapsedSeconds:f.s,passed:phase==='complete'&&passed(f),batteryWh:round(f.power,4),
      minimumBatteryWh:round(f.low,4),generatedWh:round(f.solarWh,4),consumedWh:round(f.usedWh,4),curtailedWh:round(f.curtailedWh,4),
      framesTaken:f.images,storedMB:round(f.mb,6),peakStorageMB:round(f.peak,6),receivedMB:round(f.sent,6),lostMB:f.dropped,
      radioSeconds:round(f.txTime,3),reserveCrossedAtSecond:f.reserveAt,overflowAtSecond:f.overflowAt,shutdownAtSecond:f.deadAt},
      telemetry:rows}
  }

  // The camera looks slightly down on the satellite. All instrument positions
  // follow the same projected body axes, including the articulated array hinges.
  const mint='#65ead7',gold='#ffd391',snow='#f0f8ff',muted='#a8b9d0',alarm='#ff8c87';
  function surface(canvas){
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(window.devicePixelRatio||1,Math.min(4,3840/Math.max(w,1)));
    if(!w||!h)return null;
    if(canvas.width!==Math.ceil(w*dpr)||canvas.height!==Math.ceil(h*dpr)){
      canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr)
    }
    const c=canvas.getContext('2d');if(!c)return null;
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);c.clearRect(0,0,w,h);
    return {c,w,h}
  }
  function poly(c,points,fill,stroke,width=1){
    c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function dot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
  }
  function gradient(c,x,y,xx,yy,colors){
    const g=c.createLinearGradient(x,y,xx,yy);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function glow(c,x,y,r,core,edge){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,core);g.addColorStop(1,edge);dot(c,x,y,r,g)
  }
  function label(c,s,x,y,color,size=11,align='left',weight=600){
    c.font=weight+' '+size+'px "DM Sans",system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)
  }
  function spacecraft(c,cx,cy,k,t,plan,f){
    c.save();c.translate(cx,cy);
    const yaw=.361+.16*sin(t*tau),pitch=.36+.097*cos(2*t*tau),tilt=-plan.panelOffsetDeg*tau/360;
    c.rotate(-.134+.054*cos(t*tau));c.scale(k,k);
    function point(x,y,z){
      const z1=z*cos(yaw)-x*sin(yaw);
      return [x*cos(yaw)+z*sin(yaw),z1*sin(pitch)-y*cos(pitch)]
    }
    const shape=(arr,fill,edge,width)=>poly(c,arr.map(p=>point(...p)),fill,edge,width);
    const line=(a,b,color,width=1)=>shape([a,b],null,color,width);
    function cube(x,y,z,w,h,d,top,left,front,edge='#0b233b'){
      const a=x-w/2,b=x+w/2,u=y+h/2,v=y-h/2,j=z-d/2,l=z+d/2;
      shape([[a,u,j],[b,u,j],[b,u,l],[a,u,l]],top,edge,.62);
      shape([[a,u,l],[a,u,j],[a,v,j],[a,v,l]],left,edge,.62);
      shape([[a,u,l],[b,u,l],[b,v,l],[a,v,l]],front,edge,.62)
    }
    function disc(x,y,z,r,color,stroke,width=1,n=36){
      const ps=[];for(let i=0;i<n;i++)ps.push([x+r*cos(tau*i/n),y+r*sin(tau*i/n),z]);
      shape(ps,color,stroke,width)
    }
    function wing(side){
      const q=(a,b,z=0)=>[side*a,b*cos(tilt)-z*sin(tilt),b*sin(tilt)+z*cos(tilt)];
      const frame=(x,y,w,h,color,edge,width=.6)=>shape([q(x,y),q(x+w,y),q(x+w,y+h),q(x,y+h)],color,edge,width);
      line([0,0,0],q(84,0),'#0a2647',10);line([0,1,0],q(84,1),'#b8d6e7',5);
      for(const x of [52,65])cube(side*x,0,0,6,12,12,'#ffdf8d','#c08034','#f7b857');
      const bright=f.sun&&f.solar>1,sheen=Math.max(.16,cos(tilt));
      for(let s=0;s<2;s++){
        const start=76+s*84;
        for(let i=0;i<2;i++)line(q(start-7,i?26:-26),q(start+3,i?26:-26),'#e4a33f',4.4);
        frame(start,-39,80,78,'#182f5c','#d6e7ec',1.2);
        const panel=gradient(c,...point(...q(start,36)),...point(...q(start+79,-35)),bright?['#457cf1','#154198','#285abe','#073483']:['#38568a','#152e60','#152e59']);
        for(let col=0;col<5;col++)for(let row=0;row<4;row++){
          const a=start+2.8+15.04*col,b=-36.75+18.38*row;
          frame(a,b,14.05,17.5,panel,'#84bafa',.31);
          line(q(a+7,b),q(a+7,b+17.5),'#acc9f3',.25);
          line(q(a+1,b+8.75),q(a+13,b+8.75),'#89b0ed',.27)
        }
        for(const b of [-38.5,38.5])line(q(start,b),q(start+80,b),'#ffcf7f',1.65);
        if(bright){
          c.save();c.globalAlpha=.16*sheen;
          const w=25+31*sin(t*tau+s);
          shape([q(start+11,36),q(start+24,36),q(start+clamp(w+16,12,76),-36),q(start+clamp(w,2,62),-36)],'#c7f8ff');c.restore()
        }
      }
    }
    wing(1);
    // Antenna boom, dish, receiver and insulated service module.
    line([-19,29,-13],[-39,66,-14],'#e3edf2',4);
    line([14,41,-18],[31,63,-15],'#a6c5d6',2);
    const end=point(31,63,-15);dot(c,...end,2.7,f.deadAt===null?mint:alarm);
    c.save();c.translate(...point(-39,66,-14));c.rotate(-.61);
    c.beginPath();c.moveTo(-20,-4);c.quadraticCurveTo(0,26,20,-4);c.closePath();c.fillStyle='#7893b7';c.fill();
    c.beginPath();c.ellipse(0,-4,20,6.7,0,0,tau);c.fillStyle='#e2f0ff';c.fill();
    poly(c,[[-16,-4],[0,-17],[16,-4]],null,'#51708c',.9);dot(c,0,-17,2.3,'#ffd68c');c.restore();
    cube(0,0,0,91,80,75,'#cbddee','#556581','#dd9f33');
    cube(0,37,0,96,7,81,'#eef7ff','#829db9','#b1c7d5');
    cube(0,-37,0,96,7,81,'#b3c8de','#738caa','#94b4cb');
    const foil=gradient(c,-48,-8,44,38,['#d28129','#ffc862','#c1791f','#ffd779','#d69a37']);
    cube(0,0,39,89,64,4,'#ffdf93','#bd7730',foil);
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const x=-44+i*11,y=-31+15.5*j;
      shape([[x,y,41.1],[x+11,y+15.5,41.1],[x+11,y,41.1]],(i+j)%2?'#ffeab435':'#a74b042b')
    }
    for(const x of [-35,35]){
      cube(x,0,42,5.6,67,3,'#ffefb9','#a76513','#ffcd61');
      for(const y of [-28,28])disc(x,y,44,1.54,'#59451d');
      for(let j=0;j<6;j++)line([x-4,42,-28+j*11],[x+4,42,-28+j*11],'#597596',2)
    }
    cube(-2,45,1,39,8,43,'#364c6d','#6585a6','#192f4a');
    for(let j=0;j<9;j++)line([-18+j*4,50,-17],[-18+j*4,50,19],'#a3bbd0',1.38);
    for(let j=0;j<6;j++)line([-46,14+j*3,-24],[-46,14+j*3,24],'#1c324c',1.48);
    for(let j=0;j<4;j++)dot(c,...point(-46,-14,-14+j*10),1.83,f.power>0&&j<f.power/3?mint:'#19334e');
    // Optical payload, lens stack and asymmetric glint.
    disc(-1,-1,43,27,'#15263f','#ffd481',1.3,8);
    disc(-1,-1,46,24,'#486882','#adbfd1',1.4);
    disc(-1,-1,50,20,'#1c2b46','#99afc9',1.4);
    const glass=gradient(c,-8,10,19,28,['#306990','#051328',f.imaging?'#20cfc4':'#15487c']);
    disc(-1,-1,54,16,glass,'#070f22',3);
    disc(-1,-1,54,13,'#00000005','#589ccd',.81);disc(-1,-1,55,7,'#0d1a37','#84cdde',.72);
    disc(-7,6,55,2.8,'#daffff');disc(-2,9,55,1.29,'#bdeaff');
    if(f.imaging)glow(c,...point(-1,-1,54),27,'#72ffe39f','#72ffe300');
    wing(-1);
    for(const side of [-1,1]){
      const x=side*36;line([x,-40,4],[x,-48,4],'#a4c6d5',4);
      shape([[x-4,-48,4],[x+4,-48,4],[x+7,-55,4],[x-7,-55,4]],'#7e94ae','#c3dbe7',.82)
    }
    c.restore()
  }

  function renderScene(f){
    const surfaceData=surface(scene);if(!surfaceData)return;
    const {c,w,h}=surfaceData,clock=reduced.matches?0:second/SECONDS,osc=tau*clock,compact=w<500;
    const sunlight=clamp(Math.min(Math.abs(f.s-1620),Math.abs(f.s-3780))/96,0,.5);
    const glowLevel=.5+(f.sun?1:-1)*sunlight,mode=f.deadAt!==null?'Power off':f.rate?'Sending to '+f.pass:
      f.pass&&!f.permitted?'Pass '+f.pass+' off':f.pass?'Files sent':f.imaging?'Imaging':'Standby';
    const status=(f.sun?'Sunlit':'Eclipse')+'  ·  '+mode;
    c.fillStyle=gradient(c,0,0,w,h,['#050d20','#0c1c40','#10142e']);c.fillRect(0,0,w,h);
    c.save();c.globalAlpha=.38+.48*glowLevel;
    glow(c,.87*w,.19*h,w*.453,'#23505f','#3e5ca700');
    glow(c,.085*w,.482*h,.41*w,'#263562','#4f437900');c.restore();
    for(let i=1;i<166;i++){
      const u=((i*0.618034+clock*.24)%1)*w,v=((i*.351244+sin(i*3.24)*.183+2)%1)*h;
      dot(c,u,v,i%13===0?1.016:.432,i%5?'#cddfff8a':'#ffffff96')
    }
    if(glowLevel>0){
      c.save();c.globalAlpha=glowLevel;const x=w*(.889+.031*sin(osc)),y=h*(.258+.05*cos(osc));
      glow(c,x,y,w*.21,'#ffbc6c61','#ef893900');glow(c,x,y,w*.064,'#fff9de','#ffe3a400');
      dot(c,x,y,w*.0123,'#fff5da');poly(c,[[x-w*.09,y],[x+w*.09,y]],null,'#ffe1aa63',.78);c.restore()
    }
    // Sweep the ground image under a stationary camera. The enlarged spacecraft
    // and contact arcs illustrate operations, not a geographical ground track.
    const radius=w*1.06,ex=w*.484,ey=h*.712+radius+sin(osc)*h*.037;
    const ground=x=>ey-Math.sqrt(radius**2-(x-ex)**2);
    c.save();c.beginPath();c.arc(ex,ey,radius,0,tau);c.strokeStyle=f.sun?'#90eaff':'#416baf';c.lineWidth=3.8;
    c.shadowColor='#51b3ff';c.shadowBlur=18;c.stroke();c.shadowBlur=0;c.clip();
    c.fillStyle=gradient(c,0,ey-radius,0,h,[f.sun?'#3695b7':'#285688','#10446a','#0b2346','#071632']);c.fillRect(0,0,w,h);
    for(let j=-3;j<4;j++)for(let i=-1;i<=1;i++){
      const ox=w*((.48+j*.21+clock*2)%1+i),oy=ground(ox)+h*(.064+.044*cos(j)),coast=[];
      if(!Number.isFinite(oy)||ox<-w*.2||ox>w*1.2)continue;
      for(let n=0;n<67;n++){
        const a=n*tau/66,r=(.767+.17*cos(3*a+j)+.11*sin(7*a-j)+.078*sin(19*a));
        coast.push([ox+w*.112*cos(a)*r,oy+h*.103*sin(a)*r])
      }
      poly(c,coast,f.sun?'#3b898955':'#192c56','#6fbad177',.61);
      for(let q=0;q<13;q++)dot(c,ox+w*.073*sin(q*3.4+j),oy+h*.055*sin(q*1.725+j),.58+q%3*.17,f.sun?'#a1e1d872':'#ffe6a4c2')
    }
    c.strokeStyle='#e1eaff32';c.lineWidth=.73;
    for(let i=1;i<5;i++){c.beginPath();c.arc(ex,ey,radius-i*h*.067,0,tau);c.stroke()}
    for(let j=0;j<11;j++)poly(c,[[w*((j*.1+clock*.43)%1),h*.62],[w*((j*.1+clock*.43)%1.0)*1.23-.115*w,h]],null,'#cdefff28',.7);
    c.restore();
    const k=Math.min(w/617,h/358),x=w*.487+sin(osc*1.4)*w*.028,y=h*.442+.027*h*cos(osc*2.9);
    if(f.imaging){
      const px=w*(.558+.139*sin(osc*2.35));
      poly(c,[[x+18*k,y+20*k],[px-.075*w,ground(px-.075*w)],[px+.075*w,ground(px+.075*w)]],
        gradient(c,0,y,0,ground(px),['#65ead704','#65ead753']),'#79fff86b',.87)
    }
    if(f.pass){
      const q=(f.s/60-(f.pass==='A'?30:82))/8;
      const gx=w*(.181+q*.623),gy=ground(gx),color=f.rate?gold:muted;
      if(f.rate){
        c.save();c.setLineDash([5,5]);poly(c,[[x,y],[gx,gy]],null,gold,1.75);c.restore();
        for(let j=0;j<4;j++){
          const u=((reduced.matches?0:q*3.75)+j*.25)%1;dot(c,x+(gx-x)*u,y+(gy-y)*u,2.95,gold)
        }
      }
      glow(c,gx,gy,20,'#ffd391af','#edc97300');dot(c,gx,gy,5,color);
      c.strokeStyle=color;c.lineWidth=1.24;c.beginPath();c.arc(gx,gy,7.6+4*sin(q*tau*4),0,tau);c.stroke()
    }
    spacecraft(c,x,y,k,clock,plan,f);
    const size=compact?10:12,head=compact?14:20;
    label(c,phase==='complete'?'Orbit complete':status,head,h-(compact?71:83),f.deadAt!==null?alarm:f.sun?gold:snow,size);
    let right=f.deadAt!==null?'No power':f.rate?plan.radioKbps+' kbps':f.pass&&!f.permitted?'Radio off':f.pass?'Radio idle':
      f.s<1620?'Shadow in '+timeString(1620-f.s):f.s<1800?'A in '+timeString(1800-f.s):
      f.s<3780?'Sun in '+timeString(3780-f.s):f.s<4920?'B in '+timeString(4920-f.s):'End of pass';
    if(phase==='complete')right=round(f.dropped,2)+' MB lost';
    label(c,right,w-head,h-(compact?71:83),snow,size,'right');
    scene.setAttribute('aria-label',timeString(f.s)+' elapsed. '+status+'. '+right+'.')
  }
  function renderChart(f){
    const surf=surface(chart);if(!surf)return;
    const {c,w,h}=surf,left=23,right=w-24,bottom=h-19,top=16,height=bottom-top;
    const x=m=>left+(right-left)*m/90, y=t=>bottom-t*height;
    c.fillStyle='#132a45';c.fillRect(left,top,right-left,height);
    c.fillStyle='#080f24';c.fillRect(x(27),top,x(63)-x(27),height);
    for(const [t,k] of [[1,12],[.5,6],[0,0]]){
      poly(c,[[left,y(t)],[right,y(t)]],null,'#304461',.77);
      label(c,String(k),left-5,y(t),mint,10,'right');
      label(c,String(32*t),right+5,y(t),gold,10);
    }
    for(const m of [0,15,30,45,60,75,90])label(c,m+(m===90?'m':''),x(m),h-6,muted,10,'center');
    for(const [a,b,ok,name] of [[30,38,plan.passA,'A'],[82,90,plan.passB,'B']]){
      c.fillStyle=ok?'#366e8f61':'#4d354b87';c.fillRect(x(a),top,x(b)-x(a),height);
      label(c,name+(ok?'':' ×'),x(a+4),7,ok?mint:alarm,10,'center');
      poly(c,[[x(a),top-2],[x(b),top-2]],null,ok?mint:alarm,2)
    }
    label(c,'27–63 min',x(46),7,muted,10,'center');
    c.save();c.setLineDash([3,4]);poly(c,[[left,y(.3)],[right,y(.3)]],null,'#fd8192ab',1.1);c.restore();
    function trace(data,to,referenceLine){
      for(const [key,max,color] of [['power',CAPACITY,mint],['mb',BUFFER,gold]]){
        c.save();c.lineJoin='round';
        if(referenceLine){c.globalAlpha=.41;c.setLineDash([4,4])}
        const points=[];
        for(let i=0;i<=to;i+=15){
          const v=data[i][key];
          if(key==='mb'&&i&&v>data[i-15][key])points.push([x(i/60),y(data[i-15][key]/max)]);
          points.push([x(i/60),y(v/max)])
        }
        const tip=[x(to/60),y(data[to][key]/max)];points.push(tip);
        poly(c,points,null,color,referenceLine?1.3:1.94);
        if(!referenceLine)dot(c,...tip,3.12,color);c.restore()
      }
    }
    if(reference)trace(reference,SECONDS,true);
    trace(frames,f.s,false);
    const xx=x(f.s/60);poly(c,[[xx,top],[xx,bottom]],null,'#dddffda3',1.23);
    if(f.overflowAt!==null)dot(c,x(f.overflowAt/60),top,3.6,alarm);
    if(f.reserveAt!==null)dot(c,x(f.reserveAt/60),y(.3),3.6,alarm);
    chart.setAttribute('aria-label','Battery '+f.power.toFixed(2)+' Wh, minimum '+f.low.toFixed(2)+' Wh. Stored '+f.mb.toFixed(2)+' MB, peak '+f.peak.toFixed(2)+' MB. Pink line marks the 30% reserve.')
  }

  function note(text,kind=''){
    if(message.textContent!==text)message.textContent=text;
    message.dataset.kind=kind;
    const spoken=phase==='running'?'Orbit running.':text;
    if(voice.textContent!==spoken)voice.textContent=spoken
  }
  function refresh(){
    const f=active(),ended=phase==='complete',good=passed(f);
    renderScene(f);renderChart(f);
    const values=[f.solar.toFixed(1)+' W',f.draw.toFixed(1)+' W',f.power.toFixed(2)+' Wh',f.mb.toFixed(2)+' MB',f.sent.toFixed(2)+' MB'];
    numbers.forEach((o,i)=>{if(o.textContent!==values[i])o.textContent=values[i]});
    numbers[2].dataset.warn=String(f.power<RESERVE);numbers[3].dataset.warn=String(f.dropped>0);
    clock.textContent=timeString(f.s);slider.value=Math.floor(f.s/60);
    slider.setAttribute('aria-valuetext',Math.floor(f.s/60)+' minutes, '+(f.s%60)+' seconds');
    const mode=f.deadAt!==null?'Off':f.rate?'Downlink '+f.pass:f.imaging?'Camera':f.pass&&!f.permitted?'Missed pass':f.sun?(f.solar>f.draw?'Charging':'On battery'):'Eclipse';
    const flag=ended?(good?'Target met':'Try again'):phase==='running'?mode:phase==='ready'?'Ready to fly':'Paused';
    if(flag!==state.textContent)state.textContent=flag;
    state.dataset.state=ended?(good?'pass':'fail'):phase;
    const btn=phase==='running'?'Pause':ended||f.s===SECONDS?'Replay orbit':phase==='paused'?'Resume':'Run orbit';
    if(runBtn.textContent!==btn)runBtn.textContent=btn;
    const tip=reference?'Dashes show last flight':phase==='running'?'600× speed':phase==='ready'?'90 min in 9 s':'Scrub to inspect';
    if(explain.textContent!==tip)explain.textContent=tip;
    if(ended)note(assessment(f),good?'pass':'fail');
    else if(phase==='ready'){
      if(reference)note('Previous flight sent '+round(reference[SECONDS].sent,2)+' MB. Run again to compare the traces.');
      else note('Run the first flight. Then switch off A and watch storage as the second photo strip begins.')
    }else if(f.deadAt!==null||f.reserveAt!==null||f.dropped>0)note(assessment(f),'fail');
    else if(f.s===SECONDS)note('End of the preview. Replay the orbit to check the mission.');
    else if(f.pass&&!f.permitted)note('Contact '+f.pass+' is switched off. The camera files stay in storage.');
    else if(f.rate)note('Contact '+f.pass+' is open. Radio power rises by '+radios[plan.radioKbps]+' W as stored files reach Earth.');
    else if(!f.sun)note('Earth blocks sunlight from minute 27 to 63. The battery alone powers the satellite.');
    else if(f.s<1440||f.s>=3840&&f.s<4800)note('Each one-minute photo adds 2 MB and draws an extra 6 W while the shutter is active.');
    else if(f.pass)note('The buffer is empty. The radio switches off even though the ground station is still in view.');
    else note('Between imaging strips the camera rests. The array supplies up to '+round(12*cos(plan.panelOffsetDeg*Math.PI/180),1)+' W in sunlight.')
  }
  function step(now){
    if(!host.isConnected||phase!=='running')return;
    second=Math.min(SECONDS,Math.max(second,(now-started)*SPEED/1000));
    if(second>=SECONDS)phase='complete';
    refresh();
    if(phase==='running')raf=requestAnimationFrame(step)
  }
  function resume(){
    cancelAnimationFrame(raf);started=performance.now()-second*1000/SPEED;
    phase='running';refresh();raf=requestAnimationFrame(step)
  }
  function run(){second=0;resume()}
  function reset(){
    cancelAnimationFrame(raf);form.reset();second=0;phase='ready';plan={...initial};
    reference=null;frames=flight(plan);$('[data-angle]').textContent=plan.panelOffsetDeg+'°';refresh()
  }
  runBtn.addEventListener('click',()=>{
    if(phase==='running'){cancelAnimationFrame(raf);phase='paused';refresh()}
    else if(phase==='paused'&&second<SECONDS)resume();
    else run()
  });
  $('[data-action="reset"]').addEventListener('click',reset);
  slider.addEventListener('input',()=>{
    cancelAnimationFrame(raf);second=Number(slider.value)*60;phase='paused';refresh()
  });
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',()=>{
    const get=name=>Number(form.elements.namedItem(name).value);
    const next={panelOffsetDeg:get('panelOffsetDeg'),busW:get('busW'),captureEveryMin:get('captureEveryMin'),
      radioKbps:get('radioKbps'),passA:form.elements.passA.checked,passB:form.elements.passB.checked};
    if(phase==='complete'){reference=frames;second=0;phase='ready'}
    plan=next;frames=flight(plan);$('[data-angle]').textContent=plan.panelOffsetDeg+'°';refresh()
  });
  // Any edit defines a new whole-orbit plan. The clock stays put during a
  // paused inspection, so students can examine exactly the same minute.
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(()=>{if(host.isConnected)refresh();else observer.disconnect()});
    observer.observe(scene);observer.observe(chart)
  }else window.addEventListener('resize',refresh);
  refresh();
  return {run,reset,result}
}


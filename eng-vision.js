// Standalone, offline-friendly computer vision workbench. No camera or storage.
function mountVision(host) {
  'use strict';
  const W = 480, H = 270, MIN = 180, DEFAULT = 18;
  // The fixtures have independent labels. The detector receives only RGBA pixels.
  const fixtures = {
    sample: [['brass',174,137,79],['teal',380,101,47],['chrome',356,208,23]],
    line: [['brass',87,155,52],['teal',216,97,50],['brass',353,159,60],['chrome',375,57,19],['chrome',182,199,22]],
    faded: [['brass',78,94,47],['brass',398,150,51],['faded',222,166,58],['teal',288,67,30]],
    decoy: [['brass',95,155,55],['stamp',244,97,39],['brass',389,159,52],['teal',193,200,22]],
    paired: [['brass',181,136,59],['brass',299,136,59],['teal',69,75,28],['chrome',413,205,21]]
  };
  const materials = {brass:[245,164,51],teal:[43,202,195],chrome:[155,183,218],faded:[209,135,85],stamp:[245,164,51]};
  function scene(id) {
    const pix = new Uint8ClampedArray(W*H*4), target=[];
    const put=(x,y,r,g,b)=>{
      const i=4*(y*W+x);
      pix[i]=Math.floor(r);pix[i+1]=Math.floor(g);pix[i+2]=Math.floor(b);pix[i+3]=255;
    };
    // Machined dark belt, brushed rails and fasteners.
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){
      const edge=Math.min(y,H-y-1), seam=(x+6)%120;
      const noise=((x*31+y*83+x*y*41)%11)-5;
      const wash=1-(x-150)**2/180000-(y-76)**2/90000;
      let v=44+23*wash+noise+((x+y)%5===0?4:0);
      if(seam<4) v=[12,15,36,86][seam];
      if(edge===22||edge===H/2-1) v+=seam%12<7?7:-4;
      if(edge<30) v*=.50+edge/60;
      if(edge<21){
        v=([47,43,38,25,33,81,127,87,63,58,49,54,53,42,48,68,30,20,12,18,20][edge])+noise;
        if(edge===5&&seam>10&&seam<52) v=205;
        const d=(seam-72)**2+(edge-10)**2;
        if(d<20) v=d>12?117:(edge===10?10:45);
      }
      if(edge>26&&edge<32&&(x+y)%19<4) v+=26;
      put(x,y,v*.38,v*.73,v);
    }
    for(const [k,cx,cy,r] of fixtures[id]){
      if(k==='brass'||k==='faded') target.push([cx-r,cy-r,cx+r,cy+r]);
      const square=k==='stamp', base=materials[k];
      for(let y=Math.max(0,cy-r-3);y<Math.min(H,cy+r+14);y++){
        for(let x=Math.max(0,cx-r-3);x<Math.min(W,cx+r+10);x++){
          const dx=x+.5-cx,dy=y+.5-cy;
          const dist=(a,b)=>square?Math.max(Math.abs(a),Math.abs(b)):Math.sqrt(a*a+b*b);
          const d=dist(dx,dy)/r, below=dist(dx-2,dy-7)/r, i=(y*W+x)*4;
          if(below<1.12&&(square||below>.26)){
            const a=below<.96?.28:.28+4*(below-.96);
            put(x,y,pix[i]*a,pix[i+1]*a,pix[i+2]*a);
          }
          if(below<1&&(square||below>.36)) put(x,y,23,34,48);
          if(d>1||(!square&&d<.34)) continue;
          const angle=Math.atan2(dy,dx),facing=Math.cos(angle+2.05);
          let light=.72+.15*Math.cos(2*angle+1.1)+.08*Math.sin(5*angle-.9)+.05*Math.cos(10*angle);
          let white=0;
          if(d>.93) light=.65+.27*facing;
          if(d>.985) {light=.77; white=31;}
          if((d>.87&&d<.89)||(d>.51&&d<.535)) light*=.52;
          if(d<.43) light=.57-.30*facing;
          if(d>.45&&d<.48) white=22;
          if(d>=.57&&d<=.8){
            white=Math.floor(20*Math.max(0,Math.cos(2*angle+1.05))**5);
            if(k==='teal'&&Math.sin(14*angle)>.35)light*=.55;
            if(square&&Math.abs(dy)<r*.13)light=.48;
          }
          light+=((x*71+y*17+x*y*23)%13-6)*.003+Math.sin(d*135)*.026;
          const band=Math.floor(255*light);
          put(x,y,...base.map(n=>n*band/255+white));
        }
      }
    }
    return {pix,target,area:[0,0,W,H],id};
  }

  // RGB chromaticity suppresses changes in brightness. Median of the box
  // tolerates incidental background if the sample is mostly the intended color.
  function channel(pix,i,c) {
    const sum=pix[i]+pix[i+1]+pix[i+2];
    return sum?Math.floor(pix[i+c]*255/sum):0;
  }
  function learn(pix,[x0,y0,x1,y1]) {
    const bins=[new Uint32Array(256),new Uint32Array(256),new Uint32Array(256)];
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const i=4*(y*W+x);
      for(let c=0;c<3;c++)bins[c][channel(pix,i,c)]++;
    }
    const mid=(x1-x0)*(y1-y0)/2;
    return bins.map(row=>{
      let n=0;
      for(let j=0;j<256;j++){n+=row[j];if(n>mid)return j;}
      throw Error('Choose a larger sample.');
    });
  }
  function locate(pix,[x0,y0,x1,y1],model,limit,hollow) {
    const mask = new Uint8Array(W*H), q=new Int32Array(W*H), boxes=[];
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const idx=y*W+x, i=idx*4;
      let d=0;
      for(let c=0;c<3;c++)d+=(channel(pix,i,c)-model[c])**2;
      if(d<=limit*limit)mask[idx]=1;
    }
    function push(j,end){
      if(mask[j]===1){q[end++]=j;mask[j]=2;}
      return end;
    }
    for(let p=0;p<mask.length;p++){
      if(mask[p]!==1)continue;
      let left=W,top=H,right=0,bottom=0,end=push(p,0);
      for(let j=0;j<end;j++){
        const t=q[j],x=t%W,y=Math.floor(t/W);
        left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
        if(x>0)end=push(t-1,end);
        if(x<W-1)end=push(t+1,end);
        if(y>0)end=push(t-W,end);
        if(y<H-1)end=push(t+W,end);
      }
      if(end<MIN)continue;
      const center=Math.floor((left+right)/2)+W*Math.floor((top+bottom)/2);
      if(hollow&&mask[center])continue;
      boxes.push([left,top,right+1,bottom+1]);
    }
    return {boxes,mask};
  }
  function overlap(a,b){
    const area=r=>(r[2]-r[0])*(r[3]-r[1]);
    const common=Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*
      Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
    return common/(area(a)+area(b)-common);
  }
  function measure(boxes,truth){
    const available=new Set(truth.keys()),pairs=[],hits=new Set();
    for(const [i,b] of boxes.entries())for(const [j,t] of truth.entries()){
      const o=overlap(b,t);
      if(o>=.5)pairs.push({i,j,o});
    }
    let total=0;
    // One detection per label. Ties follow scan order.
    for(const {i,j,o} of pairs.sort((a,b)=>b.o-a.o||a.i-b.i||a.j-b.j)){
      if(hits.has(i)||!available.has(j))continue;
      hits.add(i);available.delete(j);total+=o;
    }
    const count=hits.size, round=n=>Number(n.toFixed(4));
    return {hits,misses:available,stats:{
      detections:boxes.length,targets:truth.length,matched:count,falsePositives:boxes.length-count,
      missed:truth.length-count,precision:boxes.length?round(count/boxes.length):null,
      recall:truth.length?round(count/truth.length):null,meanIoU:count?round(total/count):null
    }};
  }
  // Viewer. The scored frames are never painted with annotations.
  host.innerHTML=`
    <div class="ev-tools">
      <label class="ev-select"><span>Test scene</span>
        <select data-v="case">
          <option value="line">Packing line</option>
          <option value="faded">Faded finish</option>
          <option value="decoy">Look-alike</option>
          <option value="paired">Touching parts</option>
          <option value="photo" hidden>My test photo</option>
        </select>
      </label>
      <label class="ev-range"><span>Color tolerance <output data-v="value">18</output></span>
        <input data-v="limit" type="range" min="3" max="74" step="1" value="18">
      </label>
      <label class="ev-option"><input data-v="hollow" type="checkbox">Check for a hole</label>
      <div class="ev-go">
        <button data-v="reset" type="button">Reset</button>
        <button data-v="run" type="button"><span aria-hidden="true">▶</span> Run detector</button>
      </div>
    </div>
    <div class="ev-frames">
      <section class="ev-frame">
        <div class="ev-title">
          <strong><b>01</b> Teach a color</strong>
          <label class="ev-pick">Choose photo<input data-v="trainFile" type="file" accept="image/jpeg,image/webp,image/png" aria-label="Choose local training photo"></label>
        </div>
        <canvas data-v="train" width="960" height="540" tabindex="0" aria-label="Training frame. Drag a box over a single object. Use arrow keys to move the box and Shift plus arrows to resize."></canvas>
        <div class="ev-caption">
          <span data-v="sampleNote">Box one brass washer.</span>
          <button data-v="retrain" type="button">Use sample</button>
        </div>
      </section>
      <section class="ev-frame">
        <div class="ev-title">
          <strong><b>02</b> Find matches</strong>
          <label class="ev-pick">Choose photo<input data-v="testFile" type="file" accept="image/jpeg,image/webp,image/png" aria-label="Choose local test photo"></label>
        </div>
        <canvas data-v="test" width="960" height="540" role="img" aria-label="Packing line with two brass washers, one blue ring and two steel rings."></canvas>
        <div class="ev-caption">
          <span class="ev-key"><span>Reference</span><span>Detected</span></span>
          <label class="ev-option"><input data-v="mask" type="checkbox">See mask</label>
        </div>
        <div data-v="annotations" class="ev-mark" hidden>
          <span data-v="markNote">Optional. Drag a box around every target for scoring.</span>
          <button type="button" data-v="label">Add box</button>
          <button type="button" data-v="undo">Undo</button>
        </div>
      </section>
    </div>
    <div class="ev-report" role="status" aria-live="polite" aria-atomic="true">
      <div class="ev-scores">
        <div><span>Detected</span><strong data-v="objects">—</strong></div>
        <div><span>Precision</span><strong data-v="p">—</strong></div>
        <div><span>Recall</span><strong data-v="r">—</strong></div>
        <div><span>Mean IoU</span><strong data-v="iou">—</strong></div>
      </div>
      <div class="ev-summary">
        <strong data-v="labelText"></strong>
        <span data-v="insight"></span>
      </div>
    </div>
    <p data-v="error" class="ev-error" role="alert" hidden></p>
    <div class="ev-credit">
      <span data-v="source">Generated scenes · JavaScript runs on your device.</span>
      <details>
        <summary>Photos, controls &amp; scoring</summary>
        <div>
          <p>Use photos of objects only. JPEG, PNG or WebP, up to 8 MB and 20 megapixels. Photos stay in this tab. Reset clears both. The original files stay on your device.</p>
          <p>Drag a tight box around an object in the left frame. On a keyboard, focus the image, then use the arrows to move and Shift + arrows to resize. Choose a different test image. For optional scoring, mark every target on your test photo. Use Enter to save a keyboard selection.</p>
          <p>Run learns the median color proportions in your box, then searches a separate 480 × 270 frame. Higher tolerance admits more colors. Touching pixels form one region. Regions under 180 pixels drop out. The hole check rejects regions whose middle pixel matches.</p>
          <p>Dashed boxes mark targets. A detection counts if intersection divided by union (IoU) is at least 0.50, pairing the strongest overlaps first and using each box once. Precision is the share of detections matched. Recall is the share of targets found. Mean IoU averages matched pairs only. A dash means there is no denominator.</p>
          <p>Built-in scores measure brass washer detection in generated scenes. Changing the sample keeps those labels. Your own labels are self-reported. This color model cannot recognize an object by meaning.</p>
        </div>
      </details>
    </div>`;
  const get=k=>host.querySelector('[data-v="'+k+'"]');
  const say=(k,t)=>{get(k).textContent=t;};
  const train=get('train'), test=get('test'), selector=get('case');
  const context=c=>c.getContext('2d',{alpha:false});
  const buffer=document.createElement('canvas');buffer.width=W;buffer.height=H;
  const source=context(buffer);
  const images={}; // Built-in frames only. Local photos are never cached.
  const loadScene=id=>images[id]||(images[id]=scene(id));
  const token={train:0,test:0},pending={train:false,test:false};
  let reference,frame,selection,view,runData=null,playing=0,scan=0,drag=null,mark=null;
  function inputs(){
    return {training:reference.id,scene:frame.id,tolerance:Number(get('limit').value),
      checkCenter:get('hollow').checked,reference:frame.id==='photo'?(frame.target.length?'user':'none'):'generated'};
  }
  function result(){
    return {status:pending.train||pending.test?'loading':runData?'complete':'ready',input:inputs(),
      output:runData?{...runData.stats}:null};
  }
  const pct=n=>n==null?'—':(n*100).toFixed(1).replace(/\.0$/,'')+'%';
  const guides={
    line:'Find the two brass washers. Then test the faded finish.',
    faded:'One washer has faded. Increase tolerance to recover the missed part.',
    decoy:'One gold part is solid. Try the hole check to reject a false alarm.',
    paired:'Two washers touch. Can a color mask separate them?',
    photo:'Choose a distinct training photo and draw a tight box around the object.'
  };
  const descriptions={
    line:'Two brass washers, one teal ring and two steel rings on a conveyor.',
    faded:'Two bright brass washers, one dull brass washer and one teal ring.',
    decoy:'Two brass washers, a gold square and one small teal ring.',
    paired:'Two brass washers touch at their outside edges.',
    photo:'Local test photo. Mark optional targets with Add box and the arrow keys.'
  };
  function report(){
    const stats=runData?.stats, targets=frame.target.length;
    say('objects',String(stats?.detections??'—'));
    say('p',pct(stats?.precision));say('r',pct(stats?.recall));
    say('iou',stats?.meanIoU==null?'—':stats.meanIoU.toFixed(2));
    const local=reference.id==='photo'||frame.id==='photo';
    say('source',(local?'Local photos stay in this tab':'Generated training and test scenes')+' · Detector runs in JavaScript.');
    const head=stats&&targets?stats.matched+' of '+targets+' matched · '+stats.falsePositives+' false · '+stats.missed+' missed':
      stats?'Unlabeled photo · no score':(targets?targets+' reference boxes':'No labels yet');
    say('labelText',head);
    let tip=guides[frame.id];
    if(stats){
      if(frame.id==='photo')tip=targets?'Scored against your labels. Box all targets for a fair comparison.':'Mark the targets in your photo to measure accuracy.';
      else if(frame.id==='paired'&&stats.meanIoU===.5)tip='One box spans two washers. Only one can count. Inspect the mask.';
      else if(stats.missed>0&&frame.id==='faded')tip='The dull ring lies outside this color range. Try tolerance 36.';
      else if(stats.falsePositives>0&&frame.id==='decoy')tip='The square has the same color. Enable the hole check and run again.';
      else if(stats.missed>0||stats.falsePositives>0)tip='Inspect the mask. Try a tighter sample or a different tolerance.';
      else if(frame.id==='line')tip='Next test a tougher scene. Choose Faded finish, then run again.';
      else tip='All labels matched in this scene. Try the touching parts next.';
    }
    say('insight',tip);
    say('sampleNote','Sample '+(selection[2]-selection[0])+' × '+(selection[3]-selection[1])+' px · Drag to change');
    get('annotations').hidden=frame.id!=='photo';
    get('undo').disabled=!targets||!!mark;
    say('label',mark?'Save box':'Add box');
    say('markNote',mark?'Drag, then save. Escape cancels.':'Mark each target for scoring · '+targets+' of 24 boxes');
    get('label').disabled=targets>=24&&!mark;
    test.tabIndex=mark?0:-1;
    test.classList.toggle('ev-edit',!!mark);
    test.setAttribute('aria-label',mark?'Drag a box. Use arrows to move, Shift plus arrows to resize, Enter to save or Escape to cancel.':
      descriptions[frame.id]+(stats?' '+head:''));
    get('run').disabled=!!mark||pending.train||pending.test;
    get('mask').disabled=!runData;
  }
  function paint(canvas,pic,mask){
    source.putImageData(new ImageData(pic.pix,W,H),0,0);
    if(mask){
      const m=source.getImageData(0,0,W,H);
      for(let i=0;i<mask.length;i++){
        const j=i*4;
        m.data[j]=mask[i]?92:7;m.data[j+1]=mask[i]?237:20;m.data[j+2]=mask[i]?204:39;
      }
      source.putImageData(m,0,0);
    }
    const ctx=context(canvas);ctx.setTransform(2,0,0,2,0,0);ctx.drawImage(buffer,0,0);
    return ctx;
  }
  function box(ctx,[x,y,x1,y1],color,tag='',dashed=false,inset=0){
    const w=x1-x,h=y1-y;
    ctx.save();ctx.lineWidth=1.7;ctx.strokeStyle=color;
    ctx.shadowColor='#041022';ctx.shadowBlur=5;
    if(dashed)ctx.setLineDash([5,4]);
    ctx.strokeRect(x-inset,y-inset,w+2*inset,h+2*inset);
    if(tag){
      ctx.fillStyle=color;ctx.font='bold 12px system-ui';ctx.setLineDash([]);
      const width=ctx.measureText(tag).width+12,xx=Math.min(W-width,Math.max(0,x-inset)),yy=y>=22?y-20:y;
      ctx.fillRect(xx,yy,width,19);ctx.shadowBlur=0;ctx.fillStyle='#041629';ctx.fillText(tag,xx+6,yy+14);
    }
    ctx.restore();
  }
  function sample(){
    const ctx=paint(train,reference);
    const [x,y,x1,y1]=selection;
    ctx.fillStyle='rgba(3,12,31,.37)';ctx.beginPath();ctx.rect(0,0,W,H);ctx.rect(x,y,x1-x,y1-y);
    ctx.fill('evenodd');
    box(ctx,selection,'#ffd391','Sample');
    ctx.fillStyle='#ffeec6';
    for(const a of [x,x1])for(const b of [y,y1])ctx.fillRect(a-2.5,b-2.5,5,5);
  }
  function stage(progress=1){
    const ctx=paint(test,frame,get('mask').checked&&runData?.mask);
    if(runData){
      for(const [i,b] of runData.boxes.entries()){
        if(b[0]>W*progress)continue;
        const wrong=frame.target.length&& !runData.hits.has(i);
        box(ctx,b,wrong?'#ff9786':'#65ead7',wrong?'False':String(i+1).padStart(2,'0'));
      }
    }
    for(const [i,b] of frame.target.entries()){
      const missed=runData?.misses.has(i);
      box(ctx,b,'#ffdb96',missed&&progress===1?'Miss':'',true,3);
    }
    if(mark)box(ctx,mark,'#ffdb96','Label');
    if(progress<1){
      const spot=progress*W,grad=ctx.createLinearGradient(spot-65,0,spot,0);
      grad.addColorStop(0,'rgba(70,255,216,0)');grad.addColorStop(1,'rgba(70,255,216,.34)');
      ctx.fillStyle=grad;ctx.fillRect(spot-65,0,65,H);ctx.fillStyle='#98ffeb';ctx.fillRect(spot,0,2,H);
    }
  }
  function stop(){cancelAnimationFrame(playing);playing=0;}
  function invalidate(){
    stop();runData=null;get('mask').checked=false;
    say('value',get('limit').value);sample();stage();report();
  }
  function run(){
    if(pending.train||pending.test||mark)return result();
    stop();
    const model=learn(reference.pix,selection);
    const {boxes,mask}=locate(frame.pix,frame.area,model,Number(get('limit').value),get('hollow').checked);
    const judged=frame.target.length?measure(boxes,frame.target):
      {hits:new Set(),misses:new Set(),stats:{detections:boxes.length,targets:null,matched:null,falsePositives:null,missed:null,precision:null,recall:null,meanIoU:null}};
    runData={...judged,boxes,mask};
    report();sample();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden)stage();
    else {
      scan=performance.now();
      const tick=now=>{
        const progress=Math.min(1,Math.max(0,(now-scan)/1050));
        stage(progress);
        if(progress<1)playing=requestAnimationFrame(tick);
        else playing=0;
      };
      tick(scan);
    }
    return result();
  }
  function clearError(){say('error','');get('error').hidden=true;}
  function newSample(){
    token.train++;pending.train=false;
    reference=loadScene('sample');selection=reference.target[0].slice();
    get('trainFile').value='';drag=null;
  }
  function chooseScene(id){
    token.test++;pending.test=false;
    frame=loadScene(id);drag=null;mark=null;selector.value=id;
    selector.querySelector('[value="photo"]').hidden=true;
    get('testFile').value='';clearError();invalidate();
  }
  function reset(){
    get('limit').value=String(DEFAULT);get('hollow').checked=false;
    newSample();chooseScene('line');return result();
  }
  function centered([x,y,r,b]){
    return [Math.floor(x+(r-x)*.32),Math.floor(y+(b-y)*.26),Math.ceil(x+(r-x)*.68),Math.ceil(y+(b-y)*.74)];
  }
  async function importPhoto(side){
    const input=get(side+'File'), file=input.files[0];
    if(!file)return;
    input.value='';
    const turn=++token[side];pending[side]=true;drag=null;clearError();invalidate();
    let pic;
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8000000||!file.size)
        throw Error('file');
      const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
      if(!((bytes[0]===255&&bytes[1]===216&&bytes[2]===255)||
        (bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71)||
        (String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP')))throw Error('file');
      if(token[side]!==turn)return;
      pic=await createImageBitmap(file);
      if(token[side]!==turn)return;
      if(pic.width*pic.height>20000000||!pic.width||!pic.height)throw Error('size');
      const scale=Math.min(W/pic.width,H/pic.height);
      const w=Math.round(pic.width*scale),h=Math.round(pic.height*scale);
      if(w<24||h<24)throw Error('size');
      const x=Math.floor((W-w)/2),y=Math.floor((H-h)/2);
      source.fillStyle='#071229';source.fillRect(0,0,W,H);
      source.drawImage(pic,0,0,pic.width,pic.height,x,y,w,h);
      const loaded={id:'photo',area:[x,y,x+w,y+h],pix:source.getImageData(0,0,W,H).data,target:[]};
      if(side==='train'){
        reference=loaded;selection=centered(loaded.area);
      }else{
        frame=loaded;mark=null;
        selector.querySelector('[value="photo"]').hidden=false;selector.value='photo';
      }
    }catch{
      if(token[side]===turn){
        say('error','This photo could not open. Choose a JPEG, PNG or WebP under 8 MB and 20 megapixels. Avoid very narrow panoramas. The previous frame is unchanged.');
        get('error').hidden=false;
      }
    }finally{
      pic?.close();
      if(token[side]===turn){pending[side]=false;invalidate();}
    }
  }
  function edit(canvas){
    const isTrain=canvas===train;
    const area=()=>isTrain?reference.area:frame.area;
    const current=()=>isTrain?selection:mark;
    const clamp=(a,v,b)=>Math.min(b,Math.max(a,v));
    function assign(rect){
      if(isTrain)selection=rect;
      else mark=rect;
    }
    const point=e=>{
      const r=canvas.getBoundingClientRect(),[a,b,c,d]=area();
      return [clamp(a,Math.round(W*(e.clientX-r.left)/r.width),c),clamp(b,Math.round(H*(e.clientY-r.top)/r.height),d)];
    };
    function refresh(){if(isTrain)sample();else stage();}
    function shifted(rect,dx,dy,resize){
      const [a,b,c,d]=area(),[x,y,r,t]=rect;
      if(resize)return [x,y,clamp(x+4,r+dx,c),clamp(y+4,t+dy,d)];
      dx=clamp(a-x,dx,c-r);dy=clamp(b-y,dy,d-t);return [x+dx,y+dy,r+dx,t+dy];
    }
    canvas.addEventListener('pointerdown',e=>{
      if(!current()||e.button!==0||!e.isPrimary||drag)return;
      canvas.setPointerCapture(e.pointerId);
      drag={canvas,start:point(e),before:current().slice(),id:e.pointerId};
      invalidate();
    });
    const match=e=>drag?.canvas===canvas&&drag.id===e.pointerId;
    canvas.addEventListener('pointermove',e=>{
      if(!match(e))return;
      const [x,y]=drag.start,[r,b]=point(e);
      if(Math.abs(x-r)<4||Math.abs(y-b)<4)return;
      assign([Math.min(x,r),Math.min(y,b),Math.max(x,r),Math.max(y,b)]);refresh();
    });
    canvas.addEventListener('pointerup',e=>{
      if(!match(e))return;
      const [x,y]=drag.start,[r,b]=point(e);
      if(Math.abs(x-r)>=4&&Math.abs(y-b)>=4)assign([Math.min(x,r),Math.min(y,b),Math.max(x,r),Math.max(y,b)]);
      else{
        const [l,t,rr,bb]=drag.before;
        assign(shifted(drag.before,Math.round(x-(l+rr)/2),Math.round(y-(t+bb)/2),false));
      }
      drag=null;invalidate();
    });
    for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
      if(!match(e))return;
      assign(drag.before);drag=null;invalidate();
    });
    canvas.addEventListener('keydown',e=>{
      if(!current())return;
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(dir){e.preventDefault();const step=e.altKey?1:4;assign(shifted(current(),dir[0]*step,dir[1]*step,e.shiftKey));invalidate();}
      if(!isTrain&&e.key==='Enter'){e.preventDefault();get('label').click();}
      if(!isTrain&&e.key==='Escape'){e.preventDefault();mark=null;drag=null;invalidate();get('label').focus();}
    });
  }
  get('reset').addEventListener('click',reset);
  get('run').addEventListener('click',run);
  get('retrain').addEventListener('click',()=>{newSample();clearError();invalidate();});
  get('limit').addEventListener('input',invalidate);
  get('hollow').addEventListener('change',invalidate);
  get('mask').addEventListener('change',()=>{stop();stage();});
  for(const side of ['train','test'])get(side+'File').addEventListener('change',()=>importPhoto(side));
  selector.addEventListener('change',()=>{if(selector.value!=='photo')chooseScene(selector.value);});
  get('label').addEventListener('click',()=>{
    if(frame.id!=='photo')return;
    if(mark){frame.target.push(mark);mark=null;invalidate();get('undo').focus();}
    else{mark=centered(frame.area);invalidate();test.focus();}
  });
  get('undo').addEventListener('click',()=>{frame.target.pop();invalidate();});
  edit(train);edit(test);reset();
  return {run,reset,result};
}


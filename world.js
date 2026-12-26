'use strict';
// Three defined collections. Coordinates are approximate points of interest or a broad region's representative point.
// Challenge numbers are fictional exercises. They are not conservation, historic or visitor statistics.
const collections=[
  {label:'Modern',art:'mirage',source:'https://world.new7wonders.com/',title:'New7Wonders of the World',stops:[
  ['Taj Mahal','Agra, India',27.175,78.042,'Mirror garden','A reflection garden has 4 lights on each side of its axis. Add a matching pair to each side. How many lights will shine?', [10,12,16],1,'Two sides each have 4 + 2 lights. Mirrored changes keep the layout symmetrical.','bridge'],
  ['Great Wall','Northern China',40.432,116.571,'Relay network','A model signal must travel 24 km. A relay covers 6 km. How many hops are needed if the route is straight?',[3,4,6],1,'Four equal 6 km hops cover 24 km. Try placing a chain of four beacons.','satellite'],
  ['Machu Picchu','Peru',-13.163,-72.545,'Terrace sensors','Every third terrace needs a sensor. With 18 terraces and the first sensor on terrace 3, how many do you need?',[3,9,6],2,'There are six multiples of three through 18. Try laying out the sensors in a pattern.','rover'],
  ['Petra','Jordan',30.328,35.444,'Water network','A model water tank receives 15 litres a minute and loses 9. How many litres does it gain in 8 minutes?',[48,72,120],0,'The net change is 6 litres per minute. Over eight minutes it adds 48 litres.','bridge'],
  ['Chichén Itzá','Mexico',20.683,-88.569,'Shadow clock','A scale model makes a 4 cm shadow. At exactly the same sun angle, a tower 3 times as tall casts how many centimetres of shadow?',[7,16,12],2,'The shadow scales with the tower height, so 4 × 3 = 12 cm.','tower'],
  ['Colosseum','Rome, Italy',41.890,12.492,'Crowd flow','A simulated arena needs to move 360 visitors through 6 equal gates. How many pass each gate if evenly divided?',[60,90,54],0,'Each of six gates serves 60 visitors. What happens to the queue if one closes?','arena'],
  ['Christ the Redeemer','Rio de Janeiro, Brazil',-22.952,-43.211,'Hilltop link','A cable model moves 12 visitors on each trip. How many full or partial trips carry 74 people?',[6,7,8],1,'Six trips carry 72 people. A seventh is needed for two more.','rover']
  ]},
  {label:'Ancient',art:'gardens',source:'https://www.history.com/articles/seven-wonders-of-the-ancient-world',title:'Seven Wonders of the Ancient World',stops:[
  ['Great Pyramid of Giza','Egypt',29.979,31.134,'Layer by layer','A miniature pyramid stacks three square layers, 5 by 5, 3 by 3, and 1 by 1. How many blocks?',[35,28,50],0,'Add the areas of the three layers. 25 + 9 + 1 = 35 blocks.','tower'],
  ['Hanging Gardens','Babylon, traditional location • disputed',32.543,44.421,'Garden lift','Your imaginary garden has three tiers. Two get 7 litres each and the third gets twice that amount. How many litres in all?',[21,42,28],2,'7 + 7 + 14 = 28 litres. The gardens’ location and existence remain debated.','forest'],
  ['Statue of Zeus','Olympia, Greece',37.638,21.63,'Digital archive','A scanner makes 40 slices per hour. A model takes 180 slices. How many minutes are needed?',[240,270,320],1,'180 slices take 4½ hours, or 270 minutes.','tower'],
  ['Temple of Artemis','Ephesus, Türkiye',37.949,27.364,'Column array','Place columns every 4 m along a 20 m line, including both ends. How many columns are on one side?',[5,6,8],1,'Five intervals have six endpoints. Place the first column at zero.','tower'],
  ['Mausoleum at Halicarnassus','Bodrum, Türkiye',37.038,27.424,'Model scaling','A virtual gallery has a 36 m entrance. At a scale of 1 to 200, how wide is the model in centimetres?',[18,36,72],0,'Convert 36 m to 3,600 cm, then divide by 200.','tower'],
  ['Colossus of Rhodes','Rhodes, Greece',36.451,28.227,'Harbour guide','Blue lights flash every 6 seconds. Gold lights flash every 8 seconds. Starting together, when will they next match in seconds?',[12,16,24],2,'24 is the smallest positive multiple of both 6 and 8.','beacon'],
  ['Lighthouse of Alexandria','Egypt',31.214,29.886,'Light sequence','A beacon turns by 45 degrees on each tick. How many ticks return it to its original heading?',[4,8,12],1,'Eight increments of 45 degrees make one full turn.','beacon']
  ]},
  {label:'Natural',art:'waterfalls',title:'New7Wonders of Nature',source:'https://nature.new7wonders.com/',stops:[
  ['Iguazú Falls','Argentina and Brazil',-25.695,-54.437,'River sensors','A virtual sensor records one sample every 3 seconds. How many samples in a minute if the first is recorded at second 3?',[20,30,18],0,'The times 3, 6, 9 and so on through 60 give 20 readings.','water'],
  ['Amazon','South America',-3.12,-60.02,'Canopy survey','A survey map has 80 tiles. Three quarters are green. How many green tiles?',[20,50,60],2,'One quarter is 20 tiles. Three quarters make 60.','forest'],
  ['Hạ Long Bay','Viet Nam',20.91,107.18,'Island navigator','A boat crosses 3 equal sections in 27 minutes. If its speed holds, how many minutes to cross 5 sections?',[40,45,54],1,'Each section takes 9 minutes. Five sections take 45 minutes.','water'],
  ['Jeju Island','South Korea',33.362,126.53,'Elevation map','Each contour on a model adds 25 m of height. What rise in metres do eight intervals represent?',[200,150,225],0,'The eight intervals represent 8 × 25 m.','mountain'],
  ['Komodo','Indonesia',-8.55,119.48,'Wildlife camera','A model camera takes 4 frames per second. How many frames are in a 12.5 second clip?',[48,52,50],2,'Multiply the frame rate by the recording time.','forest'],
  ['Puerto Princesa Underground River','Palawan, Philippines',10.19,118.92,'Echo mapping','An imaginary sonar pulse travels 80 m out and the same distance back. How many metres does it travel altogether?',[160,80,40],0,'The round trip covers twice the one-way distance.','water'],
  ['Table Mountain','Cape Town, South Africa',-33.963,18.41,'Cloud station','A cloud model updates every 15 minutes. How many new forecasts are made in 3 hours, excluding the start?',[8,12,15],1,'Four updates per hour for three hours give twelve forecasts.','mountain']
  ]}
];

;
'use strict';
// Shared scene model. No network imports, free-form scripts, user identifiers or remote storage.
const items=[
 ['beacon','Beacon','#ffc864','M12 22V10M6 9a6 6 0 1 1 12 0A6 6 0 1 1 6 9 M7 22h10'],
 ['tower','Tower','#89bdfd','M4 21h16M6 21V9h4V4h7v17M10 9v12M13 8h1M13 12h1M13 16h1'],
 ['forest','Forest','#4bb198','M12 2 5 12h3l-5 6h18l-5-6h3zM12 18v4'],
 ['mountain','Peak','#b6addd','M2 20 9 6l5 9 3-6 5 11zM6 13l3-1 3 1'],
 ['water','Water','#3179ce','M2 9q2-4 5 0t5 0 5 0 5 0M2 15q2-4 5 0t5 0 5 0 5 0'],
 ['bridge','Bridge','#ec9577','M2 16h20M5 5v15M19 5v15M5 7q7 13 14 0M10 13v3M14 13v3'],
 ['arena','Arena','#c2a2fc','M2 9a10 5 0 0 0 20 0A10 5 0 0 0 2 9M2 9v6c0 7 20 7 20 0V9M7 14v5M17 14v5'],
 ['rover','Robot','#ffba64','M4 7h16v11H4zM8 11v2M16 11v2M12 7V3M2 10v5M22 10v5M7 18v2M17 18v2'],
 ['satellite','Satellite','#9a9dfd','M9 8h6v8H9zM2 9h5v6H2zM17 9h5v6h-5zM7 12h2m6 0h2M12 8V4l3-2'],
 ['road','Road','#91a3c4','M7 3 3 21M17 3l4 18M12 3v3m0 4v3m0 4v4'],
 ['ground','Land','#c5b583','M2 10 12 4l10 6-10 6zM2 15l10 6 10-6'],
 ['clear','Erase','#d49aac','M4 17l-2-2L14 3l7 7-11 11H8zM8 9l7 7M9 21h13']
];
const material=Object.fromEntries(items.map(([id,label,color])=>[id,{label,color}]));
const names={earth:'Earth',space:'Moon base',city:'City lights',island:'Island',blank:'Blank map'};
const coords=(row,col,n,m)=>[90-(row+.5)*180/m,-180+(col+.5)*360/n];
const RAD=Math.PI/180,clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
function seed(kind) {
 const round=kind==='earth'||kind==='space';
 const n=round?72:24,m=round?36:24;
 const cells=new Array(n*m).fill(null);
 for(let row=0;row<m;row++)for(let col=0;col<n;col++){
   const i=row*n+col,a=Math.abs(col-11.5),b=Math.abs(row-11.5);
   let tile=null;
   if(kind==='city'){
     const river=Math.abs(col-6-2*Math.cos(row*.39))<1.55;
     const street=row%5===2||col%5===2;
     if(river)tile=row%5===2?['bridge',1]:['water',1];
     else if(street)tile=['road',1];
     else if((13*col+7*row)%11<3)tile=['forest',2];
     else if(a+b<12||col<6)tile=['tower',1+Math.floor((Math.sin(col*956.12+row*245.22)*.5+.5)*(a+b<6?6:3))];
     else tile=['ground',1];
     if((row===13&&col===13)||(row===9&&col===9))tile=['arena',2];
   }else if(kind==='island'){
     const dist=Math.hypot(col-11.5,(row-12)*1.2)+.8*Math.sin(col+row)+.6*Math.sin(2*row);
     tile=dist>10?['water',1]:dist<4?['mountain',Math.min(6,Math.ceil(6-dist))]:dist<7&&(col+row)%3!==0?['forest',2]:['ground',1];
     if(row===17&&col===15)tile=['beacon',4];
   }else if(kind==='space'){
     const dx=col-50,dy=row-13;
     if((dy===0&&Math.abs(dx)<5)||(dx===0&&Math.abs(dy)<4))tile=['road',1];
     if(Math.abs(dx)<=2&&Math.abs(dy)===1)tile=['tower',2+((col+row)%3)];
     if((Math.abs(dx)===3&&Math.abs(dy)===1)||(dy===2&&dx===1))tile=['arena',2];
     if((Math.abs(dx)===5&&!dy)||(dx===0&&Math.abs(dy)===4))tile=['beacon',4];
     if((dx===-1&&dy===2)||(dx===2&&dy===0))tile=['rover',1];
     if((dx===-6&&dy===-3)||(dx===6&&dy===-3))tile=['satellite',6];
   }
   cells[i]=tile;
 }
 return {kind,n,m,round,cells};
}
function saveMap(world) {
  return JSON.stringify({format:'Aperture World',version:1,kind:world.kind,cells:world.cells});
}
function parseMap(text){
  if(typeof text!=='string'||text.length>130000)throw Error('Invalid size');
  const d=JSON.parse(text);
  if(!d||d.format!=='Aperture World'||d.version!==1||typeof d.kind!=='string'||!Object.hasOwn(names,d.kind)||!Array.isArray(d.cells))throw Error('Invalid map format');
  const output=seed(d.kind);
  if(d.cells.length!==output.cells.length)throw Error('Wrong map dimensions');
  for(let i=0;i<d.cells.length;i++){
    const v=d.cells[i];
    if(v===null)output.cells[i]=null;
    else if(Array.isArray(v)&&v.length===2&&typeof v[0]==='string'&&Object.hasOwn(material,v[0])&&v[0]!=='clear'&&Number.isInteger(v[1])&&v[1]>=1&&v[1]<=6)output.cells[i]=[v[0],v[1]];
    else throw Error('Invalid tile');
  }
  return output;
}
// Every procedural solid also has an OpenUSD representation. Rows are shared by the WebGL and file exports.
function solids(world,night=false){
  const result=[],light=night?'#ffe09a':'#98edff';
  const colorIndex=['#214979','#2e5e80','#434359','#545281','#48678e','#273959'];
  const globe=world.round;
  if(globe)result.push(['Sphere',world.kind==='earth'?'#164d86':'#8884a2',[20,20,20],[0,0,0],0,0]);
  else result.push(['Cube','#132446',[24.05,.46,24.05],[0,-.26,0],0,0]);
  world.cells.forEach((v,i)=>{
    const r=Math.floor(i/world.n),c=i%world.n;
    if(!v&&globe)return;
    const [id,h]=v||['base',1],height=h*.72;
    const [lat,lon]=globe?coords(r,c,world.n,world.m):[90,0];
    const pitch=(90-lat)*RAD,turn=lon*RAD;
    const sy=globe?.49:1,sx=globe?Math.min(.64,.82*Math.cos(lat*RAD)+.025):1,sz=globe?.74:1;
    const co=Math.cos(turn),so=Math.sin(turn),cp=Math.cos(pitch),sp=Math.sin(pitch);
    function put(shape,color,x,y,z,w,l,d,lit=false){
      const ax=x*sx,ay=y*sy+(globe?10:0),az=z*sz,tz=ay*sp+az*cp;
      const pos=globe?[ax*co+tz*so,ay*cp-az*sp,-ax*so+tz*co]:[c-11.5+x,y,r-11.5+z];
      result.push([shape,color,[w*sx,l*sy,d*sz],pos,pitch,turn,lit]);
    }
    const box=(color,x,y,z,w,l,d,lit)=>put('Cube',color,x,y,z,w,l,d,lit);
    const ball=(color,x,y,z,m,lit)=>put('Sphere',color,x,y,z,m,m,m,lit);
    const cyl=(color,x,y,z,w,l,d,lit)=>put('Cylinder',color,x,y,z,w,l,d,lit);
    if(!globe||['water','ground','road'].includes(id))box(id==='water'?['#086398','#09699f','#0c649b','#106ea2'][i%4]:id==='road'?'#26324e':id==='ground'?(world.kind==='city'?'#365f66':'#f4d288'):id==='base'?((r+c)%2?'#33475c':'#354c65'):id==='forest'||id==='mountain'?'#339080':'#426580',0,.04,0,.988,.11,.988);
    if(id==='beacon'){
      cyl('#865128',0,.1+height/2,0,.135,height,.135);ball('#ffcc72',0,height+.24,0,.58,true);cyl('#fff3ca',0,.14,0,.58,.13,.58);
    }
    if(id==='tower'){
      const color=colorIndex[(r*19+c*3)%6];
      box(color,0,.1+height*.5,0,.74,height,.7);
      for(let floor=0;floor<h;floor++){
        box([light,'#7be3ff','#ffbe7d','#c3cbff'][Math.floor(i*17.46+floor*.7)%4],0,.4+floor*.72,0,.765,night?.112:.06,.73,night);
        if(night)box('#ffe8ba',.165,.4+floor*.72,.37,.10,.115,.018,true);
      }
      box('#b39662',0,.15+height,0,.49,.17,.45);
      if(h>=5)cyl(light,0,.42+height,0,.045,.56,.045,true);
    }
    if(id==='forest'){
      const top=height*.5;
      cyl('#9d7341',0,.31,0,.14,.47,.14);
      put('Cone','#0c806e',0,top*.5+.35,0,.81,top+.42,.81);put('Cone','#44ba87',0,top*.78+.52,0,.54,top+.07,.54);
    }
    if(id==='mountain'){
      put('Cone','#6e6995',0,.09+height/2,0,1.38,height,1.38);put('Cone','#ebe1cb',0,.09+height*.84,0,.49,height*.34,.49);
    }
    if(id==='bridge'){
      const y=height*.45+.19;
      box('#d58449',0,y,0,1.03,.13,.86);
      for(let z of [-.34,.34]){box(light,0,y+.11,z,1,.06,.06,night);box('#65413b',0,y*.5,z,.12,y,.14)}
    }
    if(id==='arena'){
      cyl('#6e4c94',0,.08+height*.23,0,.98,height*.46,.98);
      cyl('#ffcc78',0,.1+height*.46,0,1,.12,1,true);cyl('#263458',0,.14+height*.46,0,.7,.11,.7);
    }
    if(id==='road'){
      const rowStart=r*world.n;
      const isRoad=k=>['road','bridge'].includes(world.cells[k]?.[0]);
      const along=c>0&&isRoad(i-1)||c<world.n-1&&isRoad(i+1);
      const up=r>0&&isRoad(rowStart-world.n+c)||r<world.m-1&&isRoad(rowStart+world.n+c);
      if(along)box('#ffdb98',0,.102,0,.49,.015,.056,night);
      if(up||!along)box('#ffdb98',0,.102,0,.056,.015,.49,night);
      if(night&&i%5===0){cyl('#637394',-.39,.21,-.38,.028,.22,.028);ball('#ffd998',-.39,.36,-.38,.094,true)}
    }
    if(id==='rover'){
      box('#f5a950',0,.44,0,.73,.5,.58);box('#081934',0,.49,.28,.65,.25,.07);
      for(let x of [-.2,.2]){ball('#7effff',x,.49,.33,.11,true);box('#14223c',x,.2,0,.24,.22,.78)}
    }
    if(id==='satellite'){
      const y=height*.72+.54;
      box('#f89c45',0,y,0,.3,.44,.31);
      for(let x of [-.37,.37])box('#609fff',x,y,0,.42,.07,.55);
      ball('#ffeca5',0,y+.25,0,.19,true);
    }
  });
  return result;
}
function usd(world){
  const pieces=solids(world);
  const n=v=>Number(v.toFixed(7)).toString();
  const rows=['#usda 1.0','(','    defaultPrim = "ApertureWorld"','    upAxis = "Y"','    metersPerUnit = 1',')','','def Xform "ApertureWorld"','{'];
  pieces.forEach(([shape,hex,size,position,pitch,turn],i)=>{
    const color=[1,3,5].map(x=>Math.pow(parseInt(hex.slice(x,x+2),16)/255,2.2));
    const [a,b,c]=size,[x,y,z]=position,cp=Math.cos(pitch),sp=Math.sin(pitch),co=Math.cos(turn),so=Math.sin(turn);
    const m=[[co*a,0,-so*a,0],[so*sp*b,cp*b,co*sp*b,0],[so*cp*c,-sp*c,co*cp*c,0],[x,y,z,1]];
    rows.push('    def '+shape+' "piece_'+i+'"','    {');
    if(shape==='Cube')rows.push('        double size = 1');
    else{
      rows.push('        double radius = 0.5');
      if(shape!=='Sphere')rows.push('        double height = 1','        token axis = "Y"');
    }
    rows.push('        color3f[] primvars:displayColor = [('+color.map(n).join(', ')+')]',
      '        matrix4d xformOp:transform = ('+m.map(row=>'('+row.map(n).join(', ')+')').join(', ')+')',
      '        uniform token[] xformOpOrder = ["xformOp:transform"]','    }');
  });
  rows.push('}');return rows.join('\n')+'\n';
}

;
'use strict';
// Original puzzle inspired by Aperture's film. Simplified spherical Earth, horizon visibility only.
const signalNetwork=(()=>{
 const R=6371,alt=1400,limit=Math.acos(R/(R+alt))*180/Math.PI;
 const targets=[
   ['San Francisco',37.77,-122.42],['New York',40.71,-74.01],
   ['London',51.51,-.13],['Nairobi',-1.29,36.82],['Tokyo',35.68,139.69]
 ];
 const zones=[
   ['Pacific coast',37.5,-122.5],['Great Plains',37.5,-97.5],['North Sea',52.5,2.5],
   ['Sahara',27.5,22.5],['Japan',37.5,137.5]
 ];
 const vec=(lat,lon)=>[Math.cos(lat*RAD)*Math.sin(lon*RAD),Math.sin(lat*RAD),Math.cos(lat*RAD)*Math.cos(lon*RAD)];
 function separation(a,b){
   const x=vec(...a),y=vec(...b);return Math.acos(clamp(x[0]*y[0]+x[1]*y[1]+x[2]*y[2],-1,1))/RAD
 }
 function solve(world){
   const sats=[];
   world.cells.forEach((data,idx)=>{
     if(data?.[0]==='satellite')sats.push({idx,ll:coords(Math.floor(idx/world.n),idx%world.n,world.n,world.m)})
   });
   const cities=targets.map(([name,lat,lon])=>{
      const visible=sats.filter(s=>separation([lat,lon],s.ll)<=limit+1e-9);
      return {name,ll:[lat,lon],visible,online:visible.length>0};
   });
   const count=cities.filter(c=>c.online).length;
   return {cities,count,sats,won:sats.length<=3&&count===targets.length};
 }
 // Follow a circle of equal angular separation around the relay's ground position.
 function border([lat,lon]){
   const d=limit*RAD,L=lat*RAD,G=lon*RAD;
   return Array.from({length:121},(_,i)=>{
     const angle=Math.PI*i/60;
     const u=Math.asin(clamp(Math.sin(L)*Math.cos(d)+Math.cos(L)*Math.sin(d)*Math.cos(angle),-1,1));
     const v=G+Math.atan2(Math.sin(angle)*Math.sin(d)*Math.cos(L),Math.cos(d)-Math.sin(L)*Math.sin(u));
     return [u/RAD,((v/RAD+540)%360)-180]
   })
 }
 function map(c,data,x0,y0,w,h){
   const pt=([a,b])=>[x0+(b+180)*w/360,y0+(90-a)*h/180];
   const dot=(ll,ink,size)=>{const [x,y]=pt(ll);c.fillStyle=ink;c.beginPath();c.arc(x,y,size,0,Math.PI*2);c.fill();c.strokeStyle='#051124';c.lineWidth=Math.max(1,w/900);c.stroke()};
   c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();
   for(const s of data.sats){
      c.beginPath();let last;
      for(const ll of border(s.ll)){const [x,y]=pt(ll);if(last==null||Math.abs(x-last)>w/2)c.moveTo(x,y);else c.lineTo(x,y);last=x}
      c.lineWidth=Math.max(1.5,w/635);c.strokeStyle='#6cfadf';c.stroke();
      dot(s.ll,'#fff',Math.max(3,w/165));
   }
   for(const city of data.cities){
      const [x,y]=pt(city.ll);
      dot(city.ll,city.online?'#49fbe5':'#ffac69',Math.max(4.5,w/135));
      if(w>=610){
        const size=clamp(w/55,12,68);c.font='bold '+size+'px system-ui';c.fillStyle='#fff';c.strokeStyle='#09162a';c.lineWidth=size*.24;c.lineJoin='round';c.textAlign='center';
        c.strokeText(city.name,x,y-size);c.fillText(city.name,x,y-size);
      }
   }
   c.restore()
 }
 return {targets,zones,vec,separation,limit,border,solve,map};
})();


;
'use strict';
// Native resolution renderer. No continuous render loop. Redraw on edits, camera motion and texture loads only.
function createStage(canvas) {
  const T=window.ApertureGL;
  if(!T||!canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true}))return null;
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
  renderer.setClearColor(0x050b1b,1);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,370),ray=new T.Raycaster();
  const globe=new T.Group(),surfaces=new T.Group(),cursor=new T.Group(),preview=new T.Group();
  scene.add(globe,surfaces,cursor,preview);
  const hemisphere=new T.HemisphereLight(0xd2e6ff,0xd5a275,1.25),key=new T.DirectionalLight(0xffd9a3,2.1),edge=new T.DirectionalLight(0x7ebfff,1.4);
  key.position.set(8,12,7);edge.position.set(-10,3,-4);scene.add(hemisphere,key,edge);
  const starPositions=[],starColors=[];
  let value=42;const rand=()=>((value=Math.imul(1664525,value)+1013904223>>>0)/4294967296);
  for(let n=0;n<5100;n++){
    const z=rand()*2-1,a=rand()*Math.PI*2,r=145*Math.sqrt(1-z*z);
    starPositions.push(r*Math.cos(a),r*Math.sin(a),145*z);
    const f=.22+rand()**4*.78;
    starColors.push(f,.92*f,(.72+.64*rand())*f);
  }
  const field=new T.BufferGeometry();field.setAttribute('position',new T.Float32BufferAttribute(starPositions,3));field.setAttribute('color',new T.Float32BufferAttribute(starColors,3));
  const stars=new T.Points(field,new T.PointsMaterial({size:.25,vertexColors:true,transparent:true,opacity:.9,depthWrite:false}));
  scene.add(stars);
  const meshTypes={Cube:new T.BoxGeometry(1,1,1),Sphere:new T.SphereGeometry(.5,16,12),Cylinder:new T.CylinderGeometry(.5,.5,1,16),Cone:new T.CylinderGeometry(0,.5,1,8)};
  const reflect=new T.MeshStandardMaterial({metalness:.16,roughness:.45}),radiant=new T.MeshBasicMaterial();
  const shader=new T.ShaderMaterial({
    uniforms:{dayImg:{value:null},nightImg:{value:null},night:{value:0},hasMap:{value:0},moon:{value:0},axis:{value:new T.Vector3(1,1,.1)}},
    vertexShader:`varying vec2 coord;
    varying vec3 norm;
    varying vec3 rel;
    void main(){
      coord=uv;norm=normalize(mat3(modelMatrix)*normal);
      vec4 p=modelMatrix*vec4(position,1.0);rel=cameraPosition-p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:`uniform sampler2D dayImg;
    uniform sampler2D nightImg;
    uniform float night;
    uniform float hasMap;
    uniform float moon;
    uniform vec3 axis;
    varying vec3 norm;
    varying vec3 rel;
    varying vec2 coord;
    float hash(vec2 p){return fract(sin(dot(p,vec2(12.735,85.798)))*43758.173);}
    float noise(vec2 uv){
      vec2 p=floor(uv),f=fract(uv);f=f*f*(3.-2.*f);
      return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
    }
    void main(){
      vec3 n=normalize(norm),v=normalize(rel);
      float f=pow(1.-max(0.,dot(v,n)),3.1);
      float light=clamp(.18+.92*dot(n,normalize(axis)),0.,1.);
      vec3 land=vec3(.015,.12,.27);
      if(hasMap>.5){
        vec3 dayColor=texture2D(dayImg,coord).rgb;
        vec3 nightColor=texture2D(nightImg,coord).rgb;
        vec3 lights=nightColor*vec3(1.55,1.15,.88)+smoothstep(.08,.8,nightColor.r)*vec3(.34,.15,.04);
        float mixLevel=night>.5?smoothstep(.73,1.1,light)*.4:smoothstep(-.05,.42,light);
        land=mix(lights+vec3(.008,.022,.060),dayColor*vec3(.87,1.06,1.25)*(.63+.53*light),mixLevel);
      }
      if(moon>.5){
        float g=noise(coord*90.)*.15+noise(coord*17.)*.37+noise(coord*820.)*.066;
        vec2 cells=coord*vec2(86.,43.);
        float cr=distance(fract(cells),vec2(.5));
        float cut=smoothstep(.09,.14,cr)-smoothstep(.14,.19,cr);
        g+=.085*cut*hash(floor(cells));
        land=mix(vec3(g*.39,g*.48,g*.82),vec3(g*1.12,g*.86,g*.83),smoothstep(.31,.55,g))*((night>.5?.17:.44)+light*.86);
      }
      vec3 rim=moon>.5?vec3(.64,.43,.9):vec3(.18,.62,1.);
      gl_FragColor=vec4(land+rim*f*.82,1.);
    }`
  });
  const earth=new T.Mesh(new T.SphereGeometry(10,160,96),shader);earth.rotation.y=-Math.PI/2;globe.add(earth);
  const haze=new T.Mesh(new T.SphereGeometry(10.44,144,80),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
    vertexShader:`varying vec3 v;varying vec3 n;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 v;varying vec3 n;void main(){float f=abs(dot(normalize(v),normalize(n)));gl_FragColor=vec4(.16,.53,1.,smoothstep(.04,.30,f)*.65);}`
  }));globe.add(haze);
  const focus=new T.Mesh(new T.TorusGeometry(.44,.042,6,42),new T.MeshBasicMaterial({color:0xffdf93,depthTest:true}));focus.rotation.x=-Math.PI/2;cursor.add(focus);
  const point=new T.Mesh(new T.SphereGeometry(.12,24,12),new T.MeshBasicMaterial({color:0xfff4c8}));point.position.y=.22;cursor.add(point);
  const spindle=new T.Mesh(new T.CylinderGeometry(.031,.071,.37,10),new T.MeshBasicMaterial({color:0xffdb88}));
  spindle.position.y=.18;cursor.add(spindle);
  const floor=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshBasicMaterial({side:T.DoubleSide}));
  floor.rotation.x=-Math.PI/2;floor.position.y=.11;floor.updateMatrixWorld();
  const temp=new T.Object3D(),color=new T.Color();
  let state,params,existing,oldLight,textureSize=0,tour=false,oldStamp,oldTour;
  function positionCursor(){
    const {row,col,lat,lon}=params;
    if(state.round){
      const phi=(90-lat)*RAD,theta=lon*RAD;
      const dir=new T.Vector3(Math.sin(phi)*Math.sin(theta),Math.cos(phi),Math.sin(phi)*Math.cos(theta));
      cursor.position.copy(dir).multiplyScalar(10.09);
      cursor.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
      cursor.scale.setScalar(tour?1.45:.94);
    }else{
      cursor.position.set(col-11.5,.15,row-11.5);
      cursor.quaternion.identity();cursor.scale.setScalar(1);
    }
    point.visible=spindle.visible=tour;
  }
  const broadcast=new T.Group();scene.add(broadcast);
  const curveInk=new T.LineBasicMaterial({color:0x8effed,transparent:true,opacity:.85,depthWrite:false});
  const beamInk=new T.LineBasicMaterial({color:0xffe39a,transparent:true,opacity:.9,depthWrite:false});
  const reachGeometry=new T.SphereGeometry(.16,18,12);
  const pinGeometry=new T.TorusGeometry(.28,.04,6,42);
  const onlineMaterial=new T.MeshBasicMaterial({color:0x6effd8});
  const waitMaterial=new T.MeshBasicMaterial({color:0xff944b});
  function netScene(net){
    for(const child of broadcast.children.slice()){
       if(child.isLine)child.geometry.dispose();
       broadcast.remove(child);
    }
    if(!net)return;
    const pos=(ll,r)=>new T.Vector3(...signalNetwork.vec(...ll)).multiplyScalar(r);
    const draw=(points,ink)=>broadcast.add(new T.Line(new T.BufferGeometry().setFromPoints(points),ink));
    for(const s of net.sats)draw(signalNetwork.border(s.ll).map(ll=>pos(ll,10.05)),curveInk);
    for(const city of net.cities){
       const accent=city.online?onlineMaterial:waitMaterial;
       const node=new T.Mesh(reachGeometry,accent),halo=new T.Mesh(pinGeometry,accent);
       node.position.copy(pos(city.ll,10.08));halo.position.copy(pos(city.ll,10.12));
       halo.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),pos(city.ll,1));broadcast.add(node,halo);
       for(const s of city.visible)draw([pos(city.ll,10.1),pos(s.ll,11.8)],beamInk)
    }
  }
  function rebuild(){
    netScene(params.net);
    for(const child of surfaces.children.slice()){surfaces.remove(child);child.dispose()}
    const groups=new Map();
    const entries=solids(state,params.night);
    if(state.round)entries.shift();
    for(const part of entries){
      const id=part[0]+(part[6]?'+':'');
      if(!groups.has(id))groups.set(id,[]);
      groups.get(id).push(part);
    }
    for(const arr of groups.values()){
      const inst=new T.InstancedMesh(meshTypes[arr[0][0]],arr[0][6]?radiant:reflect,arr.length);
      let count=0;
      for(const [shape,col,scale,pos,pitch,turn] of arr){
        temp.position.fromArray(pos);temp.rotation.set(pitch,turn,0,'YXZ');temp.scale.fromArray(scale);temp.updateMatrix();
        inst.setMatrixAt(count,temp.matrix);inst.setColorAt(count++,color.set(col));
      }
      inst.frustumCulled=false;surfaces.add(inst);
    }
  }
  function maps(day,dark){
    if(!day||!dark||day.width<=textureSize)return;
    textureSize=day.width;
    for(const [prop,img] of [['dayImg',day],['nightImg',dark]]){
      shader.uniforms[prop].value?.dispose();
      const map=new T.CanvasTexture(img);map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());map.needsUpdate=true;
      shader.uniforms[prop].value=map;
    }
    shader.uniforms.hasMap.value=1;
  }
  function render(world,settings,full=false){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(width<1||height<1)return;
    const factor=Math.min(window.devicePixelRatio||1,3840/width,2160/height,3);
    let w=full?3840:Math.round(width*factor),h=full?2160:Math.round(height*factor);
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    state=world;params=settings;tour=settings.tour;
    const {pitch,yaw,night,zoom,stamp}=params;
    if(existing!==state||oldStamp!==stamp||oldLight!==night||oldTour!==tour){
      existing=state;oldStamp=stamp;oldLight=night;oldTour=tour;
      rebuild();
    }
    globe.visible=world.round;stars.visible=world.round||night;
    renderer.setClearColor(night||world.round?0x040b1d:0xc6e2eb,1);
    shader.uniforms.moon.value=state.kind==='space'?1:0;
    shader.uniforms.night.value=night?1:0;
    camera.aspect=w/h;camera.updateProjectionMatrix();
    const base=world.round?(world.kind==='space'||params.net?39:35.6):world.kind==='island'?46:48;
    const distance=base/zoom/Math.min(1,camera.aspect);
    const tilt=clamp(pitch,world.round?-1.49:.23,1.49);
    const look=new T.Vector3(Math.cos(tilt)*Math.sin(yaw),Math.sin(tilt),Math.cos(tilt)*Math.cos(yaw));
    shader.uniforms.axis.value.copy(look).add(new T.Vector3(-.9*Math.cos(yaw),.88,.9*Math.sin(yaw))).normalize();
    camera.position.copy(look).multiplyScalar(distance);camera.lookAt(0,0,0);
    camera.updateMatrixWorld();positionCursor();
    hemisphere.intensity=night?1.26:2.14;key.intensity=night?1.22:2.5;
    renderer.render(scene,camera);
  }
  function pick(u,v){
    if(!state)return null;
    ray.setFromCamera(new T.Vector2(u*2-1,1-2*v),camera);
    const hits=ray.intersectObject(state.round?earth:floor,false);
    if(!hits.length)return null;
    const hit=hits[0].point;
    let row,col;
    if(state.round){
      const r=Math.atan2(hit.x,hit.z)/Math.PI;
      col=Math.floor((r+1)*.5*state.n)%state.n;
      row=Math.floor(Math.acos(clamp(hit.y/hit.length(),-1,1))/Math.PI*state.m);
    }else{
      col=Math.floor(hit.x+12);row=Math.floor(hit.z+12);
    }
    return [clamp(row,0,state.m-1),clamp(col,0,state.n-1)];
  }
  return {render,pick,maps};
}

;
'use strict';
(()=>{
 const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
 const gl=$('render'),flat=$('flat'),view=$('view'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let stage=null;
 try{stage=createStage(gl)}catch{}
 const worlds=new Map(),solved=new Set(),images={},ongoing={};
 let mission=false;
 const themes=['signal','earth','city','island','space','blank','wonders'];
 let kind,world,tool='beacon',collection=0,stop=0,tour=false,mode2D=!stage,turn=0,frame=0,pending,ongoingTouch=null;
 const p={row:16,col:33,lat:7.5,lon:-12.5,yaw:-.6,pitch:.44,night:true,stamp:1,zoom:1,tour:false};
 const say=s=>$('notice').textContent=s;
 const loaded=(key,src)=>ongoing[key]||(ongoing[key]=new Promise(done=>{
   const image=new Image();
   image.onload=()=>{images[key]=image;done(image)};
   image.onerror=()=>{delete ongoing[key];done(null)};image.src=src;
 }));
 async function textures(high=false){
   const suffix=high?'4k':'small';
   const a=await Promise.all([loaded('day'+suffix,high?'/earth-day-4k.webp':'/earth-day.webp'),loaded('night'+suffix,high?'/earth-night-4k.webp':'/earth-night.jpg')]);
   if(a[0]&&a[1])stage?.maps(a[0],a[1]);
   if(world)render();return a.every(Boolean);
 }
 function mark(){
   const text=world.round?Math.abs(p.lat).toFixed(1)+'° '+(p.lat>=0?'N':'S')+' · '+Math.abs(p.lon).toFixed(1)+'° '+(p.lon>=0?'E':'W'):'Column '+(p.col+1)+' · Row '+(p.row+1);
   const n=world.cells.filter(Boolean).length;
   $('place').textContent=mission?(p.net?.count||0)+' of 5 online':tour?current()[1]:names[kind]+' · '+n+' filled '+(n===1?'cell':'cells');
   $('cursor').textContent=text;
   const selected=world.cells[p.row*world.n+p.col];
   for(const c of [gl,flat])c.setAttribute('aria-label',(mission?'The Last Link':tour?current()[0]:names[kind])+' · '+text+' · '+(selected?material[selected[0]].label:'empty')+'. Arrow keys move. '+(mission?'Enter places or recalls a satellite.':tour?'Choose another wonder from the list.':'Enter places '+material[tool].label+'.'));
 }
 function chartSize(w,h){
   const s=Math.min(w/world.n,h/world.m);
   return [s,(w-s*world.n)/2,(h-s*world.m)/2];
 }
 function chart(canvas){
   const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),[s,l,t]=chartSize(w,h);
   const X=world.n*s,Y=world.m*s;
   c.fillStyle='#070f23';c.fillRect(0,0,w,h);
   const layer=p.night?'night':'day',base=images[layer+'4k']||images[layer+'small'];
   if(kind==='earth'&&base)c.drawImage(base,l,t,X,Y);
   else{c.fillStyle=kind==='space'?'#383450':'#243851';c.fillRect(l,t,X,Y)}
   for(let r=0;r<world.m;r++)for(let j=0;j<world.n;j++){
      const item=world.cells[r*world.n+j],x=l+s*j,y=t+s*r;
      if(item){
        c.fillStyle=material[item[0]].color;c.fillRect(x,y,s,s);
        if(s>10&&!['water','ground','road'].includes(item[0])){
          c.fillStyle='#071124';c.font='bold '+Math.round(s*.6)+'px system-ui';c.textAlign='center';c.fillText(material[item[0]].label[0],x+s*.5,y+s*.72);
        }
      }
      c.strokeStyle='#f5f4ff20';c.lineWidth=Math.max(1,w/2000);c.strokeRect(x,y,s,s);
   }
   if(mission&&p.net)signalNetwork.map(c,p.net,l,t,X,Y);
   let x=l+(world.round?(p.lon+180)/360*X:(p.col+.5)*s),y=t+(world.round?(90-p.lat)/180*Y:(p.row+.5)*s);
   c.beginPath();c.arc(x,y,Math.max(s*.63,w/80),0,Math.PI*2);c.strokeStyle='#ffdb8e';c.lineWidth=Math.max(2,w/520);c.stroke();
   c.fillStyle='#fff';c.beginPath();c.arc(x,y,Math.max(1,w/330),0,Math.PI*2);c.fill();
 }
 function render(){
   if(!world)return;
   if(mode2D){
      const scale=Math.min(devicePixelRatio||1,3,3840/flat.clientWidth,2160/flat.clientHeight);
      const w=Math.round(flat.clientWidth*scale),h=Math.round(flat.clientHeight*scale);
      if(w>0&&h>0){
        if(w!==flat.width||h!==flat.height){flat.width=w;flat.height=h}
        chart(flat);
      }
   }else stage.render(world,p);
   $('progress').hidden=true;
 }
 function queue(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()});
 }
 function moveCamera(yaw,pitch,smooth=false){
    const initialYaw=p.yaw,initialPitch=p.pitch,diff=Math.atan2(Math.sin(yaw-initialYaw),Math.cos(yaw-initialYaw));
    const start=performance.now(),id=++turn;
    if(!smooth||motion.matches||mode2D){p.yaw=yaw;p.pitch=pitch;queue();return}
    function step(now){
      if(id!==turn)return;
      const t=clamp((now-start)/680,0,1),e=t*t*(3-2*t);
      p.yaw=initialYaw+diff*e;p.pitch=initialPitch+(pitch-initialPitch)*e;
      render();if(t<1)requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
 }
 function cameraHome(){
   p.zoom=1;
   if(tour)moveCamera(p.lon*RAD,p.lat*RAD,true);
   else if(world.round)moveCamera(kind==='earth'?-1.41:1.24,.38,true);
   else moveCamera(.63,.79,true);
 }
 function selectCell(row,col){
   const n=world.n,m=world.m;
   p.row=clamp(row,0,m-1);p.col=world.round?(col+n)%n:clamp(col,0,n-1);
   [p.lat,p.lon]=coords(p.row,p.col,n,m);
 }
 function selectTool(name){
   tool=name;all('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)));
   const variable=['tower','mountain','forest','beacon','satellite','bridge','arena'].includes(tool);
   $('scale').disabled=!variable;$('level').textContent=variable?$('scale').value:'Fixed';
   mark();
 }
 const relay=signalNetwork;
 const zoneCell=([,lat,lon])=>[Math.floor((90-lat)/5),Math.floor((lon+180)/5)];
 const region=ll=>{selectCell(...zoneCell(['',...ll]));moveCamera(ll[1]*RAD,ll[0]*RAD,true);mark();queue()};
 function initStory(){
   for(const [i,site] of relay.targets.entries()){
     const b=document.createElement('button');b.type='button';b.dataset.town=i;b.onclick=()=>region(site.slice(1));$('pins').append(b)
   }
   for(const [i,site] of relay.zones.entries()){
     const b=document.createElement('button');b.type='button';b.dataset.area=i;
     b.onclick=()=>{region(site.slice(1));drop(...zoneCell(site))};$('dest').append(b)
   }
   $('pull-back').onclick=()=>{history(false);region([p.lat,p.lon])};
   $('replay-signal').onclick=()=>{
     worlds.delete('signal');choose('signal');
   };
   $('to-studio').onclick=()=>{
     const layout=world.cells.map(v=>v?[...v]:null);
     const use=()=>{
       worlds.set('earth',{...seed('earth'),cells:layout,back:[],forward:[],night:true});choose('earth');
       say('Your relay locations are now part of your Earth. Add a city, plan a route or save this map.');
     };
     if(worlds.has('earth')&&worlds.get('earth').cells.some(Boolean))confirmReplace(use,'Copy your satellites into Earth? The new layout will replace your current Earth map. Save Earth first if you want to keep both.');
     else use();
   };
 }
 function tell(){
   const net=p.net=relay.solve(world),left=3-net.sats.length;
   $('online').textContent=net.count+' of 5 online';
   $('supply').textContent=left+' satellite'+(left===1?'':'s')+' left';
   $('episode').textContent=net.won?'A voice comes through.':left===0?'One more try.':net.count===0?'A call cuts out.':'A signal in the static.';
   $('drama').textContent=net.won?'Five cities are back. The line crackles. This time, a daughter hears an answer.':left===0?'You used the last relay. The team checks the map again. Can one satellite cover two cities?':net.count===0?'“Mom, can you hear me?” The line goes quiet. You have three satellites to reconnect five cities.':'The engineer hears a voice. The words keep breaking up. Follow the lights and connect the remaining cities.';
   $('radio').hidden=!net.won;$('dest').hidden=net.won;
   for(const b of all('[data-town]')){
     const city=net.cities[b.dataset.town];b.textContent=(city.online?'✓ ':'○ ')+city.name;
     b.dataset.online=String(city.online);b.setAttribute('aria-label',city.name+(city.online?' online':' waiting')+'. Find on globe.');
   }
   for(const b of all('[data-area]')){
     const site=relay.zones[b.dataset.area],[row,col]=zoneCell(site),used=!!world.cells[row*world.n+col];
     b.textContent=(used?'− ':'+ ')+site[0];b.setAttribute('aria-pressed',String(used));
     b.setAttribute('aria-label',(used?'Recall from ':'Place over ')+site[0]);b.disabled=!used&&!left;
   }
   $('pull-back').disabled=!world.back.length;
   const lonely=net.cities.filter(c=>!c.online).map(c=>c.name).join(', ');
   $('pulse').textContent=net.won?'Mission complete. You connected five cities with three satellites.':left===0?'Still offline • '+lonely+'. Remove a relay or undo your last move.':net.sats.length?'Still offline • '+lonely+'. Aim between cities.':'Choose a region or tap the globe. One satellite can reach more than one city.';
   $('place').textContent=net.count+' of 5 online';
 }
 function drop(row,col){
    const idx=row*world.n+col,prev=world.cells[idx],next=prev?null:['satellite',6];
    if(!prev&&p.net.sats.length>=3){$('pulse').textContent='All three relays are in use. Undo, or tap an active relay to move it.';return}
    selectCell(row,col);world.back.push({idx,prev,next});if(world.back.length>500)world.back.shift();
    world.forward.length=0;world.cells[idx]=next;redraw();
    say(p.net.won?'The call is through. Save the network or use these locations to start your own Earth project.':next?'Relay deployed · '+$('cursor').textContent:'Relay recalled.');
 }

 function redraw(){
    $('undo').disabled=!world.back.length;$('redo').disabled=!world.forward.length;
    $('perspective').disabled=!stage;
    $('light').textContent=p.night?'Daylight':'Night';$('light').setAttribute('aria-pressed',String(p.night));
    $('plan').setAttribute('aria-pressed',String(mode2D));$('perspective').setAttribute('aria-pressed',String(!mode2D));
    $('world-name').textContent=names[kind];
    $('guide').textContent=mode2D?'Pick a tool, then tap a grid cell to build.':world.round?'Tap the globe to build. Drag to rotate, or switch to Map for precise placement.':'Tap a square to build. Drag to rotate. Use Map to reach any hidden square.';
    $('edit').hidden=tour||mission;$('tour').hidden=!tour;$('mission').hidden=!mission;if(mission)tell();else p.net=null;flat.hidden=!mode2D;gl.hidden=mode2D;
    document.querySelector('.compass').hidden=mode2D;
    $('view').classList.toggle('is-chart',mode2D);
    all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===(mission?'signal':tour?'wonders':kind))));
    $('project-name').placeholder=names[kind];
    p.stamp++;mark();queue();
 }
 function choose(next){
   if(!themes.includes(next))next='earth';
   mission=next==='signal';tour=next==='wonders';p.tour=tour;kind=tour||mission?'earth':next;
   const active=mission?'signal':kind;
   if(!worlds.has(active))worlds.set(active,{...seed(kind),back:[],forward:[],night:kind!=='island'});
   world=worlds.get(active);p.night=world.night;
   selectCell(world.round?13:11,world.round?(kind==='earth'?19:50):11);
   p.zoom=1;
   if(mission){selectCell(10,16);moveCamera(-1.70,.6)}else if(tour){renderStop(false)}
   else{moveCamera(world.round?(kind==='earth'?-1.41:1.24):.63,world.round?.38:.79)}
   selectTool(({earth:'beacon',city:'tower',blank:'tower',island:'forest',space:'satellite'})[kind]);redraw();
   if(kind==='earth')textures(view.clientWidth*devicePixelRatio>1250);
   say(mission?'A gold dot is waiting. A green dot is connected. Select a city name to find it.':'Free to use. Each map stays in this tab. Save a file to keep your project.');
 }
 function change(row,col){
   if(tour)return;
   if(mission){drop(row,col);return}
   selectCell(row,col);
   const idx=p.row*world.n+p.col,next=tool==='clear'?null:[tool,$('scale').disabled?1:+$('scale').value],prev=world.cells[idx];
   if(next?.[0]===prev?.[0]&&next?.[1]===prev?.[1]){mark();queue();say('That cell already matches your selection.');return}
   world.back.push({idx,prev,next});if(world.back.length>500)world.back.shift();world.forward.length=0;world.cells[idx]=next;
   redraw();say((next?material[tool].label+' added':'Cell cleared')+' · '+$('cursor').textContent+'. Undo restores the previous cell.');
 }
 function history(forward){
   const source=forward?world.forward:world.back,dest=forward?world.back:world.forward;
   const info=source.pop();if(!info)return;
   dest.push(info);world.cells[info.idx]=forward?info.next:info.prev;
   selectCell(Math.floor(info.idx/world.n),info.idx%world.n);redraw();say(forward?'Change restored.':'Last change undone.');
 }
 function createPalette(){
   $('palette').innerHTML=items.map(([id,label,color,path])=>`<button type="button" data-tool="${id}" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="${color}" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6" aria-hidden="true"><path d="${path}"/></svg>${label}</button>`).join('');
   all('[data-tool]').forEach(b=>b.onclick=()=>selectTool(b.dataset.tool));
 }
 const current=()=>collections[collection].stops[stop];
 function renderStop(animate=true){
   const entry=collections[collection],site=current(),id=collection*7+stop;
   all('[data-tour]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tour===collection)));
   $('stop').replaceChildren(...entry.stops.map((w,i)=>new Option(w[0],String(i))));
   $('stop').value=String(stop);$('count').textContent=entry.label+' · '+(stop+1)+' / 7';
   $('complete').textContent=solved.size+' of 21 solved';
   const art=$('panorama');art.srcset='/'+entry.art+'-small.webp 780w, /'+entry.art+'.webp 1672w';art.sizes='(min-width: 1700px) 33vw, (max-width: 740px) 92vw, 470px';art.src='/'+entry.art+'-small.webp';
   $('challenge-title').textContent=site[4];$('challenge').textContent=site[5];$('answer').textContent=solved.has(id)?site[8]:'';
   $('answers').replaceChildren(...site[6].map((value,i)=>{
     const button=document.createElement('button');button.textContent=String(value);button.type='button';
     const check=()=>{for(const [n,b] of Array.from($('answers').children).entries())b.classList.toggle('correct',n===site[7])};
     if(solved.has(id)&&i===site[7])button.classList.add('correct');
     button.onclick=()=>{
       if(i===site[7]){
         solved.add(id);check();$('complete').textContent=solved.size+' of 21 solved';$('answer').textContent=(solved.size===21?'World tour complete. ':'Correct. ')+site[8];
       }else $('answer').textContent='Try again. '+(value<site[6][site[7]]?'Look for a higher number.':'Look for a lower number.');
     };
     return button;
   }));
   const lat=site[2],lon=site[3];
   selectCell(Math.floor((90-lat)/5),Math.floor((lon+180)/5));p.lat=lat;p.lon=lon;
   mark();moveCamera(lon*RAD,lat*RAD,animate);
 }
 $('next').onclick=()=>{stop=(stop+1)%7;if(!stop)collection=(collection+1)%3;renderStop()};
 $('stop').onchange=e=>{stop=+e.target.value;renderStop()};
 all('[data-tour]').forEach(b=>b.onclick=()=>{collection=+b.dataset.tour;stop=0;renderStop()});
 $('add').onclick=()=>{
   const site=current(),row=p.row,col=p.col;
   tour=false;p.tour=false;selectTool(site[9]);change(row,col);
   say('Added a '+material[site[9]].label.toLowerCase()+' near '+site[0]+'. You can undo, keep building or go back to 21 wonders.');
   $('world-name').scrollIntoView({block:'nearest'});
 };
 all('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode));
 $('scale').oninput=()=>{$('level').textContent=$('scale').value};
 $('undo').onclick=()=>history(false);$('redo').onclick=()=>history(true);
 function confirmReplace(fn,message){
   pending=fn;$('warning').textContent=message;$('confirm').showModal();$('cancel').focus();
 }
 $('cancel').onclick=()=>$('confirm').close();
 $('replace').onclick=()=>{$('confirm').close();pending?.();pending=null};
 $('restore').onclick=()=>confirmReplace(()=>{worlds.delete(kind);choose(kind)},'Reset '+names[kind]+' to its starting layout. This clears unsaved changes on this map only.');
 $('open-project').onclick=()=>$('file').click();
 $('file').onchange=async()=>{
   const f=$('file').files[0];$('file').value='';if(!f)return;
   try{
     if(f.size>130000)throw Error('size');
     const data=parseMap(await f.text());
     confirmReplace(()=>{
        worlds.set(data.kind,{...data,back:[],forward:[],night:data.kind!=='island'});choose(data.kind);
        $('project-name').value=f.name.replace(/\.json$/i,'').slice(0,40);say('Project opened on this device.');
     },'Open the saved '+names[data.kind]+' map in this tab. Any unsaved changes to that map will be replaced.');
   }catch{say('Could not read this project. Choose a valid Aperture World JSON file. Your maps are unchanged.')}
 };
 $('perspective').onclick=()=>{if(stage){mode2D=false;redraw()}};
 $('plan').onclick=()=>{mode2D=true;redraw()};
 $('light').onclick=()=>{world.night=p.night=!p.night;redraw()};
 $('west').onclick=()=>moveCamera(p.yaw-.4,p.pitch,true);
 $('east').onclick=()=>moveCamera(p.yaw+.4,p.pitch,true);
 $('minus').onclick=()=>{p.zoom=clamp(p.zoom/1.21,.66,world.round?2.24:1.75);queue()};
 $('plus').onclick=()=>{p.zoom=clamp(p.zoom*1.21,.66,world.round?2.24:1.75);queue()};
 $('centre').onclick=cameraHome;
 function resizeStage(full){
   view.classList.toggle('full',full);document.body.classList.toggle('show-stage',full);
   $('wide').setAttribute('aria-pressed',String(full));$('wide').setAttribute('aria-label',full?'Exit enlarged view':'Enlarge view');
   $('wide').title=full?'Exit enlarged view':'Enlarge view';
   if(full&&kind==='earth')textures(true);
   document.querySelectorAll('header,footer,main>:not(.workspace),.workspace>aside,.footline').forEach(n=>n.inert=full);
   $('wide').focus();queue();
 }
 $('wide').onclick=()=>resizeStage(!view.classList.contains('full'));
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&view.classList.contains('full'))resizeStage(false)});
 for(const c of [gl,flat]){
   c.addEventListener('pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return;
     ++turn;ongoingTouch={id:e.pointerId,x:e.clientX,y:e.clientY,a:p.yaw,b:p.pitch,moved:false};
     c.setPointerCapture(e.pointerId);
   });
   c.addEventListener('pointermove',e=>{
     const d=ongoingTouch;if(!d||d.id!==e.pointerId)return;
     const dx=e.clientX-d.x,dy=e.clientY-d.y;
     if(!d.moved&&Math.hypot(dx,dy)<6)return;
     d.moved=true;
     if(mode2D)return;
     p.yaw=d.a-dx*(world.round?4.3:3.2)/c.clientWidth;
     p.pitch=clamp(d.b+dy*3/c.clientHeight,world.round?-1.48:.24,1.48);queue();
   });
   c.addEventListener('pointerup',e=>{
     if(!ongoingTouch||ongoingTouch.id!==e.pointerId)return;
     const d=ongoingTouch;ongoingTouch=null;
     if(d.moved||tour)return;
     const rect=c.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
     if(mode2D){
       const [s,l,t]=chartSize(rect.width,rect.height),r=Math.floor((y-t)/s),j=Math.floor((x-l)/s);
       if(r>=0&&r<world.m&&j>=0&&j<world.n)change(r,j);
       else say('Tap inside the grid to place an object.');
     }else{
       const rc=stage.pick(x/rect.width,y/rect.height);if(rc)change(...rc);
       else say('Tap the ground or the surface of the planet.');
     }
   });
   c.addEventListener('lostpointercapture',()=>{ongoingTouch=null});
   c.addEventListener('keydown',e=>{
     if(tour||e.altKey||e.metaKey||e.ctrlKey)return;
     if(e.key==='Enter'||e.key===' '){e.preventDefault();change(p.row,p.col);return}
     const delta={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];
     if(delta){e.preventDefault();selectCell(p.row+delta[0],p.col+delta[1]);mark();if(!mode2D&&world.round)moveCamera(p.lon*RAD,p.lat*RAD);queue()}
   });
 }
 gl.addEventListener('webglcontextlost',()=>{stage=null;mode2D=true;redraw();say('3D paused. Keep editing on the map. Your work is here.')});
 $('share').onclick=()=>{$('export').showModal();$('project-name').select()};
 $('close-dialog').onclick=()=>$('export').close();
 function download(blob,ext){
   const name=$('project-name').value.trim().replace(/[^\p{L}\p{N}\- _]/gu,'').trim().slice(0,40)||'Aperture world';
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.'+ext;
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
   $('save-status').textContent=ext.toUpperCase()+' ready. Check your browser’s downloads.';
 }
 $('save-data').onclick=()=>download(new Blob([saveMap(world)],{type:'application/json'}),'json');
 $('save-usd').onclick=()=>download(new Blob([usd(world)],{type:'text/plain'}),'usda');
 $('poster').onclick=async()=>{
   const b=$('poster');b.disabled=true;$('save-status').textContent='Rendering 3840 × 2160…';
   try{
     if(kind==='earth')await textures(true);
     const c=document.createElement('canvas');c.width=3840;c.height=2160;
     if(mode2D)chart(c);
     else{
       stage.render(world,p,true);
       const g=c.getContext('2d');g.drawImage(gl,0,0,c.width,c.height);
       stage.render(world,p);
     }
     const file=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
     if(!file)throw Error('No preview');download(file,'png');
   }catch{$('save-status').textContent='This browser could not render the image. Try Map view or save an editable project.';queue()}
   finally{b.disabled=false}
 };
 const args=new URLSearchParams(location.search);
 collection=clamp(Math.floor(Number(args.get('group'))||0),0,2);stop=clamp(Math.floor(Number(args.get('stop'))||0),0,6);
 createPalette();initStory();choose(document.documentElement.dataset.page==='wonders'?'wonders':args.get('mission')==='signal'?'signal':args.get('world')||'earth');
 const ro=new ResizeObserver(queue);ro.observe(view);
 window.addEventListener('resize',queue);
 if(!stage)say('Map view is available here. Open in a WebGL 2 browser to rotate in 3D.');
})();

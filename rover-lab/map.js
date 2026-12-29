// The same plan is the floor texture in 3D. Keep moving pieces off that layer.
const orange = '#ffae65', blue = '#77e5ff';
function box(c, x, y, width, height, color, radius=0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x,y,width,height,radius);
  c.fill();
}
function disc(c,x,y,r,color) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x,y,r,0,Math.PI*2);
  c.fill();
}
function label(c,x,y,text,color,size=22) {
  c.font = 'bold '+size+'px system-ui';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(text,x,y);
}
function line(c,points,color,width,dash=[]) {
  c.beginPath();
  c.setLineDash(dash);
  points.forEach(([x,y])=>c.lineTo(x,y));
  c.strokeStyle=color;
  c.lineWidth=width;
  c.stroke();
  c.setLineDash([]);
}

export function drawBoard(c,{course:{corner,target},paths}) {
  c.setTransform(c.canvas.width/800,0,0,c.canvas.height/450,0,0);
  box(c,0,0,800,450,'#19384c');
  c.lineJoin = 'round';
  for(let x=0;x<800;x+=44) for(let y=0;y<450;y+=44) {
    box(c,x,y,43,43,'#1c4055');
    disc(c,x,y,1.7,'#3b5d70');
  }

  // Loading bays along the edge of the course.
  for(const x of [30,78,126]) {
    box(c,x,30,38,38,'#102d40',5);
    box(c,x+4,34,30,27,'#466678',3);
    box(c,x+14,34,9,27,'#658698');
  }
  for(let i=0;i<8;i++) {
    line(c,[[563+24*i,398],[576+24*i,378]],'#597483',9);
  }
  label(c,662,350,'DEPOT  01','#91abba',19);
  const guide = [[82,378],[corner,378],[corner,target],[682,target]];
  line(c,guide,'#112e40',74);
  line(c,guide,'#2b5164',66);
  line(c,guide,'#94acb6',3,[10,10]);

  box(c,642,target-33,80,66,'#7afbaf',9);
  box(c,645,target-30,74,60,'#1d694e',7);
  disc(c,682,target,19,'#8af3ad');
  disc(c,682,target,14,'#1d694e');
  disc(c,682,target,6,'#8af3ad');
  label(c,682,target+86,'TARGET','#a3fbc4',20);
  for(let y=target-132;y<=target+88;y+=22) {
    line(c,[[741,y],[y===target?764:751,y]],'#9ac0cf',3);
  }

  // Draw the dashed path last so both are legible on shared segments.
  line(c,paths[1],blue,10);
  line(c,paths[0],'#102d40',8,[14,12]);
  line(c,paths[0],orange,5,[14,12]);
  for(const [x,y,n] of [[corner,378,'1'],[corner,target,'2']]) {
    disc(c,x-49,y-43,20,'#0d2436');
    disc(c,x-49,y-43,17,'#f4f6ea');
    label(c,x-49,y-42,n,'#0d2436',23);
  }
  box(c,50,346,64,64,'#112b3d',15);
  label(c,82,325,'START','#cee5ef',19);
  for (const x of [68,82,96]) line(c,[[x-5,370],[x+3,378],[x-5,386]],'#cee5ef',4);
}

function parcel(c,x,y,color) {
  box(c,x-18,y-14,36,36,'#092736',6);
  box(c,x-17,y-17,34,34,color,5);
  box(c,x-4,y-17,8,34,'#fff6db');
  box(c,x-17,y-3,34,6,'#fff6db');
}
function rover(c,{x,y,north,drop},color) {
  c.save();
  c.translate(x,y);
  if(north)c.rotate(-Math.PI/2);
  box(c,-27,-18,57,45,'#0e2e40',12);
  for(const u of [-24,9]) for(const v of [-25,13]){
    box(c,u,v,16,12,'#071627',4);
    box(c,u+4,v+2,8,8,'#40546a',2);
  }
  box(c,-28,-18,56,36,color,8);
  box(c,10,-14,14,28,'#08273a',5);
  for(const v of [-7,7])disc(c,18,v,3.5,'#fff');
  if (drop) return c.restore();
  box(c,-21,-13,25,26,'#b4672c',3);
  box(c,-20,-12,23,22,'#ffd588',2);
  box(c,-12,-12,6,22,'#fff0c0');
  c.restore();
}
export function drawPieces(c,pieces) {
  c.save();
  c.scale(c.canvas.width/800,c.canvas.height/450);
  pieces.forEach(({x,y,north,drop},i) => {
    const color = i ? blue : orange;
    const other = pieces[1-i];
    if (i || (drop < 1 && (y !== other.y || x !== other.x))) {
      rover(c,{x,y,north,drop},color);
    }
    if (drop > 0) parcel(c,pieces[i].packageX,y,color);
  });
  c.restore();
}

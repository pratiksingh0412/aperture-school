// This module and the site's existing Three.js files load only on a 3D request.
import * as T from '/vendor/three.module.js';

export function createView(canvas, context, board) {
  const renderer = new T.WebGLRenderer({canvas, context, antialias:true});
  renderer.setSize(board.width, board.height, false);
  renderer.setClearColor(0x0b1d31);
  const world = new T.Scene();
  const camera = new T.OrthographicCamera(-400,400,225,-225,1,2400);
  const sun = new T.DirectionalLight(0xfff3da,2.2);
  sun.position.set(-3,7,4);
  world.add(sun, new T.HemisphereLight(0xe2f7ff,0x97aacc,1.85));

  const texture = new T.CanvasTexture(board);
  texture.colorSpace = T.SRGBColorSpace;
  const ground = new T.Mesh(new T.PlaneGeometry(800,450),new T.MeshBasicMaterial({map:texture}));
  ground.rotation.x = -Math.PI/2;
  world.add(ground);
  const cube = new T.BoxGeometry();
  const cylinder = new T.CylinderGeometry(1,1,1,16);
  const materials = new Map();
  function part(parent, color, x,y,z, w,h,d, shape=cube) {
    if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color}));
    const mesh = new T.Mesh(shape,materials.get(color));
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  const ink = 0x102339, ivory = 0xfff5df;
  part(world,0x274964,0,-13,0,801,25,451);
  for(const x of [-195,0,195])part(world,0x79cee1,x,-11,226,80,5,2);
  function box(parent,color,x,y,z,size) {
    part(parent,color,x,y+size/2,z,size,size,size);
    part(parent,ivory,x,y+size/2,z,size*.21,size+1,size+1);
    part(parent,ivory,x,y+size/2,z,size+1,size+1,size*.18);
  }
  for(let i=0;i<3;i++){
    box(world,0x567488,-351+48*i,0,-176,34);
    if(i===1)box(world,0x658da0,-303,34,-176,34);
  }
  for(let i=0;i<4;i++){
    const x=180+48*i;
    part(world,ink,x,2,163,21,4,21);
    part(world,0xff8746,x,12,163,6,18,6,cylinder);
    part(world,ivory,x,15,163,6.5,5,6.5,cylinder);
  }

  const agents = [0xffae65,0x77e5ff].map(color => {
    const body = new T.Group(), parcel = new T.Group(), cargo = new T.Group();
    world.add(body,parcel);
    body.add(cargo);
    part(body,ink,0,11,0,58,14,34);
    part(body,color,0,22,0,54,12,38);
    part(body,ink,16,33,0,19,13,32);
    part(body,color,16,41,0,21,4,34);
    for(const side of [-1,1]) {
      part(body,ivory,26,34,side*8,3,6,7);
      for(const x of [-18,18]) {
        part(body,0x081526,x,10,side*21,11,10,11,cylinder).rotation.x=Math.PI/2;
        part(body,0xa5bfd1,x,10,side*27,6,2,6,cylinder).rotation.x=Math.PI/2;
      }
    }
    box(cargo,0xf0b566,-11,28,0,22);
    box(parcel,color,0,0,0,30);
    return {body,parcel,cargo};
  });

  return {
    canvas,
    refresh() { texture.needsUpdate = true; },
    render(pieces, angle) {
      const a = angle*Math.PI/180;
      // Fit the rotated board, including the height of the rover and crates.
      const width = 800*Math.cos(a)+450*Math.abs(Math.sin(a));
      const depth = 450*Math.cos(a)+800*Math.abs(Math.sin(a));
      camera.zoom = Math.min(800/(width+18),450/(depth*.77+60));
      camera.position.set(640*Math.sin(a),770,640*Math.cos(a));
      camera.lookAt(0,0,0);
      camera.updateProjectionMatrix();
      pieces.forEach(({x,y,north,drop,packageX},i) => {
        const {body,parcel,cargo} = agents[i], other = pieces[1-i];
        body.visible = i===1 || (drop < 1 && (x!==other.x || y!==other.y));
        body.position.set(x-400,0,y-225);
        body.rotation.y = north ? Math.PI/2 : 0;
        cargo.visible = !drop;
        parcel.visible = drop > 0;
        if (drop) parcel.position.set(packageX-400,28*(1-drop),y-225);
      });
      renderer.render(world,camera);
    },
    dispose() {
      cube.dispose();
      cylinder.dispose();
      texture.dispose();
      ground.geometry.dispose();
      ground.material.dispose();
      materials.forEach(m=>m.dispose());
      renderer.dispose();
      canvas.remove();
    }
  };
}

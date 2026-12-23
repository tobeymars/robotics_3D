import * as T from 'three';
/* STEP coordinates are retained in centimeters. Z-up to Y-up, then ground the model. */
export function makeStepModel(asset){
 const g=new T.Group(),body=new T.Group();g.add(body);
 for(const m of asset.meshes){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(m.position),3));
  geometry.setIndex(new T.BufferAttribute(new Uint32Array(m.index),1));
  if(m.normal&&m.normal.length===m.position.length)geometry.setAttribute('normal',new T.BufferAttribute(new Float32Array(m.normal),3));else geometry.computeVertexNormals();
  const color=Array.isArray(m.color)&&m.color.length>=3?new T.Color().setRGB(...m.color.slice(0,3),T.SRGBColorSpace):new T.Color('#aab8c3');
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.55,metalness:.1}));
  mesh.castShadow=true;mesh.receiveShadow=true;body.add(mesh);
 }
 body.rotation.x=-Math.PI/2;
 g.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(g);
 const center=box.getCenter(new T.Vector3());
 body.position.set(-center.x,-box.min.y,-center.z);
 g.updateMatrixWorld(true);
 return {g,extras:{},size:box.getSize(new T.Vector3())};
}
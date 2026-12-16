import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries,mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export const {PI,sin,cos,sqrt,abs,max,min}=Math,TAU=2*PI;
export const vec=(...args)=>new T.Vector3(...args);
export const rng=s=>()=>((s=(1664525*s+1013904223)>>>0)/4294967296);
const cache=new Map();
export function mat(color,roughness=.63,metalness=.03,glow=0){
  if(typeof color!=='number'&&typeof color!=='string')return color;
  const key=[color,roughness,metalness,glow].join('.');
  if(!cache.has(key)){
    const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive:glow?color:0,emissiveIntensity:glow});
    m.name='Finish '+new T.Color(color).getHexString()+' '+roughness+' '+metalness;
    cache.set(key,m);
  }
  return cache.get(key);
}
export function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);if(parent)parent.add(g);return g;
}
export function mesh(g,geo,m,x=0,y=0,z=0,name=''){
  const obj=new T.Mesh(geo,mat(m));obj.position.set(x,y,z);obj.name=name;
  obj.castShadow=!obj.material.transparent;obj.receiveShadow=true;g.add(obj);return obj;
}
const geoCache=new Map();
function geo(key,create){
  if(!geoCache.has(key))geoCache.set(key,create());
  return geoCache.get(key);
}
export function box(g,w,h,d,m,x=0,y=0,z=0,r=0,n=2){
  if(!r){const o=mesh(g,geo('cube',()=>new T.BoxGeometry()),m,x,y,z);o.scale.set(w,h,d);return o;}
  return mesh(g,geo(['box',w,h,d,r,n].join('/'),()=>new RoundedBoxGeometry(w,h,d,n,r)),m,x,y,z);
}
export function ball(g,x,y,z,rx,ry,rz,m,n=12){
  const o=mesh(g,geo('sphere'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.ceil(n*.66)))),m,x,y,z);
  o.scale.set(rx,ry,rz);return o;
}
export function cyl(g,top,bottom,h,m,x=0,y=0,z=0,n=32){
  const o=mesh(g,geo(['cyl',top/bottom,n].join('/'),()=>new T.CylinderGeometry(top/bottom,1,1,n)),m,x,y,z);
  o.scale.set(bottom,h,bottom);return o;
}
export function rod(g,a,b,r,m,r2=r,n=8){
  const A=vec(...a),B=vec(...b),p=A.clone().lerp(B,.5),v=B.clone().sub(A);
  const o=cyl(g,r2,r,v.length(),m,p.x,p.y,p.z,n);
  o.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return o;
}
export function ring(g,x,y,z,R,r,m,flat=true,segments=60,n=7){
  const o=mesh(g,geo(['r',R,r,segments,n].join('/'),()=>new T.TorusGeometry(R,r,n,segments)),m,x,y,z);
  if(flat)o.rotation.x=PI/2;return o;
}
export function lathe(g,pts,m,x=0,y=0,z=0,segments=64){
  const geo=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),segments);
  return mesh(g,geo,m,x,y,z);
}
export function tube(g,pts,r,m,n=25,sides=7,closed=false){
  const curve=new T.CatmullRomCurve3(pts.map(p=>vec(...p)),closed,'centripetal');
  return mesh(g,new T.TubeGeometry(curve,n,r,sides,closed),m);
}
export function outline(w,h,r=0){
  r=Math.min(r,w*.49,h*.49);const x=-w/2,y=-h/2;
  const s=new T.Shape();s.moveTo(x+r,y);s.lineTo(-x-r,y);
  s.quadraticCurveTo(-x,y,-x,y+r);s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);
  s.lineTo(x+r,-y);s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
export function extrude(g,s,d,bev,m,x=0,y=0,z=0,n=3){
  const geometry=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!bev,bevelThickness:bev,bevelSize:bev,bevelSegments:n,curveSegments:9,steps:1});
  geometry.translate(0,0,-d/2);
  return mesh(g,geometry,m,x,y,z);
}
export function plate(g,w,h,d,r,b,m,x=0,y=0,z=0){
  return extrude(g,outline(w-2*b,h-2*b,r-b),Math.max(.001,d-2*b),b,m,x,y,z);
}
export function star(g,x,y,z,r,m,points=4,sz=.26,depth=.18){
  const s=new T.Shape();
  for(let i=0;i<points*2;i++){
    const a=PI/2+i*PI/points,v=r*(i%2?sz:1);
    s[i?'lineTo':'moveTo'](v*cos(a),v*sin(a)*(points===4?1.2:1));
  }
  s.closePath();return extrude(g,s,r*depth,r*.044,m,x,y,z,2);
}
export function surface(g,nx,ny,fn,m){
  const positions=[],uv=[],idx=[],colors=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny,p=fn(u,v,i,j);
    positions.push(p[0],p[1],p[2]);uv.push(u,v);
    if(p[3]!==undefined){const c=p[3].isColor?p[3]:new T.Color(p[3]);colors.push(c.r,c.g,c.b)}
    if(i&&j){const d=j*(nx+1)+i,c=d-1,b=d-(nx+1),a=b-1;idx.push(a,b,d,a,d,c)}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  // At a pole or the tip of a sail one whole edge collapses into a point.
  // Remove the zero-area faces and give detached seam vertices a finite normal.
  const attr=geo.getAttribute('position'),A=vec(),B=vec(),C=vec(),clean=[];
  for(let k=0;k<idx.length;k+=3){
    const a=idx[k],b=idx[k+1],c=idx[k+2];
    A.fromBufferAttribute(attr,a);B.fromBufferAttribute(attr,b);C.fromBufferAttribute(attr,c);
    if(B.sub(A).cross(C.sub(A)).lengthSq()>1e-20)clean.push(a,b,c);
  }
  geo.setIndex(clean);geo.computeVertexNormals();
  const normals=geo.getAttribute('normal');
  for(let i=0;i<normals.count;i++)if(A.fromBufferAttribute(normals,i).lengthSq()<.1){
    const prev=i>nx?i-nx-1:i+nx+1;
    A.fromBufferAttribute(normals,prev);
    if(A.lengthSq()<.1)A.set(0,1,0);
    normals.setXYZ(i,A.x,A.y,A.z);
  }
  if(colors.length){geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));m=mat(m).clone();m.vertexColors=true;}
  return mesh(g,geo,m);
}
export function brassMedal(g,x,y,z,r,m,bg){
  const b=group(g,'Celestial badge',x,y,z);
  cyl(b,r,r,.021,bg,0,0,0,36).rotation.x=PI/2;
  ring(b,0,0,.014,r,.012,m,false,40);
  star(b,0,0,.021,r*.67,m);
  return b;
}
// Earcut can create zero-area bridge triangles between holes on a common line.
// Compact only those non-indexed faces, keeping the other vertex attributes aligned.
function omitCollapsedFaces(geometry){
  const {normal}=geometry.attributes;
  if(!normal||geometry.index)return;
  const src=normal.array;
  let written=0;
  for(let off=0;off<src.length;off+=9){
    if(src[off]**2+src[off+1]**2+src[off+2]**2<.001)continue;
    if(written!==off)for(const attr of Object.values(geometry.attributes)){
      const stride=attr.itemSize*3,i=(off/9)*stride;
      attr.array.copyWithin((written/9)*stride,i,i+stride);
    }
    written+=9;
  }
  if(written===src.length)return;
  for(const [key,attr] of Object.entries(geometry.attributes)){
    const array=attr.array.slice(0,written/3*attr.itemSize);
    geometry.setAttribute(key,new T.BufferAttribute(array,attr.itemSize,attr.normalized));
  }
}
// Merge in the local frame of each moving part, so its pivot and hit targets stay independent.
export function batch(g){
  g.updateWorldMatrix(true,true);
  const inv=g.matrixWorld.clone().invert(),bins=new Map(),originals=[];
  g.traverse(o=>{
    if(!o.isMesh || o.material.transparent || o.material.map || o.material.vertexColors || o.userData.keep)return;
    originals.push(o);
    const m=o.material,k=[m.roughness,m.metalness,m.emissiveIntensity,m.side,m.flatShading,m.emissiveIntensity?m.emissive.getHexString():''].join('|');
    if(!bins.has(k))bins.set(k,{m,meshes:[]});
    bins.get(k).meshes.push(o);
  });
  for(const {m,meshes} of bins.values()){
    const parts=meshes.map(o=>{
      let p=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      p.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
      p.deleteAttribute('uv');
      const col=new Float32Array(p.attributes.position.count*3);
      for(let i=0;i<col.length;i+=3)o.material.color.toArray(col,i);
      p.setAttribute('color',new T.BufferAttribute(col,3));
      return p;
    });
    const merged=mergeGeometries(parts,false);
    omitCollapsedFaces(merged);
    const final=typeof window==='undefined'?mergeVertices(merged,.00002):merged;
    if(final!==merged)merged.dispose();
    parts.forEach(p=>p.dispose());
    const material=m.clone();material.vertexColors=true;material.color.set(0xffffff);
    const res=mesh(g,final,material,0,0,0,g.name+' · '+m.name);
    res.castShadow=m.emissiveIntensity<.8;res.receiveShadow=true;
  }
  originals.forEach(o=>o.removeFromParent());
  const trim=p=>{for(const child of [...p.children])if(child.isGroup){trim(child);if(!child.children.length)p.remove(child)}};
  trim(g);return g;
}
export function disposeCache(){geoCache.forEach(g=>g.dispose());geoCache.clear();cache.clear()}
export const palette={
  gold:mat(0xe9ab48,.28,.75),edge:mat(0xffdb82,.25,.67),copper:mat(0xad552e,.41,.55),
  blue:mat(0x1b3562,.32,.41),night:mat(0x10233f,.38,.29),paint:mat(0x27477b,.42,.13),
  ivory:mat(0xffedc5,.61),cream:mat(0xfff4d9,.74),red:mat(0xce4033,.42,.13),
  wine:mat(0x7c2732,.48,.13),stone:mat(0x7a7880,.86),wood:mat(0x9d5836,.66),
  light:mat(0xffad45,.32,.06,1.5),pearl:mat(0xffdf91,.33,.15,.5)
};

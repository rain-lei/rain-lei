import {Box3, Vector3} from 'three';

// Anchors are in each assembly's local coordinates. The leaders follow the real
// geometry while it separates, even if the visitor turns the model mid-motion.
const exhibits = {
  cape: [
    {ids:[1], name:'灯塔', anchor:[0,2.56,0], side:-1, az:.28, elev:.19},
    {ids:[2], name:'守塔小屋', anchor:[0,.48,0], side:1, az:.38, elev:.39},
    {ids:[11], name:'八音盒机芯', anchor:[.63,.12,.15], side:1, az:.09, elev:.68},
    {ids:[3], name:'松林与海崖', az:.46, elev:.51},
    {ids:[4,5], name:'浅海与帆船', az:.3, elev:.63},
    {ids:[6], name:'珐琅底座', az:-.44, elev:-.36},
    {ids:[7], name:'发条钥匙', az:.35, elev:.34},
    {ids:[8,9], name:'月牙与星坠', az:-.04, elev:.06},
    {ids:[10], name:'引路星', az:0, elev:.04}
  ],
  book: [
    {ids:[3], name:'立体海湾', anchor:[-.12,-.43,.46], side:-1, az:-.35, elev:.38},
    {ids:[4,5,6,7], name:'袖珍星盘', anchor:[0,.25,.1], side:1, az:.26, elev:.34},
    {ids:[8], name:'蓝漆钢笔', anchor:[0,-.53,0], side:-1, az:-.15, elev:.18},
    {ids:[1], name:'烫金封面', az:3.25, elev:.18},
    {ids:[2], name:'装订书页', az:-.36, elev:.4}
  ],
  pocket: [
    {ids:[2], name:'十字键', anchor:[0,.1,.11], side:-1, az:-.49, elev:.42},
    {ids:[10], name:'电路板', anchor:[1.86,.05,.06], side:1, az:.23, elev:.28},
    {ids:[8], name:'掌机后盖', anchor:[1.94,1.07,-.09], side:1, az:3.41, elev:.28},
    {ids:[1], name:'掌机面板', az:-.35,elev:.22},
    {ids:[3,4], name:'双色按键', az:.32,elev:.2},
    {ids:[5,6], name:'编绳与星坠', az:-.24,elev:.18},
    {ids:[9,7], name:'显示屏', az:-.27,elev:.28}
  ]
};

export function indexParts(type, model) {
  const nodes = new Map(model.children.map(o => [parseInt(o.name,10),o]));
  const byObject = new Map();
  const parts = exhibits[type].map(spec => {
    const selection = {...spec, objects:spec.ids.map(id => nodes.get(id))};
    for (const obj of selection.objects) byObject.set(obj,selection);
    return selection;
  });
  return {byObject, pins:parts.filter(x=>x.anchor)};
}

// Bound the original meshes, excluding the swept beam, glow and wireframe.
// A centred, conservative fit leaves room to turn the piece in portrait too.
export function framePart(part, meshes) {
  const bounds = new Box3(), local = new Box3();
  for(const root of part.objects) root.updateWorldMatrix(true,true);
  for(const [mesh] of meshes) {
    let node=mesh;
    while(node && !part.objects.includes(node)) node=node.parent;
    if(!node)continue;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    local.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld);
    bounds.union(local);
  }
  const size=bounds.getSize(new Vector3());
  return {center:bounds.getCenter(new Vector3()),size};
}

const svgNS='http://www.w3.org/2000/svg';
export function makeGuide(layer){
  const svg=layer.querySelector('svg'), labels=layer.querySelector('.part-labels');
  let pins=[];
  function setup(view) {
    svg.replaceChildren(); labels.replaceChildren();
    pins=view.exhibits.pins.map(part=>{
      const line=document.createElementNS(svgNS,'path'),dot=document.createElementNS(svgNS,'circle');
      dot.setAttribute('r','3.25');svg.append(line,dot);
      const button=document.createElement('button');button.type='button';
      button.textContent=part.name;button.setAttribute('aria-label','单独查看'+part.name);
      button.addEventListener('click',()=>view.inspect(part));
      labels.append(button);
      return {part,line,dot,button,point:new Vector3()};
    });
  }
  function render(view){
    if(layer.hidden || view.width<690 || view.height<360)return;
    const {width:w,height:h,camera}=view;
    const rail=Math.min(w*.5-77,h*(view.istower?.46:.565)+82);
    const positions={1:[], '-1':[]};
    for(const p of pins){
      const {part,point}=p;
      point.fromArray(part.anchor).applyMatrix4(part.objects[0].matrixWorld).project(camera);
      if(view.istower&&part.ids[0]===11&&view.mix<.5){
        // Before the lid opens the external key is the visible landmark.
        const keyPoint=p.keyPoint??=new Vector3();
        keyPoint.set(.15,0,0).applyMatrix4(view.parts.key.matrixWorld).project(camera);
        point.lerp(keyPoint,1-view.mix*2);
      }
      p.x=(point.x+1)*w*.5; p.y=(1-point.y)*h*.5;
      positions[part.side].push(p);
    }
    for(const row of Object.values(positions)){
      row.sort((a,b)=>a.y-b.y);
      let last=-24;
      for(const [i,p] of row.entries()){
        const {part,line,dot,button}=p;
        const x=w*.5+part.side*rail;
        const y=Math.max(last+52,Math.min(h-28-52*(row.length-i-1),p.y-16));
        last=y;
        const end=x-part.side*(button.offsetWidth*.5+9);
        const outside=p.x<0||p.x>w||p.y<0||p.y>h;
        line.style.visibility=dot.style.visibility=outside?'hidden':'';
        line.setAttribute('d','M'+p.x.toFixed(1)+' '+p.y.toFixed(1)+' L'+(end-part.side*22).toFixed(1)+' '+y.toFixed(1)+' H'+end.toFixed(1));
        dot.setAttribute('cx',p.x.toFixed(1));dot.setAttribute('cy',p.y.toFixed(1));
        button.style.left=x+'px';button.style.top=y+'px';
      }
    }
  }
  return {setup,render};
}

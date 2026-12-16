// Measurements in local Three.js coordinates (Y up, +Z facing the visitor).
// Both the live viewer and the portable animated glTF use these pivots.
const travel={
  cape:{
    1:[-.39,1.59,-.15],2:[1.09,1.1,.38],3:[0,.57,0],4:[-.56,-.46,0],
    5:[-.18,-.21,.3],6:[-.98,-2.01,0],7:[1.97,-1.58,.38],
    8:[-.63,1.25,-.36],9:[-.63,1.25,-.36],10:[.32,1.42,.05],11:[1.97,-1.16,.38]
  },
  book:{
    1:[0,0,-1.57],2:[0,0,-.56],3:[0,0,.31],4:[0,0,.31],
    5:[0,0,1.02],6:[0,0,1.02],7:[0,0,1.02],8:[0,0,1.59]
  },
  pocket:{
    1:[0,0,.26],2:[-.08,0,1.68],3:[.12,.08,1.9],4:[.02,-.08,1.76],
    5:[0,0,-1.72],6:[0,0,-1.72],7:[0,0,1.04],8:[0,0,-1.72],9:[0,0,1.04],10:[0,0,-.68]
  }
};
const stagger={6:.36,7:.36,11:.36,4:.22,5:.22,3:.12};
export function assembly(type,model){
  const fragments=[];
  for(const obj of model.children){
    const id=parseInt(obj.name,10),offset=travel[type][id];
    if(!offset)continue;
    fragments.push({obj,id,origin:obj.position.clone(),delta:obj.position.clone().fromArray(offset)});
  }
  const place=(mix,arriving=false)=>{
    for(const {obj,id,origin,delta} of fragments){
      // Close the movement and bowl first, followed by the sea, land and tower.
      const delay=arriving&&type==='cape'?(stagger[id]||0):0;
      const distance=Math.max(0,(mix-delay)/(1-delay));
      obj.position.copy(origin).addScaledVector(delta,distance);
      if(type==='cape'&&[6,7,11].includes(id)){
        // The enamel rim must drop clear of the movement before the two
        // slide laterally. Use the reverse path when scrubbing backwards.
        const across=smoother((distance-.19)/.81);
        obj.position.x=origin.x+delta.x*across;
        obj.position.z=origin.z+delta.z*across;
        if(id===6)obj.position.y-=.406*Math.sin(Math.PI*distance);
        if(id===11){
          obj.position.y+=.088*Math.sin(Math.PI*distance);
          obj.rotation.set(.25*across,0,-.206*across);
        }
        if(id===7){
          obj.position.x+=.178*Math.sin(Math.PI*distance);
          obj.position.y+=.12*Math.sin(Math.PI*distance);
        }
      }
    }
  };
  return {fragments,place};
}
export function smoother(t){
  t=Math.max(0,Math.min(t,1));
  return t*t*t*(t*(t*6-15)+10);
}
export function arrival(t){
  return {turn:.42*(1-smoother(t))-.52*Math.sin(Math.PI*t)**2,lift:.16*(1-smoother(t)),gap:1-smoother((t-.09)/.8)};
}

import * as T from 'three';
import {TAU,PI,sin,cos,rng,group,box,ball,cyl,rod,lathe,ring,plate,mat,outline,star,tube,surface,extrude,batch,palette as p} from './shapes.js';

const leather=mat(0x274b7b,.5,.18),binding=mat(0x132947,.41,.25);
const edge=mat(0xbd804a,.46,.44),paper=mat(0xffedce,.74),paperShadow=mat(0xf4d6a2,.76);
const night=mat(0x1b3966,.65),gold=p.gold;
const brass=mat(0xe6ad59,.28,.58),linen=mat(0xfff5da,.8);
const pageHeight=(u)=>.025+.173*(1-Math.exp(-7*u))-.081*u+.016*sin(PI*u);
const disk=(g,x,y,z,r,d,m,n=36)=>{
  const obj=cyl(g,r,r,d,m,x,y,z,n);obj.rotation.x=PI/2;return obj;
};
function foil(g,x,y,z,w,h,r,thickness,m){
  const frame=outline(w,h,r);
  frame.holes.push(outline(w-2*thickness,h-2*thickness,r-thickness));
  return extrude(g,frame,.007,.0017,m,x,y,z,1);
}
function cut(g,points,m,z,depth=.016,bevel=.005){
  const f=new T.Shape();
  for(const [i,pt] of points.entries())f[i?'lineTo':'moveTo'](...pt);
  f.closePath();return extrude(g,f,depth,bevel,m,0,0,z,1);
}
function cover(root){
  const g=group(root,'01 · Linen boards and gold tooling');
  for(const s of [-1,1]){
    const x=1.222*s;
    plate(g,2.525,3.564,.186,.167,.06,binding,x,0,-.2);
    plate(g,2.532,3.567,.141,.155,.054,leather,x,0,-.154);
    foil(g,x,0,-.293,2.366,3.392,.148,.014,gold);
    foil(g,x,0,-.293,2.268,3.297,.12,.007,brass);
    for(const sy of [-1,1]){
      const corner=group(g,'Corner shoe',s*2.459,sy*1.752,-.156);
      corner.scale.set(s,sy,s*sy);
      cut(corner,[[0,-.309],[-.325,0],[-.079,.004],[-.018,-.019],[.001,-.09]],brass,0,.228,.01);
      ball(corner,-.099,-.096,s*sy*.124,.027,.027,.012,p.edge,8);
      star(g,x+s*.903,sy*1.42,-.302,.09,brass);
    }
  }
  const spine=lathe(g,[[0,-1.771],[.132,-1.767],[.17,-1.719],[.17,1.72],[.132,1.77],[0,1.77]],binding,0,0,-.164,30);
  spine.scale.x=1.08;
  for(const y of [-1.49,-1.421,-.98,.98,1.425,1.493])ring(g,0,y,-.169,.174,.02,brass,true,27,6);
  const badge=group(g,'Compass emboss',-1.226,0,-.304);badge.rotation.y=PI;
  for(const r of [.583,.634,.787])ring(badge,0,0,0,r,.009,gold,false,56,5);
  for(let i=0;i<36;i++){
    const a=i*TAU/36,r=i%3===0?.702:.745;
    rod(badge,[r*cos(a),r*sin(a),.006],[.785*cos(a),.785*sin(a),.006],.007,gold,.007,5);
  }
  star(badge,0,0,.009,.539,gold,8,.325,.021);star(badge,0,0,.025,.328,binding,4,.39,.025);
  for(let i=0;i<7;i++)star(g,1.205+.41*cos(i*2.399),.8*sin(i*2.399),-.302,i%3===0?.097:.049,gold);
  return batch(g);
}
function pages(root){
  const block=group(root,'02 · Bound leaves and headbands');
  for(const s of [-1,1]){
    const side=group(block,s===1?'Recto':'Verso');
    for(let i=0;i<6;i++){
      const factor=i/5;
      const sheet=plate(side,2.303-.046*factor,3.325-.018*factor,.042,.1,.008,i%2===0?paperShadow:paper,s*(1.195-.025*factor),0,-.064+i*.034);
      sheet.rotation.y=s*(.004+.004*i);
    }
    const curved=surface(side,28,8,(u,v)=>{
      const r=s>0?u:1-u,cap=Math.max(0,Math.abs(v-.5)*2-.96);
      return [s*(.018+2.261*r-.18*cap*r),3.318*(v-.5),pageHeight(r)+.008*cos(5*v)*r];
    },paper);
    curved.material=curved.material.clone();curved.material.side=T.DoubleSide;
    for(const sy of [-1,1]){
      const line=Array.from({length:29},(_,i)=>[s*(.04+2.217*i/28),sy*1.566,pageHeight(i/28)+.012]);
      tube(side,line,.0075,edge,34,5);
    }
    tube(side,[[s*2.226,-1.566,.137],[s*2.226,0,.137],[s*2.226,1.566,.137]],.0075,edge,8,5);
  }
  for(let k=-9;k<=9;k++){
    const y=k*.164;
    tube(block,[[-.051,y-.033,.096],[0,y,.135],[.051,y+.023,.093]],.011,p.copper,6,6);
  }
  // A satin bookmark runs from the hinge, crossing the edge and curling under the book.
  const mark=surface(block,5,32,(u,t)=>{
    const tail=+.005+.38*t*t+.073*sin(t*6.2);
    return [tail+(u-.5)*.216,-1.242-1.016*t+.11*(Math.min(u,1-u)*2)*t**12,.114-.144*t-.092*sin(t*PI*1.63)+.01*sin(u*PI)];
  },p.red);
  mark.material=mark.material.clone();mark.material.side=T.DoubleSide;
  for(const d of [-1,1]){
    const line=Array.from({length:17},(_,k)=>{
      const t=k/16;
      return [.005+.38*t*t+.073*sin(t*6.2)+d*.083,-1.242-1.016*t+.027*t**12,.122-.144*t-.092*sin(t*PI*1.63)];
    });
    tube(block,line,.0058,0xffb34f,23,5);
  }
  return batch(block);
}
function cloud(g,x,y,z,k){
  const puff=group(g,'Cutout cloud',x,y,z);puff.scale.setScalar(k);
  const f=new T.Shape();
  f.moveTo(-.35,-.082);f.bezierCurveTo(-.41,.039,-.297,.132,-.18,.077);
  f.bezierCurveTo(-.12,.295,.128,.295,.163,.083);
  f.bezierCurveTo(.33,.132,.376,.035,.362,-.081);
  f.lineTo(-.35,-.082);
  extrude(puff,f,.042,.011,linen);
}
function seascape(root){
  const g=group(root,'03 · Pop-up cove',-1.139,.076,.176);
  plate(g,1.935,2.827,.032,.111,.01,0x73afca,0,.008,.015);
  foil(g,0,.008,.042,1.948,2.838,.11,.025,p.gold);
  // Painted paper strata, each physically raised above the previous one.
  for(const [i,[r,c]] of [[.464,0xfad291],[.395,0xffb268],[.329,0xffd484]].entries())
    disk(g,-.245,.792,.048+i*.02,r,.023,c,48);
  for(const x of [-.665,-.548,-.44,-.235,.008])box(g,.31,.021,.012,linen,x,.71+.104*cos(x*17),.112);
  cloud(g,.449,.802,.151,.946);cloud(g,-.618,1.088,.157,.575);
  for(const [i,pts] of [
    [[-.937,-.56],[-.937,.403],[-.612,.573],[-.317,.276],[.04,.451],[.49,.061],[.937,.402],[.937,-.56]],
    [[-.937,-.61],[-.937,.184],[-.587,.351],[-.278,.134],[.15,.282],[.442,.16],[.937,.237],[.937,-.61]],
    [[-.937,-.623],[-.937,.06],[-.698,.172],[-.415,.085],[-.038,-.184],[.39,.102],[.937,.183],[.937,-.623]]
  ].entries())cut(g,pts,[0x587f9e,0x376589,0x234568][i],.141+i*.046,.041,.005);
  for(let k=0;k<5;k++){
    const f=new T.Shape(),y=.021-.278*k;
    f.moveTo(-.93,y);
    for(let i=0;i<4;i++){
      const x=-.93+i*.465;
      f.bezierCurveTo(x+.1,y+.13,x+.304,y-.122,x+.465,y);
    }
    f.lineTo(.93,-1.351);f.lineTo(-.93,-1.351);f.closePath();
    extrude(g,f,.032,.006,[0x6bb7ca,0x499ebd,0x31769e,0x27537e,0x1c3c69][k],0,0,.256+k*.061,1);
    for(let j=0;j<4;j++){
      const x=-.68+j*.434+.061*sin(j*12+k*23);
      box(g,.123+.096*(1+sin(k*8+j))*.5,.016,.011,k<2?0xb7e7da:0x7bc3d3,x,y-.123-.051*sin(j*76+k*42),.285+k*.061,.004,1);
    }
  }
  // A miniature folded sailboat comes away from the paper on a hinge.
  const boat=group(g,'Paper sloop',-.092,-.47,.453);boat.rotation.z=-.056;
  cut(boat,[[-.634,.076],[.682,.045],[.341,-.163],[-.388,-.152]],p.red,0,.059,.012);
  cut(boat,[[-.49,.051],[.67,.045],[.34,-.153]],0x9d3441,.042,.014,.006);
  rod(boat,[-.045,-.025,.057],[-.045,1.029,.057],.018,brass,.013,8);
  cut(boat,[[-.089,.164],[-.089,.925],[-.558,.164]],linen,.087,.023);
  cut(boat,[[.016,.151],[.016,.778],[.49,.149]],paperShadow,.087,.023);
  cut(boat,[[-.037,.88],[-.037,1.027],[.224,.956]],p.red,.096,.017);
  for(const [x,y,k] of [[.506,.457,.172],[.275,.604,.113],[-.613,.648,.094]]){
    tube(g,[[x-k,y, .218],[x-k*.54,y+.017,.218],[x,y-.056,.218],[x+k*.51,y+.011,.218],[x+k,y+.029,.218]],.013,binding,12,5);
  }
  return batch(g);
}
function skyDial(root){
  const g=group(root,'04 · Celestial atlas',1.158,.076,.179);
  plate(g,1.921,2.807,.031,.147,.014,night,0,.01,.018);
  foil(g,0,.01,.041,1.935,2.822,.153,.022,brass);
  foil(g,0,.01,.044,1.809,2.684,.119,.008,p.gold);
  const rand=rng(531);
  for(let k=0;k<76;k++){
    const x=rand()*1.653-.827,y=rand()*2.5-1.23;
    if((k%7)===0)star(g,x,y,.056,.025+rand()*.022,p.edge);
    else disk(g,x,y,.054,.004+rand()*.011,.008,linen,7);
  }
  const hub=group(g,'Celestial dial',0,.222,.075);
  for(const r of [.28,.47,.669,.773,.81])ring(hub,0,0,.018,r,r>.76?.008:.005,brass,false,64,5);
  for(let i=0;i<48;i++){
    const a=TAU*i/48,r=i%4===0?.684:.73;
    rod(hub,[r*cos(a),r*sin(a),.028],[.774*cos(a),.774*sin(a),.028],.0068,p.edge,.0055,5);
  }
  for(let i=0;i<16;i++){
    const a=TAU*i/16,r=.203;
    rod(hub,[r*cos(a),r*sin(a),.127],[(r+.05)*cos(a),(r+.05)*sin(a),.127],.009,p.edge,.004,5);
  }
  ball(hub,0,0,.142,.176,.176,.15,mat(0xffb24e,.31,.38,.32),22);
  star(g,0,1.18,.077,.11,gold,4,.35,.13);
  for(let i=0;i<3;i++){
    const w=[1.36,1.057,.748][i];box(g,w,.014,.014,brass,0,-.753-i*.163,.055);
  }
  const planets=[];
  for(const [i,[theta,r,c,size]] of [[.41,.66,0x6cd0cb,.101],[2.201,.503,0xfeac7a,.123],[4.12,.632,0xf1d281,.074]].entries()){
    const anchor=group(root,'0'+(i+5)+' · Planet '+(i+1),1.158+r*cos(theta),.298+r*sin(theta),.347);
    const m=mat(c,.34,.21,.125);
    ball(anchor,0,0,.027,size,size,size,m,18);
    const band=ring(anchor,0,0,.024,size*1.58,.012,p.edge,false,36,5);
    band.rotation.set(1,.253,theta*.34);
    batch(anchor);planets.push(anchor);
  }
  return {atlas:batch(g),planets};
}
function pen(root){
  const g=group(root,'08 · Blue lacquer fountain pen',1.337,-1.103,.486);
  g.rotation.z=-1.283;g.rotation.x=-.045;
  lathe(g,[[0,-.884],[.038,-.84],[.058,-.767],[.072,-.506],[.085,-.453],[.083,.752],[.061,.873],[.026,.892],[0,.893]],binding,0,0,0,20);
  lathe(g,[[0,.149],[.092,.151],[.097,.235],[.095,.858],[.081,.898],[0,.908]],leather,0,0,0,24);
  for(const y of [-.733,-.482,-.42,.163,.217,.834,.88])ring(g,0,y,0,y>.135?.097:.079,.011,gold,true,24,6);
  tube(g,[[0,.89,.038],[0,.852,.12],[0,.413,.134],[0,.339,.106]],.018,gold,14,6);
  ball(g,0,.342,.106,.034,.039,.022,p.edge,10);
  const nib=group(g,'Split nib',0,-.739,0);
  cut(nib,[[-.054,0],[-.083,-.123],[0,-.319],[.083,-.123],[.054,0]],gold,.048,.029,.003);
  rod(nib,[0,-.101,.066],[0,-.309,.066],.0055,binding,.003,5);
  disk(nib,0,-.109,.065,.016,.009,binding,10);
  return batch(g);
}
function turningLeaf(parent){
  const pivot=group(parent,'09 · Turning leaf',0,0,.16),width=2.24,height=3.26;
  const leaf=surface(pivot,32,12,(u,v)=>[width*u,(v-.5)*height,0],paperShadow);
  leaf.material=leaf.material.clone();leaf.material.side=T.DoubleSide;
  const pos=leaf.geometry.attributes.position;
  const curl=(t)=>{
    const phase=sin(PI*t);
    for(let j=0;j<=12;j++){
      const v=j/12;let x=0,z=0;
      for(let i=0;i<=32;i++){
        const u=i/32;
        if(i){
          const angle=t*PI+phase*(.75-1.16*u+(v-.5)*.38);
          x+=width/32*cos(angle);z+=width/32*sin(angle);
        }
        pos.setXYZ(j*33+i,x,(v-.5)*height+.072*phase*u*u,z+.035*u);
      }
    }
    pos.needsUpdate=true;leaf.geometry.computeVertexNormals();leaf.geometry.computeBoundingSphere();
  };
  pivot.visible=false;return {pivot,curl};
}
export function makeJournal(){
  const model=group(null,'rain · Tidal Atlas');
  model.rotation.z=.126;
  const boards=cover(model),stack=pages(model),bay=seascape(model),{atlas,planets}=skyDial(model),fountain=pen(model);
  const {pivot,curl}=turningLeaf(model);
  const moving=[bay,atlas,...planets,fountain];
  let hover=-1,weight=[0,0,0],time=-1,onTurn;
  const highlight=i=>{hover=i};
  const flip=done=>{if(time>=0)return;time=0;onTurn=done};
  const busy=()=>time>=0||weight.some((v,i)=>Math.abs(v-(i===hover?1:0))>.002);
  function update(dt,animate){
    const speed=animate?1-Math.exp(-9*dt):1;
    for(let i=0;i<3;i++){
      weight[i]+=((hover===i?1:0)-weight[i])*speed;
      planets[i].scale.setScalar(1+.55*weight[i]);
      planets[i].rotation.z=weight[i]*.74;
    }
    if(time<0)return;
    time=animate?Math.min(1,time+dt/.88):1;
    const f=Math.min(1,Math.max(0,(time-.136)/.673));
    const t=f*f*(3-2*f);
    const scale=Math.max(.002,1-Math.min(1,time/.195,(1-time)/.2));
    for(const o of moving){o.scale.z=scale;o.visible=scale>.011}
    pivot.visible=f>0&&f<1;
    if(pivot.visible)curl(t);
    if(time>=1){
      time=-1;pivot.visible=false;
      for(const o of moving){o.visible=true;o.scale.z=1}
      const fn=onTurn;onTurn=null;fn?.();
    }
  }
  return {model,boards,stack,bay,atlas,planets,fountain,flip,busy,update,highlight};
}

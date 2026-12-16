import {score,beatLength,cycle} from './music.js';
import * as T from 'three';
import {group,box,cyl,ball,rod,ring,extrude,plate,batch,mat,TAU,PI,cos,sin,star,tube,palette as p} from './shapes.js';

// All wheels share a module, so a turn of the pinion drives the larger wheel more slowly.
const pitch=.0152;
export const axleHeight=.128;
const pluckAt=Math.atan2(.1672,.197-axleHeight);
export const pins=score.map(([beat,note])=>({x:-.584+(note-74)*.072,a:pluckAt+TAU*beat*beatLength/cycle}));
const brass=mat(0xd99843,.31,.66),champagne=mat(0xffcf7b,.26,.64),steel=mat(0xb7b9c0,.26,.71);
const gunmetal=mat(0x30364b,.3,.67),ruby=mat(0xb12836,.18,.34),brushed=mat(0xb16f2d,.48,.59);

function slotted(g,x,y,z,r,angle){
  cyl(g,r*1.03,r*1.09,.014,gunmetal,x,y,z,16);
  cyl(g,r*.88,r,.021,steel,x,y+.009,z,20);
  box(g,r*1.38,.005,.011,p.night,x,y+.02,z).rotation.y=angle;
}
function dial(g){
  // A stepped lip, inlaid perimeter scale, flush screws and a small engraved sky.
  cyl(g,1.643,1.614,.054,p.night,0,-.095,0,96);
  cyl(g,1.638,1.638,.017,brushed,0,-.092,0,96);
  cyl(g,1.469,1.482,.015,mat(0x243d54,.4,.28),0,-.066,0,88);
  for(const [r,thickness] of [[1.442,.006],[1.484,.014],[1.604,.013],[1.631,.006]])
    ring(g,0,-.057,0,r,thickness,r<1.5?brass:champagne,true,96,5);
  for(let k=0;k<120;k++){
    const a=k*TAU/120,x=1.546*cos(a),z=1.546*sin(a);
    if(k%15===0){slotted(g,x,-.057,z,.044,a+.57);continue}
    box(g,k%5?.035:.078,.009,k%5?.008:.015,k%5?brass:champagne,x,-.056,z).rotation.y=-a;
  }
  for(const [x,z] of [[-.99,.81],[-1.24,.147],[.21,-1.241],[1.136,-.67],[.584,1.114]]){
    ring(g,x,-.045,z,.073,.009,brass,true,18,5);
    slotted(g,x,-.039,z,.051,2*x+z);
  }
  const dots=[[-.616,-1.04,.049],[-.34,-1.224,.022],[-.058,-.933,.044],[.18,-.856,.024],[.493,-1.107,.071],[.804,-.762,.028],[.618,-.522,.036]];
  for(const [i,[x,z,r]] of dots.entries()){
    if(i)rod(g,[dots[i-1][0],-.054,dots[i-1][1]],[x,-.054,z],.0045,brushed,.0045,5);
    const mark=star(g,x,-.046,z,r,champagne,4,.34,.16);mark.rotation.x=-PI/2;
  }
  for(const [x,z,r] of [[.33,-.52,.016],[-.42,-.917,.016],[.756,-.923,.019],[.146,1.23,.027],[.288,1.085,.023],[.845,-.447,.022]])
    ball(g,x,-.049,z,r,.012,r,p.edge,7);
  // Raised feet on the underside are visible when the visitor flips the movement.
  for(let i=0;i<4;i++){
    const a=PI*(i+.5)*.5;
    cyl(g,.099,.077,.033,brass,1.24*cos(a),-.134,1.24*sin(a),16);
  }
  for(const r of [.33,.383,1.355])ring(g,0,-.119,0,r,.009,brass,true,56,5);
  star(g,0,-.132,0,.255,champagne,8,.3,.029).rotation.x=PI/2;
}
function gear(g,x,z,teeth,phase,finish){
  const f=new T.Shape(),R=teeth*pitch,step=TAU/teeth;
  for(let i=0;i<teeth;i++){
    for(const [delta,r] of [[-.5,R-.014],[-.32,R-.014],[-.189,R+.018],[.189,R+.018],[.32,R-.014]]){
      const a=(i+delta)*step;
      f[i===0&&delta===-.5?'moveTo':'lineTo'](r*cos(a),r*sin(a));
    }
  }
  f.closePath();
  function hole(x,z,r){
    const path=new T.Path();
    for(let k=0;k<18;k++){
      const a=-k*TAU/18;
      path[k?'lineTo':'moveTo'](x+r*cos(a),z+r*sin(a));
    }
    path.closePath();f.holes.push(path);
  }
  hole(0,0,.048);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    hole(.6*R*cos(a),.6*R*sin(a),.208*R);
  }
  const gear=group(g,teeth+'T · Brass wheel',x,.086,z);
  extrude(gear,f,.046,.0035,finish,0,0,0,1).rotation.x=-PI/2;
  ring(gear,0,.027,0,R*.847,.005,p.edge,true,50,5);
  ring(gear,0,.028,0,R*.36,.005,brushed,true,26,5);
  cyl(gear,.077,.082,.089,p.copper,0,0,0,18);
  cyl(gear,.055,.055,.111,champagne,0,0,0,18);
  ring(gear,0,.055,0,.04,.008,brushed,true,18,5);
  ball(gear,0,.058,0,.028,.016,.028,ruby,12);
  cyl(g,R*.44,R*.58,.024,brushed,x,-.038,z,22);
  cyl(g,.028,.037,.169,p.copper,x,.009,z,12);
  gear.rotation.y=phase;
  return {gear:batch(gear),teeth,phase};
}
export function makeClockwork(root){
  const module=group(root,'11 · Music box movement',0,-1.055,0);
  const platework=group(module,'Brass dial, bearing and tuned comb');
  dial(platework);
  const barrel=group(module,'Pinned cylinder',.685,axleHeight,0);
  rod(barrel,[-.666,0,0],[.687,0,0],.154,brass,.154,44);
  for(let s of [-1,1]){
    rod(barrel,[s*.636,0,0],[s*.696,0,0],.169,champagne,.169,36);
    plate(platework,.087,.318,.379,.038,.015,p.blue,.685+s*.741,.103,0);
    for(const [x,r,m] of [[.616,.154,brushed],[.633,.154,champagne],[.673,.169,brushed],[.698,.136,brass]]){
      ring(barrel,s*x,0,0,r,.008,m,false,36,5).rotation.y=PI/2;
    }
    rod(platework,[.685+s*.762,axleHeight,0],[.685+s*.808,axleHeight,0],.09,brass,.073,20);
    slotted(platework,.685+s*.741,.262,0,.027,s*.9);
  }
  rod(platework,[-.14,axleHeight,0],[2.018,axleHeight,0],.042,champagne,.042,16);
  for(const {x,a} of pins){
    rod(barrel,[x,.147*cos(a),.147*sin(a)],[x,.177*cos(a),.177*sin(a)],.014,steel,.009,8);
    ball(barrel,x,.177*cos(a),.177*sin(a),.009,.009,.009,p.edge,6);
  }
  for(let i=0;i<16;i++){
    const x=-.548+i*.072;
    ring(barrel,x,0,0,.1535,.0027,brushed,false,32,4).rotation.y=PI/2;
  }
  const tines=[];
  for(let k=0;k<17;k++){
    const x=-.584+k*.072;
    const tine=box(platework,.048,.024,.627,steel,.685+x,.23,.479,.004,1);
    tine.rotation.x=-.105;
    // The static export still batches the comb. In the browser each spring
    // pivots at the clamp while its own note is sounding.
    if(typeof window!=='undefined'){
      tine.material=steel.clone();tine.material.emissive.setHex(0xffb345);tine.material.emissiveIntensity=0;
      tine.name='Tuned tooth '+(74+k);tine.userData.keep=true;
      tines.push({tine,lever:.279});
    }
  }
  box(platework,1.294,.309,.138,p.copper,.683,.097,.75,.018,1);
  box(platework,1.298,.046,.143,brass,.683,.281,.75,.016,1);
  for(const x of [.133,.674,1.214])slotted(platework,x,.304,.75,.039,x*4);
  for(let i=0;i<2;i++)box(platework,.35,.007,.01,champagne,.401+.54*i,.305,.75);
  const wheels=[];
  let x=-.292,z=-.524,old=0,phase=0;
  for(const [count,angle] of [[14,0],[26,2.989],[20,1.21],[16,.63],[22,2.08]]){
    if(old){
      const length=(count+old)*pitch;
      x+=length*cos(angle);z+=length*sin(angle);
      phase=-angle+PI+(PI-((-angle-phase)*old))/count;
    }
    wheels.push(gear(platework,x,z,count,phase,wheels.length%2?brass:champagne));
    old=count;
  }
  // Decorative tapered bridge over the rear pair of jewels.
  const bridge=[[-1.127,.18,-.886],[-.914,.185,-.739],[-.613,.185,-.765],[-.373,.18,-.803],[-.216,.183,-.754]];
  tube(platework,bridge,.032,brass,22,8);
  for(const [x,,z] of [bridge[0],bridge[bridge.length-1]]){
    cyl(platework,.046,.071,.25,brushed,x,.071,z,16);
    slotted(platework,x,.203,z,.042,x*2);
  }
  // The static bridge can be batched without swallowing the moving assemblies.
  for(const item of wheels)module.add(item.gear);
  batch(platework);batch(barrel);
  return {module,barrel,wheels,advance(angle,musicTime=-1){
    barrel.rotation.x=angle;
    if(tines.length){
      for(const {tine} of tines){
        tine.rotation.x=-.105;tine.position.y=.23;tine.material.emissiveIntensity=0;
      }
      if(musicTime>=0&&musicTime<4.85)for(const [beat,note] of score){
        const age=musicTime-beat*beatLength;if(age<0||age>.73)continue;
        const {tine,lever}=tines[note-74];
        const angle=.109*cos(age*66)*Math.exp(-age*9);
        tine.rotation.x+=angle;tine.position.y+=lever*angle;
        tine.material.emissiveIntensity=1.98*Math.exp(-age*6.8);
      }
    }
    for(let i=0;i<wheels.length;i++){
      const {gear,teeth,phase}=wheels[i];
      gear.rotation.y=phase+angle*14/teeth*(i%2?-1:1);
    }
  }};
}

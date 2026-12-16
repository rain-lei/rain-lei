import * as T from 'three';
import {PI,TAU,sin,cos,min,rng,mat,group,mesh,box,ball,cyl,rod,ring,lathe,tube,extrude,batch,surface,palette as p} from './shapes.js';
const lerp=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t));
const profile=(a)=>1+.068*Math.sin(3*a+.44)+.055*cos(7*a+1.13)+.032*sin(11*a);
const polar=(r,a)=>[1.61*r*profile(a)*cos(a),-.145+1.259*r*profile(a)*sin(a)];
function altitude(x,z){
  const a=Math.atan2((z+.145)/1.259,x/1.61),r=Math.hypot(x/1.61,(z+.145)/1.259)/profile(a);
  const base=.011-.059*z-.069*x+.023*sin(4*x)*cos(3*z);
  return base-.126*r*r-.36*Math.pow(clamp((r-.69)/.35),1.6);
}
function rocky(g,x,y,z,w,h,d,m,k,random){
  const geo=new T.DodecahedronGeometry(1,k);
  const pos=geo.attributes.position;
  const seed=random()*22;
  for(let i=0;i<pos.count;i++){
    let u=pos.getX(i),v=pos.getY(i),t=pos.getZ(i);
    const rough=1+.102*sin(5*u+seed+3*t)*cos(v*5-seed)+.085*t;
    pos.setXYZ(i,u*rough*w,(v*.88+.12*Math.sign(v))*rough*h,t*rough*d);
  }
  geo.computeVertexNormals();
  const rock=mesh(g,geo,m,x,y,z);
  rock.rotation.set((random()-.5)*.37,random()*TAU,(random()-.5)*.46);
  return rock;
}
function pine(g,x,z,H,a,random){
  const tree=group(g,'Black pine',x,altitude(x,z)-.046,z);tree.scale.setScalar(H);tree.rotation.y=a;
  const bark=0x694431;
  const trunk=[[0,0,0],[.01,.24,0],[-.062,.42,.028],[-.034,.61,0],[-.126,.8,.025],[-.104,1,0]];
  for(let i=1;i<trunk.length;i++)rod(tree,trunk[i-1],trunk[i],.051-.006*i,bark,.044-.006*i,7);
  const tones=[0x275848,0x3d7253,0x477e59,0x628c58,0x7a9659];
  function crown(x,y,z,r,layer){
    for(let j=0;j<6;j++){
      const theta=j*2.4,R=j===0?0:.54*r*(.8+.38*random()),rw=(.42+.28*random())*r;
      const shade=j===0?min(4,layer+2):Math.floor(random()*3)+min(layer,1);
      let leaf=mesh(tree,new T.IcosahedronGeometry(1,1),tones[shade],x+cos(theta)*R,y+(j===0?.084:random()*.06),z+sin(theta)*R);
      leaf.scale.set(rw,rw*(.47+.19*random()),rw*.82);leaf.rotation.y=random()*6;leaf.rotation.z=(random()-.5)*.24;
    }
  }
  for(let j=0;j<5;j++){
    const theta=j*2.34,s=.304-j*.027,h=.32+j*.12;
    const tip=[cos(theta)*s-.07,h+.182,sin(theta)*s];
    const hinge=[tip[0]*.71,h+.052,tip[2]*.64];
    rod(tree,[-.058,h,.01],hinge,.023,bark,.016,7);rod(tree,hinge,tip,.017,bark,.009,7);
    crown(...tip,.236-j*.012,j>2?1:0);
  }
  crown(-.11,.979,.01,.232,2);
}
function flowers(g,x,z,r,rand){
  const fl=group(g,'Daisy patch',x,altitude(x,z)-.025,z);fl.scale.setScalar(r);
  const cc=[0xff896b,0xffc7b5,0xffcb65,0xfff6df,0xfe7667];
  for(let i=0;i<8;i++){
    const a=i*2.4,b=.15+rand()*.72,h=.27+rand()*.46;
    const X=cos(a)*b*.82,Z=sin(a)*b*.76;
    const leaf=mesh(fl,new T.IcosahedronGeometry(1,0),i%2===0?0x54804e:0x82a449,X,.14,Z);
    leaf.scale.set(.21,h*.72,.18);leaf.rotation.set(.47*cos(a),a,.43*sin(a));
    if(i%2===0){
      rod(fl,[X,0,Z],[X+.035,h,Z],.016,0x50814d,.012,5);
      const petal=group(fl,'Bloom',X+.035,h,Z);petal.rotation.set(-1.06+rand()*.9,rand()*2-1,rand()*6);
      const color=cc[Math.floor(rand()*cc.length)];
      for(let j=0;j<5;j++){
        const b=j*TAU/5;
        const o=mesh(petal,new T.IcosahedronGeometry(1,0),color,cos(b)*.088,sin(b)*.088,.015);
        o.scale.set(.092,.072,.049);o.rotation.z=b;
      }
      ball(petal,0,0,.058,.059,.059,.045,0xfab02c,6);
    }
  }
}
function fence(g,path){
  const up=path.map(([x,z])=>[x,altitude(x,z)+.21,z]);
  up.forEach(([x,y,z])=>{cyl(g,.021,.028,.267,p.wood,x,y-.087,z,7);ball(g,x,y+.047,z,.024,.02,.024,p.ivory,7)});
  for(let i=1;i<up.length;i++){
    const a=up[i-1],b=up[i];
    tube(g,[a,[(a[0]+b[0])*.5,(a[1]+b[1])*.5-.044,(a[2]+b[2])*.5],b],.0105,0xffd99c,8,5);
  }
}
export function shoreline(root){
  const random=rng(7251),land=group(root,'03 · Cliff, path and pines');
  const terrain=surface(land,18,108,(r,v)=>{
    const [x,z]=polar(r,v*TAU),y=altitude(x,z);
    const c=new T.Color(0x85a752).lerp(new T.Color(0xc4c866),clamp((.43+.38*sin(4*x+4*z)+.11*cos(7*x-z))*1.15));
    if(r>.88)c.lerp(new T.Color(0x557441),clamp((r-.88)*9));
    return [x,y,z,c];
  },0xffffff);
  terrain.material.side=T.DoubleSide;terrain.name='Meadow';
  const cliff=surface(land,2,108,(u,v)=>{
    const [x,z]=polar(1-.07*u,v*TAU);
    return [x,lerp(altitude(x,z)+.02,-.81,u),z];
  },0x6f6871);cliff.material.side=T.DoubleSide;
  const stones=[0x776778,0x9f847f,0xa99388,0x6d6671,0x716170,0x514f65,0x857d85,0xb1907a];
  for(let i=0;i<46;i++){
    const a=i*TAU/46+random()*.054;
    const [x,z]=polar(.91+random()*.082,a);
    const r=.137+random()*.145;const top=altitude(x,z)+.033+random()*.084;
    const y=(top-.81)*.5,H=(top+.81)*.5;
    rocky(land,x,y,z,r,H,r*.81,stones[i%8],0,random);
    const [x1,z1]=polar(1.058+random()*.068,a+.025);
    if(Math.hypot(x1,z1)<1.99)rocky(land,x1,-.719,z1,r*.64,.094+random()*.116,r*.61,stones[(i+3)%8],0,random);
  }
  // Stepping stones run from the cottage door to the keeper's circular stair.
  const path=[[.892,.224],[.851,.344],[.781,.437],[.672,.499],[.533,.55],[.395,.58],[.248,.575],[.119,.553],[.0,.539],[-.144,.576],[-.277,.602],[-.427,.64],[-.567,.702],[-.682,.765]];
  for(const [i,[x,z]] of path.entries()){
    const y=altitude(x,z);
    const stone=cyl(land,.094,.105,.041,[0xd7b492,0xe5c59e,0xe1b994][i%3],x,y+.011,z,7);
    stone.rotation.set(-.04,random()*1.1,.02);stone.scale.z*=.84;stone.scale.x*=.85;
  }
  pine(land,-1.165,-.36,1.11,-.2,random);pine(land,-.82,-.804,.89,1.4,random);
  pine(land,1.23,-.687,.944,-1.5,random);pine(land,.418,-.996,.698,.5,random);pine(land,-1.175,.159,.651,.182,random);
  for(const [x,z] of [[-.81,.32],[-.97,.51],[.34,.766],[.58,.71],[.923,.456],[1.18,.312],[-.45,.849],[-.97,-.713],[.727,-.81],[-1.28,-.129],[.12,-.964],[-.327,-.89],[1.31,-.31]]){
    flowers(land,x,z,.132+.069*random(),random);
  }
  fence(land,[[-.88,.52],[-1.096,.334],[-1.236,.123],[-1.346,-.122]]);
  fence(land,[[.142,.837],[.413,.81],[.698,.746],[.913,.628],[1.098,.463],[1.31,.226]]);
  fence(land,[[.525,-1.04],[.174,-1.112],[-.132,-1.103],[-.52,-1.092]]);
  const jetty=group(land,'Landing pier',-.802,-.53,1.102);
  jetty.rotation.y=-.28;
  for(let i=0;i<9;i++)box(jetty,.37,.037,.094,i%2?0xb5683c:0xcf8d56,0,.007,i*.098-.364,.009,1);
  for(const x of [-.169,.169])for(const z of [-.287,.001,.369]){
    cyl(jetty,.028,.035,.348,p.wood,x,-.045,z,10);
    cyl(jetty,.027,.027,.019,0xefd089,x,.131,z,10);
    ring(jetty,x,.081,z,.032,.009,p.ivory,true,10,5);
  }
  tube(land,[[-.667,altitude(-.667,.766),.75],[-.759,-.229,.895],[-.766,-.49,1.01]],.04,0x94795d,6,5);
  for(let i=0;i<6;i++){
    const x=-.677-.015*i,z=.754+i*.065;
    box(land,.352,.065,.092,i%2?0xd6b99a:0xb69578,x,-.139-.067*i,z,.008,1).rotation.y=-.22;
  }
  // Weathered front mooring at the edge of the rocks.
  for(let k=0;k<16;k++){
    const a=TAU*(k+.13)/16,[x,z]=polar(.778,a);
    if((x>.51&&z<.41)||(x<-.54&&z>.48))continue;
    const y=altitude(x,z);
    const clump=mesh(land,new T.IcosahedronGeometry(1,1),[0x517b47,0x698b4b,0x94a951][k%3],x,y+.047,z);
    clump.scale.set(.115+random()*.075,.105,.133);clump.rotation.y=random()*TAU;
  }
  return batch(land);
}

export function water(root){
  const rand=rng(4471),ocean=group(root,'04 · Turquoise shallows');
  const crest=(x,z)=>-.716+.010*sin(x*10+z*5)+.008*cos(z*18-x*5)+.004*sin(x*19+z*22);
  const lake=surface(ocean,30,128,(u,v)=>{
    const a=TAU*v,x=2.092*u*cos(a),z=2.092*u*sin(a);
    const c=new T.Color(0x1f7093).lerp(new T.Color(0x56cabe),clamp(.56+.14*sin(x*4+z*7)+.1*sin(x*14+z*17)-1.4*(u-.79)));
    return [x,crest(x,z),z,c];
  },mat(0xffffff,.25,.2));
  lake.material.side=T.DoubleSide;lake.name='Sculpted wave surface';lake.castShadow=false;
  for(let i=0;i<94;i++){
    const a=rand()*TAU,rad=1.352+rand()*.676,x=rad*cos(a),z=rad*sin(a);
    if((Math.hypot(x/1.61,(z+.145)/1.259)<1.08)|| Math.hypot(x,z)>2.026)continue;
    const L=.037+rand()*.119;
    const wave=ball(ocean,x,crest(x,z)+.012,z,L,.006,.011,i%4?0x90ded2:0xfff7d6,6);
    wave.rotation.y=-.5+rand()*.6;
  }
  const boat=group(root,'05 · Little sailboat',.6,-.688,1.508);boat.rotation.y=-.46;
  const hull=lathe(boat,[[0,-.082],[.137,-.077],[.198,-.032],[.22,.044],[.223,.074],[0,.074]],p.red,0,0,0,20);
  hull.scale.set(1.4,1,.55);
  const rail=ring(boat,0,.068,0,.221,.014,p.ivory,true,30);rail.scale.set(1.42,.56,1);
  ball(boat,0,.077,0,.245,.012,.092,p.wood);
  rod(boat,[.025,.045,0],[.025,.673,0],.012,p.wood,.009,8);
  for(let s of [-1,1]){
    const sail=surface(boat,8,8,(u,v)=>[.025+s*(.015+u*(1-v)*(s<0?.29:.178)),.127+v*(s<0?.47:.402)+u*.021*(1-v),.009+.078*sin(u*PI)*(1-v)],s<0?p.cream:p.ivory);
    sail.material=sail.material.clone();sail.material.side=T.DoubleSide;
  }
  const flag=new T.Shape();flag.moveTo(0,0);flag.lineTo(.155,.043);flag.lineTo(0,.081);flag.closePath();
  extrude(boat,flag,.01,.002,p.red,.028,.61,0,1);
  batch(ocean);batch(boat);return boat;
}

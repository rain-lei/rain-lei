import * as T from 'three';
import {PI,TAU,sin,cos,mat,group,box,ball,cyl,rod,ring,lathe,tube,extrude,batch,palette as p} from './shapes.js';

const arch=(g,w,h,d,paint,z,b=.006)=>{
  const s=new T.Shape(),r=w/2;
  s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,PI,false);s.lineTo(-r,0);
  return extrude(g,s,d,b,paint,0,0,z,1);
};
export function tower(parent){
  const t=group(parent,'01 · Lantern tower',-.17,.005,-.24);
  const {gold,edge,blue,night,ivory,red,wine,light,cream,paint}=p;
  const body=group(t,'Hand-painted masonry');
  lathe(body,[[0,-.095],[.544,-.095],[.55,.006],[.535,.048],[.495,.07],[.495,.12],[.465,.147],[.456,.16],[.398,.81],[0,.81]],ivory);
  cyl(body,.354,.399,.558,red,0,1.083,0,56);
  cyl(body,.306,.355,.582,cream,0,1.651,0,56);
  lathe(body,[[.30,1.9],[.32,1.94],[.36,1.965],[.38,1.995],[.405,2],[.416,2.04],[.463,2.084],[.512,2.106],[.52,2.15],[0,2.15]],ivory);
  ring(body,0,.125,0,.487,.015,0xd0a063,true,56);
  ring(body,0,.065,0,.506,.012,0xa68872,true,56);
  ring(body,0,1.952,0,.347,.009,0xb99161);
  for(let s=0;s<3;s++){
    const low=[.754,1.391,1.865][s],r=.47-.082*low;
    ring(body,0,low,0,r,.005,0xe2cfa8,true,56,4);
  }
  const door=group(body,'Front door',0,0,0);door.rotation.y=.22;
  const trim=group(door,'Portico',0,.114,.446);trim.rotation.x=-.08;
  arch(trim,.277,.545,.052,night,0);
  arch(trim,.241,.522,.045,blue,.034);
  arch(trim,.205,.49,.024,paint,.064);
  box(trim,.205,.014,.014,gold,0,.36,.084);
  for(let i=0;i<4;i++)box(trim,.006,.305,.008,blue,(i-1.5)*.049,.18,.078);
  const window=group(trim,'Door window',0,.4,.086);
  cyl(window,.055,.055,.012,light,0,0,0,24).rotation.x=PI/2;
  ring(window,0,0,.009,.055,.009,gold,false,24,5);
  box(window,.009,.105,.013,night,0,0,.008);box(window,.105,.009,.013,night,0,0,.008);
  ball(trim,.066,.208,.096,.019,.019,.019,edge,10);
  for(let i=0;i<3;i++)box(door,.36+.045*i,.066,.124,0xc4afa1,0,.117-i*.05,.53+i*.09,.013,1);
  for(let i=0;i<4;i++){
    for(let j=0;j<3;j++){
      if(i===0 && j===0)continue;
      const y=[.315,.94,1.516][j];
      const pivot=group(body,'Window bay');pivot.rotation.y=i*PI/2+(j===1?.65:.22);
      const port=group(pivot,'Arched sash',0,y,.47-.082*y);port.rotation.x=-.081;
      arch(port,.153,.282,.028,j===1?ivory:night,0,.005);
      arch(port,.119,.256,.018,j===1?night:blue,.02,.003);
      const glass=group(port,'Glass',0,.025,0);
      arch(glass,.093,.207,.015,(i+j)%4===1?0x39547b:light,.032,.002);
      box(port,.012,.209,.012,night,0,.123,.047);
      box(port,.099,.013,.014,night,0,.137,.046);
      box(port,.184,.022,.064,j===1?cream:0xbaa186,0,.002,.005,.005,1);
    }
  }
  // Individual balcony brackets and railings follow a circular catwalk.
  for(let i=0;i<12;i++){
    const a=TAU*i/12,c=cos(a),s=sin(a);
    rod(body,[c*.317,1.842,s*.317],[c*.534,2.132,s*.534],.018,night,.021);
  }
  cyl(body,.565,.53,.073,night,0,2.145,0,64);
  ring(body,0,2.169,0,.555,.018,gold);
  cyl(body,.528,.555,.034,0xdc5940,0,2.2,0,64);
  for(let i=0;i<18;i++){
    const a=TAU*i/18,x=.512*cos(a),z=.512*sin(a);
    cyl(body,.011,.013,.209,night,x,2.314,z,7);
    if(i%3===0)ball(body,x,2.428,z,.018,.018,.018,edge,7);
  }
  ring(body,0,2.305,0,.512,.008,night,true,60,5);
  ring(body,0,2.418,0,.512,.014,edge,true,60,6);
  cyl(body,.303,.332,.14,blue,0,2.289,0);
  ring(body,0,2.349,0,.306,.019,gold);
  const beacon=group(t,'Optical assembly',0,2.595,0);
  const base=group(beacon,'Fresnel lens');
  cyl(base,.130,.168,.104,blue,0,-.192,0);
  lathe(base,[[0,-.17],[.09,-.17],[.136,-.149],[.153,-.112],[.172,-.055],[.175,0],[.166,.079],[.142,.136],[.099,.169],[0,.174]],mat(0xffdd7a,.16,.1,2.9),0,0,0,40);
  for(let k=-3;k<=3;k++)ring(base,0,k*.04,0,.176-k*k*.0035,.0085,mat(0xffbc54,.33,.38,1.8),true,36,5);
  for(let i=0;i<10;i++){
    const a=TAU*i/10+.102;
    cyl(body,.013,.016,.475,night,.296*cos(a),2.577,.296*sin(a),8);
    if(i%2===0)cyl(body,.009,.009,.45,gold,.309*cos(a),2.577,.309*sin(a),7);
  }
  ring(body,0,2.783,0,.309,.017,edge);
  lathe(body,[[0,2.788],[.305,2.788],[.387,2.819],[.392,2.854],[.357,2.869],[.33,2.889],[.29,2.954],[.234,3.018],[.164,3.063],[.092,3.088],[.057,3.108],[0,3.108]],red);
  ring(body,0,2.827,0,.392,.015,wine);
  ring(body,0,2.858,0,.383,.011,edge);
  for(let i=0;i<10;i++){
    const a=i*TAU/10,s=sin(a),c=cos(a);
    tube(body,[[.357*c,2.87,.357*s],[.3*c,2.945,.3*s],[.205*c,3.044,.205*s],[.07*c,3.104,.07*s]],.0085,wine,8,5);
  }
  cyl(body,.019,.058,.19,gold,0,3.18,0,18);
  ball(body,0,3.135,0,.066,.061,.066,edge,12);
  ball(body,0,3.313,0,.036,.036,.036,edge,10);
  const wind=group(t,'Swallowtail pennant',0,3.226,0);
  rod(wind,[0,-.04,0],[0,.18,0],.012,gold);
  const flag=new T.Shape();
  flag.moveTo(.005,0);flag.bezierCurveTo(.13,.06,.21,-.07,.424,.012);flag.lineTo(.318,.083);flag.lineTo(.446,.176);
  flag.bezierCurveTo(.19,.092,.153,.211,0,.145);flag.closePath();
  extrude(wind,flag,.012,.004,red,.011,0,0,1);
  batch(body);batch(base);batch(wind);
  return {tower:t,beacon,wind};
}
function pane(g,x,y,z,yaw){
  const f=group(g,'Cottage window',x,y,z);f.rotation.y=yaw;
  box(f,.181,.211,.042,p.blue,0,0,0,.008,1);
  box(f,.145,.175,.026,p.light,0,0,.022,.006,1);
  box(f,.013,.181,.009,p.wood,0,0,.038);box(f,.146,.013,.01,p.wood,0,.004,.038);
  box(f,.219,.026,.066,p.cream,0,-.103,.008,.007,1);
}
export function cottage(g){
  const h=group(g,'02 · Keeper’s cottage',.88,-.106,-.174);h.rotation.y=-.32;
  const {ivory,red,wine,wood,blue,night,cream,gold}=p;
  const profile=new T.Shape();
  profile.moveTo(-.414,-.06);profile.lineTo(.414,-.06);profile.lineTo(.414,.492);
  profile.lineTo(0,.817);profile.lineTo(-.414,.492);profile.closePath();
  extrude(h,profile,.666,.013,ivory);
  box(h,.877,.09,.728,0x877972,0,.022,0,.013,1);
  const roofColor=[0xad342c,0xc0442d,0xd45637,0xcb4731,0xba3631];
  for(const sign of [-1,1]){
    const roof=group(h,'Tile roof',sign*.242,.648,0);
    roof.rotation.z=-sign*.652;
    box(roof,.65,.076,.852,wine,0,0,0,.016,1);
    box(roof,.65,.042,.862,red,0,.03,0,.012,1);
    for(let i=0;i<11;i++){
      rod(roof,[-.33,.056,(i-5)*.078],[.335,.056,(i-5)*.078],.022,roofColor[(i+1)%5],.022,8);
    }
    for(let i=1;i<5;i++)box(roof,.008,.013,.847,wine,(i-2.5)*.13,.054,0);
    box(roof,.659,.044,.036,cream,0,-.021,.43,.01,1);
    pane(h,sign*.42,.281,-.11,sign*PI/2);
    pane(h,sign*.42,.281,.153,sign*PI/2);
  }
  rod(h,[0,.872,-.45],[0,.872,.449],.048,red,.048,12);
  box(h,.132,.412,.138,0xbb6445,.239,.82,-.128,.01,1);
  box(h,.168,.058,.176,0xf2c391,.239,1.018,-.128,.009,1);
  box(h,.105,.013,.102,night,.239,1.047,-.128);
  pane(h,-.215,.293,.35,0);pane(h,.205,.291,-.348,PI);pane(h,-.149,.291,-.348,PI);
  box(h,.212,.369,.048,blue,.128,.214,.35,.01,1);
  box(h,.163,.325,.02,p.paint,.128,.205,.382,.008,1);
  box(h,.112,.088,.016,p.light,.128,.305,.396,.006,1);
  ball(h,.185,.18,.408,.013,.013,.013,gold,8);
  box(h,.268,.057,.103,0xccb197,.128,.046,.41,.012,1);
  cyl(h,.067,.067,.02,p.light,0,.61,.353,24).rotation.x=PI/2;
  ring(h,0,.61,.371,.066,.012,wood,false,24,6);
  box(h,.115,.012,.014,wood,0,.61,.38);
  box(h,.013,.116,.014,wood,0,.61,.38);return batch(h);
}

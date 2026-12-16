import * as T from 'three';
import {PI,TAU,sin,cos,mat,group,ball,cyl,rod,ring,lathe,tube,star,brassMedal,batch,surface,palette as p} from './shapes.js';
import {tower,cottage} from './beacon.js';
import {shoreline,water} from './coast.js';
import {makeClockwork} from './clockwork.js';

function casework(root){
  const g=group(root,'06 · Enamel music box');
  const {gold,edge,blue,night,copper,paint}=p;
  lathe(g,[[0,-1.5],[1.12,-1.5],[1.38,-1.475],[1.58,-1.399],[1.83,-1.281],[1.99,-1.143],[2.078,-1.044],[2.115,-.957],[2.118,-.801],[2.092,-.733],[2.032,-.742],[1.965,-.999],[1.708,-1.191],[0,-1.22]],blue,0,0,0,100);
  lathe(g,[[1.43,-1.458],[1.58,-1.409],[1.722,-1.355],[1.89,-1.27],[1.979,-1.176],[2.034,-1.12],[2.061,-1.069]],night,0,0,0,96);
  ring(g,0,-.745,0,2.096,.041,gold,true,100,9);
  ring(g,0,-.738,0,2.079,.014,edge,true,96,6);
  ring(g,0,-.817,0,2.115,.0095,edge,true,92,5);
  ring(g,0,-1.03,0,2.086,.027,gold,true,93,7);
  ring(g,0,-1.086,0,2.061,.012,copper,true,93,6);
  ring(g,0,-1.37,0,1.695,.033,gold,true,100,7);
  for(let i=0;i<36;i++){
    const a=TAU*i/36;
    const x=2.119*sin(a),z=2.119*cos(a);
    if(i%3===0){const o=star(g,x,-.916,z,.054,edge);o.rotation.y=a;}
    else ball(g,x,-.918,z,.017,.017,.017,gold,7);
  }
  for(let i=0;i<28;i++){
    const a=i*TAU/28;
    const o=ball(g,1.865*sin(a),-1.246,1.865*cos(a),.058,.142,.042,paint,8);
    o.rotation.order='YXZ';o.rotation.y=a;o.rotation.x=.84;
  }
  cyl(g,1.32,1.28,.053,gold,0,-1.496,0,80);
  cyl(g,1.22,1.20,.04,night,0,-1.53,0,80);
  ring(g,0,-1.555,0,1.025,.012,edge,true,76);
  const logo=star(g,0,-1.559,0,.76,gold,8,.36,.026);logo.rotation.x=PI/2;
  const badge=brassMedal(g,0,-.941,2.13,.143,edge,night);
  badge.rotation.x=.115;
  for(let i=0;i<8;i++){
    const a=i*PI/4+.14;
    lathe(g,[[0,-.112],[.091,-.112],[.119,-.076],[.117,-.05],[.076,.011],[.079,.074],[0,.074]],gold,1.09*sin(a),-1.531,1.09*cos(a),16);
  }
  const winder=group(root,'07 · Winding key',2.07,-.94,0);
  rod(winder,[-.08,0,0],[.277,0,0],.045,gold,.041,16);
  rod(winder,[-.069,0,0],[.095,0,0],.095,edge,.082,24);
  for(const s of [-1,1])ring(winder,.314,s*.105,0,.107,.033,gold,false,24,8);
  winder.rotation.x=.28;
  batch(g);batch(winder);
  return winder;
}

function lunarArc(root){
  const g=group(root,'08 · Gilded crescent');
  g.position.set(-.479,1.002,-.604);g.rotation.y=-.18;
  // A lenticular cross section tapers to points along the eccentric crescent.
  function moonPoint(t,angle){
    const a=1.717+3.067*t,s=Math.sin(PI*t)**.85;
    const r=1.773-.279*s+.279*s*cos(angle);
    return [r*cos(a),r*sin(a),.174*s*sin(angle)];
  }
  const moon=surface(g,72,22,(u,v)=>{
    const a=TAU*v;
    const c=new T.Color(0xffb955).lerp(new T.Color(0xffefb4),.33-.3*cos(a)+.27*(1-u));
    return [...moonPoint(u,a),c];
  },mat(0xffffff,.34,.38));
  moon.material.side=T.DoubleSide;moon.name='Moon · rolled edge';
  for(const a of [.56,2.48]){
    const pts=Array.from({length:42},(_,i)=>moonPoint(.024+.952*i/41,a));
    tube(g,pts,.009,p.edge,64,6);
  }
  for(const t of [.217,.382,.546,.695]){
    const [x,y,z]=moonPoint(t,PI/2);
    const size=t===.382?.098:.052;
    const jewel=star(g,x,y,z+.003,size,p.edge);
    jewel.rotation.z=.18;
    ball(g,x,y,z+.024,.019,.02,.023,p.pearl,8);
  }
  const [x,y,z]=moonPoint(.033,PI/2);
  const hanger=group(root,'09 · North star charm',-.479+x,1.002+y,-.604+z+x*.18);
  rod(hanger,[0,-.015,0],[0,-.521,0],.007,p.edge);
  for(let j=0;j<7;j++)ball(hanger,0,-.076*j,0,.013,.017,.013,p.gold,7);
  ring(hanger,0,-.521,0,.027,.008,p.edge,false,16,5);
  star(hanger,0,-.675,0,.133,p.edge,4,.325,.32);
  ball(hanger,0,-.675,.032,.032,.033,.024,p.pearl,9);
  batch(g);batch(hanger);return hanger;
}
export function makeIsland(){
  const model=group(null,'rain · Moonlit Cape');
  const key=casework(model),moonCharm=lunarArc(model);
  const land=shoreline(model);
  const boat=water(model);
  const {tower:lightHouse,beacon,wind}=tower(model);cottage(model);
  const heavens=group(model,'10 · Guide stars');
  for(const [x,y,z,r] of [[1.13,2.112,.02,.098],[1.415,2.352,-.3,.044],[1.81,1.338,-.337,.071],[-1.004,1.331,-.021,.052]]){
    star(heavens,x,y,z,r,p.pearl,4,.28,.34);
  }
  batch(heavens);
  const clockwork=makeClockwork(model);
  return {model,beacon,wind,boat,key,moonCharm,land,lightHouse,clockwork};
}

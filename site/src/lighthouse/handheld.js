import * as T from 'three';
import {projects} from './projects.js';
import {group,plate,box,ball,ring,rod,tube,star,mat,batch,lathe,extrude,outline,brassMedal,vec,sin,cos,PI,TAU,palette as p} from './shapes.js';
const faceShell=mat(0xffedcb,.38,.12),trim=mat(0xa86e34,.32,.61),rearShell=mat(0x254473,.39,.32);
const shadow=mat(0x091732,.54,.12),buttonBlue=mat(0x253e65,.29,.31),fire=mat(0xf15a42,.265,.15),mustard=mat(0xfab53e,.28,.18);
const steel=mat(0xadbacb,.28,.65);
const screenFace=mat(0x0a1833,.22,.18);
const pearl=mat(0xfffbe7,.49,.07,.46);
const ink=mat(0x293a57,.54,.03);
const letterPixels={
  R:['11110','10001','10001','11110','10100','10010','10001'],
  A:['01110','10001','10001','11111','10001','10001','10001'],
  B:['11110','10001','10001','11110','10001','10001','11110'],
  C:['01111','10000','10000','10000','10000','10000','01111'],
  D:['11110','10001','10001','10001','10001','10001','11110'],
  I:['11111','00100','00100','00100','00100','00100','11111'],
  N:['10001','11001','11001','10101','10011','10011','10001'],
  Y:['10001','10001','01010','00100','00100','00100','00100'],
  P:['11110','10001','10001','11110','10000','10000','10000'],
  T:['11111','00100','00100','00100','00100','00100','00100']
};
function pixels(g,word,x,y,z,size,color,step){
  [...word].forEach((ch,i)=>{
    const a=letterPixels[ch];
    for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(a[j][k]==='1'){
      box(g,size*1.04,size*1.04,.006,color,x+(i-(word.length-1)/2)*step+(k-2)*size,y+(3-j)*size,z);
    }
  });
}
function wheel(g,x,y,z,r,h,m,b=.014,n=36){
  const f=lathe(g,[[0,0],[r-b,0],[r,.004],[r,h-b],[r-b*.42,h-b*.21],[r-b,h],[0,h]],m,x,y,z,n);
  f.rotation.x=PI/2;return f;
}
function screw(g,x,y,z,side=1){
  const screw=group(g,'Recessed screw',x,y,z);if(side<0)screw.rotation.y=PI;
  wheel(screw,0,0,0,.057,.009,shadow,.004,16);
  wheel(screw,0,0,.006,.04,.013,steel,.006,16);
  for(const a of [.34,.34+PI/2])box(screw,.057,.011,.004,shadow,0,0,.019).rotation.z=a;
}
function shell(root){
  const front=group(root,'01 · Porcelain faceplate'),rear=group(root,'08 · Enamel back and grips');
  const lcd=group(root,'09 · Glass, backlight and bezel');
  let g=rear;
  plate(g,5.18,2.58,.196,.61,.085,rearShell,0,0,-.164);
  const rim=outline(5.149,2.55,.588);
  rim.holes.push(outline(4.894,2.289,.476));
  extrude(g,rim,.102,.02,rearShell,0,0,-.015);
  extrude(g,rim,.042,.02,shadow,0,0,.043);
  extrude(g,rim,.015,.012,p.gold,0,0,.073);
  g=front;
  const fascia=outline(5.015,2.419,.512);
  fascia.holes.push(outline(3.028,2.131,.194));
  extrude(g,fascia,.071,.092,faceShell,0,0,.198);
  // LCD gasket, polished ring and glass sit on separate depth levels.
  g=lcd;
  plate(g,2.84,1.899,.172,.137,.044,shadow,0,.018,.241);
  plate(g,3.015,2.117,.059,.199,.021,trim,0,.018,.337);
  plate(g,2.965,2.066,.064,.18,.022,p.gold,0,.018,.348);
  plate(g,2.908,2.008,.049,.161,.018,shadow,0,.018,.375);
  plate(g,2.763,1.832,.019,.127,.007,screenFace,0,.018,.405);
  g=front;
  for(const x of [-2.127,2.127])for(const y of [-1.013,1.013])screw(g,x,y,.325);
  g=rear;
  for(const sign of [-1,1]){
    plate(g,.738,.129,.281,.061,.039,shadow,sign*1.638,1.282,-.024);
    plate(g,.695,.146,.289,.062,.041,sign<0?p.paint:fire,sign*1.638,1.306,-.014);
    for(let i=-3;i<=3;i++)box(g,.012,.015,.15,sign<0?buttonBlue:p.red,sign*1.638+i*.06,1.379,-.008,.005,1);
  }
  plate(g,.419,.05,.15,.024,.009,shadow,-.023,1.295,-.083);
  plate(g,.271,.054,.105,.024,.009,steel,-.023,1.299,-.083);
  plate(g,.217,.058,.067,.024,.01,nightColor(),-.023,1.302,-.083);
  // Embossed back shell, battery door, fasteners, speaker slots and monogram.
  plate(g,3.05,1.65,.03,.141,.011,shadow,0,-.183,-.261);
  plate(g,3.005,1.601,.042,.132,.012,0x294b7b,0,-.185,-.265);
  plate(g,.518,.096,.02,.04,.006,shadow,0,.52,-.29);
  for(let i=0;i<3;i++)box(g,.43,.011,.013,p.paint,0,.427-.033*i,-.289,.004,1);
  for(const x of [-2.078,2.078]){
    for(const y of [-.935,.934])screw(g,x,y,-.259,-1);
    for(let i=0;i<7;i++)plate(g,.49,.055,.02,.027,.007,shadow,x*.94,-.503+i*.15,-.261);
  }
  for(const x of [-1.302,1.302])screw(g,x,-.793,-.285,-1);
  const logo=brassMedal(g,0,-.214,-.297,.273,p.gold,shadow);logo.rotation.y=PI;
  for(const s of [-1,1])for(let i=0;i<4;i++)star(g,s*(.425+.132*i),-.214,-.302,.035-i*.005,p.gold);
  for(let i=0;i<7;i++)plate(g,.096,.118,.016,.028,.006,shadow,-.47+.151*i,.944,-.25);
  // A diagonal grille of individual inset holes.
  g=front;
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){
    wheel(g,1.833+col*.135,-.64-row*.111+col*.033,.325,.032,.006,shadow,.003,12);
  }
  const icon=star(g,1.91,.825,.342,.093,p.gold,4,.32,.18);icon.rotation.z=-.13;
  star(g,2.07,.888,.336,.035,trim);
  for(const x of [-2.163,-1.858]){
    plate(g,.223,.113,.03,.055,.011,trim,x,-.727,.338);
    plate(g,.199,.093,.065,.045,.023,p.gold,x,-.728,.371);
  }
  const led=mat(0x5ccca2,.25,.1,1.03);
  for(let i=0;i<3;i++)wheel(g,-2.203+i*.103,.781,.323,.029,.012,i?0xd7c8aa:led,.005,12);
  lcd.userData.action='open';
  batch(lcd);batch(rear);
  return batch(front);
}
// A low relief circuit is visible through the exploded assembly. Its dimensions
// are authored inside the rim, with the key contacts lined up under their caps.
function circuit(root){
  const g=group(root,'10 · Printed circuit and contacts');
  const green=mat(0x126665,.53,.16),trace=mat(0x53a88c,.47,.26),tint=mat(0xffcd76,.35,.56);
  plate(g,4.85,2.244,.038,.434,.012,green,0,0,-.034);
  for(const s of [-1,1]){
    for(let k=0;k<8;k++){
      const y=(k-3.5)*.08,offset=.013*k;
      const seg=[[s*.27,y],[s*(.53+offset),y],[s*(.72+offset),y*1.64],[s*1.27,y*1.64],[s*1.5,y*2.37]];
      for(let j=0;j<seg.length-1;j++)rod(g,[...seg[j],-.011],[...seg[j+1],-.011],.008,trace,.008,5);
      wheel(g,s*1.5,y*2.37,-.014,.023,.008,tint,.002,10);
    }
    for(let k=0;k<7;k++){
      const x=s*(.703+.093*k);
      box(g,.045,.137,.022,0xc9a37e,x,.812,.002);
      for(let j of [-1,1])box(g,.046,.024,.026,steel,x,.812+j*.058,.002);
    }
  }
  for(const [x,y,r] of [[-2.012,.075,.366],[2.198,.293,.175],[1.801,-.064,.175]]){
    wheel(g,x,y,-.013,r,.02,shadow,.008,22);
    ring(g,x,y,.004,r*.83,.013,tint,false,22,5);
    wheel(g,x,y,.004,r*.43,.012,tint,.004,16);
  }
  for(const x of [-1.79,1.79])for(const y of [-.844,.835]){
    ring(g,x,y,-.005,.086,.019,tint,false,20,6);
    wheel(g,x,y,-.013,.057,.015,shadow,.004,18);
  }
  for(const [x,y,w,h,n] of [[0,.058,.706,.706,11],[.938,-.718,.681,.197,7],[-1.052,-.718,.404,.222,6]]){
    plate(g,w,h,.056,.028,.009,shadow,x,y,.019);
    for(let i=0;i<n;i++)for(const sign of [-1,1]){
      const a=((i+.5)/n-.5)*.89;
      box(g,.021,.101,.022,steel,x+a*w,y+sign*h*.52,.013);
      if(n>7)box(g,.101,.021,.022,steel,x+sign*w*.52,y+a*h,.013);
    }
  }
  star(g,0,.058,.055,.116,tint,4,.31,.033);
  for(let i=0;i<16;i++)box(g,.04,.259,.011,tint,(i-7.5)*.065,-.954,-.009);
  return batch(g);
}
function nightColor(){return 0x071129}
function dpad(root){
  const mount=group(root,'02 · Direction pad',-2.012,.075,.324);
  const under=group(mount,'D-pad recess');
  wheel(under,0,0,-.025,.446,.037,0xceae76,.014);
  wheel(under,0,0,-.018,.414,.035,0xb29058,.014);
  function cross(w,r,thick,b,m,z,g){
    const s=new T.Shape();s.moveTo(-w,r);
    for(const [x,y] of [[w,r],[w,w],[r,w],[r,-w],[w,-w],[w,-r],[-w,-r],[-w,-w],[-r,-w],[-r,w],[-w,w]])s.lineTo(x,y);
    s.closePath();return extrude(g,s,thick,b,m,0,0,z);
  }
  cross(.134,.401,.029,.026,shadow,.032,under);batch(under);
  const rocker=group(mount,'Rocker switch',0,0,.043);
  cross(.113,.369,.078,.035,buttonBlue,.042,rocker);
  wheel(rocker,0,0,.114,.085,.008,0x152b4c,.004);
  for(const [i,[x,y]] of [[-1,0],[1,0],[0,1],[0,-1]].entries()){
    const g=group(rocker,'Arrow '+i,x*.28,y*.28,.119);
    const triangle=new T.Shape();triangle.moveTo(0,.045);triangle.lineTo(-.056,-.032);triangle.lineTo(.056,-.032);triangle.closePath();
    const arrow=extrude(g,triangle,.004,.003,p.edge);
    arrow.rotation.z=[PI/2,-PI/2,0,PI][i];
  }
  batch(rocker);rocker.userData.action='direction';
  return rocker;
}
function actionButton(root,index){
  const isA=index===0,x=isA?2.198:1.801,y=isA?.293:-.064;
  const button=group(root,isA?'03 · Coral A':'04 · Honey B',x,y,.324);
  const collar=group(button,'Button collar');
  wheel(collar,0,0,0,.231,.026,trim,.012);wheel(collar,0,0,.02,.213,.021,shadow,.01);batch(collar);
  const cap=group(button,'Cap',0,0,.026);
  wheel(cap,0,0,0,.187,.132,isA?fire:mustard,.045,40);
  if(isA){
    const s=new T.Shape();s.moveTo(-.033,-.054);s.lineTo(.052,0);s.lineTo(-.033,.054);s.closePath();extrude(cap,s,.005,.003,p.cream,0,0,.134);
  }else{
    ring(cap,0,0,.134,.043,.008,p.cream,false,24,5);
  }
  batch(cap);cap.userData.action=isA?'open':'next';return cap;
}
function tassel(root){
  const edge=group(root,'05 · Braided wrist strap',2.428,-.777,-.01);
  ring(edge,.037,0,0,.087,.027,p.gold,false,24,6);ring(edge,.115,-.061,0,.083,.021,p.edge,true,22,6);
  const guide=new T.CatmullRomCurve3([[.14,-.064,0],[.42,-.222,.067],[.471,-.481,.032],[.338,-.693,-.049],[.093,-.788,-.034],[-.18,-.814,.017],[-.43,-.797,.035]].map(v=>vec(...v)));
  const a=[],b=[];
  for(let i=0;i<=80;i++){
    const t=i/80,pt=guide.getPoint(t),v=guide.getTangent(t),right=vec(-v.y,v.x,0).normalize(),offset=right.multiplyScalar(.017*cos(t*TAU*13)).add(vec(0,0,.017*sin(t*TAU*13)));
    a.push(pt.clone().add(offset).toArray());b.push(pt.clone().sub(offset).toArray());
  }
  tube(edge,a,.023,0x9a3439,94,6);tube(edge,b,.023,0xdf7352,94,6);
  rod(edge,[-.37,-.801,.027],[-.501,-.797,.036],.05,p.gold,.05,16);
  ring(edge,-.564,-.812,.036,.068,.016,p.edge,false,24,6);
  const charm=group(root,'06 · Brass star charm',1.824,-1.685,.026);
  star(charm,0,-.096,0,.181,p.gold,5,.48,.33);
  star(charm,0,-.096,.04,.104,p.edge,5,.48,.14);
  ball(charm,0,-.096,.06,.039,.039,.024,p.ivory,10);
  batch(edge);batch(charm);return charm;
}
function quizDisplay(lcd){
  const quiz=group(lcd,'马原题库');
  const cover=mat(0x3974f5,.48,.03,.42),paper=mat(0xfff1d3,.56,.02,.54);
  const line=mat(0x5979a5,.53,.02,.18),green=mat(0x22b886,.46,.04,.4);
  // The pages, cover and check mark have separate depths on the display glass.
  const binding=new T.Shape();
  binding.moveTo(-.61,.616);
  binding.quadraticCurveTo(-.31,.68,-.025,.54);
  binding.quadraticCurveTo(.27,.68,.56,.616);
  binding.lineTo(.56,.008);
  binding.quadraticCurveTo(.27,.083,-.025,-.058);
  binding.quadraticCurveTo(-.33,.083,-.61,.008);
  binding.closePath();
  extrude(quiz,binding,.012,.007,cover,0,0,.006);
  for(const side of [-1,1]){
    const page=new T.Shape();
    page.moveTo(.029*side,.619);
    page.quadraticCurveTo(.26*side,.738,.52*side,.687);
    page.lineTo(.52*side,.097);
    page.quadraticCurveTo(.26*side,.152,.029*side,.026);
    page.closePath();
    extrude(quiz,page,.012,.006,paper,-.025,0,.025);
    for(let i=0;i<2;i++){
      const y=.491-i*.129;
      rod(quiz,[-.025+.144*side,y-.017,.04],[-.025+(.397-i*.055)*side,y+.015,.04],.019,line);
    }
  }
  wheel(quiz,.477,.174,.038,.252,.018,screenFace,.005);
  wheel(quiz,.477,.174,.057,.215,.015,green,.006);
  const check=[[.375,.174,.082],[.45,.099,.082],[.593,.253,.082]];
  for(const [x,y,z] of check)ball(quiz,x,y,z,.028,.028,.019,pearl,10);
  rod(quiz,check[0],check[1],.028,pearl);
  rod(quiz,check[1],check[2],.028,pearl);
  star(quiz,-.873,.404,.015,.113,p.pearl);
  star(quiz,.799,.595,.015,.076,p.pearl);
  const key=mat(0x344a70,.56,.03,.26);
  for(const [i,letter] of [...'ABCD'].entries()){
    const x=(i-1.5)*.482;
    plate(quiz,.404,.357,.016,.052,.007,i===1?green:key,x,-.468,.006);
    pixels(quiz,letter,x,-.468,.022,.031,pearl,0);
  }
  return batch(quiz);
}
function makeDisplays(root){
  const lcd=group(root,'07 · Project displays',0,.017,.417);
  lcd.userData.action='open';
  const games=group(lcd,'RAINY');
  const colors=[0x3ba37a,0x586881,0xebaa4f,0x586881,0x3ba37a];
  for(let i=0;i<5;i++){
    const x=(i-2)*.457;
    plate(games,.405,.405,.015,.044,.006,mat(colors[i],.44,.07,.3),x,.237,0);
    plate(games,.404,.404,.011,.04,.004,0x465776,x,-.229,0);
    plate(games,.366,.366,.011,.034,.003,screenFace,x,-.229,.008);
  }
  pixels(games,'RAINY',0,.239,.012,.034,pearl,.457);
  for(let i=0;i<3;i++)box(games,.02,.019,.01,pearl,-.046+i*.046,-.603,.01);
  batch(games);
  const market=group(lcd,'MarketMirror');
  for(let j=-2;j<=2;j++)box(market,2.34,.006,.006,0x37567a,0,.327*j,0);
  for(let j=-4;j<=4;j++)box(market,.006,1.29,.006,0x37567a,.274*j,0,0);
  for(let i=0;i<17;i++){
    const x=(i-8)*.134,y=.161*sin(i*.89)+.081*cos(i*1.92)+.054*(i-8);
    const color=mat(i%4===1||i%4===2?0xee7c69:0x64c5a4,.47,.04,.42);
    box(market,.009,.279,.012,color,x,y,.01);box(market,.059,.116+.039*sin(i),.012,color,x,y,.024);
  }
  const points=Array.from({length:18},(_,i)=>[(i-8.5)*.135,-.15+.16*cos(i*.62)+.036*(i-8),.041]);
  tube(market,points,.014,mat(0xffd282,.37,.08,.45),70,5);
  batch(market);
  const cert=group(lcd,'Award maker');
  const sheet=group(cert,'Award sheet');sheet.rotation.z=.079;
  plate(sheet,1.828,1.175,.018,.033,.006,p.gold,-.066,-.064,.001);
  plate(sheet,1.832,1.175,.015,.031,.006,pearl,0,.01,.023);
  for(let s of [-1,1]){
    box(sheet,1.66,.012,.008,trim,0,.01+s*.504,.039);
    box(sheet,.012,1.023,.008,trim,s*.833,.01,.039);
  }
  pixels(sheet,'PPT',0,.107,.044,.047,ink,.309);
  box(sheet,.947,.017,.008,trim,0,-.153,.043);box(sheet,.747,.013,.008,trim,0,-.239,.043);
  wheel(sheet,.539,-.291,.045,.133,.015,fire,.006,24);
  star(sheet,.539,-.291,.072,.088,p.edge,5,.48,.14);
  batch(cert);
  const displays={quiz:quizDisplay(lcd),game:games,market,award:cert};
  return projects.map(({screen},i)=>{
    const display=displays[screen];
    display.visible=i===0;
    return display;
  });
}
export function makeHandheld(){
  const model=group(null,'rain · Pocket');
  const housing=shell(model),rocker=dpad(model),a=actionButton(model,0),b=actionButton(model,1),charm=tassel(model),screens=makeDisplays(model);
  circuit(model);
  const baseA=a.position.z,baseB=b.position.z;
  let held='',deadline=0;
  const press=(button,down)=>{
    if(down){held=button;deadline=Infinity}
    else deadline=performance.now()+88;
  };
  const tap=button=>{held=button;deadline=performance.now()+120};
  const show=i=>screens.forEach((s,j)=>s.visible=i===j);
  const busy=()=>held!==''||Math.abs(rocker.rotation.y)>.002||Math.abs(a.position.z-baseA)>.0004||Math.abs(b.position.z-baseB)>.0004;
  function update(dt,animated){
    if(performance.now()>=deadline)held='';
    const w=animated?1-Math.exp(-42*dt):1;
    rocker.rotation.y+=((held==='prev'?-.194:held==='right'?.194:0)-rocker.rotation.y)*w;
    a.position.z+=(baseA-(held==='open'?.078:0)-a.position.z)*w;
    b.position.z+=(baseB-(held==='next'?.078:0)-b.position.z)*w;
  }
  return {model,rocker,a,b,charm,screens,housing,press,tap,show,update,busy};
}

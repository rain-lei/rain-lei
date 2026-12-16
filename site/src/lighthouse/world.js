import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {makeIsland} from './island.js';
import {makeHandheld} from './handheld.js';
import {makeJournal} from './journal.js';
import {PI,TAU,sin,cos} from './shapes.js';
import {framePart,indexParts,makeGuide} from './exhibit.js';
import {audio,chime,cycle} from './music.js';
import {assembly,arrival} from './assembly.js';

const $=(s,d=document)=>d.querySelector(s),$$=(s,d=document)=>[...d.querySelectorAll(s)];
const root=document.documentElement,studio=$('#studio'),stage=$('#studioBody'),views=[];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const motion=()=>root.dataset.motion==='on'&&!reduce.matches;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const day=()=>root.dataset.light==='day';
let enlarged=null;
const homeLabel=$('#studio-label');
const partLayer=$('#partGuide'),guide=makeGuide(partLayer);
const slider=$('#assemblyRange'),scrubber=$('.assembly-slider');
function syncTravel(v){
  const level=Math.round(v.distance*100);
  slider.value=level;slider.style.setProperty('--progress',level+'%');
  slider.setAttribute('aria-valuetext',level===100?'全部拆开':level===0?'已合拢':'拆开 '+level+'%');
}
slider.addEventListener('input',()=>{
  const v=enlarged;if(!v||v.detail||!v.split)return;
  v.distance=slider.valueAsNumber/100;
  v.velocity=0;v.spin=false;v.spread(v.distance);
  if(v.istower){
    v.focus.y=v.base.center-.22*v.distance;
    v.pivot.copy(v.focus);
  }
  buttonState();v.wake();
});
const controls=$$('.view-controls button',studio);
function buttonState(){
  if(!enlarged)return;
  $('[data-do=wire]').setAttribute('aria-pressed',String(enlarged.wire));
  $('[data-do=split]').setAttribute('aria-pressed',String(enlarged.split));
  $('[data-do=spin]').setAttribute('aria-pressed',String(enlarged.spin));
  $('[data-do=out]').disabled=enlarged.zoom<=.73;
  $('[data-do=in]').disabled=enlarged.zoom>=enlarged.zoomLimit-.01;
  partLayer.hidden=!enlarged.split||!!enlarged.detail;
  scrubber.hidden=partLayer.hidden;
  if(!scrubber.hidden)syncTravel(enlarged);
  homeLabel.textContent=enlarged.selection?.name||enlarged.name;
  $('#studio-wind').hidden=!enlarged.istower||!!(enlarged.selection&&!enlarged.selection.ids.includes(11)&&!enlarged.selection.ids.includes(7));
  const focus=$('#detail-tip');
  focus.textContent=enlarged.detail?'返回全景':enlarged.split?'点零件看细节':'点模型看细节';
  focus.classList.toggle('focused',!!enlarged.detail);
  focus.disabled=!enlarged.detail;
}
function enlarge(v,disassemble=false,trigger=null){
  enlarged=v;v.returnFocus=trigger||v.port;
  guide.setup(v);
  stage.append(v.port);studio.showModal();
  v.port.focus({preventScroll:true});v.expanded=true;v.visible=true;v.finishIntro();v.layout();v.wake();
  if(disassemble)v.changeAssembly(true);
  document.dispatchEvent(new Event('rain:studio'));buttonState();
}
studio.addEventListener('close',()=>{
  if(!enlarged)return;
  const v=enlarged;enlarged=null;v.expanded=false;v.home();v.host.prepend(v.port);
  v.layout();v.wake();v.returnFocus.focus({preventScroll:true});
  document.dispatchEvent(new Event('rain:studio'));
});
controls.forEach(b=>b.addEventListener('click',()=>{
  const v=enlarged;if(!v)return;
  if(b.dataset.do==='spin'||b.dataset.do==='split'){v.winding=0;v.twist=0}
  switch(b.dataset.do){
    case 'wire':v.setWire(!v.wire);break;
    case 'split':v.changeAssembly(!v.split);break;
    case 'spin':v.spin=!v.spin;v.velocity=0;break;
    case 'home':v.home();break;
    case 'out':v.zoom=Math.max(.72,v.zoom/1.19);break;
    case 'in':v.zoom=Math.min(v.zoomLimit,v.zoom*1.19);break;
  }
  buttonState();v.wake();
}));
$('#studio-wind').addEventListener('click',()=>enlarged?.windUp());
$('#detail-tip').addEventListener('click',()=>enlarged?.returnToModel());
function lightRig(scene,renderer){
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
  const env=pmrem.fromScene(room,.03);
  scene.environment=env.texture;scene.environmentIntensity=.43;pmrem.dispose();room.dispose();
  const hemi=new T.HemisphereLight(0xd5e6ff,0xd69caf,1.15);
  const key=new T.DirectionalLight(0xffebbd,2.6),rim=new T.DirectionalLight(0xffbb81,3.0),fill=new T.DirectionalLight(0xa4d2ff,1.18);
  key.position.set(-4,7,4.8);rim.position.set(4,2.8,-4.3);fill.position.set(3,1,4);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{near:.5,far:23,left:-3.65,right:3.65,top:3.95,bottom:-3.95});
  key.shadow.bias=-.0005;key.shadow.normalBias=.015;key.shadow.radius=2.4;
  scene.add(hemi,key,rim,fill);
  return {hemi,key,rim,fill,env};
}
function addBeam(pivot){
  const lamp=new T.PointLight(0xffb23b,1.26,2.9,1.65);pivot.add(lamp);
  const focus=new T.Group();pivot.add(focus);
  const geometry=new T.CylinderGeometry(.021,.288,2.365,28,1,true);
  geometry.rotateZ(PI/2);geometry.translate(1.1825,0,0);
  const beam=new T.Mesh(geometry,new T.ShaderMaterial({
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform float strength;void main(){float a=pow(v.y,1.35)*(.18+.82*abs(sin(6.2831853*v.x)));gl_FragColor=vec4(1.,.74,.35,strength*a);}',
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{strength:{value:.24}}
  }));focus.add(beam);
  const texture=document.createElement('canvas');texture.width=texture.height=96;
  const c=texture.getContext('2d'),rad=c.createRadialGradient(48,48,0,48,48,48);
  rad.addColorStop(0,'rgba(255,252,202,1)');rad.addColorStop(.15,'rgba(255,209,107,.64)');
  rad.addColorStop(.42,'rgba(255,167,54,.16)');rad.addColorStop(1,'rgba(255,144,24,0)');
  c.fillStyle=rad;c.fillRect(0,0,96,96);
  const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(texture),transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));
  sprite.scale.setScalar(1.41);pivot.add(sprite);
  return {focus,lamp,beam,sprite};
}
class View{
  constructor(host,create,opts){
    this.host=host;this.port=$('.model-window',host);this.name=opts.name;this.type=host.dataset.model;
    this.base=opts;this.istower=this.type==='cape';this.isbook=this.type==='book';this.visible=true;this.expanded=false;
    this.width=0;this.height=0;this.pressed=false;this.spin=false;this.velocity=0;this.raf=0;this.last=0;
    this.elapsed=0;this.dirty=true;this.wire=false;this.dragX=0;this.dragY=0;this.zoom=1;this.cameraZoom=1;
    this.az=this.targetAz=opts.az;this.elev=this.targetElev=opts.elev;
    this.intro=this.istower&&motion()&&scrollY<innerHeight*.4?0:1;
    this.winding=0;this.twist=0;
    this.detail=null;this.focus=new T.Vector3(0,opts.center,0);this.pivot=this.focus.clone();
    this.scene=new T.Scene();
    this.camera=new T.OrthographicCamera(-3,3,3,-3,.1,65);
    this.canvas=document.createElement('canvas');this.canvas.setAttribute('aria-hidden','true');
    const gl=this.canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power',premultipliedAlpha:true});
    if(!gl)throw new Error('WebGL 2 unavailable');
    this.renderer=new T.WebGLRenderer({canvas:this.canvas,context:gl,alpha:true,antialias:true});
    const r=this.renderer;
    r.setClearColor(0x000000,0);r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
    r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFSoftShadowMap;
    r.shadowMap.needsUpdate=true;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
    this.rig=lightRig(this.scene,r);
    this.parts=create();this.model=this.parts.model;this.scene.add(this.model);
    this.exhibits=indexParts(this.type,this.model);
    this.selection=null;this.zoomLimit=3.2;this.tuneStart=null;
    this.split=false;this.mix=0;this.distance=0;this.assembly=assembly(this.type,this.model);
    if(this.isbook){
      this.turn=()=>{
        if(!motion()){document.dispatchEvent(new Event('rain:read'));return}
        this.velocity=0;this.spin=false;
        this.parts.flip(()=>{if(!this.expanded)document.dispatchEvent(new Event('rain:read'))});
        this.wake();
      };
      $('.flip-page',host).addEventListener('click',this.turn);
      for(const [index,a] of $$('.entry').entries()){
        const light=()=>{this.parts.highlight(index);this.wake()};
        const dim=()=>{this.parts.highlight(-1);this.wake()};
        a.addEventListener('pointerenter',light);a.addEventListener('pointerleave',dim);
        a.addEventListener('focus',light);a.addEventListener('blur',dim);
      }
    }else if(!this.istower){
      this.parts.act=action=>{
        if(action==='open')$('#openProject').click();
        else if(action==='next'||action==='right'||action==='prev')$('.paging [data-move="'+(action==='prev'?-1:1)+'"]').click();
      };
    }
    this.baseMeshes=[];
    this.model.traverse(o=>{if(o.isMesh)this.baseMeshes.push([o,o.material])});
    this.net=new T.MeshBasicMaterial({color:0xffedba,wireframe:true,transparent:true,opacity:.57,depthTest:true});
    this.picker=new T.Raycaster();
    if(this.istower){
      this.optic=addBeam(this.parts.beacon);
      this.parts.key.userData.action='wind';
      $('.wind-up',this.host).addEventListener('click',()=>this.windUp());
      this.hiddenEffects=[this.optic.beam,this.optic.sprite];
    }else this.hiddenEffects=[];
    this.prepareLight();this.port.append(this.canvas);this.listen();this.layout();
    if(this.intro<1)this.spread(1);
    this.render(0);this.host.classList.add('ready');this.wake();
    new ResizeObserver(()=>this.layout()).observe(this.port);
    this.observer=new IntersectionObserver(entries=>{
      this.visible=entries[0].isIntersecting;
      if(this.visible)this.wake();else{cancelAnimationFrame(this.raf);this.raf=0;this.last=0}
    },{rootMargin:'36px'});
    this.observer.observe(this.port);
    this.canvas.addEventListener('webglcontextlost',ev=>{
      ev.preventDefault();this.lost=true;this.host.classList.remove('ready');
      if(this.expanded)studio.close();cancelAnimationFrame(this.raf);this.raf=0;
    });
    this.canvas.addEventListener('webglcontextrestored',()=>{this.lost=false;this.host.classList.add('ready');this.renderer.shadowMap.needsUpdate=true;this.wake()});
  }
  finishIntro(){
    if(this.intro===1)return;
    const {turn,lift}=arrival(this.intro);
    this.az=this.targetAz=this.az+turn;
    this.elev=this.targetElev=this.elev+lift;
    this.intro=1;this.settling=true;
  }
  spread(value){
    this.mix=value;
    this.assembly.place(value,this.intro<1);
    this.renderer.shadowMap.needsUpdate=true;
  }
  pointCamera(az,elev){
    this.targetAz=this.az+Math.atan2(sin(az-this.az),cos(az-this.az));
    this.targetElev=elev;
  }
  changeAssembly(open){
    this.split=open;this.distance=open?1:0;this.velocity=0;this.spin=false;this.winding=0;this.twist=0;
    this.focusAt(null);
    if(open)this.pointCamera(this.istower?.51:.87,this.istower?.41:.36);
    else this.pointCamera(this.base.az,this.base.elev);
  }
  fitSelection(){
    const {size:s}=this.frame,{az:a,elev:e}=this.selection;
    const x=s.x*Math.abs(cos(a))+s.z*Math.abs(sin(a));
    const y=s.y*Math.abs(cos(e))+Math.abs(sin(e))*(s.z*Math.abs(cos(a))+s.x*Math.abs(sin(a)));
    const correction=this.istower?.623:.84;
    const fit=(this.selection.ids[0]===11?1.04:.848)*Math.min(2*this.camera.right/x,2*this.camera.top/y)/correction;
    this.zoomLimit=Math.max(3.2,fit*2.7);this.zoom=fit;
  }
  inspect(part){
    if(!this.expanded||!this.split||!part)return;
    this.beforeDetail={az:this.targetAz,elev:this.targetElev,zoom:this.zoom,distance:this.distance};
    this.spin=false;this.velocity=0;this.winding=0;this.twist=0;
    this.distance=1;this.spread(1);
    this.selection=part;
    this.frame=framePart(part,this.baseMeshes);
    this.detail=this.frame.center;this.focus.copy(this.detail);
    for(const obj of this.model.children)obj.visible=part.objects.includes(obj);
    this.pointCamera(part.az,part.elev);this.fitSelection();
    this.port.focus({preventScroll:true});buttonState();this.wake();
  }
  returnToModel(){
    const pose=this.selection&&this.beforeDetail;
    if(pose)this.distance=pose.distance;
    this.focusAt(null);
    if(pose){this.spin=false;this.velocity=0;this.winding=0;this.twist=0;this.pointCamera(pose.az,pose.elev);this.zoom=pose.zoom}
    this.port.focus({preventScroll:true});buttonState();this.wake();
  }
  windUp(){
    if(!this.istower)return;
    this.finishIntro();this.velocity=0;this.spin=false;
    if(motion()){
      this.winding=1;this.windAz=this.az;this.twist=0;
      if(!this.split)this.targetElev=this.base.elev;
    }
    this.priorDrive=this.parts.clockwork.barrel.rotation.x;
    this.tuneStart=chime()??null;buttonState();this.wake();
  }
  prepareLight(){
    const d=day(),{key,rim,hemi,fill}=this.rig;
    key.intensity=d?3.25:2.26;rim.intensity=d?2.6:3.45;hemi.intensity=d?1.22:.83;fill.intensity=d?.85:.98;
    key.color.setHex(d?0xfff0d6:0xffdda4);fill.color.setHex(d?0xb1daff:0x839ffc);
    this.renderer.toneMappingExposure=d?1.04:1.11;
    this.scene.environmentIntensity=d?.49:.36;
    if(this.optic){
      this.optic.lamp.intensity=d?.19:1.78;
      this.optic.sprite.material.opacity=d?.35:.92;
      this.optic.beam.material.uniforms.strength.value=d?.041:.26;
    }
    for(const [,m] of this.baseMeshes){
      if(m.emissiveIntensity>0){m.userData.orig??=m.emissiveIntensity;m.emissiveIntensity=m.userData.orig*(d?.42:1);}
    }
  }
  home(){
    this.spin=false;this.zoom=1;this.velocity=0;this.split=false;this.distance=0;this.intro=1;this.winding=0;this.twist=0;this.settling=false;
    this.focusAt(null);
    this.targetAz=this.az+Math.atan2(sin(this.base.az-this.az),cos(this.base.az-this.az));
    this.targetElev=this.base.elev;
    if(!motion()||!this.expanded){this.az=this.targetAz;this.elev=this.targetElev;this.cameraZoom=1;this.pivot.copy(this.focus)}
    this.setWire(false);buttonState();this.wake();
  }
  focusAt(point){
    if(this.selection){
      for(const obj of this.model.children)if(this.exhibits.byObject.has(obj))obj.visible=true;
      this.selection=null;this.zoomLimit=3.2;this.renderer.shadowMap.needsUpdate=true;
    }
    this.detail=point||null;
    if(point){
      this.focus.copy(point);
      this.zoom=this.split?2.57:1.97;
    }else{
      this.focus.set(0,this.base.center-(this.istower?.22*this.distance:0),0);
      this.zoom=1;
    }
    buttonState();this.wake();
  }
  setWire(on){
    if(on===this.wire)return;
    this.wire=on;
    if(on&&!this.baseMeshes[0][0].userData.net){
      const fill=new T.MeshBasicMaterial({color:0x14294a,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
      for(const [o] of this.baseMeshes){
        const net=new T.Mesh(o.geometry,this.net);net.renderOrder=2;net.name='Wire overlay';
        o.add(net);o.userData.net=net;o.userData.filler=fill;
      }
    }
    for(const [o,m] of this.baseMeshes){
      if(o.userData.net)o.userData.net.visible=on;
      o.material=on?o.userData.filler:m;
    }
    for(const ef of this.hiddenEffects)ef.visible=!on;
    this.wake();
  }
  layout(){
    const w=this.port.clientWidth,h=this.port.clientHeight;if(w<2||h<2)return;
    this.width=w;this.height=h;
    const aspect=w/h;
    const vertical=this.expanded?(this.istower?6.04:5.12):this.base.height;
    const horizontal=this.expanded?(this.istower?5.42:6.02):this.base.width;
    const H=Math.max(vertical,horizontal/aspect),W=H*aspect;
    this.renderer.setSize(w,h,false);
    Object.assign(this.camera,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});
    if(this.selection)this.fitSelection();
    this.camera.updateProjectionMatrix();this.wake();
  }
  aim(clientX,clientY,hover=false){
    const b=this.port.getBoundingClientRect();
    this.picker.setFromCamera(new T.Vector2((clientX-b.left)*2/b.width-1,1-(clientY-b.top)*2/b.height),this.camera);
    const target=hover&&this.istower?this.parts.key:this.model;
    const hit=this.picker.intersectObject(target,true).find(h=>{
      let o=h.object;
      while(o){if(!o.visible||o.isSprite||o.isLight||o===this.optic?.beam)return false;o=o.parent}
      return true;
    });
    if(!hover){
      this.grabPoint=hit?.point;
      let assembly=hit?.object;
      while(assembly&&assembly.parent!==this.model)assembly=assembly.parent;
      this.grabPart=this.exhibits.byObject.get(assembly);
    }
    let o=hit?.object;
    while(o){
      if(o.userData.action==='direction')return o.worldToLocal(hit.point.clone()).x<0?'prev':'right';
      if(o.userData.action)return o.userData.action;
      o=o.parent;
    }
    return hit?'body':'';
  }
  listen(){
    const port=this.port;
    const fingers=new Map();
    const span=()=>{const [a,b]=fingers.values();return Math.max(10,Math.hypot(a.x-b.x,a.y-b.y))};
    $('.enlarge',this.host).addEventListener('click',e=>enlarge(this,false,e.currentTarget));
    $('.open-parts',this.host)?.addEventListener('click',e=>enlarge(this,true,e.currentTarget));
    port.addEventListener('pointerdown',e=>{
      if(this.expanded&&e.pointerType==='touch'){
        fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});port.setPointerCapture(e.pointerId);
        if(fingers.size===2){
          this.pinched=true;this.pinchFrom=span();this.zoomFrom=this.zoom;this.velocity=0;
          if(this.parts.press)this.parts.press(this.grabbed,false);
          return;
        }
      }
      if(e.button>0||this.pressed||e.isPrimary===false)return;
      const action=this.aim(e.clientX,e.clientY);
      this.grabbed=action;this.pressed=true;this.activePointer=e.pointerId;this.dx=this.dy=0;
      this.x0=this.px=e.clientX;this.y0=this.py=e.clientY;this.tick=performance.now();
      this.finishIntro();this.winding=0;this.twist=0;this.velocity=0;this.spin=false;buttonState();
      this.targetAz=this.az;this.targetElev=this.elev;
      port.setPointerCapture(e.pointerId);port.classList.add('dragging');
      if(this.parts.press)this.parts.press(action,true);
      this.wake();
    });
    port.addEventListener('pointermove',e=>{
      if(fingers.has(e.pointerId)){
        fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(this.pinched){
          if(fingers.size===2){
            this.zoom=clamp(this.zoomFrom*span()/this.pinchFrom,.72,this.zoomLimit);
            buttonState();this.wake();
          }
          return;
        }
      }
      if(!this.pressed){
        if(e.pointerType==='mouse'){
          if(this.lastHover&&performance.now()-this.lastHover<40)return;
          this.lastHover=performance.now();
          const hit=this.isbook?'':this.aim(e.clientX,e.clientY,true);
          port.style.cursor=this.expanded&&this.detail?'zoom-out':this.expanded&&this.split?'zoom-in':hit&&hit!=='body'?'pointer':'grab';
        }
        return;
      }
      if(e.pointerId!==this.activePointer)return;
      const now=performance.now(),dt=Math.max(8,now-this.tick),dX=e.clientX-this.px,dY=e.clientY-this.py;
      this.dx=e.clientX-this.x0;this.dy=e.clientY-this.y0;
      if(Math.abs(this.dx)+Math.abs(this.dy)>4){
        const scale=TAU/Math.max(285,Math.min(this.width,this.height*1.28))*1.06;
        this.targetAz-=dX*scale;this.targetElev=clamp(this.targetElev+dY*scale*.54,-1.22,1.32);
        this.velocity=clamp(-dX*scale*1000/dt,-3.6,3.6);
        this.az=this.targetAz;this.elev=this.targetElev;
      }
      this.px=e.clientX;this.py=e.clientY;this.tick=now;this.wake();
    });
    const finish=e=>{
      if(fingers.delete(e.pointerId)&&this.pinched){
        this.pressed=false;this.velocity=0;port.classList.remove('dragging');
        if(!fingers.size)this.pinched=false;
        this.wake();return;
      }
      if(!this.pressed||e.pointerId!==this.activePointer)return;
      this.pressed=false;port.classList.remove('dragging');
      if(port.hasPointerCapture(e.pointerId))port.releasePointerCapture(e.pointerId);
      if(this.parts.press)this.parts.press(this.grabbed,false);
      const clicked=Math.hypot(this.dx,this.dy)<6&&e.type==='pointerup';
      if(clicked || !motion() || performance.now()-this.tick>75)this.velocity=0;
      if(clicked && this.expanded && this.detail)this.returnToModel();
      else if(clicked && this.grabbed){
        if(this.expanded&&this.split&&this.grabPart)this.inspect(this.grabPart);
        else if(this.expanded&&(this.split||this.grabbed==='body'))this.focusAt(this.grabPoint);
        else if(this.grabbed==='wind')this.windUp();
        else if(this.isbook)this.turn();
        else if(this.istower)enlarge(this);
        else if(this.grabbed!=='body')this.parts.act(this.grabbed);
        else if(!this.expanded)enlarge(this);
      }
      this.wake();
    };
    for(const event of ['pointerup','pointercancel','lostpointercapture'])port.addEventListener(event,finish);
    port.addEventListener('keydown',e=>{
      const key=e.key;
      if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Enter',' ','Home','+','=','-'].includes(key))return;
      e.preventDefault();e.stopPropagation();this.spin=false;this.velocity=0;
      this.finishIntro();this.winding=0;this.twist=0;
      if(this.type==='pocket'&&!this.expanded&&(key==='ArrowLeft'||key==='ArrowRight')){
        this.parts.act(key==='ArrowLeft'?'prev':'right');this.wake();return;
      }
      if(key==='ArrowLeft')this.targetAz+=PI/8;
      if(key==='ArrowRight')this.targetAz-=PI/8;
      if(key==='ArrowUp')this.targetElev=clamp(this.targetElev+.15,-1.22,1.32);
      if(key==='ArrowDown')this.targetElev=clamp(this.targetElev-.15,-1.22,1.32);
      if(key==='Home')this.home();
      if(key==='Enter'||key===' '){if(this.isbook&&!this.expanded)this.turn();else if(!this.expanded)enlarge(this);else this.home()}
      if(this.expanded&&['+','=','-'].includes(key))this.zoom=clamp(this.zoom*(key==='-'?.85:1.18),.72,this.zoomLimit);
      buttonState();this.wake();
    });
    port.addEventListener('wheel',e=>{
      if(!this.expanded||e.ctrlKey)return;e.preventDefault();
      this.zoom=clamp(this.zoom*Math.exp(-e.deltaY*.0015),.72,this.zoomLimit);buttonState();this.wake();
    },{passive:false});
  }
  wake(){
    this.dirty=true;
    if(!this.raf&&this.visible&&!this.lost&&!document.hidden)this.raf=requestAnimationFrame(t=>this.tickFrame(t));
  }
  tickFrame(t){
    this.raf=0;
    if(!this.visible||this.lost||document.hidden||($('dialog[open]')&&!this.expanded)){this.last=0;return}
    const animated=motion();
    if(!animated){this.velocity=0;this.intro=1;this.winding=0;this.twist=0}
    const inertia=Math.abs(this.velocity)>.012&&!this.pressed;
    const tweens=this.pivot.distanceTo(this.focus)+Math.abs(this.targetAz-this.az)+Math.abs(this.targetElev-this.elev)+Math.abs(this.zoom-this.cameraZoom)+Math.abs(this.distance-this.mix)>.0005;
    const live=animated&&this.istower&&!this.wire;
    const frequent=this.pressed||inertia||tweens||this.spin||this.intro<1||this.winding>0||this.parts.busy?.();
    if(!this.dirty&&!frequent&&!live){this.last=0;return}
    if(this.dirty||t-this.last>=(frequent?14:39)){
      const dt=this.last?clamp((t-this.last)/1000,.003,.066):1/60;
      this.last=t;this.dirty=false;
      if(this.intro<1)this.intro=Math.min(1,this.intro+dt/2.65);
      if(this.winding>0){
        const progress=1-this.winding;
        const a=clamp(progress/.17,0,1),b=clamp((progress-.07)/.93,0,1);
        this.twist=this.split?TAU*(1-(1-b)**1.75):TAU*(1-(1-a)**3)-TAU*b;
        if(!this.split)this.targetAz=this.windAz+TAU*(b*b*(3-2*b));
        this.winding=Math.max(0,this.winding-dt/5.05);
        if(!this.winding){if(!this.split)this.targetAz=this.windAz+TAU;this.twist=0}
      }
      if(this.spin)this.targetAz+=dt*.48;
      if(animated&&!this.pressed&&inertia){this.targetAz+=this.velocity*dt;this.velocity*=Math.exp(-5.6*dt)}
      const mix=animated?1-Math.exp(-15*dt):1;
      this.pivot.lerp(this.focus,mix);
      this.az+=(this.targetAz-this.az)*mix;this.elev+=(this.targetElev-this.elev)*mix;this.cameraZoom+=(this.zoom-this.cameraZoom)*mix;
      const to=this.distance;
      let next=this.intro<1?arrival(this.intro).gap:this.mix+(to-this.mix)*(animated&&(this.expanded||this.settling)?1-Math.exp(-6.5*dt):1);
      if(Math.abs(to-next)<.001){next=to;this.settling=false}
      if(next!==this.mix)this.spread(next);
      if(animated)this.elapsed+=dt;
      this.render(dt);
    }
    if(frequent||live||this.spin||this.dirty)this.raf=requestAnimationFrame(ms=>this.tickFrame(ms));
    else this.last=0;
  }
  render(dt){
    const t=this.elapsed;
    const offset=this.istower&&!this.expanded&&!this.pressed&&motion()?.093*sin(t*.47):0;
    const intro=this.intro<1?arrival(this.intro):null;
    const a=this.az+offset+(intro?.turn||0),e=this.elev+(intro?.lift||0);
    const camera=this.camera,target=this.pivot;
    camera.position.set(13*sin(a)*cos(e),13*sin(e),13*cos(a)*cos(e)).add(target);camera.lookAt(target);
    const pan=this.expanded?0:this.base.pan-(intro?.gap||0)*.42;
    camera.translateY(pan);camera.zoom=this.cameraZoom*(1-this.mix*(this.istower?.377:.16));camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(this.istower){
      const {boat,key,moonCharm,wind}=this.parts;
      const boatTravel=intro?Math.max(0,(this.mix-.22)/.78):this.mix;
      boat.rotation.z=.056*sin(t*1.83);boat.rotation.x=.04*sin(t*1.12+.21);boat.position.y=-.688+.012*sin(t*1.76)-.21*boatTravel;
      const movement=this.parts.clockwork;
      movement.module.visible=this.mix>.001&&(!this.selection||this.selection.objects.includes(movement.module));
      if(movement.module.visible){
        const running=this.tuneStart!==null&&motion();
        const musicTime=running?audio.currentTime-this.tuneStart:-1;
        let drive=.41*t;
        if(running){
          // The pins run past the playing edge in the order heard. Use the
          // audio clock, so a long graphics frame cannot shift the melody.
          const zero=TAU*Math.round(this.priorDrive/TAU);
          if(musicTime<0){
            const q=clamp(1+musicTime/.27,0,1);
            drive=this.priorDrive+(zero-this.priorDrive)*q*q*(3-2*q);
          }else drive=zero-TAU*Math.min(1,musicTime/cycle)-.41*Math.max(0,musicTime-cycle);
        }
        movement.advance(drive,musicTime);
      }
      moonCharm.rotation.z=.047*sin(t*1.04);wind.rotation.y=.19+.12*sin(t*2.2);
      this.optic.focus.rotation.y=.45+t*.49;key.rotation.x=.28+.2*sin(t*.45)+this.twist;
      this.optic.sprite.material.opacity=(day()?.38:.82)+.14*sin(t*1.8);
    }else{
      if(this.isbook&&this.parts.busy())this.renderer.shadowMap.needsUpdate=true;
      this.parts.update?.(dt,motion(),this.mix);
    }
    this.renderer.render(this.scene,camera);
    if(this.expanded)guide.render(this);
  }
}
function mount(selector,create,opts){
  const host=$(selector);
  if(new URLSearchParams(location.search).has('still'))return;
  try{
    const view=new View(host,create,opts);views.push(view);
    document.dispatchEvent(new Event('rain:ready'));
    return view;
  }catch(error){
    if(error.message!=='WebGL 2 unavailable')console.error('Model initialization failed',error);
    host.classList.remove('ready');
  }
}
function initialize(){
  mount('.island-view',makeIsland,{name:'云上灯塔',az:.32,elev:.332,center:.807,pan:-.17,height:6.55,width:5.69});
  const bookWatcher=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    bookWatcher.disconnect();
    mount('.book-view',makeJournal,{name:'星海手账',az:-.28,elev:.435,center:-.12,pan:-.018,height:4.55,width:5.83});
  },{rootMargin:'200px'});
  bookWatcher.observe($('.journal-space'));
  let pocket=null,slide=Math.max(0,$$('.dots button').findIndex(b=>b.getAttribute('aria-pressed')==='true'));
  document.addEventListener('rain:project',ev=>{
    const last=slide;slide=ev.detail.index;
    if(!pocket)return;
    pocket.parts.show(slide);
    if(!pocket.pressed&&!pocket.parts.busy())pocket.parts.tap((slide-last+3)%3===1?'right':'prev');
    pocket.wake();
  });
  const watch=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    watch.disconnect();
    pocket=mount('.handheld-view',makeHandheld,{name:'Rain Pocket',az:-.237,elev:.243,center:-.12,pan:-.015,height:3.93,width:6.23});
    if(pocket){pocket.parts.show(slide);pocket.wake()}
  },{rootMargin:'480px'});
  watch.observe($('.console-space'));
}
new MutationObserver(list=>{
  for(const v of views){if(list.some(m=>m.attributeName==='data-light'))v.prepareLight();v.wake()}
}).observe(root,{attributes:true,attributeFilter:['data-light','data-motion','data-inactive']});
document.addEventListener('visibilitychange',()=>views.forEach(v=>v.wake()));
document.addEventListener('rain:studio',()=>views.forEach(v=>v.wake()));
for(const d of $$('dialog'))d.addEventListener('close',()=>views.forEach(v=>v.wake()));
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});else initialize();

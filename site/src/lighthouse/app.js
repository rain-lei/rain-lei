import {chime} from './music.js';

(() => {
  'use strict';
  const $ = (q, el=document) => el.querySelector(q);
  const $$ = (q, el=document) => [...el.querySelectorAll(q)];
  const root = document.documentElement;
  const posts=JSON.parse($('#post-index').textContent);
  const loopy=$('.signature-loopy'), looks=$$('img',loopy);
  let look=0;
  loopy.disabled=false;
  loopy.addEventListener('click',()=>{
    look=(look+1)%looks.length;
    looks.forEach((image,i)=>image.hidden=i!==look);
  });
  $('.static-cape').addEventListener('click',chime);
  $('#static-wind').addEventListener('click',chime);
  const plates=$('#plates');
  for(const button of $$('[data-plate]'))button.addEventListener('click',()=>{
    const chosen=button.dataset.plate;
    $('#plate-title').textContent={parts:'云上灯塔',movement:'八音盒机芯',device:'Rain Pocket'}[chosen];
    for(const img of $$('[data-image]',plates))img.hidden=img.dataset.image!==chosen;
    for(const item of $$('[data-plate]',plates))item.setAttribute('aria-pressed',String(item.dataset.plate===chosen));
    if(!plates.open){plates.showModal();document.dispatchEvent(new Event('rain:studio'))}
  });
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(hover:hover) and (pointer:fine)');
  const narrow=matchMedia('(max-width:760px)');
  const moving=()=>root.dataset.motion==='on' && !reduced.matches;
  const save=(k,v)=>{try{localStorage.setItem('rain-'+k,v)}catch{}};
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n));
  const smooth=t=>t*t*(3-2*t);
  const projects=[
    {name:'OurEDA Winter Wordle',cta:'在线试玩',url:'/articles/oureda-winter-wordle/',repo:'https://github.com/rain-lei/oureda-25-web-winter/tree/website'},
    {name:'MarketMirror',desc:'把不同类型的投资者放进同一个模拟市场，看看一次冲击怎样影响价格走势。',cta:'查看项目',url:'https://github.com/rain-lei/MarketMirror'},
    {name:'PPT 奖状生成器',desc:'用一份 Excel 名单和一张 PPT 模板，给每位获奖人生成一份写着自己名字的奖状。',cta:'查看项目',url:'https://github.com/rain-lei/ppt_name_replacer'}
  ];
  const controls=(el,label,symbol)=>{
    el.title=label;el.setAttribute('aria-label',label);
    $('use',el).setAttribute('href','#'+symbol);
  };
  const mast=$('.mast'),nav=$('.nav'),menu=$('#menuButton');
  function setMenu(open){
    mast.classList.toggle('expanded',open);menu.setAttribute('aria-expanded',String(open));
    controls(menu,open?'收起导航':'展开导航',open?'close':'menu');
  }
  menu.addEventListener('click',()=>setMenu(!mast.classList.contains('expanded')));
  document.addEventListener('click',e=>{if(mast.classList.contains('expanded')&&!menu.contains(e.target))setMenu(false)});
  mast.addEventListener('focusout',e=>{if(!mast.contains(e.relatedTarget))setMenu(false)});
  narrow.addEventListener('change',()=>setMenu(false));
  const theme=$('#theme'), motion=$('#motion');
  function syncTheme(){
    const morning=root.dataset.light==='day';
    controls(theme,morning?'切换到星夜':'切换到清晨',morning?'moon':'sun');
    $('meta[name="theme-color"]').content=morning?'#9ec4ef':'#15245b';
  }
  theme.addEventListener('click',()=>{
    root.dataset.light=root.dataset.light==='day'?'night':'day';
    save('theme',root.dataset.light==='day'?'light':'dark');syncTheme();refreshAnimation();
  });
  syncTheme();
  const formatter=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
  function clock(){
    const now=new Date();const out=$('#clock');out.dateTime=now.toISOString();out.textContent=formatter.format(now);
    setTimeout(clock,60050-now.getSeconds()*1000-now.getMilliseconds());
  }
  clock();
  const archive=$('#archive'),query=$('#query'),results=$('.results'),surprise=$('#surprise');
  function present(d){
    setMenu(false);
    if(!d.open)d.showModal();
    if(d===archive)query.focus({preventScroll:true});
    refreshAnimation();
  }
  for(const d of $$('dialog')){
    $('[data-close]',d).addEventListener('click',()=>d.close());
    d.addEventListener('click',e=>{if(e.target===d)d.close()});
    d.addEventListener('close',refreshAnimation);
  }
  function filter(){
    $('#fullSearch').href=query.value.trim()?'/search/?q='+encodeURIComponent(query.value.trim()):'/search/';
    const words=query.value.trim().normalize('NFKC').toLowerCase().split(/\s+/);
    const shown=posts.filter(p=>{
      const text=[p.title,p.category,p.excerpt,p.date,...p.tags].join(' ').normalize('NFKC').toLowerCase();
      return words.every(w=>text.includes(w));
    });
    $('#count').textContent=(query.value.trim()?'找到 ':'共 ')+shown.length+' 篇';
    results.replaceChildren();
    for(const p of shown){
      const a=document.createElement('a'),name=document.createElement('span'),time=document.createElement('time');
      a.href=p.url;name.textContent=p.title;
      time.dateTime=p.date;time.textContent=p.date.replaceAll('-','.');
      a.append(name,time);results.append(a);
    }
    if(!shown.length){
      const empty=document.createElement('p');empty.textContent='没找到相关文章，试试「Git」或「课程」。';results.append(empty);
    }
    results.scrollTop=0;
  }
  function openArchive(){query.value='';filter();present(archive)}
  $('#searchButton').addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();openArchive();
  });
  query.addEventListener('input',filter);
  query.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowDown'){e.preventDefault();$('a',results)?.focus()}
    if(e.key==='Enter'&&query.value.trim())($('a',results)||$('#fullSearch')).click();
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();archive.close()}
  });
  results.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const current=e.target.closest('a');
    if(e.key==='ArrowUp')(current?.previousElementSibling||query).focus();
    else current?.nextElementSibling?.focus();
  });
  let bag=[],last=-1;
  function randomPost(){
    if(!posts.length){openArchive();return}
    if(!bag.length)bag=posts.map((_,i)=>i);
    let k=Math.floor(Math.random()*bag.length);
    if(bag.length>1 && bag[k]===last)k=(k+1)%bag.length;
    last=bag.splice(k,1)[0];
    const p=posts[last];
    const t=$('time',surprise);t.dateTime=p.date;t.textContent=p.date.replaceAll('-','.');
    $('#surpriseTitle').textContent=p.title;$('.draw p').textContent=p.excerpt;
    $('#readNow').href=p.url;
    if(surprise.open && moving())$('.draw').animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
    present(surprise);
  }
  $$('[data-random],#redraw').forEach(b=>b.addEventListener('click',randomPost));
  document.addEventListener('rain:read',()=>{
    if(!document.hidden&&!$('dialog[open]')&&$('#notes').getBoundingClientRect().bottom>0&&$('#notes').getBoundingClientRect().top<innerHeight)randomPost();
  });
  $('#friendButton').addEventListener('click',()=>present($('#friendList')));
  let shownProject=0;
  const slides=$$('.display'),dots=$$('.dots button'),project=$('#projects');
  function showProject(n){
    const i=shownProject=(n+projects.length)%projects.length,p=projects[i];
    $('#projectName').textContent=p.name;
    const intro=$('#projectIntro');
    intro.textContent=p.desc ?? '';
    intro.hidden=!p.desc;
    $('#openProject span').textContent=p.cta;
    for(const link of $$('#openProject,.red,.screen'))link.href=p.url;
    $('.screen').setAttribute('aria-label','打开 '+p.name);
    $('#projectSource').hidden=!p.repo;
    if(p.repo)$('#projectSource').href=p.repo;
    dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(i===j)));
    slides.forEach((s,j)=>s.hidden=i!==j);
    document.dispatchEvent(new CustomEvent('rain:project',{detail:{index:i}}));
    if(moving())$('.current-project').animate([{opacity:.3,translate:'0 5px'},{opacity:1,translate:'none'}],{duration:280,easing:'ease-out'});
  }
  $$('[data-move]').forEach(b=>b.addEventListener('click',()=>showProject(shownProject+Number(b.dataset.move))));
  dots.forEach((el,i)=>el.addEventListener('click',()=>showProject(i)));
  let touchStart;
  const handheld=$('.handheld');
  handheld.addEventListener('touchstart',e=>{touchStart=e.touches[0]},{passive:true});
  handheld.addEventListener('touchend',e=>{
    if(!touchStart)return;
    const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5)showProject(shownProject+(dx>0?-1:1));
    touchStart=null;
  },{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey||$('dialog[open]'))return;
    if(e.key==='Escape'&&mast.classList.contains('expanded')){setMenu(false);menu.focus();return}
    if(e.key==='/'&&!e.target.matches('input,textarea,[contenteditable]')){e.preventDefault();openArchive();return}
    if(project.contains(e.target)&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();showProject(shownProject+(e.key==='ArrowRight'?1:-1));
    }
  });

  // The stars drift over the painted sky, independently of the model's camera.
  let seed=7153;
  function rng(){seed=seed*16807%2147483647;return seed/2147483647}
  const canvas=$('.stars'), ctx=canvas.getContext('2d'), hero=$('.opening');
  const orbit=$('.orbit'),sky=$('.horizon'),book=$('.journal-space'),flyer=$('#flyer');
  const stars=Array.from({length:214},()=>({x:rng(),y:rng()*.75,r:rng()**3*1.23+.33,phi:rng()*Math.PI*2,f:.35+rng()*1.1}));
  const large=[[.065,.33,4.1],[.345,.194,3.3],[.457,.68,4.8],[.573,.25,5],[.869,.2,3.4],[.94,.48,4.2],[.243,.69,2.4]];
  let w=0,h=0,raf=0,lastPaint=0,mouseX=0,mouseY=0,x=0,y=0,enabled=true,active=true;
  function cross(x,y,r){
    ctx.beginPath();ctx.moveTo(x,y-r*1.4);
    ctx.quadraticCurveTo(x+r*.11,y-r*.1,x+r,y);ctx.quadraticCurveTo(x+r*.11,y+r*.13,x,y+r*1.4);
    ctx.quadraticCurveTo(x-r*.11,y+r*.13,x-r,y);ctx.quadraticCurveTo(x-r*.11,y-r*.13,x,y-r*1.4);ctx.fill();
  }
  function paint(t){
    if(!ctx)return;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#fff7e6';
    for(let i=0;i<(w<650?76:stars.length);i++){
      const s=stars[i];ctx.globalAlpha=(.6+.31*Math.sin(s.phi+t*s.f))*clamp((.8-s.y)*3);
      ctx.beginPath();ctx.arc(s.x*w+x*s.r*4,s.y*h+y*s.r*3,s.r*(w<650?.75:1),0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#ffeac6';
    for(const [u,v,r] of large){
      ctx.globalAlpha=.67+.26*Math.cos(t*1.2+u*30);cross(w*u+x*6,h*v+y*4,w<650?r*.71:r);
    }
    const meteor=(t+1.4)%13;
    if(moving() && meteor>2.5 && meteor<4.25){
      const f=(meteor-2.5)/1.75,dx=w*(.55-.325*f),dy=h*(.09+.205*f),len=Math.min(122,w*.095);
      const g=ctx.createLinearGradient(dx,dy,dx+len,dy-len*.36);g.addColorStop(0,'#fff5d8');g.addColorStop(1,'#fff5d800');
      ctx.strokeStyle=g;ctx.globalAlpha=Math.sin(f*Math.PI)*.82;ctx.lineWidth=1.25;
      ctx.beginPath();ctx.moveTo(dx,dy);ctx.lineTo(dx+len,dy-len*.36);ctx.stroke();cross(dx,dy,2.7);
    }
    ctx.globalAlpha=1;
  }
  const navLinks=$$('a',nav),anchors=navLinks.map(a=>$(a.getAttribute('href')));
  let offsets=[],start=[0,0],end=[0,0],current=-1,queued=false;
  function center(el){
    const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2+scrollY];
  }
  function measure(){
    w=hero.clientWidth;h=hero.clientHeight;
    const dpr=Math.min(window.devicePixelRatio||1,1.6);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx?.setTransform(dpr,0,0,dpr,0,0);
    offsets=anchors.map(el=>el.getBoundingClientRect().top+scrollY);
    start=center($('.static-cape'));end=center($('.notebook'));
    const stage=$('.island-view');
    if(stage?.classList.contains('ready')){
      const bb=stage.getBoundingClientRect();start=[bb.left+bb.width*.47,bb.top+scrollY+bb.height*.22];
    }
    const atlas=$('.book-view.ready');
    if(atlas){const b=atlas.getBoundingClientRect();end=[b.left+b.width*.71,b.top+b.height*.35+scrollY]}
    start[1]-=parseFloat(orbit.style.getPropertyValue('--lift'))||0;
    end[1]-=parseFloat(book.style.getPropertyValue('--journal-y'))||0;
    paint(0);scrollUI();
  }
  function scrollUI(){
    queued=false;
    const sy=window.scrollY;
    mast.classList.toggle('raised',sy>42);
    let i=0;
    offsets.forEach((offset,k)=>{if(sy+innerHeight*.36>=offset)i=k;});
    if(sy>0&&sy+innerHeight>=document.documentElement.scrollHeight-4){
      const onProjects=location.hash==='#projects' && offsets[2]>=sy-4;
      i=onProjects?2:offsets.length-1;
    }
    if(current!==i){
      current=i;navLinks.forEach((link,j)=>{if(i===j)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
    }
    if(moving()){
      const t=clamp(sy/Math.max(1,h*.93)),f=smooth(t),delta=end[0]-start[0];
      const fx=start[0]+delta*f+Math.sin(f*Math.PI*2)*Math.min(w*.065,78);
      const fy=start[1]+(end[1]-start[1])*(t*.58+f*.42);
      flyer.style.opacity=String(clamp(t*10)*clamp((1-t)*10));
      flyer.style.transform='translate3d('+(fx-11.5)+'px,'+(fy-14.5)+'px,0) rotate('+f*275+'deg) scale('+(1+.25*Math.sin(f*Math.PI))+')';
      orbit.style.setProperty('--lift',Math.round(t*h*.075)+'px');
      book.style.setProperty('--journal-y',Math.round((1-f)*20)+'px');
    }else{
      flyer.style.opacity='0';orbit.style.removeProperty('--lift');book.style.removeProperty('--journal-y');
    }
    const live=sy<h+15;
    if(live!==active){active=live;refreshAnimation()}
  }
  function frame(ms){
    raf=0;
    if(!enabled)return;
    if(ms-lastPaint>=32){
      lastPaint=ms;x+=(mouseX-x)*.105;y+=(mouseY-y)*.105;
      if(root.dataset.light==='night')paint(ms/1000);
      const ox=(x*9).toFixed(2),oy=(y*6).toFixed(2);
      orbit.style.setProperty('--ox',ox+'px');orbit.style.setProperty('--oy',oy+'px');
      sky.style.setProperty('--sx',(-x*4).toFixed(2)+'px');sky.style.setProperty('--sy',(-y*3).toFixed(2)+'px');
      if(root.dataset.light==='day' && Math.abs(mouseX-x)+Math.abs(mouseY-y)<.004)return;
    }
    raf=requestAnimationFrame(frame);
  }
  function refreshAnimation(){
    enabled=moving()&&!document.hidden&&active&&!$('dialog[open]');
    root.toggleAttribute('data-inactive',document.hidden||!!$('dialog[open]'));
    cancelAnimationFrame(raf);raf=0;
    if(enabled)raf=requestAnimationFrame(frame);
    else if(!moving()){
      x=y=mouseX=mouseY=0;
      for(const [obj,props] of [[orbit,['--ox','--oy']],[sky,['--sx','--sy']]])for(const prop of props)obj.style.removeProperty(prop);
      paint(0);
    }
  }
  function toggleMotion(){
    root.dataset.motion=reduced.matches?'off':(motionPreference?'on':'off');
    controls(motion,reduced.matches?'已跟随系统减少动态效果':moving()?'暂停动效':'开启动效',moving()?'pause':'play');
    motion.disabled=reduced.matches;motion.setAttribute('aria-pressed',String(moving()));
    refreshAnimation();scrollUI();
  }
  let motionPreference=true;
  try{motionPreference=localStorage.getItem('rain-motion')!=='off'}catch{}
  motion.addEventListener('click',()=>{motionPreference=!motionPreference;save('motion',motionPreference?'on':'off');toggleMotion()});
  reduced.addEventListener('change',toggleMotion);
  hero.addEventListener('pointermove',e=>{
    if(!enabled||!fine.matches||e.pointerType!=='mouse')return;
    mouseX=clamp(e.clientX/w)*2-1;mouseY=clamp((e.clientY+scrollY)/h)*2-1;
    if(!raf)raf=requestAnimationFrame(frame);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{mouseX=mouseY=0;if(enabled&&!raf)raf=requestAnimationFrame(frame)});
  window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(scrollUI)}},{passive:true});
  window.addEventListener('hashchange',scrollUI);
  document.addEventListener('visibilitychange',refreshAnimation);
  document.addEventListener('rain:studio',refreshAnimation);
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('pageshow',measure);
  document.addEventListener('rain:ready',measure);
  measure();toggleMotion();
  // Links from the existing About page point to /#contact.
  const showFriends=()=>{if(location.hash==='#contact'&&!$('dialog[open]'))present($('#friendList'))};
  window.addEventListener('hashchange',showFriends);
  showFriends();
  document.fonts.ready.then(measure);
  for(const img of $$('main img'))if(!img.complete)img.addEventListener('load',measure,{once:true});
})();

// Navigation, search, the music box and still images work without the 3D bundle.
if (window.WebGL2RenderingContext && !new URLSearchParams(location.search).has('still')) {
  import('./world.js').catch(error => console.warn('Using static lighthouse renders.', error));
}

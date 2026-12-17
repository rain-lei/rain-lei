const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const moving = () => document.documentElement.dataset.motion === 'on';
const projects=[
  {name:'OurEDA Winter Wordle',cta:'在线试玩',url:'/articles/oureda-winter-wordle/',repo:'https://github.com/rain-lei/oureda-25-web-winter/tree/website'},
  {name:'MarketMirror',desc:'把不同类型的投资者放进同一个模拟市场，看看一次冲击怎样影响价格走势。',cta:'查看项目',url:'https://github.com/rain-lei/MarketMirror'},
  {name:'PPT 奖状生成器',desc:'用一份 Excel 名单和一张 PPT 模板，给每位获奖人生成一份写着自己名字的奖状。',cta:'查看项目',url:'https://github.com/rain-lei/ppt_name_replacer'}
];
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
project.addEventListener('keydown', event => {
  if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey || $('dialog[open]')) return;
  if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    showProject(shownProject + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

import { projects } from './projects.js';

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const moving = () => document.documentElement.dataset.motion === 'on';
let shownProject=0;
const project=$('#projects'),slides=$$('.display',project),dots=$$('.dots button',project);
function showProject(n){
  const i=shownProject=(n+projects.length)%projects.length,p=projects[i];
  $('#projectName').textContent=p.name;
  const intro=$('#projectIntro');
  intro.textContent=p.desc ?? '';
  intro.hidden=!p.desc;
  $('#openProject span').textContent=p.cta;
  for(const link of $$('#openProject,.pad.red,.screen',project))link.href=p.url;
  $('.screen').setAttribute('aria-label','打开 '+p.name);
  const source=$('#projectSource');
  source.hidden=!p.repo;
  if(p.repo)source.href=p.repo;
  else source.removeAttribute('href');
  dots.forEach((d,j)=>d.setAttribute('aria-pressed',String(i===j)));
  slides.forEach(s=>s.hidden=!s.classList.contains(p.screen));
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

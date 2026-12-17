const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const moving = () => document.documentElement.dataset.motion === 'on';
const posts = JSON.parse($('#post-index').textContent);
const surprise = $('#surprise');
$('[data-close]', surprise).addEventListener('click', () => surprise.close());
surprise.addEventListener('click', event => { if (event.target === surprise) surprise.close(); });
let bag=[],last=-1;
function randomPost(){
  if (!posts.length) { location.assign('/articles/'); return; }
  if(!bag.length)bag=posts.map((_,i)=>i);
  let k=Math.floor(Math.random()*bag.length);
  if(bag.length>1 && bag[k]===last)k=(k+1)%bag.length;
  last=bag.splice(k,1)[0];
  const p=posts[last];
  const t=$('time',surprise);t.dateTime=p.date;t.textContent=p.date.replaceAll('-','.');
  $('#surpriseTitle').textContent=p.title;$('.draw p').textContent=p.excerpt;
  $('#readNow').href=p.url;
  if(surprise.open && moving())$('.draw').animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
  if (!surprise.open) surprise.showModal();
  document.dispatchEvent(new Event('rain:studio'));
}
$$('[data-random],#redraw').forEach(b=>b.addEventListener('click',randomPost));
document.addEventListener('rain:read',()=>{
  const bounds = $('.journal-space').getBoundingClientRect();
  if (!document.hidden && !$('dialog[open]') && bounds.bottom > 0 && bounds.top < innerHeight) randomPost();
});

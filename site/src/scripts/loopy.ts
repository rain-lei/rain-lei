import { initCursor } from './cursor';
import { initPageOpening } from './page-opening';
import { uiMotionEnabled } from './ui-motion';

document.addEventListener('visibilitychange', () => document.body.toggleAttribute('data-tab-hidden', document.hidden));
initCursor(uiMotionEnabled);
initPageOpening();

const mobileTags=document.querySelector<HTMLDetailsElement>('.tag-details');
if(mobileTags){
  const compactFilters=matchMedia('(max-width:960px)');
  const syncTags=()=>{mobileTags.open=!compactFilters.matches;};
  compactFilters.addEventListener('change',syncTags);syncTags();
}

// On the search page the masthead shortcut focuses the current query.
const search = document.querySelector<HTMLInputElement>('#pagefindInput');
if (search) document.getElementById('searchButton')?.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  search.focus();
  search.select();
});

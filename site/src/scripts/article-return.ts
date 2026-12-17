export {};

// Keep article URLs shareable. Only a visit from this site's list or search changes the return link.
if (document.referrer) {
  const from = new URL(document.referrer);
  if (from.origin === location.origin && ['/articles/', '/search/'].includes(from.pathname)) {
    const label = from.pathname === '/search/'
      ? (from.searchParams.get('q') ? '搜索结果' : '搜索文章')
      : (from.search ? '筛选结果' : '文章列表');
    for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-list-return]')) {
      link.href = from.pathname + from.search;
      link.querySelector('span')!.textContent = label;
    }
  }
}

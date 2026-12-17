const studio = document.querySelector('#studio');
studio.querySelector('[data-close]').addEventListener('click', () => studio.close());
studio.addEventListener('click', event => { if (event.target === studio) studio.close(); });

// Fetch the renderer and the requested model together. Text links and illustrations
// are already usable while loading, or if the device has no WebGL 2 context.
const models = {
  cape: () => import('./island.js').then(module => module.makeIsland),
  book: () => import('./journal.js').then(module => module.makeJournal),
  pocket: () => import('./handheld.js').then(module => module.makeHandheld),
};

async function show(host) {
  try {
    const [renderer, create] = await Promise.all([import('./world.js'), models[host.dataset.model]()]);
    renderer.mount(host, create);
  } catch (error) {
    host.classList.remove('ready');
    if (error.message !== 'WebGL 2 unavailable') console.warn('Using static illustration.', error);
  }
}

if (window.WebGL2RenderingContext && !new URLSearchParams(location.search).has('still')) {
  for (const host of document.querySelectorAll('[data-model]')) {
    if (host.dataset.model === 'cape' || !('IntersectionObserver' in window)) {
      show(host);
      continue;
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      show(host);
    }, { rootMargin: host.dataset.model === 'book' ? '200px' : '480px' });
    // The static illustration sets the box size until the model is ready.
    observer.observe(host.parentElement);
  }
}

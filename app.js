const menu = document.querySelector('#menu');
const viewer = document.querySelector('#viewer');
const title = document.querySelector('#site-name');
const external = document.querySelector('#external');
const container = document.querySelector('#frame-container');
const back = document.querySelector('#back');
const sites = new Map(Array.from(document.querySelectorAll('[data-embed]'), link => [link.id, link]));
let activeSite;

function render() {
  const site = sites.get(location.hash.slice(1));
  if (site === activeSite) return;
  const previous = activeSite;
  activeSite = site;
  menu.hidden = Boolean(site);
  viewer.hidden = !site;
  container.replaceChildren();

  if (!site) {
    previous?.focus();
    return;
  }

  title.textContent = site.querySelector('strong').textContent;
  external.href = site.href;
  const frame = document.createElement('iframe');
  frame.title = title.textContent;
  frame.src = site.href;
  container.append(frame);
  back.focus();
}

for (const site of sites.values()) {
  site.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    history.pushState({ viewer: true }, '', '#' + site.id);
    render();
  });
}

back.addEventListener('click', () => {
  if (history.state?.viewer) {
    history.back();
    return;
  }
  history.replaceState(null, '', location.pathname + location.search);
  render();
});
window.addEventListener('popstate', render);
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Cache do hub indisponível', error));
}

if (window.gsap) {
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    if (menu.hidden) return;

    gsap.timeline({ defaults: { ease: 'power2.out', clearProps: 'opacity,transform' } })
      .from('.intro', { opacity: 0, y: -12, duration: 0.42 })
      .from('.card', { opacity: 0, y: 10, duration: 0.32, stagger: 0.08 }, '-=0.22');
  });
}

if (window.gsap) {
  const motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const cards = document.querySelectorAll('.card');
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    for (const card of cards) {
      const paint = value => gsap.to(card, {
        '--highlight': value,
        duration: 0.25,
        ease: 'power2.out',
        overwrite: 'auto'
      });
      const restore = () => paint(card.matches(':focus-visible') ? 0.24 : 0);

      card.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') paint(0.24);
      }, options);
      card.addEventListener('pointerleave', restore, options);
      card.addEventListener('pointerdown', () => paint(0.36), options);
      card.addEventListener('pointerup', restore, options);
      card.addEventListener('pointercancel', restore, options);
      card.addEventListener('focus', restore, options);
      card.addEventListener('blur', () => paint(0), options);
    }

    return () => {
      listeners.abort();
      gsap.killTweensOf(cards, '--highlight');
      for (const card of cards) card.style.removeProperty('--highlight');
    };
  });
}

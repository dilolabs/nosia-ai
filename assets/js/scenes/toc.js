// The use-case table of contents marks the section being read with aria-current="location".
export function initToc() {
  const nav = document.querySelector('[data-toc]');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const mark = id => links.forEach(link => {
    if (link.hash.slice(1) === id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => mark(entry.target.id));
  }, { rootMargin: '-40% 0px -55% 0px' });
  links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1)))).filter(Boolean).forEach(target => observer.observe(target));
}

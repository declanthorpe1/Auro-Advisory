export default function initNavigation() {
  let header = document.querySelector('.site-header');
  let toggle = document.querySelector('.menu-toggle');
  let nav = document.querySelector('.site-nav');

  let setMenu = (open) => {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open);
  };

  let isOpen = () => header.classList.contains('is-open');

  toggle.addEventListener('click', () => setMenu(!isOpen()));

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !isOpen()) return;
    setMenu(false);
    toggle.focus();
  });

  window.matchMedia('(min-width: 810px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false);
  });
}

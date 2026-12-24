let GA_ID = 'G-F6JPDFWS5K';
let KEY = 'cookie-consent';

// localStorage throws in some private modes
function readChoice() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function saveChoice(choice) {
  try {
    localStorage.setItem(KEY, choice);
  } catch {}
}

function loadAnalytics() {
  window.dataLayer = window.dataLayer || [];
  // gtag wants the arguments object, not an array
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);

  let tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(tag);
}

export default function initCookies() {
  let banner = document.querySelector('.cookie-banner');
  let saved = readChoice();

  if (saved === 'accepted') loadAnalytics();
  if (saved) return;

  banner.hidden = false;
  banner.addEventListener('click', (e) => {
    let { choice } = e.target.dataset;
    if (!choice) return;

    saveChoice(choice);
    banner.hidden = true;
    if (choice === 'accepted') loadAnalytics();
  });
}

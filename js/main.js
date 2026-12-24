import initNavigation from './navigation.js';
import initCookies from './cookies.js';
import initEnquiry from './enquiry.js';
import initTimeline from './timeline.js';
import initReveal from './reveal.js';
import initHero from './hero.js';

initNavigation();
initCookies();
initEnquiry();
initTimeline();
initReveal();
initHero();

let globe = document.querySelector('.globe');

// home page only, no need to load the map data elsewhere
if (globe) {
  import('./globe.js').then(({ default: initGlobe }) => initGlobe(globe));
}

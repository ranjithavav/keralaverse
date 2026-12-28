// The Install button on the first screen. Chrome and Edge tell the page when the game can be installed, and only then does the button show.
// iPhones have no such message, so there the button says where to tap instead.
import { onLang, t } from './lang/index.js';

const button = document.getElementById('install'), inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let ask = null, how = false;
const show = () => { button.hidden = inApp || !ask && !apple; button.textContent = t(how ? 'ui.installHow' : 'ui.install'); };

addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show(); });
addEventListener('appinstalled', () => { ask = null; show(); });
button.addEventListener('click', async () => {
  if (!ask) { how = true; return show(); }
  const now = ask; ask = null; now.prompt(); await now.userChoice; show(); // Each offer can be used once. The browser sends a new one if it was refused.
});
onLang(show); show();

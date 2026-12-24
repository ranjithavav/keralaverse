// All text comes from en.js and ml.js. Both files must have the same entries.
import en from './en.js';
import ml from './ml.js';

const FILES = { en, ml }, listeners = [];
let lang = 'en';
export const LANGS = Object.keys(FILES);
// Whichever of our languages the phone or browser lists first.
export const firstLang = () => (navigator.languages ?? [navigator.language ?? 'en']).map(l => l.slice(0, 2).toLowerCase()).find(l => FILES[l]) ?? 'en';
export const getLang = () => lang;
export const onLang = f => listeners.push(f);

// t('job.pickup', { name, stop }) fills in {name} and {stop}.
export function t(key, vars = {}) {
  const [group, id, part] = key.split('.');
  let s = FILES[lang][group]?.[id];
  if (part) s = s?.[part];
  if (typeof s === 'function') return s(vars);
  if (typeof s !== 'string') { console.error(`No text for ${key} in ${lang}`); return key; }
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
}
export function setLang(l) {
  lang = FILES[l] ? l : 'en';
  document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of document.querySelectorAll('[data-label]')) e.setAttribute('aria-label', t(e.dataset.label));
  for (const e of document.querySelectorAll('[data-hint]')) e.placeholder = t(e.dataset.hint);
  for (const f of listeners) f();
}

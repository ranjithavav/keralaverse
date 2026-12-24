// Progress is kept in this browser only.
import { LANGS, firstLang } from './lang/index.js';
import { cleanName, randomName } from './net/room.js';
import { ITEMS } from './game/items.js';
import { tidy } from './player/look.js';
const KEY = 'keralaverse-save';
const whole = (v, or) => Number.isSafeInteger(v) && v >= 0 ? v : or;

export function load() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* missing, blocked or damaged: start fresh */ }
  const coins = whole(d.coins, 200), owned = Array.isArray(d.owned) ? Object.keys(ITEMS).filter(id => d.owned.includes(id)) : [], look = tidy(d.look);
  look.items = look.items.filter(id => owned.includes(id));
  // Saves from before levels existed count the coins already earned.
  return { version: 1, xp: whole(d.xp, Math.max(0, coins - 200)), done: Array.isArray(d.done) ? d.done : [], active: d.active ?? null, sound: d.sound !== false, lang: LANGS.includes(d.lang) ? d.lang : firstLang(), look, owned, friend: d.friend ? cleanName(d.friend) : randomName(), hour: d.hour >= 0 && d.hour < 24 ? d.hour : 9, coins, trips: whole(d.trips, 0), shifts: whole(d.shifts, 0), bestShift: whole(d.bestShift, 0), onam: whole(d.onam, 0), places: Array.isArray(d.places) ? d.places.filter(p => typeof p === 'string') : [] };
}
// Starting over keeps only the settings: language, sound, character and name.
export const startOver = ({ sound, lang, look, friend }) => save({ version: 1, sound, lang, look: { ...look, items: [] }, friend });
export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}

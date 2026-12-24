// Progress is kept in this browser only.
const KEY = 'keralaverse-save';
const whole = (v, or) => Number.isSafeInteger(v) && v >= 0 ? v : or;

export function load() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* missing, blocked or damaged: start fresh */ }
  return { version: 1, coins: whole(d.coins, 200), trips: whole(d.trips, 0), shifts: whole(d.shifts, 0), bestShift: whole(d.bestShift, 0), places: Array.isArray(d.places) ? d.places.filter(p => typeof p === 'string') : [] };
}
export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}

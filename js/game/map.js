import { PIERS } from '../world/alappuzha.js';
import { YARD } from '../world/anakotta.js';
import { COAST, SHORE, VILLAGE } from '../world/bounds.js';
import { ROW, SIDE } from '../world/pooram.js';
import { BATH, FALLS, POND } from '../world/water.js';
import { ONAM } from '../world/onam-ground.js';
import { LANES } from '../world/roads.js';
import { FOOT, VALLEY } from '../world/falls.js';
import { HOTELS } from '../world/hotel.js';
import { PARK, PENS } from '../world/pens.js';
import { HOUSES, MALLS, PADDIES, SHOPS, TEMPLES } from '../world/village.js';

const SCALE = 1.15; // Screen pixels per metre.

export class MiniMap {
  constructor(canvas) { this.canvas = canvas; this.q = canvas.getContext('2d'); }
  draw(x, z, heading, path, main, goal, friends = []) {
    const { canvas, q } = this, size = canvas.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
    if (!size) return;
    if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr);
    q.setTransform(dpr, 0, 0, dpr, 0, 0);
    q.fillStyle = '#74b851'; q.fillRect(0, 0, size, size);
    q.translate(size / 2, size / 2); q.scale(SCALE, SCALE); q.translate(-x, -z);
    const rect = (c, [a, b, w, d]) => { q.fillStyle = c; q.fillRect(a - w / 2, b - d / 2, w, d); };
    rect('#3f9fae', [22, SHORE + 32, 600, 64]); PIERS.forEach(([a, end, w]) => rect('#9a6b42', [a, (end + 80) / 2, w * 2, end - 80]));
    if (z < VILLAGE.z0 + 60) {
      rect('#e9cf98', [COAST + 16, VILLAGE.z0 - 100, 32, 200]); rect('#2f8fa8', [COAST - 100, VILLAGE.z0 - 100, 200, 200]); rect('#c09a68', [(YARD.x0 + YARD.x1) / 2, (YARD.z0 + YARD.z1) / 2, YARD.x1 - YARD.x0, YARD.z1 - YARD.z0]);
      rect('#3f9fae', BATH); rect('#b99a62', [0, -206, 66, 52]); rect('#fff3c4', [0, -224, 20, 10]); for (const k of [-1, 1]) rect('#e0a526', [k * SIDE, ROW[2], 5, 22]);
      rect('#3f8a42', [(PARK.x0 + PARK.x1) / 2, (PARK.z0 + PARK.z1) / 2, PARK.x1 - PARK.x0, PARK.z1 - PARK.z0]); rect('#c9b48c', [56, -206, 10, 46]); PENS.forEach(p => rect({ grass: '#8fd066', sand: '#e6cf9c', water: '#4f9a9a' }[p.ground], [p.x - Math.sign(p.turn) * 7, p.z, 13, 7.6]));
    }
    if (x < 20) { rect('#4d8a3a', [(VALLEY.x0 + VALLEY.x1) / 2, (VALLEY.z0 + VALLEY.z1) / 2, VALLEY.x1 - VALLEY.x0, VALLEY.z1 - VALLEY.z0]); rect('#3f9fae', FALLS); rect('#5f5a55', [-57, FOOT + 5, 44, 10]); rect('#dff4fa', [-56, FOOT + 2, 20, 4]); }
    PADDIES.forEach(r => rect('#b5dc56', r)); rect('#3f9fae', POND); LANES.forEach(r => rect('#5c6063', r));
    HOUSES.forEach(([a, b]) => rect('#b5482e', [a, b, 9, 10])); SHOPS.forEach(([a, b], i) => rect('#f4c430', i < 3 ? [a, b, 7, 8] : [a, b, 8, 7])); MALLS.forEach(([a, b]) => rect('#e86fa0', [a, b, 11, 13])); rect('#24507d', [68, -14, 9, 22]);
    HOTELS.forEach(h => rect('#e0752a', [h.x, h.z, 8, 8]));
    TEMPLES.forEach(([a, b]) => rect('#fff3c4', [a, b, 10, 10]));
    if (path) {
      q.strokeStyle = '#ffd15c'; q.lineWidth = 3; q.lineJoin = 'round'; q.beginPath();
      path.points.forEach(([a, b], i) => i ? q.lineTo(a, b) : q.moveTo(a, b)); q.stroke();
    }
    for (const [stop, color] of [[main, '#c8402a'], [goal, '#2f6fe0']]) if (stop) { // Kept on the edge of the map when it is far away.
      const edge = size / 2 / SCALE - 7, k = Math.min(1, edge / Math.max(Math.abs(stop.x - x), Math.abs(stop.z - z), .01));
      q.beginPath(); q.arc(x + (stop.x - x) * k, z + (stop.z - z) * k, 5, 0, 7); q.fillStyle = color; q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 2; q.stroke();
    }
    { // The Onam ground, always shown so it is easy to find.
      const edge = size / 2 / SCALE - 6, k = Math.min(1, edge / Math.max(Math.abs(ONAM.x - x), Math.abs(ONAM.z - z), .01)), a = x + (ONAM.x - x) * k, b = z + (ONAM.z - z) * k;
      for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(a + Math.cos(i * 1.047) * 3, b + Math.sin(i * 1.047) * 3, 2.3, 0, 7); q.fillStyle = '#f08a1c'; q.fill(); }
      q.beginPath(); q.arc(a, b, 2.2, 0, 7); q.fillStyle = '#c9203f'; q.fill();
    }
    for (const f of friends) { q.beginPath(); q.arc(f.x, f.z, 4, 0, 7); q.fillStyle = '#8a3fd1'; q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 1.5; q.stroke(); }
    q.translate(x, z); q.rotate(Math.PI - heading);
    q.beginPath(); q.moveTo(0, -8); q.lineTo(6, 7); q.lineTo(0, 3.5); q.lineTo(-6, 7); q.closePath();
    q.fillStyle = '#fff'; q.fill(); q.strokeStyle = '#12352b'; q.lineWidth = 1.5; q.stroke();
  }
}

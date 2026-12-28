import { cleanItems } from '../game/items.js';

// What the player can choose about their character. Everything goes with everything.
export const SKIN = [0xf0c49a, 0xd19a6b, 0xb87a50, 0x8f5a38, 0x5f3a22];
export const COLOR = [0xd8a72c, 0xc8402a, 0xe0752a, 0x3a8f5a, 0x2d8a74, 0x2f7fb8, 0x6d4aa0, 0xd05a8a, 0xf3efe2];
export const CHOICES = {
  skin: SKIN.map((_, i) => i), color: COLOR.map((_, i) => i),
  hair: ['short', 'long', 'bun', 'none'], face: ['none', 'moustache', 'beard'],
  clothes: ['trousers', 'mundu', 'sari', 'skirt'], extra: ['none', 'glasses', 'cap', 'thorthu']
};
const START = { skin: 2, hair: 'short', face: 'moustache', clothes: 'trousers', color: 0, extra: 'none' };

export const tidy = look => ({ ...Object.fromEntries(Object.keys(START).map(k => [k, CHOICES[k].includes(look?.[k]) ? look[k] : START[k]])), items: cleanItems(look?.items) });
export const surprise = () => Object.fromEntries(Object.keys(START).map(k => [k, CHOICES[k][Math.floor(Math.random() * CHOICES[k].length)]]));

// Turns the choices into what Character needs.
export function wear({ skin, hair, face, clothes, color, extra, items }) {
  const c = COLOR[color];
  return {
    skin: SKIN[skin], hair, face, extra, items, shirt: clothes === 'skirt' ? 0xfffdf6 : c, mundu: clothes === 'mundu',
    sari: clothes === 'sari' ? 0xf8efd8 : 0, skirt: clothes === 'skirt' ? c : 0
  };
}

// Where the pens of Puthur Zoological Park are, and who lives in them. No graphics here.
const PI = Math.PI;
export const PARK = { x0: 34.6, x1: 77, z0: -231, z1: -183 };
export const LONG = 14.4, WIDE = 8.5, FRONT = [50.6, 61.4];
const TOP = -187.6;
// kind, side of the path (0 west, 1 east), number from the gate, ground, and the names on the board.
export const PENS = [
  ['deer', 0, 0, 'grass', 'പുള്ളിമാൻ', 'Spotted deer'], ['peacock', 0, 1, 'grass', 'മയിൽ', 'Peacock'], ['monkey', 0, 2, 'grass', 'സിംഹവാലൻ കുരങ്ങ്', 'Lion-tailed macaque'], ['gaur', 0, 3, 'grass', 'കാട്ടുപോത്ത്', 'Indian gaur'], ['giraffe', 0, 4, 'sand', 'ജിറാഫ്', 'Giraffe'],
  ['tiger', 1, 0, 'grass', 'കടുവ', 'Tiger'], ['lion', 1, 1, 'sand', 'സിംഹം', 'Lion'], ['crocodile', 1, 2, 'water', 'മുതല', 'Crocodile'], ['hippo', 1, 3, 'water', 'ഹിപ്പൊപ്പൊട്ടാമസ്', 'Hippopotamus'], ['zebra', 1, 4, 'sand', 'സീബ്ര', 'Zebra']
].map(([kind, side, n, ground, ml, en]) => { const x = FRONT[side], z = TOP - WIDE * (n + .5), out = side ? -1 : 1; return { kind, ground, ml, en, x, z, turn: out * PI / 2, view: { x: x + out * 1.9, z } }; });

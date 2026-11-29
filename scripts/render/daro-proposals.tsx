// Renders design proposals for Daro (a black cat, no collar, chipped front tooth) to cats/daro/*.svg.
// Usage: npx tsx scripts/render/daro-proposals.tsx
const Module = require('module');
const path = require('path');
const fs = require('fs');
const here = __dirname;
const orig = Module._resolveFilename;
Module._resolveFilename = function (req: string, parent: unknown, ...rest: unknown[]) {
  if (req === 'react-native-svg') return path.join(here, 'shim-svg.js');
  if (req === 'react-native' || req.startsWith('expo') || /\/(motion|sfx|state)$/.test(req) || req.includes('async-storage')) return path.join(here, 'shim-any.js');
  return orig.call(this, req, parent, ...rest);
};
console.error = () => {};
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { Mascot } = require('../../src/components/Mascot');
const { CATS } = require('../../src/cats');

const BLACK = { fur: '#231E27', shade: '#18141B', earL: '#231E27', earR: '#231E27', innerEar: '#6B4A5E', tail: '#231E27', feet: '#231E27', patches: 'none', collar: null, nose: '#3A2F3F', line: '#9A8CA8', ink: '#EDE6F2', lid: '#EDE6F2', whisker: '#EDE6F2' };
const PROPOSALS = [
  { id: 'daro-a-buck', note: 'Two little buck teeth, the left one chipped. Amber eyes.', look: { ...BLACK, iris: '#E8B23A', tooth: 'buck' } },
  { id: 'daro-b-fang', note: 'One fang peeking out with a chipped tip. Green eyes.', look: { ...BLACK, iris: '#9BD36A', tooth: 'fang' } },
  { id: 'daro-c-grin', note: 'Always grinning, showing the chipped tooth. Copper eyes.', look: { ...BLACK, iris: '#E39A4B', tooth: 'grin' } },
  { id: 'daro-d-scrappy', note: 'Tomcat build with a notched ear and buck teeth. Yellow eyes.', look: { ...BLACK, iris: '#F2D14B', tooth: 'buck', tom: true } },
];
const MOODS = ['happy', 'cheer', 'wave'];
const out = path.join(here, '..', '..', 'cats', 'daro');
fs.mkdirSync(out, { recursive: true });
let sheet = '';
PROPOSALS.forEach((p, row) => {
  CATS.push({ id: p.id, name: 'Daro', blurb: p.note, look: p.look, unlock: null });
  MOODS.forEach((mood, col) => {
    const html = renderToStaticMarkup(React.createElement(Mascot, { cat: p.id, mood, size: 200 }));
    const svg = html.match(/<svg.*<\/svg>/s)[0].replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    fs.writeFileSync(path.join(out, `${p.id}-${mood}.svg`), svg);
    const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/id="([^"]+)"/g, `id="r${row}c${col}$1"`).replace(/url\(#([^)]+)\)/g, `url(#r${row}c${col}$1)`);
    sheet += `<svg x="${20 + col * 220}" y="${70 + row * 260}" width="200" height="200" viewBox="0 0 200 200">${inner}</svg>`;
  });
  sheet += `<text x="700" y="${150 + row * 260}" font-family="sans-serif" font-size="26" font-weight="700" fill="#E5A2F2">${String.fromCharCode(65 + row)}</text>`;
  sheet += `<text x="740" y="${150 + row * 260}" font-family="sans-serif" font-size="18" fill="#FBF6FF">${p.note}</text>`;
});
const full = `<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="${80 + PROPOSALS.length * 260}"><rect width="100%" height="100%" fill="#1B1420"/><text x="20" y="44" font-family="sans-serif" font-size="30" font-weight="800" fill="#FBF6FF">Daro: design proposals (black, no collar, chipped front tooth)</text>${sheet}</svg>`;
fs.writeFileSync(path.join(out, 'daro-proposals.svg'), full);
console.log(`wrote ${PROPOSALS.length * MOODS.length + 1} SVGs to cats/daro/`);

// Renders each cat from src/components/Mascot.tsx to a plain SVG file (used by make-icon.py).
// Usage: npx tsx scripts/render/cats.tsx <outDir> [mood]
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
console.error = () => {}; // react-dom warns about SVG attribute names; harmless here
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { Mascot } = require('../../src/components/Mascot');
const { CATS } = require('../../src/cats');

const out = process.argv[2];
const mood = process.argv[3] ?? 'happy';
fs.mkdirSync(out, { recursive: true });
for (const c of CATS) {
  const html = renderToStaticMarkup(React.createElement(Mascot, { cat: c.id, mood, size: 200 }));
  const svg = html.match(/<svg.*<\/svg>/s)[0].replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  fs.writeFileSync(path.join(out, `${c.id}.svg`), svg);
}
console.log(`${CATS.length} cats written to ${out}`);

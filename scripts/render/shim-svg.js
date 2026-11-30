const React = require('react');
const mk = (tag) => (p) => {
  const { children, strokeWidth, strokeLinecap, strokeLinejoin, fontSize, fontWeight, stopColor, clipPath, rotation, origin, ...rest } = p;
  const a = { ...rest };
  if (strokeWidth != null) a['stroke-width'] = strokeWidth;
  if (strokeLinecap) a['stroke-linecap'] = strokeLinecap;
  if (strokeLinejoin) a['stroke-linejoin'] = strokeLinejoin;
  if (fontSize) a['font-size'] = fontSize;
  if (fontWeight) a['font-weight'] = fontWeight;
  if (stopColor) a['stop-color'] = stopColor;
  if (clipPath) a['clip-path'] = clipPath;
  if (rotation != null) a.transform = `rotate(${rotation} ${origin})`;
  return React.createElement(tag, a, children);
};
module.exports = new Proxy({}, { get: (_, k) => k === '__esModule' ? true : k === 'default' ? mk('svg') : mk({ Text: 'text', RadialGradient: 'radialGradient', LinearGradient: 'linearGradient', ClipPath: 'clipPath' }[k] || k.toLowerCase()) });
const P = module.exports;
module.exports = { __esModule: true, default: P.default };
for (const k of ['Circle','ClipPath','Defs','Ellipse','G','Path','Polygon','RadialGradient','LinearGradient','Stop','Text','Rect','Line']) module.exports[k] = P[k];

import React from 'react';

// Stands in for react-native-svg: the app's drawings become plain SVG in the video.
const el = (tag: string) => (props: Record<string, unknown>) => React.createElement(tag, props);
const Svg = ({ accessibilityElementsHidden: _a, importantForAccessibility: _b, pointerEvents: _c, ...p }: Record<string, unknown>) => React.createElement('svg', p);
export default Svg;
export { Svg };
export const G = el('g');
export const Path = el('path');
export const Circle = el('circle');
export const Ellipse = el('ellipse');
export const Rect = el('rect');
export const Line = el('line');
export const Polygon = el('polygon');
export const Polyline = el('polyline');
export const Defs = el('defs');
export const ClipPath = el('clipPath');
export const LinearGradient = el('linearGradient');
export const RadialGradient = el('radialGradient');
export const Stop = el('stop');
export const Text = el('text');
export const Mask = el('mask');
export const Use = el('use');

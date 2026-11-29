const React = require('react');
const C = (p) => React.createElement('g', null, p.children);
const fn = () => ({ start() {}, stop() {} });
const anim = { View: C, Value: function () { this.interpolate = () => 0; this.setValue = () => {}; }, loop: fn, timing: fn, sequence: fn, parallel: fn, spring: fn };
module.exports = new Proxy({}, { get: (_, k) => k === '__esModule' ? true : k === 'Animated' ? anim : k === 'Easing' ? new Proxy({}, { get: () => () => 0 }) : k === 'useAppear' ? () => 0 : k === 'popStyle' ? () => ({}) : k === 'useReducedMotion' ? () => true : k === 'useApp' ? () => ({ state: { settings: {}, completed: [] } }) : /^[A-Z]/.test(k) ? C : () => {} });
const P = module.exports;
module.exports = { __esModule: true };
for (const k of ['Animated','Easing','Pressable','View','useAppear','popStyle','useReducedMotion','useApp','playSfx']) module.exports[k] = P[k];

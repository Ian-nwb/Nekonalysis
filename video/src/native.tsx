import React from 'react';

// The few pieces of React Native that the drawings use.
export const View = ({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) => <div style={style}>{children}</div>;
export const PixelRatio = { get: () => 1, getFontScale: () => 1 };
// The app's living cats import these, but the video moves its cats by the frame number and never calls them.
export const Animated = {} as any;
export const Easing = {} as any;
export const AccessibilityInfo = {} as any;

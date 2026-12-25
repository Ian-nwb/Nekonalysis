import React from 'react';

// The few pieces of React Native that the drawings use.
export const View = ({ children, style }: { children?: React.ReactNode; style?: React.CSSProperties }) => <div style={style}>{children}</div>;
export const PixelRatio = { get: () => 1, getFontScale: () => 1 };

/** The part of the picture that every phone shows. Instagram fills tall phones by cutting off the sides, and covers the top and the bottom with its own buttons and text. So all words and drawings stay in the middle (`Z` of the frame), and only the backgrounds run on to the edges and past them. */
import React from 'react';
export const Z = 0.8, BX = 170, BY = 290, CW = 1136, CH = 2000;
/** A background: it reaches past the frame on all four sides. */
export const Bleed: React.FC<{style?: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => <div style={{position: 'absolute', left: -BX, right: -BX, top: -BY, bottom: -BY, ...style}}>{children}</div>;
/** Puts a 1080 by 1920 picture inside the safe middle. */
export const Safe: React.FC<{children?: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${Z})`, transformOrigin: '50% 50%'}}>{children}</div>;

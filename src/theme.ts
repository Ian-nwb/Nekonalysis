export type ThemeName = 'dark' | 'light';

export type Palette = {
  bg: string;
  surface: string;
  surfaceHi: string;
  text: string;
  textMuted: string;
  accent: string; // text, borders, highlights
  brand: string; // filled areas: primary buttons, progress bars
  onBrand: string; // text on brand fills
  good: string;
  bad: string;
  border: string;
  brandSoft: string; // tinted hero backgrounds
  warm: string; // apricot from the cats' fur: treats and streaks only
  /** Normal and Realistic: soft fades, thick edges and drawn rooms. Classic has none, it stays flat. */
  skin?: Skin;
};

/** The three looks she can pick in Me, Graphics. */
export type Graphics = 'normal' | 'realistic' | 'classic';
export type Skin = {
  look: 'normal' | 'realistic';
  dark: boolean;
  card: string[]; // top to bottom
  hero: string[];
  heroLine: string;
  edge: string; // the thick bottom edge under cards
  button: string[];
  buttonEdge: string;
  chip: string; // small pills on a card
  track: string; // the empty part of a progress bar
  fill: string[]; // the full part, left to right
  tab: string; // the bottom bar
  tabLine: string;
  tabOn: string[];
  tabEar: string;
};

// Signature color: #E5A2F2 (her favorite lavender-pink).
// Every text/background pair is >= 7:1 contrast.
export const BRAND = '#E5A2F2';

export const palettes: Record<ThemeName, Palette> = {
  dark: {
    bg: '#1B1420',
    surface: '#2A2030',
    surfaceHi: '#3A2C42',
    text: '#FBF6FF',
    textMuted: '#E6DCEB',
    accent: BRAND,
    brand: BRAND,
    onBrand: '#1B1420',
    good: '#8FE3A6',
    bad: '#FFAB9C',
    border: '#7A6584',
    brandSoft: '#3A2646',
    warm: '#F6AE68',
  },
  light: {
    bg: '#FFF8FE',
    surface: '#FFFFFF',
    surfaceHi: '#F6E6FA',
    text: '#1B1420',
    textMuted: '#3E3245',
    accent: '#7A2E8C', // deep version of the brand color so text stays readable
    brand: BRAND,
    onBrand: '#1B1420',
    good: '#1D6B34',
    bad: '#A3271A',
    border: '#A58BAE',
    brandSoft: '#F6E3FA',
    warm: '#6E370A',
  },
};

// ---------- the two drawn looks ----------
const BUTTON = { normal: { button: ['#FBD6FF', '#EDB0F7', '#E39BEF'], buttonEdge: '#9A5AB4' }, realistic: { button: ['#F3C4FC', '#E5A2F2', '#DB93EA'], buttonEdge: '#8E4CA6' } };
const DRAWN: Record<'normal' | 'realistic', Record<ThemeName, Palette>> = {
  normal: {
    dark: {
      bg: '#241A4A', surface: '#3A2D70', surfaceHi: '#46387F', text: '#FFF8FF', textMuted: '#F1E8FC', accent: '#F8CCFF', brand: '#F0B4FA', onBrand: '#2A1840',
      good: '#A6F2B8', bad: '#FFCFC6', border: '#8C78CC', brandSoft: '#43357F', warm: '#FFD3A0',
      skin: {
        look: 'normal', dark: true, card: ['#3F327A', '#322564'], hero: ['#43357F', '#352869'], heroLine: '#F8CCFF', edge: '#1A1238', ...BUTTON.normal, chip: '#2A1F55', track: '#1D1442',
        fill: ['#FF9EC4', '#F8CCFF'], tab: '#32265F', tabLine: '#6A55A8', tabOn: ['#FBD6FF', '#EDB0F7'], tabEar: '#FF9EC4',
      },
    },
    light: {
      bg: '#FBF2FF', surface: '#FFFFFF', surfaceHi: '#F4E4FD', text: '#2A1840', textMuted: '#46335F', accent: '#74258F', brand: '#F0B4FA', onBrand: '#2A1840',
      good: '#0F5026', bad: '#861A10', border: '#9A72B8', brandSoft: '#F8E3FE', warm: '#7A3606',
      skin: {
        look: 'normal', dark: false, card: ['#FFFFFF', '#FCF3FF'], hero: ['#FFF7FF', '#F8E3FE'], heroLine: '#D58CE8', edge: '#DCC6EC', ...BUTTON.normal, chip: '#F6E6FD', track: '#EFDDF9',
        fill: ['#FF9EC4', '#DF9BF2'], tab: '#FFFFFF', tabLine: '#D9BCE8', tabOn: ['#FBD6FF', '#EDB0F7'], tabEar: '#FF9EC4',
      },
    },
  },
  realistic: {
    dark: {
      bg: '#1B1430', surface: '#332664', surfaceHi: '#3F3173', text: '#FBF6FF', textMuted: '#E9DFF4', accent: '#F4C6FD', brand: '#E5A2F2', onBrand: '#1B1420',
      good: '#93E8AB', bad: '#FFC1B5', border: '#6F5BA8', brandSoft: '#3B2C6E', warm: '#FFC58A',
      skin: {
        look: 'realistic', dark: true, card: ['#352865', '#291E50'], hero: ['#3B2C6E', '#2C2056'], heroLine: '#C98BE8', edge: '#150E29', ...BUTTON.realistic, chip: '#1F1540', track: '#150E2C',
        fill: ['#C98BE8', '#F6BFFF'], tab: '#241A44', tabLine: '#4B3B7C', tabOn: ['#F3C4FC', '#DE98EE'], tabEar: '',
      },
    },
    light: {
      bg: '#F6F1FB', surface: '#FFFFFF', surfaceHi: '#EDE2F7', text: '#1B1430', textMuted: '#3F3358', accent: '#6B2A86', brand: '#E5A2F2', onBrand: '#1B1420',
      good: '#114D27', bad: '#841C12', border: '#8C70A8', brandSoft: '#F1E2FA', warm: '#6E370A',
      skin: {
        look: 'realistic', dark: false, card: ['#FFFFFF', '#F8F2FD'], hero: ['#FAF3FF', '#F0E1FA'], heroLine: '#B26ACB', edge: '#D3C2E2', ...BUTTON.realistic, chip: '#F0E4F9', track: '#E6D8F2',
        fill: ['#C98BE8', '#E5A2F2'], tab: '#FFFFFF', tabLine: '#CDB9DF', tabOn: ['#F3C4FC', '#DE98EE'], tabEar: '',
      },
    },
  },
};
/** The colors for a look and a theme. */
export const paletteFor = (g: Graphics, t: ThemeName): Palette => (g === 'classic' ? palettes[t] : DRAWN[g][t]);
/** A soft top-to-bottom fade, with a flat color behind it in case a phone can't draw it. */
export const fade = (c: string[], angle = 180) => ({ backgroundColor: c[c.length >> 1], backgroundImage: `linear-gradient(${angle}deg, ${c.join(', ')})` });
/** The thick bottom edge that makes a card or a button look like a real thing you can press. */
export const edge = (color: string, h: number) => ({ boxShadow: `0px ${h}px 0px 0px ${color}` });

// Base sizes in sp. Multiplied by the in-app text size, and Android's
// own font scale is applied on top automatically.
export const type = {
  h1: 32,
  h2: 26,
  body: 21,
  small: 18,
};

export const space = { xs: 6, sm: 12, md: 18, lg: 26, xl: 36 };
export const radius = 22;
/** Corner radius follows importance: the hero card is the roundest, chips the tightest. */
export const radii = { hero: 32, card: 22, chip: 16 };
export const maxWidth = 560;
export const TEXT_SCALES = [1, 1.15, 1.3, 1.5, 1.75];

// Fonts (loaded in App.tsx). Headings: Nunito ExtraBold. Body: Atkinson Hyperlegible.
export const fonts = {
  heading: 'Nunito_800ExtraBold',
  body: 'AtkinsonHyperlegible_400Regular',
  bold: 'AtkinsonHyperlegible_700Bold',
};

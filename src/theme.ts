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

/** The looks she can pick in Me, Graphics. */
export type Graphics = 'normal' | 'realistic' | 'mochi' | 'pixel' | 'origami' | 'storybook' | 'classic';
export type Skin = {
  /** the cats are drawn in their own way (Mochi, Pixel, Origami, Storybook); the rooms and places stay as in `look` */
  cat?: 'mochi' | 'pixel' | 'origami' | 'storybook';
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
const DRAWN: Record<'normal' | 'realistic' | 'storybook', Record<ThemeName, Palette>> = {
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
  storybook: {
    dark: {
      bg: '#2A1F19', surface: '#3E2F26', surfaceHi: '#4C3A2F', text: '#FFF7EA', textMuted: '#EFE1CD', accent: '#FBCBD5', brand: '#F4BCC9', onBrand: '#33211A',
      good: '#B7EBB4', bad: '#FFCDBF', border: '#9A8068', brandSoft: '#4E3732', warm: '#FFD3A0',
      skin: {
        look: 'normal', cat: 'storybook', dark: true, card: ['#433329', '#382A21'], hero: ['#4A372D', '#3B2B23'], heroLine: '#F4BCC9', edge: '#18110D', button: ['#FBD5DD', '#F4BCC9', '#ECA9B9'], buttonEdge: '#9C5468', chip: '#2C2019', track: '#1E1511',
        fill: ['#F2A26B', '#F4BCC9'], tab: '#362820', tabLine: '#6E5643', tabOn: ['#FBD5DD', '#F4BCC9'], tabEar: '#F2A26B',
      },
    },
    light: {
      bg: '#FBF3E3', surface: '#FFFDF6', surfaceHi: '#F5E8D0', text: '#33211A', textMuted: '#543D2E', accent: '#7A2F4B', brand: '#F4BCC9', onBrand: '#33211A',
      good: '#1B4F2C', bad: '#7E2016', border: '#A2866A', brandSoft: '#FBE3E4', warm: '#6F390C',
      skin: {
        look: 'normal', cat: 'storybook', dark: false, card: ['#FFFEFA', '#FDF6E8'], hero: ['#FFF9EE', '#FBE9E2'], heroLine: '#D98AA0', edge: '#DCC8A8', button: ['#FBD5DD', '#F4BCC9', '#ECA9B9'], buttonEdge: '#9C5468', chip: '#F8EBD4', track: '#F0E0C4',
        fill: ['#F2A26B', '#EE9FB2'], tab: '#FFFDF6', tabLine: '#DCC4A2', tabOn: ['#FBD5DD', '#F4BCC9'], tabEar: '#F2A26B',
      },
    },
  },
};
/** New cats in Normal's house. */
const housing = (cat: 'mochi' | 'pixel' | 'origami'): Record<ThemeName, Palette> => {
  const move = (p: Palette): Palette => ({ ...p, skin: { ...p.skin!, cat } });
  return { dark: move(DRAWN.normal.dark), light: move(DRAWN.normal.light) };
};
const MODELS = { mochi: housing('mochi'), pixel: housing('pixel'), origami: housing('origami') };
/** Progress bars that stand out on a light page (Vision assisted mode). */
const STRONG = { normal: ['#C4317B', '#8F3BB0'], realistic: ['#A03FC0', '#7A2E9A'], storybook: ['#B8551C', '#A83A5E'] };
const lookOf = (g: Graphics, t: ThemeName): Palette => (g === 'classic' ? palettes[t] : g === 'mochi' || g === 'pixel' || g === 'origami' ? MODELS[g][t] : DRAWN[g][t]);
/** The colors for a look and a theme. */
export const paletteFor = (g: Graphics, t: ThemeName, assist = false): Palette => {
  const p = lookOf(g, t);
  return assist && t === 'light' && p.skin ? { ...p, skin: { ...p.skin, fill: STRONG[g === 'realistic' || g === 'storybook' ? g : 'normal'] } } : p;
};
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

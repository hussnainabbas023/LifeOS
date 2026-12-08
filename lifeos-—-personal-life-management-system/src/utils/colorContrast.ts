import { ColorBlindPalette, ColorTokens } from '../types/lifeos';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
}

export function normalizeHex(input: string): string | null {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toLowerCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toLowerCase();
  }
  return null;
}

export function hexToRgb(hex: string): RGB {
  const valid = normalizeHex(hex) ?? '#000000';
  const num = parseInt(valid.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return { r: val, g: val, b: val };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isColorDark(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.179;
}

export function pickReadableTextForBg(bgHex: string): string {
  const lightRatio = getContrastRatio('#ffffff', bgHex);
  const darkRatio = getContrastRatio('#09090b', bgHex);
  return lightRatio >= darkRatio ? '#ffffff' : '#09090b';
}

export interface ContrastCheckItem {
  id: string;
  label: string;
  fg: string;
  bg: string;
  ratio: number;
  passesAA: boolean;
  passesAALarge: boolean;
  passesAAA: boolean;
}

export function evaluateColorAccessibility(colors: ColorTokens): ContrastCheckItem[] {
  const pairs = [
    { id: 'text-bg', label: 'Body text on page background', fg: colors.text, bg: colors.background },
    { id: 'text-card', label: 'Body text on card surface', fg: colors.text, bg: colors.card },
    { id: 'heading-card', label: 'Heading text on card surface', fg: colors.heading, bg: colors.card },
    { id: 'text-sidebar', label: 'Navigation text on sidebar', fg: colors.text, bg: colors.sidebar },
    { id: 'btn-text', label: 'Button label on button surface', fg: colors.buttonText, bg: colors.button },
  ];

  return pairs.map((pair) => {
    const ratio = getContrastRatio(pair.fg, pair.bg);
    return {
      ...pair,
      ratio,
      passesAA: ratio >= 4.5,
      passesAALarge: ratio >= 3.0,
      passesAAA: ratio >= 7.0,
    };
  });
}

/**
 * Ensures critical readable text never falls below WCAG 2.2 AA (4.5:1)
 */
export function autoFixContrast(colors: ColorTokens): ColorTokens {
  const next = { ...colors };
  const bgDark = isColorDark(next.background);
  const cardDark = isColorDark(next.card);

  if (getContrastRatio(next.text, next.card) < 4.5 || getContrastRatio(next.text, next.background) < 4.5) {
    next.text = cardDark || bgDark ? '#f1f5f9' : '#0f172a';
  }
  if (getContrastRatio(next.heading, next.card) < 4.5) {
    next.heading = cardDark ? '#ffffff' : '#09090b';
  }
  if (getContrastRatio(next.muted, next.card) < 4.5) {
    next.muted = cardDark ? '#cbd5e1' : '#475569';
  }
  if (getContrastRatio(next.buttonText, next.button) < 4.5) {
    next.buttonText = pickReadableTextForBg(next.button);
  }
  return next;
}

export function applyColorBlindSemanticPalette(
  colors: ColorTokens,
  palette: ColorBlindPalette
): ColorTokens {
  if (palette === 'default') return colors;
  if (palette === 'deuteranopia-protanopia') {
    // Okabe-Ito inspired blue/sky/amber-orange/vermilion safe distinctions
    return {
      ...colors,
      success: '#0072b2',
      warning: '#e69f00',
      error: '#d55e00',
      accent: '#0072b2',
    };
  }
  if (palette === 'tritanopia') {
    return {
      ...colors,
      success: '#009e73',
      warning: '#cc79a7',
      error: '#d55e00',
      accent: '#009e73',
    };
  }
  // monochrome
  const dark = isColorDark(colors.background);
  return {
    ...colors,
    primary: dark ? '#f8fafc' : '#0f172a',
    secondary: dark ? '#cbd5e1' : '#334155',
    accent: dark ? '#ffffff' : '#000000',
    success: dark ? '#e2e8f0' : '#1e293b',
    warning: dark ? '#cbd5e1' : '#475569',
    error: dark ? '#ffffff' : '#09090b',
  };
}

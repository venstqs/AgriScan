// AgriScan — Design Token System
// iOS-Inspired Whitish-Green Palette
// Clean white surfaces, forest green accents, soft sage tones

export const Colors = {
  // ── Core Palette ────────────────────────────────────────────────
  navy:          '#FFFFFF',   // Pure White — card background
  navyMid:       '#F5F8F5',   // Soft White-Green — secondary card surface
  navyLight:     '#E8F0E8',   // Light sage border tint
  navyGlass:     '#FFFFFF',
  navyGlassDark: '#F5F8F5',
  navyBorder:    'rgba(46, 125, 50, 0.10)',

  // ── Greens ──────────────────────────────────────────────────────
  teal:          '#2E7D32',   // Forest Green — primary CTA (iOS-style)
  tealLight:     '#34C759',   // iOS System Green — success / healthy
  tealGlass:     'rgba(46, 125, 50, 0.07)',

  cream:         '#E8F5E9',   // Soft Sage — secondary badge bg
  creamDim:      'rgba(232, 245, 233, 0.75)',
  creamGlass:    'rgba(232, 245, 233, 0.15)',

  sage:          '#4CAF50',   // Mid-green — muted accents
  sageDim:       'rgba(76, 175, 80, 0.55)',
  sageGlass:     'rgba(76, 175, 80, 0.10)',

  // ── Backgrounds ─────────────────────────────────────────────────
  background:    '#F7FAF7',   // iOS-style off-white with green tint
  backgroundDark:'#EEF4EE',   // Slightly deeper white-green header
  surface:       '#FFFFFF',
  surfaceDark:   '#F5F8F5',

  // ── Typography ──────────────────────────────────────────────────
  textPrimary:   '#1C1C1E',   // iOS System Dark — headings
  textBody:      '#3A3A3C',   // iOS Secondary Label
  textMuted:     '#8E8E93',   // iOS Tertiary Label
  textOnDark:    '#FFFFFF',
  textOnGreen:   '#FFFFFF',
  textOnNavy:    '#1C1C1E',
  textOnCream:   '#2E7D32',

  // ── Borders ─────────────────────────────────────────────────────
  border:        'rgba(46, 125, 50, 0.12)',
  borderNavy:    'rgba(46, 125, 50, 0.10)',
  borderCream:   'rgba(46, 125, 50, 0.20)',

  // ── Severity (iOS system colors) ────────────────────────────────
  healthy:       '#34C759',   // iOS System Green
  mild:          '#FFCC00',   // iOS System Yellow
  moderate:      '#FF9500',   // iOS System Orange
  severe:        '#FF3B30',   // iOS System Red
  critical:      '#AF52DE',   // iOS System Purple

  // ── Legacy Aliases ───────────────────────────────────────────────
  primary:       '#2E7D32',
  primaryDark:   '#1C1C1E',
  primaryLight:  '#4CAF50',
  primaryPale:   'rgba(76, 175, 80, 0.08)',
  accent:        '#E8F5E9',
  primaryLightText: '#4CAF50',

  // ── Gradient Bundles ─────────────────────────────────────────────
  gradientNavy:       ['#FFFFFF', '#FFFFFF'] as const,
  gradientNavyForest: ['#FFFFFF', '#F5F8F5'] as const,
  gradientTeal:       ['#2E7D32', '#1B5E20'] as const,
  gradientPrimary:    ['#2E7D32', '#43A047'] as const,
  gradientDark:       ['#EEF4EE', '#E3EDE3'] as const,
  gradientHero:       ['#FFFFFF', '#F5F8F5'] as const,
  gradientCard:       ['#FFFFFF', '#FFFFFF'] as const,
  gradientGreen:      ['#E8F5E9', '#C8E6C9'] as const,

  // ── Utilities ───────────────────────────────────────────────────
  shadow:        'rgba(46, 125, 50, 0.08)',
  shadowNavy:    'rgba(0, 0, 0, 0.04)',
  transparent:   'transparent',
  white:         '#FFFFFF',
  black:         '#000000',
};

export const Fonts = {
  regular:      'Inter-Regular',
  semiBold:     'Inter-SemiBold',
  bold:         'Inter-Bold',
  heading:      'Outfit-Bold',
  headingExtra: 'Outfit-ExtraBold',
};

export const Spacing = {
  xs:  4,
  sm:  8,
  md:  16,
  lg:  24,
  xl:  32,
  xxl: 48,
};

export const Radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  xxl:  32,
  full: 9999,
};

export const Shadow = {
  card: {
    shadowColor:   'rgba(46, 125, 50, 0.15)',
    shadowOffset:  { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius:  8,
    elevation:     3,
  },
  elevated: {
    shadowColor:   'rgba(46, 125, 50, 0.20)',
    shadowOffset:  { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius:  14,
    elevation:     6,
  },
  navy: {
    shadowColor:   'rgba(0, 0, 0, 0.10)',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius:  10,
    elevation:     4,
  },
};

export const FontSize = {
  xs:   11,
  sm:   13,
  md:   15,
  lg:   17,
  xl:   20,
  xxl:  24,
  hero: 32,
};

/**
 * Thème « Passion » — palette rouge / noir / jaune
 * Inspirée de la maquette (fond rouge profond, doodles crème, accents dorés)
 * et du style UI web (panneaux, tuiles 3D, boutons glossy avec relief).
 *
 * ⚠️ Toutes les couleurs sont en hex à 6 chiffres : de nombreux composants
 * concatènent des suffixes d'opacité (ex: colors.primary + '18').
 */

export const colors = {
  // ─── Principales ───────────────────────────────────
  primary: '#F5C443', // Or / jaune
  primaryLight: '#FFDA78',
  primaryDark: '#B88214',

  secondary: '#45E0B7', // Menthe (succès, « à toi »)
  secondaryLight: '#83F4D4',
  secondaryDark: '#119A77',

  danger: '#F45C87', // Rose (erreur, défaite)
  dangerLight: '#FF7EA6',

  warning: '#F5C443', // Ambre

  // ─── Backgrounds (rouge profond / noir) ────────────
  background: '#2A0A10',
  backgroundDeep: '#180709',
  night: '#20090E',
  surface: '#4A0E16',
  surfaceHover: '#5C101A',

  // ─── Neutres teintés ───────────────────────────────
  gray: {
    light: '#3A0D14',
    medium: '#5C101A',
    dark: '#B09894',
  },

  // ─── Texte (crème sur fond sombre) ─────────────────
  text: {
    primary: '#F7EFE6',
    secondary: '#C4A9A2',
    tertiary: '#8A6B68',
    inverse: '#2B1A05', // encre sur or
  },

  // ─── Bordures ──────────────────────────────────────
  border: {
    light: '#4A1620',
    medium: '#6B2430',
    dark: '#8A3440',
  },

  overlay: 'rgba(12,5,7,0.62)',

  // ─── Statuts ───────────────────────────────────────
  success: '#45E0B7',
  info: '#B39DFF',

  // ─── Accents nommés (style web) ────────────────────
  gold: '#F5C443',
  goldLight: '#FFDA78',
  goldDeep: '#B88214',
  goldRim: '#A97512',
  mint: '#45E0B7',
  pink: '#F45C87',
  lilac: '#B39DFF',
  cream: '#F7EFE6',
  ink: '#2B1A05',

  white: '#FFFFFF',
  black: '#000000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const typography = {
  // Polices chargées via @expo-google-fonts (cf. App.js)
  fonts: {
    display: 'BricolageGrotesque_800ExtraBold',
    displayBold: 'BricolageGrotesque_700Bold',
    sans: 'Outfit_500Medium',
    sansRegular: 'Outfit_400Regular',
    sansSemibold: 'Outfit_600SemiBold',
    sansBold: 'Outfit_700Bold',
  },
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    title: 28,
    hero: 40,
  },
  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.7,
  },
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
};

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  small: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.32,
    shadowRadius: 6,
    elevation: 4,
  },
  large: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.38,
    shadowRadius: 8,
    elevation: 6,
  },
  // Lueur dorée (boutons / éléments mis en avant)
  gold: {
    shadowColor: '#F5C443',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 10,
  },
};

export const animations = {
  fast: 150,
  normal: 250,
  slow: 350,
};

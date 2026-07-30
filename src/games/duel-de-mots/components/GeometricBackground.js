import { View, StyleSheet, Dimensions } from 'react-native';
import { colors } from '../../../shared/styles/theme';

const { width: W, height: H } = Dimensions.get('window');

/**
 * Fond géométrique statique
 * Formes légères en très basse opacité derrière le contenu
 */
export default function GeometricBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* ─── Cercles ─── */}
      <View style={[styles.shape, styles.circle1]} />
      <View style={[styles.shape, styles.circle2]} />
      <View style={[styles.shape, styles.circle3]} />
      <View style={[styles.shape, styles.circle4]} />

      {/* ─── Carrés arrondis ─── */}
      <View style={[styles.shape, styles.square1]} />
      <View style={[styles.shape, styles.square2]} />
      <View style={[styles.shape, styles.square3]} />

      {/* ─── Triangles (simulés avec rotation) ─── */}
      <View style={[styles.shape, styles.triangle1]} />
      <View style={[styles.shape, styles.triangle2]} />

      {/* ─── Losanges ─── */}
      <View style={[styles.shape, styles.diamond1]} />
      <View style={[styles.shape, styles.diamond2]} />
    </View>
  );
}

const styles = StyleSheet.create({
  shape: {
    position: 'absolute',
    opacity: 0.045,
  },

  // ─── Cercles ─────────────────────────────────────────
  circle1: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.primary,
    top: -40,
    right: -50,
  },
  circle2: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.secondary,
    top: H * 0.3,
    left: -40,
  },
  circle3: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    top: H * 0.55,
    right: 20,
    opacity: 0.03,
  },
  circle4: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.info,
    bottom: 80,
    left: -80,
    opacity: 0.035,
  },

  // ─── Carrés arrondis ─────────────────────────────────
  square1: {
    width: 70,
    height: 70,
    borderRadius: 16,
    backgroundColor: colors.primary,
    top: H * 0.18,
    right: 30,
    transform: [{ rotate: '20deg' }],
  },
  square2: {
    width: 45,
    height: 45,
    borderRadius: 10,
    backgroundColor: colors.secondary,
    top: H * 0.42,
    right: W * 0.15,
    transform: [{ rotate: '-15deg' }],
    opacity: 0.04,
  },
  square3: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: colors.warning,
    bottom: 160,
    right: 40,
    transform: [{ rotate: '35deg' }],
    opacity: 0.04,
  },

  // ─── Triangles (carré pivoté 45°) ────────────────────
  triangle1: {
    width: 50,
    height: 50,
    borderRadius: 6,
    backgroundColor: colors.primary,
    top: H * 0.25,
    left: 30,
    transform: [{ rotate: '45deg' }],
    opacity: 0.05,
  },
  triangle2: {
    width: 35,
    height: 35,
    borderRadius: 4,
    backgroundColor: colors.secondary,
    top: H * 0.7,
    right: 50,
    transform: [{ rotate: '45deg' }],
    opacity: 0.04,
  },

  // ─── Losanges ────────────────────────────────────────
  diamond1: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.primary,
    top: H * 0.12,
    left: W * 0.35,
    transform: [{ rotate: '45deg' }],
    opacity: 0.035,
  },
  diamond2: {
    width: 40,
    height: 40,
    borderRadius: 5,
    backgroundColor: colors.warning,
    bottom: 220,
    left: W * 0.2,
    transform: [{ rotate: '45deg' }],
    opacity: 0.04,
  },
});
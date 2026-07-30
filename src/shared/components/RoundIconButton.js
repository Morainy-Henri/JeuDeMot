import { useRef } from 'react';
import { TouchableWithoutFeedback, Animated, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, borderRadius } from '../styles/theme';

/**
 * RoundIconButton — Petit bouton circulaire "cartoon 3D" (retour, fermer, etc.)
 */
const PALETTES = {
  neutral: { top: ['#FFFFFF', '#F1F5F9'], rim: '#CBD5E1', icon: colors.text.primary },
  primary: { top: ['#818CF8', '#6366F1'], rim: '#3730A3', icon: colors.white },
  danger: { top: ['#F87171', '#EF4444'], rim: '#991B1B', icon: colors.white },
};

export default function RoundIconButton({
  icon,
  onPress,
  size = 48,
  variant = 'neutral',
  style,
}) {
  const pressAnim = useRef(new Animated.Value(0)).current;
  const palette = PALETTES[variant] || PALETTES.neutral;
  const rim = Math.max(3, Math.round(size * 0.1));

  const handlePressIn = () =>
    Animated.timing(pressAnim, { toValue: 1, duration: 70, useNativeDriver: true }).start();
  const handlePressOut = () =>
    Animated.spring(pressAnim, { toValue: 0, tension: 220, friction: 9, useNativeDriver: true }).start();

  const translateY = pressAnim.interpolate({ inputRange: [0, 1], outputRange: [0, rim] });

  return (
    <TouchableWithoutFeedback onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <View style={[{ width: size, height: size + rim }, style]}>
        <View
          style={[
            styles.rim,
            { backgroundColor: palette.rim, height: size, borderRadius: borderRadius.full },
          ]}
        />
        <Animated.View
          style={[
            styles.face,
            { height: size, borderRadius: borderRadius.full, transform: [{ translateY }] },
          ]}
        >
          <LinearGradient
            colors={palette.top}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[styles.gradient, { borderRadius: borderRadius.full }]}
          >
            <View style={styles.gloss} pointerEvents="none" />
            <Ionicons name={icon} size={Math.round(size * 0.45)} color={palette.icon} />
          </LinearGradient>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  rim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  face: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gloss: {
    position: 'absolute',
    top: '12%',
    left: '18%',
    right: '18%',
    height: '30%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});

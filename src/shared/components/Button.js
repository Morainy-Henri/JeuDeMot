import { useRef } from 'react';
import {
  TouchableWithoutFeedback,
  Text,
  View,
  Animated,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography, borderRadius } from '../styles/theme';
import { Ionicons } from '@expo/vector-icons';

/**
 * Button — Bouton "cartoon 3D" façon jeu mobile (relief + rebond au press).
 * Garde la même API que l'ancien Button pour ne rien casser dans l'app.
 */

const PALETTES = {
  primary: { top: [colors.primaryLight, colors.primary], rim: colors.primaryDark, text: colors.white },
  secondary: { top: [colors.secondaryLight, colors.secondary], rim: colors.secondaryDark, text: colors.white },
  danger: { top: [colors.dangerLight, colors.danger], rim: '#991B1B', text: colors.white },
  warning: { top: ['#FCD34D', colors.warning], rim: '#92400E', text: '#3F2A00' },
  neutral: { top: [colors.white, colors.surfaceHover], rim: colors.border.medium, text: colors.text.primary },
  outline: { top: [colors.white, colors.white], rim: colors.border.medium, text: colors.primary },
  ghost: { top: ['transparent', 'transparent'], rim: 'transparent', text: colors.primary },
};

const SIZES = {
  small: { height: 40, rim: 4, fontSize: typography.sizes.sm, iconSize: 16, paddingH: spacing.lg },
  medium: { height: 52, rim: 5, fontSize: typography.sizes.md, iconSize: 18, paddingH: spacing.xl },
  large: { height: 62, rim: 6, fontSize: typography.sizes.lg, iconSize: 22, paddingH: spacing.xxl },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
}) {
  const pressAnim = useRef(new Animated.Value(0)).current;
  const palette = PALETTES[variant] || PALETTES.primary;
  const dims = SIZES[size] || SIZES.medium;
  const isDisabled = disabled || loading;
  const isFlat = variant === 'ghost';

  const handlePressIn = () => {
    if (isDisabled) return;
    Animated.timing(pressAnim, { toValue: 1, duration: 80, useNativeDriver: true }).start();
  };
  const handlePressOut = () => {
    if (isDisabled) return;
    Animated.spring(pressAnim, { toValue: 0, tension: 220, friction: 9, useNativeDriver: true }).start();
  };

  const translateY = pressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, isFlat ? 0 : dims.rim],
  });

  return (
    <TouchableWithoutFeedback
      onPress={isDisabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View
        style={[
          styles.wrapper,
          { height: dims.height + (isFlat ? 0 : dims.rim), opacity: isDisabled ? 0.55 : 1 },
          fullWidth && styles.fullWidth,
          style,
        ]}
      >
        {!isFlat && (
          <View
            style={[
              styles.rim,
              { backgroundColor: palette.rim, height: dims.height, borderRadius: borderRadius.full },
            ]}
          />
        )}

        <Animated.View
          style={[
            styles.face,
            {
              height: dims.height,
              borderRadius: borderRadius.full,
              transform: [{ translateY }],
              borderWidth: variant === 'outline' ? 2 : 0,
              borderColor: colors.primary,
            },
          ]}
        >
          <LinearGradient
            colors={palette.top}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[
              styles.gradient,
              { borderRadius: borderRadius.full, paddingHorizontal: dims.paddingH },
            ]}
          >
            {!isFlat && variant !== 'outline' && (
              <View style={styles.glossHighlight} pointerEvents="none" />
            )}

            {loading ? (
              <ActivityIndicator color={palette.text} />
            ) : (
              <View style={styles.content}>
                {icon && iconPosition === 'left' && (
                  <Ionicons
                    name={icon}
                    size={dims.iconSize}
                    color={palette.text}
                    style={styles.iconLeft}
                  />
                )}
                <Text
                  style={[
                    styles.text,
                    { fontSize: dims.fontSize, color: palette.text },
                    textStyle,
                  ]}
                  numberOfLines={1}
                >
                  {title}
                </Text>
                {icon && iconPosition === 'right' && (
                  <Ionicons
                    name={icon}
                    size={dims.iconSize}
                    color={palette.text}
                    style={styles.iconRight}
                  />
                )}
              </View>
            )}
          </LinearGradient>
        </Animated.View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
    width: '100%',
  },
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
  glossHighlight: {
    position: 'absolute',
    top: 3,
    left: '8%',
    right: '8%',
    height: '36%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.32)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: typography.weights.bold,
    letterSpacing: 0.3,
  },
  iconLeft: {
    marginRight: spacing.sm,
  },
  iconRight: {
    marginLeft: spacing.sm,
  },
});

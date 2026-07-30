import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, shadows } from '../styles/theme';

export default function Card({
  children,
  variant = 'elevated', // 'elevated' | 'outlined' | 'flat' | 'colored'
  padding = 'medium',   // 'none' | 'small' | 'medium' | 'large'
  color,                // override couleur de fond
  onPress,
  style,
}) {
  const getCardStyle = () => {
    const base = [styles.card, styles[variant], styles[`padding_${padding}`]];
    if (color) base.push({ backgroundColor: color });
    if (style) base.push(style);
    return base;
  };

  if (onPress) {
    return (
      <TouchableOpacity style={getCardStyle()} onPress={onPress} activeOpacity={0.9}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={getCardStyle()}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.xxl,
    backgroundColor: colors.surface,
  },

  // Variants
  elevated: {
    ...shadows.lg,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  flat: {
    backgroundColor: colors.background,
    ...shadows.none,
  },
  colored: {
    ...shadows.md,
  },

  // Padding
  padding_none: { padding: 0 },
  padding_small: { padding: spacing.md },
  padding_medium: { padding: spacing.lg },
  padding_large: { padding: spacing.xl },
});
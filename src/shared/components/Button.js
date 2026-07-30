import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { colors, spacing, typography, borderRadius, shadows } from '../styles/theme';
import { Ionicons } from '@expo/vector-icons';

export default function Button({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost' | 'warning'
  size = 'medium',     // 'small' | 'medium' | 'large'
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
}) {
  const getButtonStyle = () => {
    const base = [styles.button, styles[variant], styles[size]];
    if (fullWidth) base.push(styles.fullWidth);
    if (disabled) base.push(styles.disabled);
    if (style) base.push(style);
    return base;
  };

  const getTextStyle = () => {
    const base = [styles.text, styles[`text_${variant}`], styles[`text_${size}`]];
    if (textStyle) base.push(textStyle);
    return base;
  };

  const getIconColor = () => {
    if (variant === 'outline' || variant === 'ghost') return colors.primary;
    return colors.white;
  };

  const getIconSize = () => {
    return size === 'small' ? 16 : size === 'large' ? 22 : 18;
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color={getIconColor()} />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && (
            <Ionicons
              name={icon}
              size={getIconSize()}
              color={getIconColor()}
              style={styles.iconLeft}
            />
          )}
          <Text style={getTextStyle()}>{title}</Text>
          {icon && iconPosition === 'right' && (
            <Ionicons
              name={icon}
              size={getIconSize()}
              color={getIconColor()}
              style={styles.iconRight}
            />
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },

  // Variants
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  warning: {
    backgroundColor: colors.warning,
  },
  outline: {
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.primary,
    ...shadows.sm,
  },
  ghost: {
    backgroundColor: 'transparent',
    ...shadows.none,
  },

  // Sizes
  small: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: 36,
  },
  medium: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    minHeight: 50,
  },
  large: {
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    minHeight: 60,
  },

  // Text styles
  text: {
    fontWeight: typography.weights.bold,
    letterSpacing: 0.3,
  },
  text_primary: { color: colors.text.inverse },
  text_secondary: { color: colors.text.inverse },
  text_danger: { color: colors.text.inverse },
  text_warning: { color: colors.text.inverse },
  text_outline: { color: colors.primary },
  text_ghost: { color: colors.primary },

  text_small: { fontSize: typography.sizes.sm },
  text_medium: { fontSize: typography.sizes.md },
  text_large: { fontSize: typography.sizes.lg },

  // States
  disabled: {
    opacity: 0.5,
  },

  // Icons
  iconLeft: {
    marginRight: spacing.sm,
  },
  iconRight: {
    marginLeft: spacing.sm,
  },
});
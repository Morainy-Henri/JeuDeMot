import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../styles/theme';

/**
 * TopBar réutilisable
 * Affiche un titre centré entre deux lignes décoratives
 *
 * Props :
 * - title : string (ex: "DUEL DE MOTS")
 * - icon  : string Ionicons (optionnel)
 * - style : override style du container
 */
export default function TopBar({ title, icon, style }) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.line} />
      <View style={styles.center}>
        {icon && (
          <Ionicons
            name={icon}
            size={14}
            color={colors.text.tertiary}
            style={styles.icon}
          />
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border.light,
  },
  center: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  icon: {
    opacity: 0.6,
  },
  title: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.extrabold,
    color: colors.text.tertiary,
    letterSpacing: 2.5,
  },
});
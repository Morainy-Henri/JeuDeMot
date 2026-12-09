import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '../styles/theme';

/**
 * PageHeader — En-tête commun à tous les écrans
 *
 * • UN SEUL bouton retour (celui du header) — plus de doublons dans les pages
 * • Fil d'Ariane (breadcrumb) : « Accueil › Mini-jeux › Duel de Mots »
 *
 * Props :
 * - breadcrumb  : string[] — segments du fil d'Ariane (le dernier est la page courante)
 * - onBack      : fn — action du bouton retour (masqué si absent)
 * - onBreadcrumbPress : fn(index) — optionnel, rendre les segments parents cliquables
 * - right       : node — contenu optionnel à droite (badge, bouton…)
 * - dark        : bool — variante « sur caméra » (bouton retour clair)
 */
export default function PageHeader({
  breadcrumb = [],
  onBack,
  onBreadcrumbPress,
  right,
  dark = false,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onBack}
            style={[styles.backBtn, dark && styles.backBtnDark]}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={dark ? colors.white : colors.gold}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}

        {/* Fil d'Ariane */}
        <View style={styles.breadcrumbWrap}>
          {breadcrumb.map((segment, index) => {
            const isLast = index === breadcrumb.length - 1;
            const isPressable = !!onBreadcrumbPress && !isLast;
            return (
              <View key={`${segment}-${index}`} style={styles.crumbRow}>
                {index > 0 && (
                  <Ionicons
                    name="chevron-forward"
                    size={10}
                    color={dark ? 'rgba(255,255,255,0.45)' : colors.text.tertiary}
                    style={styles.separator}
                  />
                )}
                {isPressable ? (
                  <TouchableOpacity onPress={() => onBreadcrumbPress(index)} activeOpacity={0.7}>
                    <Text
                      style={[
                        styles.crumb,
                        dark && styles.crumbDark,
                        isLast && styles.crumbActive,
                      ]}
                      numberOfLines={1}
                    >
                      {segment.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text
                    style={[
                      styles.crumb,
                      dark && styles.crumbDark,
                      isLast && styles.crumbActive,
                    ]}
                    numberOfLines={1}
                  >
                    {segment.toUpperCase()}
                  </Text>
                )}
              </View>
            );
          })}
        </View>

        <View style={styles.right}>{right}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 54,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(245,196,67,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,67,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnDark: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderColor: 'rgba(255,255,255,0.2)',
  },
  backPlaceholder: {
    width: 42,
    height: 42,
  },
  breadcrumbWrap: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  crumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  separator: {
    marginHorizontal: 5,
  },
  crumb: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    letterSpacing: 1.4,
    color: colors.text.tertiary,
  },
  crumbDark: {
    color: 'rgba(255,255,255,0.55)',
  },
  crumbActive: {
    color: colors.gold,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});

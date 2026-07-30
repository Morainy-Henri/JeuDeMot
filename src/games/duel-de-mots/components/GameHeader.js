import { View, Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '../../../shared/styles/theme';

/**
 * GameHeader — Header custom dégradé bleu pour PlayGameScreen
 * Remplace complètement le header React Navigation
 *
 * Props :
 * - title    : string (ex: "Duel de Mots")
 * - turnNumber : int
 * - myTurn   : bool
 */
export default function GameHeader({ title = 'Duel de Mots', turnNumber = 1, myTurn }) {
  return (
    <LinearGradient
      colors={['#3B82F6', '#6366F1']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.container}
    >
      {/* Icône flash décorative gauche */}
      <View style={styles.leftSection}>
        <View style={styles.iconWrap}>
          <Ionicons name="flash" size={18} color="rgba(255,255,255,0.7)" />
        </View>
      </View>

      {/* Titre centré */}
      <View style={styles.centerSection}>
        <Text style={styles.title}>{title}</Text>
      </View>

      {/* Badge tour à droite */}
      <View style={styles.rightSection}>
        <View style={styles.turnBadge}>
          <Text style={styles.turnLabel}>TOUR</Text>
          <Text style={styles.turnNumber}>{turnNumber}</Text>
        </View>

        {/* Indicateur de tour (point vert si c'est mon tour) */}
        <View
          style={[
            styles.turnDot,
            {
              backgroundColor: myTurn
                ? colors.secondary
                : 'rgba(255,255,255,0.3)',
            },
          ]}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 52 : 44,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },

  leftSection: {
    flex: 1,
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  centerSection: {
    flex: 2,
    alignItems: 'center',
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.extrabold,
    color: colors.white,
    letterSpacing: 0.5,
  },

  rightSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  turnBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    alignItems: 'center',
  },
  turnLabel: {
    fontSize: 8,
    fontWeight: typography.weights.bold,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1.5,
  },
  turnNumber: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.extrabold,
    color: colors.white,
    lineHeight: 20,
  },
  turnDot: {
    width: 10,
    height: 10,
    borderRadius: borderRadius.full,
  },
});
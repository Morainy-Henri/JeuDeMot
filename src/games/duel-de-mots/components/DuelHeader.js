import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  spacing,
  typography,
  borderRadius,
} from '../../../shared/styles/theme';
import DuelCenterAnimation from './DuelCenterAnimation';

/**
 * DuelHeader — Cartes joueurs côte à côte avec animation centrale
 *
 * Props :
 * - myTurn          : bool
 * - animationState  : 'idle' | 'success' | 'error' | 'reveal'
 * - revealValue     : string
 * - revealSuccess   : bool
 */
export default function DuelHeader({
  myTurn,
  animationState = 'idle',
  revealValue = '',
  revealSuccess = true,
}) {
  return (
    <View style={styles.container}>
      {/* Joueur : Moi */}
      <PlayerCard
        name="Moi"
        isActive={myTurn}
        side="left"
        activeColor={colors.secondary} // ✅ Vert pour joueur actif
      />

      {/* Centre animé */}
      <View style={styles.center}>
        <DuelCenterAnimation
          state={animationState}
          revealValue={revealValue}
          revealSuccess={revealSuccess}
        />
      </View>

      {/* Joueur : Adversaire */}
      <PlayerCard
        name="Adversaire"
        isActive={!myTurn}
        side="right"
        activeColor={colors.secondary} // ✅ Vert pour joueur actif
      />
    </View>
  );
}

// ─────────────────────────────────────────────────────────
function PlayerCard({ name, isActive, side, activeColor }) {
  const isLeft = side === 'left';

  return (
    <View
      style={[
        styles.card,
        isLeft ? styles.cardLeft : styles.cardRight,
        isActive && styles.cardActive,
      ]}
    >
      {/* Lueur verte derrière si actif */}
      {isActive && (
        <View
          style={[
            styles.activeGlow,
            {
              backgroundColor: activeColor + '25',
              borderColor: activeColor + '60',
            },
          ]}
        />
      )}

      {/* Avatar */}
      {isLeft && <Avatar isActive={isActive} activeColor={activeColor} />}

      {/* Infos */}
      <View
        style={[
          styles.cardInfo,
          !isLeft && { alignItems: 'flex-end' },
        ]}
      >
        <Text
          style={[
            styles.cardName,
            { color: isActive ? colors.text.primary : colors.text.secondary },
          ]}
        >
          {name}
        </Text>
        <View style={styles.statusRow}>
          {isActive && (
            <View
              style={[
                styles.activePulse,
                { backgroundColor: activeColor },
              ]}
            />
          )}
          <Text
            style={[
              styles.cardStatus,
              { color: isActive ? activeColor : colors.text.tertiary },
            ]}
          >
            {isActive ? 'À toi !' : 'En attente'}
          </Text>
        </View>
      </View>

      {/* Avatar à droite pour adversaire */}
      {!isLeft && <Avatar isActive={isActive} activeColor={activeColor} />}
    </View>
  );
}

function Avatar({ isActive, activeColor }) {
  if (isActive) {
    return (
      <LinearGradient
        colors={[activeColor, activeColor + 'BB']}
        style={styles.avatar}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Ionicons name="person" size={18} color={colors.white} />
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.avatar, styles.avatarInactive]}>
      <Ionicons name="person" size={18} color={colors.text.tertiary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },

  // ─── Card joueur ─────────────────────────────────────
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.xxl,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 64,
  },
  cardLeft: {
    flexDirection: 'row',
  },
  cardRight: {
    flexDirection: 'row-reverse',
  },
  cardActive: {
    borderColor: colors.secondary + '70',
  },

  // Lueur verte en arrière-plan de la carte active
  activeGlow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadius.xxl,
    borderWidth: 1.5,
  },

  // ─── Infos ────────────────────────────────────────────
  cardInfo: {
    flex: 1,
    alignItems: 'flex-start',
  },
  cardName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 0.2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  activePulse: {
    width: 7,
    height: 7,
    borderRadius: borderRadius.full,
  },
  cardStatus: {
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },

  // ─── Avatar ───────────────────────────────────────────
  avatar: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInactive: {
    backgroundColor: colors.gray.light,
  },

  // ─── Centre ───────────────────────────────────────────
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
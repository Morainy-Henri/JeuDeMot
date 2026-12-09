import { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  StatusBar,
  Animated,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  spacing,
  typography,
  borderRadius,
  shadows,
} from '../../../shared/styles/theme';
import GameButton from '../../../shared/components/Button';
import Confetti from './Confetti';

const MASCOT_VICTORY = require('../../../assets/images/mascot_victory.png');
const MASCOT_DEFEAT = require('../../../assets/images/mascot_defeat.png');

/**
 * EndScreen — Écran de fin de partie (victoire / défaite)
 *
 * Props :
 * - iWon : bool
 * - playerWord : string
 * - opponentLeft : bool — l'adversaire a quitté (empêche "Rejouer")
 * - restartRequested : bool — j'ai déjà demandé à rejouer, en attente de réponse
 * - onRequestReplay : fn
 * - onGoHome : fn
 */
export default function EndScreen({
  iWon,
  playerWord,
  opponentLeft,
  restartRequested,
  onRequestReplay,
  onGoHome,
}) {
  const bounce = useRef(new Animated.Value(0)).current;
  const cardFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(bounce, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(cardFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const mascotScale = bounce.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 1],
  });
  const mascotTranslate = bounce.interpolate({
    inputRange: [0, 1],
    outputRange: [40, 0],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {iWon && <Confetti active />}

      <LinearGradient
        colors={
          iWon
            ? [colors.secondary + '22', colors.background, colors.background]
            : [colors.danger + '18', colors.background, colors.background]
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Mascotte animée */}
        <Animated.View
          style={[
            styles.mascotWrap,
            {
              transform: [
                { scale: mascotScale },
                { translateY: mascotTranslate },
              ],
            },
          ]}
        >
          <Image
            source={iWon ? MASCOT_VICTORY : MASCOT_DEFEAT}
            style={styles.mascotImage}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View style={{ opacity: cardFade, alignItems: 'center', width: '100%' }}>
          {/* Titre */}
          <Text
            style={[
              styles.title,
              { color: iWon ? colors.gold : colors.pink },
            ]}
          >
            {iWon ? 'VICTOIRE !' : 'DÉFAITE'}
          </Text>
          <Text style={styles.subtitle}>
            {opponentLeft
              ? "L'adversaire a quitté la partie."
              : iWon
              ? 'Bravo, tu es un maître des mots !'
              : "Pas de chance, l'adversaire a été plus rapide."}
          </Text>

          {/* Card mot secret */}
          <View style={styles.wordCard}>
            <Text style={styles.wordLabel}>LE MOT SECRET ÉTAIT</Text>
            <Text style={styles.wordValue}>{playerWord}</Text>
            <View style={styles.wordBadge}>
              <Ionicons name="text" size={12} color={colors.primary} />
              <Text style={styles.wordBadgeText}>
                {playerWord.length} lettre{playerWord.length > 1 ? 's' : ''}
              </Text>
            </View>
          </View>

          {/* Boutons */}
          <View style={styles.buttons}>
            <GameButton
              title={
                opponentLeft
                  ? 'Adversaire parti'
                  : restartRequested
                  ? 'En attente...'
                  : 'Revanche'
              }
              icon={restartRequested ? 'hourglass' : 'swords'}
              variant="primary"
              size="large"
              fullWidth
              disabled={restartRequested || opponentLeft}
              onPress={onRequestReplay}
            />
            <GameButton
              title="Retour aux jeux"
              icon="grid"
              variant="neutral"
              size="medium"
              fullWidth
              onPress={onGoHome}
              style={styles.secondaryBtn}
            />
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: 56,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  mascotWrap: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  mascotImage: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: typography.sizes.hero,
    fontFamily: typography.fonts.display,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    fontFamily: typography.fonts.sans,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },

  wordCard: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 26,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    ...shadows.md,
  },
  wordLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
    letterSpacing: 2,
  },
  wordValue: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    letterSpacing: 4,
  },
  wordBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary + '12',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    marginTop: spacing.xs,
  },
  wordBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },

  buttons: {
    width: '100%',
    gap: spacing.md,
  },
  secondaryBtn: {
    marginTop: spacing.xs,
  },
});

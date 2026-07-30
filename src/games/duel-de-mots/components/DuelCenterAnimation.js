import { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, borderRadius } from '../../../shared/styles/theme';

/**
 * Symbole central du duel avec animations
 *
 * Props :
 * - state : 'idle' | 'success' | 'error' | 'reveal'
 * - revealValue : string (lettre ou mot à afficher en mode 'reveal')
 * - revealSuccess : bool
 */
export default function DuelCenterAnimation({
  state = 'idle',
  revealValue = '',
  revealSuccess = true,
}) {
  // ─── Animation idle (respiration) ────────────────────
  const breathScale = useRef(new Animated.Value(1)).current;
  const breathOpacity = useRef(new Animated.Value(0.3)).current;

  // ─── Animation feedback (success/error/reveal) ────────
  const feedbackScale = useRef(new Animated.Value(0)).current;
  const feedbackOpacity = useRef(new Animated.Value(0)).current;

  // ─── Opacité épées (masquées pendant feedback) ────────
  const swordsOpacity = useRef(new Animated.Value(1)).current;

  // ─── Idle loop ────────────────────────────────────────
  useEffect(() => {
    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(breathScale, {
            toValue: 1.1,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(breathOpacity, {
            toValue: 0.6,
            duration: 1800,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(breathScale, {
            toValue: 1,
            duration: 1800,
            useNativeDriver: true,
          }),
          Animated.timing(breathOpacity, {
            toValue: 0.3,
            duration: 1800,
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    breathLoop.start();
    return () => breathLoop.stop();
  }, []);

  // ─── Feedback animation ───────────────────────────────
  useEffect(() => {
    if (state === 'idle') {
      // Retour à l'état normal
      Animated.parallel([
        Animated.timing(swordsOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(feedbackOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    // Masque les épées
    Animated.timing(swordsOpacity, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();

    // Apparition du feedback
    feedbackScale.setValue(0.3);
    feedbackOpacity.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.spring(feedbackScale, {
          toValue: 1,
          tension: 80,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(feedbackOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(1800),
      Animated.parallel([
        Animated.timing(feedbackOpacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(feedbackScale, {
          toValue: 0.6,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [state, revealValue]);

  // ─── Couleur et icône selon l'état ───────────────────
  const getFeedbackColor = () => {
    if (state === 'success') return colors.secondary;
    if (state === 'error') return colors.danger;
    if (state === 'reveal') return revealSuccess ? colors.secondary : colors.danger;
    return colors.primary;
  };

  const getFeedbackIcon = () => {
    if (state === 'success') return 'checkmark';
    if (state === 'error') return 'close';
    return null; // reveal → texte
  };

  const feedbackColor = getFeedbackColor();
  const feedbackIcon = getFeedbackIcon();

  return (
    <View style={styles.wrapper}>
      {/* Cercle de respiration (glow idle) */}
      <Animated.View
        style={[
          styles.glowCircle,
          {
            transform: [{ scale: breathScale }],
            opacity: breathOpacity,
          },
        ]}
      />

      {/* Épées (idle) */}
      <Animated.View
        style={[styles.swordsContainer, { opacity: swordsOpacity }]}
      >
        <Ionicons
          name="flash"
          size={20}
          color={colors.primary}
          style={styles.flashLeft}
        />
        <Ionicons
          name="flash"
          size={20}
          color={colors.secondary}
          style={styles.flashRight}
        />
      </Animated.View>

      {/* Feedback (success/error/reveal) */}
      {state !== 'idle' && (
        <Animated.View
          style={[
            styles.feedbackContainer,
            {
              opacity: feedbackOpacity,
              transform: [{ scale: feedbackScale }],
              backgroundColor: feedbackColor + '20',
              borderColor: feedbackColor + '40',
            },
          ]}
        >
          {state === 'reveal' ? (
            <Text
              style={[styles.revealText, { color: feedbackColor }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {revealValue}
            </Text>
          ) : (
            <Ionicons
              name={feedbackIcon}
              size={22}
              color={feedbackColor}
            />
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowCircle: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary + '15',
  },
  swordsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  flashLeft: {
    transform: [{ scaleX: -1 }, { rotate: '-20deg' }],
    marginRight: -4,
  },
  flashRight: {
    transform: [{ rotate: '20deg' }],
    marginLeft: -4,
  },
  feedbackContainer: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  revealText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
});
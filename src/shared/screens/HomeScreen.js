import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  StatusBar,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useRef, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius, shadows } from '../styles/theme';

const HERO = require('../../assets/images/passion_hero.png');

// Couleurs du logo « Passion » (lettres multicolores façon bubble)
const LOGO_LETTERS = [
  { letter: 'P', color: '#F45C87', rotate: '-4deg' },
  { letter: 'a', color: '#F5C443', rotate: '3deg' },
  { letter: 's', color: '#45E0B7', rotate: '-2deg' },
  { letter: 's', color: '#F5C443', rotate: '4deg' },
  { letter: 'i', color: '#F45C87', rotate: '-3deg' },
  { letter: 'o', color: '#45E0B7', rotate: '2deg' },
  { letter: 'n', color: '#F5C443', rotate: '-4deg' },
];

export default function HomeScreen({ navigation }) {
  const playScale = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(playScale, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <ImageBackground source={HERO} style={styles.container} resizeMode="cover">
      <StatusBar barStyle="light-content" backgroundColor={colors.backgroundDeep} />

      {/* Voiles pour fondre les bords de l'image avec le thème */}
      <LinearGradient
        colors={['rgba(24,7,9,0.55)', 'rgba(24,7,9,0)', 'rgba(24,7,9,0)', 'rgba(24,7,9,0.75)']}
        style={StyleSheet.absoluteFill}
      />

      {/* ─── Logo « Passion » ─── */}
      <Animated.View style={[styles.logoRow, { opacity: fadeIn }]}>
        <Ionicons name="sparkles" size={18} color="#F5C443" style={styles.sparkleLeft} />
        <View style={styles.logoLetters}>
          {LOGO_LETTERS.map((item, index) => (
            <Text
              key={index}
              style={[
                styles.logoLetter,
                {
                  color: item.color,
                  transform: [{ rotate: item.rotate }],
                  textShadowColor: item.color + '66',
                },
              ]}
            >
              {item.letter}
            </Text>
          ))}
        </View>
        <Ionicons name="sparkles" size={18} color="#F45C87" style={styles.sparkleRight} />
      </Animated.View>

      {/* Espace libre : laisse respirer le doodle central */}
      <View style={styles.spacer} />

      {/* ─── Texte de bienvenue ─── */}
      <Animated.View style={[styles.welcomeBlock, { opacity: fadeIn }]}>
        <Text style={styles.welcome}>Bienvenue !</Text>
        <Text style={styles.welcomeSub}>commençons l'aventure</Text>
      </Animated.View>

      {/* ─── Bouton play doré 3D ─── */}
      <Animated.View
        style={[
          styles.playWrap,
          { transform: [{ scale: playScale }] },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('GameSelection')}
        >
          <View style={styles.playRim} />
          <View style={styles.playFace}>
            <LinearGradient
              colors={['#FFDA78', '#F5C443', '#E8AD24']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={styles.playGradient}
            >
              <Ionicons name="play" size={44} color={colors.ink} style={styles.playIcon} />
            </LinearGradient>
          </View>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.bottomSpace} />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundDeep,
    alignItems: 'center',
  },

  // ─── Logo ──────────────────────────────────────────
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 64,
    gap: spacing.sm,
  },
  sparkleLeft: {
    marginTop: -22,
  },
  sparkleRight: {
    marginTop: -18,
  },
  logoLetters: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoLetter: {
    fontSize: 58,
    lineHeight: 66,
    fontFamily: typography.fonts.display,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 8,
    marginHorizontal: -1,
  },

  spacer: {
    flex: 1.35,
  },

  // ─── Bienvenue ─────────────────────────────────────
  welcomeBlock: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  welcome: {
    fontSize: 36,
    fontFamily: typography.fonts.display,
    color: colors.cream,
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  welcomeSub: {
    marginTop: spacing.sm,
    fontSize: 14,
    fontFamily: typography.fonts.sans,
    color: 'rgba(247,239,230,0.72)',
    letterSpacing: 1.2,
  },

  // ─── Bouton play ───────────────────────────────────
  playWrap: {
    marginTop: spacing.xxl,
    marginBottom: spacing.lg,
  },
  playRim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 6,
    height: 92,
    borderRadius: borderRadius.full,
    backgroundColor: '#A97512',
  },
  playFace: {
    width: 92,
    height: 92,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'rgba(255,218,120,0.9)',
    ...shadows.gold,
  },
  playGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    marginLeft: 5, // compensation optique du triangle
  },
  bottomSpace: {
    height: 48,
  },
});

import {
  StyleSheet,
  Text,
  View,
  Image,
  ImageBackground,
  StatusBar,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useRef, useEffect } from 'react';
import Svg, { Polygon } from 'react-native-svg';
import { colors, spacing, typography } from '../styles/theme';

// Assets de la maquette « Passion »
const BG = require('../../assets/images/passion_bg.png');
const LOGO = require('../../assets/images/passion_logo.png');
const SMILEY = require('../../assets/images/passion_smiley.png');
const FIGURES = require('../../assets/images/passion_figures.png');

export default function HomeScreen({ navigation }) {
  const playScale = useRef(new Animated.Value(0)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeIn, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.spring(playScale, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <ImageBackground source={BG} style={styles.container} resizeMode="cover">
      <StatusBar barStyle="light-content" backgroundColor="#1A080B" />

      {/* ─── Logo « Passion » + smiley ─── */}
      <Animated.View style={[styles.logoBlock, { opacity: fadeIn }]}>
        <Image source={LOGO} style={styles.logo} resizeMode="contain" />
        <Image source={SMILEY} style={styles.smiley} resizeMode="contain" />
      </Animated.View>

      {/* ─── Doodle : les deux personnages qui se disputent ─── */}
      <Animated.View style={[styles.figuresWrap, { opacity: fadeIn }]}>
        <Image source={FIGURES} style={styles.figures} resizeMode="contain" />
      </Animated.View>

      {/* ─── Bienvenue ─── */}
      <Animated.View style={[styles.welcomeBlock, { opacity: fadeIn }]}>
        <Text style={styles.welcome}>Bienvenue !</Text>
        <Text style={styles.welcomeSub}>commençons l'aventure</Text>
      </Animated.View>

      {/* ─── Bouton play : triangle doré contour (comme la maquette) ─── */}
      <Animated.View style={{ transform: [{ scale: playScale }] }}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.playTouch}
          onPress={() => navigation.navigate('GameSelection')}
        >
          <Svg width={104} height={96} viewBox="0 0 104 96">
            <Polygon
              points="22,12 90,48 22,84"
              fill="none"
              stroke="#E8B84B"
              strokeWidth={4.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </Svg>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.bottomSpace} />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A080B',
    alignItems: 'center',
  },

  // ─── Logo + smiley ──────────────────────────────────
  logoBlock: {
    alignItems: 'center',
    marginTop: 52,
  },
  logo: {
    width: 232,
    height: 132,
  },
  smiley: {
    width: 88,
    height: 46,
    marginTop: -6,
  },

  // ─── Doodle central ─────────────────────────────────
  figuresWrap: {
    flex: 1,
    justifyContent: 'center',
    width: '100%',
    alignItems: 'center',
  },
  figures: {
    width: '72%',
    maxHeight: 240,
  },

  // ─── Bienvenue ──────────────────────────────────────
  welcomeBlock: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xl,
  },
  welcome: {
    fontSize: 33,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.cream,
    letterSpacing: 0.3,
  },
  welcomeSub: {
    marginTop: 6,
    fontSize: 13,
    fontFamily: typography.fonts.sans,
    color: 'rgba(247,239,230,0.62)',
    letterSpacing: 0.8,
  },

  // ─── Triangle play ──────────────────────────────────
  playTouch: {
    padding: spacing.md,
  },
  bottomSpace: {
    height: 56,
  },
});

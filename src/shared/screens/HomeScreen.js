import { StyleSheet, Text, View, StatusBar, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import { colors, spacing, typography, borderRadius, shadows } from '../styles/theme';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header décoratif */}
        <View style={styles.headerDecoration}>
          <View style={[styles.blob, styles.blob1]} />
          <View style={[styles.blob, styles.blob2]} />
          <View style={[styles.blob, styles.blob3]} />
        </View>

        {/* Logo & Titre */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="game-controller" size={52} color={colors.white} />
            </View>
          </View>
          <Text style={styles.title}>WordDuel</Text>
          <Text style={styles.subtitle}>
            Plateforme de mini-jeux multijoueurs
          </Text>
        </View>

        {/* CTA */}
        <View style={styles.ctaContainer}>
          <Button
            title="Commencer à jouer"
            onPress={() => navigation.navigate('GameSelection')}
            icon="play"
            size="large"
            fullWidth
          />
        </View>

        {/* Features */}
        <View style={styles.features}>
          <Text style={styles.sectionTitle}>Pourquoi WordDuel ?</Text>

          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: colors.primary + '18' }]}>
              <Ionicons name="people" size={26} color={colors.primary} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Multijoueur local</Text>
              <Text style={styles.featureDesc}>Joue avec tes amis en Wi-Fi</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </View>

          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: colors.secondary + '18' }]}>
              <Ionicons name="flash" size={26} color={colors.secondary} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Parties rapides</Text>
              <Text style={styles.featureDesc}>5 à 10 minutes par partie</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </View>

          <View style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: colors.warning + '18' }]}>
              <Ionicons name="trophy" size={26} color={colors.warning} />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Défis excitants</Text>
              <Text style={styles.featureDesc}>Prouve ton talent linguistique</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </View>
        </View>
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
    paddingBottom: spacing.xxxl,
  },

  // Décoration en haut
  headerDecoration: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 320,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    borderRadius: borderRadius.full,
    opacity: 0.15,
  },
  blob1: {
    width: 200,
    height: 200,
    backgroundColor: colors.primary,
    top: -50,
    right: -50,
  },
  blob2: {
    width: 150,
    height: 150,
    backgroundColor: colors.secondary,
    top: 60,
    left: -40,
  },
  blob3: {
    width: 120,
    height: 120,
    backgroundColor: colors.warning,
    top: 180,
    right: 40,
    opacity: 0.1,
  },

  // Header
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xxl,
  },
  logoContainer: {
    marginBottom: spacing.xl,
  },
  logoCircle: {
    width: 110,
    height: 110,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.xl,
  },
  title: {
    fontSize: typography.sizes.hero,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
  },

  // CTA
  ctaContainer: {
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.xxxl,
  },

  // Features
  features: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    gap: spacing.md,
    ...shadows.sm,
  },
  featureIcon: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  featureDesc: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
});
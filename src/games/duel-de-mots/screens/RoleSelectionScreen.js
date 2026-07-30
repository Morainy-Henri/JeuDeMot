import { StyleSheet, Text, View, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import RoundIconButton from '../../../shared/components/RoundIconButton';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';

export default function RoleSelectionScreen({ navigation }) {
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <RoundIconButton
          icon="chevron-back"
          size={44}
          onPress={() => navigation.goBack()}
        />
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.heroIconWrap}>
          <View style={styles.heroIconCircle}>
            <Ionicons name="people" size={48} color={colors.white} />
          </View>
        </View>
        <Text style={styles.title}>Prêt pour le duel ?</Text>
        <Text style={styles.subtitle}>
          Connexion directe entre les deux téléphones, sans Internet
        </Text>
      </View>

      {/* Cards */}
      <View style={styles.cardsContainer}>
        {/* Hôte via QR / hotspot */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('HostQR')}
          style={styles.choiceCard}
        >
          <View style={[styles.choiceIcon, { backgroundColor: colors.primary + '18' }]}>
            <Ionicons name="qr-code" size={32} color={colors.primary} />
          </View>
          <View style={styles.choiceContent}>
            <View style={styles.choiceHeader}>
              <Text style={styles.choiceTitle}>Créer une partie</Text>
              <View style={[styles.badge, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>Hôte</Text>
              </View>
            </View>
            <Text style={styles.choiceDesc}>
              Génère un QR code, ton ami le scanne pour rejoindre
            </Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={28} color={colors.primary} />
        </TouchableOpacity>

        {/* Invité via scan QR */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('QRScan')}
          style={styles.choiceCard}
        >
          <View style={[styles.choiceIcon, { backgroundColor: colors.secondary + '18' }]}>
            <Ionicons name="camera" size={32} color={colors.secondary} />
          </View>
          <View style={styles.choiceContent}>
            <View style={styles.choiceHeader}>
              <Text style={styles.choiceTitle}>Rejoindre un ami</Text>
              <View style={[styles.badge, { backgroundColor: colors.secondary + '20' }]}>
                <Text style={[styles.badgeText, { color: colors.secondary }]}>Invité</Text>
              </View>
            </View>
            <Text style={styles.choiceDesc}>
              Scanne le QR code affiché sur son téléphone
            </Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={28} color={colors.secondary} />
        </TouchableOpacity>
      </View>

      {/* Hint en bas */}
      <View style={styles.hintBox}>
        <Ionicons name="flash" size={20} color={colors.info} />
        <Text style={styles.hintText}>
          Aucun Wi-Fi, ni box, ni données mobiles nécessaires : la connexion se
          fait directement entre les deux téléphones.
        </Text>
      </View>

      {/* Mode avancé : même réseau Wi-Fi (saisie manuelle de l'IP) */}
      <TouchableOpacity
        style={styles.manualLink}
        onPress={() => navigation.navigate('Lobby', { isGuest: true, manual: true })}
      >
        <Text style={styles.manualLinkText}>
          Vous êtes déjà sur le même Wi-Fi ? Connexion manuelle
        </Text>
        <Ionicons name="chevron-forward" size={14} color={colors.text.tertiary} />
      </TouchableOpacity>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },

  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  heroIconWrap: {
    marginBottom: spacing.xl,
  },
  heroIconCircle: {
    width: 96,
    height: 96,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
  },

  cardsContainer: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.xxl,
    gap: spacing.md,
    borderWidth: 2,
    borderColor: colors.border.light,
    borderBottomWidth: 5,
    borderBottomColor: colors.border.medium,
    ...shadows.md,
  },
  disabled: {
    opacity: 0.6,
  },
  choiceIcon: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceContent: {
    flex: 1,
  },
  choiceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  choiceTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  choiceDesc: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: 18,
  },

  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    marginTop: spacing.xxl,
    padding: spacing.md,
    backgroundColor: colors.info + '12',
    borderRadius: borderRadius.lg,
  },
  hintText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.info,
    fontWeight: typography.weights.medium,
  },

  manualLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  manualLinkText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    fontWeight: typography.weights.semibold,
    textDecorationLine: 'underline',
  },
});

import { StyleSheet, Text, View, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import PageHeader from '../../../shared/components/PageHeader';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';

export default function RoleSelectionScreen({ navigation }) {
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header + fil d'Ariane (le bouton retour est DANS le header) */}
      <PageHeader
        breadcrumb={['Accueil', 'Mini-jeux', 'Duel de Mots']}
        onBack={() => navigation.goBack()}
      />

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.heroIconWrap}>
          <View style={styles.heroIconCircle}>
            <Ionicons name="people" size={44} color={colors.ink} />
          </View>
        </View>
        <Text style={styles.title}>Prêt pour le duel ?</Text>
        <Text style={styles.subtitle}>
          Un seul moyen de se connecter : un QR code, et c'est parti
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
          <View style={[styles.choiceIcon, { backgroundColor: 'rgba(245,196,67,0.14)' }]}>
            <Ionicons name="qr-code" size={30} color={colors.gold} />
          </View>
          <View style={styles.choiceContent}>
            <View style={styles.choiceHeader}>
              <Text style={styles.choiceTitle}>Créer une partie</Text>
              <View style={[styles.badge, { backgroundColor: 'rgba(245,196,67,0.18)' }]}>
                <Text style={[styles.badgeText, { color: colors.gold }]}>Hôte</Text>
              </View>
            </View>
            <Text style={styles.choiceDesc}>
              Active ton partage de connexion, puis génère le QR à faire scanner
            </Text>
          </View>
          <Ionicons name="chevron-forward-circle" size={26} color={colors.gold} />
        </TouchableOpacity>

        {/* Invité via scan QR */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('QRScan')}
          style={styles.choiceCard}
        >
          <View style={[styles.choiceIcon, { backgroundColor: 'rgba(69,224,183,0.14)' }]}>
            <Ionicons name="camera" size={30} color={colors.mint} />
          </View>
          <View style={styles.choiceContent}>
            <View style={styles.choiceHeader}>
              <Text style={styles.choiceTitle}>Rejoindre un ami</Text>
              <View style={[styles.badge, { backgroundColor: 'rgba(69,224,183,0.18)' }]}>
                <Text style={[styles.badgeText, { color: colors.mint }]}>Invité</Text>
              </View>
            </View>
            <Text style={styles.choiceDesc}>
              Scanne le QR code affiché sur le téléphone de ton ami
            </Text>
          </View>
          <Ionicons name="chevron-forward-circle" size={26} color={colors.mint} />
        </TouchableOpacity>
      </View>

      {/* Hint en bas */}
      <View style={styles.hintBox}>
        <Ionicons name="flash" size={20} color={colors.lilac} />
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
          Le scan ne marche pas ? Connexion manuelle (secours)
        </Text>
        <Ionicons name="chevron-forward" size={14} color={colors.text.tertiary} />
      </TouchableOpacity>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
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
    width: 92,
    height: 92,
    borderRadius: borderRadius.full,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.goldLight,
    ...shadows.gold,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fonts.display,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    fontFamily: typography.fonts.sans,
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
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: spacing.lg,
    borderRadius: 26,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0,0,0,0.35)',
    ...shadows.md,
  },
  choiceIcon: {
    width: 58,
    height: 58,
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
    fontFamily: typography.fonts.displayBold,
    color: colors.text.primary,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    fontFamily: typography.fonts.sansBold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  choiceDesc: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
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
    backgroundColor: 'rgba(179,157,255,0.12)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(179,157,255,0.25)',
  },
  hintText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
    color: colors.lilac,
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
    fontFamily: typography.fonts.sansSemibold,
    color: colors.text.tertiary,
    textDecorationLine: 'underline',
  },
});

import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert, StatusBar } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';
import { startAsHost } from '../utils/networkService';
import useGameStore from '../store/gameStore';

export default function RoleSelectionScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const { setRole, setHostIpAddress } = useGameStore();

  const handleHost = async () => {
    setLoading(true);
    try {
      const ip = await startAsHost();
      setRole('host');
      setHostIpAddress(ip);
      navigation.navigate('Lobby');
    } catch (e) {
      Alert.alert("Erreur", "Impossible de créer la partie");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
      </View>

      {/* Hero */}
      <View style={styles.hero}>
        <View style={styles.heroIconWrap}>
          <View style={styles.heroIconCircle}>
            <Ionicons name="people" size={48} color={colors.white} />
          </View>
        </View>
        <Text style={styles.title}>Prêt pour le duel ?</Text>
        <Text style={styles.subtitle}>Choisis comment rejoindre la partie</Text>
      </View>

      {/* Cards */}
      <View style={styles.cardsContainer}>
        {/* Hôte */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={handleHost}
          disabled={loading}
          style={[styles.choiceCard, loading && styles.disabled]}
        >
          <View style={[styles.choiceIcon, { backgroundColor: colors.primary + '18' }]}>
            {loading ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Ionicons name="wifi" size={32} color={colors.primary} />
            )}
          </View>
          <View style={styles.choiceContent}>
            <View style={styles.choiceHeader}>
              <Text style={styles.choiceTitle}>Créer une partie</Text>
              <View style={[styles.badge, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>Hôte</Text>
              </View>
            </View>
            <Text style={styles.choiceDesc}>
              Tu héberges la partie et invites un ami
            </Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={28} color={colors.primary} />
        </TouchableOpacity>

        {/* Invité */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Lobby', { isGuest: true })}
          style={styles.choiceCard}
        >
          <View style={[styles.choiceIcon, { backgroundColor: colors.secondary + '18' }]}>
            <Ionicons name="enter" size={32} color={colors.secondary} />
          </View>
          <View style={styles.choiceContent}>
            <View style={styles.choiceHeader}>
              <Text style={styles.choiceTitle}>Rejoindre un ami</Text>
              <View style={[styles.badge, { backgroundColor: colors.secondary + '20' }]}>
                <Text style={[styles.badgeText, { color: colors.secondary }]}>Invité</Text>
              </View>
            </View>
            <Text style={styles.choiceDesc}>
              Entre l'adresse IP de l'hôte pour le rejoindre
            </Text>
          </View>
          <Ionicons name="arrow-forward-circle" size={28} color={colors.secondary} />
        </TouchableOpacity>
      </View>

      {/* Hint en bas */}
      <View style={styles.hintBox}>
        <Ionicons name="information-circle" size={20} color={colors.info} />
        <Text style={styles.hintText}>
          Vous devez être sur le même réseau Wi-Fi
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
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
});
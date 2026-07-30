import { StyleSheet, Text, View, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius, shadows } from '../styles/theme';
import ScreenWrapper from '../components/ScreenWrapper';
import RoundIconButton from '../components/RoundIconButton';

const GAMES = [
  {
    id: 'duel-de-mots',
    name: 'Duel de Mots',
    description: "Devine le mot de ton adversaire avant qu'il ne trouve le tien",
    icon: 'book',
    color: colors.primary,
    bgColor: colors.primary + '15',
    route: 'RoleSelection',
    available: true,
    tag: 'Populaire',
  },
  {
    id: 'jeu-2',
    name: 'Bientôt disponible',
    description: 'Un nouveau mini-jeu arrive très bientôt...',
    icon: 'lock-closed',
    color: colors.gray.dark,
    bgColor: colors.gray.light,
    available: false,
  },
];

export default function GameSelectionScreen({ navigation }) {
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      <View style={styles.header}>
        <RoundIconButton
          icon="chevron-back"
          size={44}
          onPress={() => navigation.goBack()}
        />
        <View style={styles.headerText}>
          <Text style={styles.pageTitle}>Mini-jeux</Text>
          <Text style={styles.pageSubtitle}>Choisis ton défi du moment</Text>
        </View>
      </View>

      <View style={styles.content}>
        {GAMES.map((game) => (
          <TouchableOpacity
            key={game.id}
            style={[styles.gameCard, !game.available && styles.disabled]}
            onPress={() => game.available && navigation.navigate(game.route)}
            disabled={!game.available}
            activeOpacity={0.9}
          >
            <View style={[styles.gameIcon, { backgroundColor: game.bgColor }]}>
              <Ionicons name={game.icon} size={32} color={game.color} />
            </View>

            <View style={styles.gameInfo}>
              <View style={styles.gameHeader}>
                <Text style={styles.gameName}>{game.name}</Text>
                {game.tag && (
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{game.tag}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.gameDesc}>{game.description}</Text>
            </View>

            {game.available && (
              <Ionicons name="arrow-forward-circle" size={28} color={game.color} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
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
  headerText: {
    flex: 1,
  },
  pageTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },

  content: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },

  gameCard: {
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
  gameIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.06)',
  },
  gameInfo: {
    flex: 1,
  },
  gameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  gameName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  gameDesc: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: 18,
  },

  tag: {
    backgroundColor: colors.warning + '20',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
  },
  tagText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.warning,
  },
});
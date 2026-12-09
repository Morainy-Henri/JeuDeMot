import { StyleSheet, Text, View, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius, shadows } from '../styles/theme';
import ScreenWrapper from '../components/ScreenWrapper';
import PageHeader from '../components/PageHeader';

const GAMES = [
  {
    id: 'duel-de-mots',
    name: 'Duel de Mots',
    description: "Devine le mot de ton adversaire avant qu'il ne trouve le tien",
    icon: 'book',
    color: colors.gold,
    bgColor: 'rgba(245,196,67,0.14)',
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
    bgColor: 'rgba(255,255,255,0.06)',
    available: false,
  },
];

export default function GameSelectionScreen({ navigation }) {
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <PageHeader
        breadcrumb={['Accueil', 'Mini-jeux']}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.pageTitle}>Mini-jeux</Text>
        <Text style={styles.pageSubtitle}>Choisis ton défi du moment</Text>

        {GAMES.map((game) => (
          <TouchableOpacity
            key={game.id}
            style={[styles.gameCard, !game.available && styles.disabled]}
            onPress={() => game.available && navigation.navigate(game.route)}
            disabled={!game.available}
            activeOpacity={0.9}
          >
            <View style={[styles.gameIcon, { backgroundColor: game.bgColor }]}>
              <Ionicons name={game.icon} size={30} color={game.color} />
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
              <Ionicons name="chevron-forward-circle" size={26} color={game.color} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
    paddingTop: spacing.sm,
  },
  pageTitle: {
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fonts.display,
    color: colors.text.primary,
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
    color: colors.text.secondary,
    marginTop: -spacing.md,
    marginBottom: spacing.sm,
  },

  gameCard: {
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
  disabled: {
    opacity: 0.55,
  },
  gameIcon: {
    width: 62,
    height: 62,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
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
    fontFamily: typography.fonts.displayBold,
    color: colors.text.primary,
  },
  gameDesc: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
    color: colors.text.secondary,
    lineHeight: 18,
  },

  tag: {
    backgroundColor: 'rgba(245,196,67,0.18)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(245,196,67,0.35)',
  },
  tagText: {
    fontSize: typography.sizes.xs,
    fontFamily: typography.fonts.sansBold,
    color: colors.gold,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

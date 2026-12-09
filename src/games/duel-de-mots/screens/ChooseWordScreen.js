import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import Button from '../../../shared/components/Button';
import PageHeader from '../../../shared/components/PageHeader';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';
import useGameStore from '../store/gameStore';
import { isWordValid, isWordFormatValid } from '../utils/wordUtils';
import { sendMessage, setHandlers, cleanup as disconnectNetwork } from '../utils/networkService';
import { MESSAGE_TYPES } from '../utils/messageTypes';

export default function ChooseWordScreen({ navigation }) {
  const [word, setWord] = useState('');
  const [wordValidated, setWordValidated] = useState(false);
  const [waitingOpponent, setWaitingOpponent] = useState(false);

  const {
    setPlayerWord,
    setOpponentWordLength,
    areBothWordsChosen,
    resetGame,
    role,
  } = useGameStore();

  useEffect(() => {
    setHandlers({
      onMessage: (message) => {
        if (message.type === MESSAGE_TYPES.WORD_CHOSEN) {
          setOpponentWordLength(message.payload.wordLength);

          if (areBothWordsChosen()) {
            navigation.reset({ index: 0, routes: [{ name: 'PlayGame' }] });
          }
        }

        if (message.type === MESSAGE_TYPES.PLAYER_LEFT) {
          Alert.alert('Partie terminée', "L'adversaire a quitté la partie.");
          disconnectNetwork();
          resetGame();
          navigation.reset({ index: 0, routes: [{ name: 'GameSelection' }] });
        }
      },
      onDisconnection: () => {
        Alert.alert('Déconnecté', 'La connexion a été perdue.');
        resetGame();
        navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
      },
    });
  }, [wordValidated]);

  const handleWordChange = (text) => {
    const normalized = text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '');
    setWord(normalized);
  };

  const handleValidate = () => {
    if (!word) {
      Alert.alert('Erreur', 'Entre un mot !');
      return;
    }

    if (!isWordFormatValid(word)) {
      Alert.alert('Erreur', 'Le mot doit contenir uniquement des lettres (max 15).');
      return;
    }

    if (!isWordValid(word)) {
      Alert.alert('Erreur', "Ce mot n'existe pas dans le dictionnaire.");
      return;
    }

    setPlayerWord(word);
    setWordValidated(true);

    sendMessage(MESSAGE_TYPES.WORD_CHOSEN, {
      wordLength: word.length,
    });

    setWaitingOpponent(true);

    if (areBothWordsChosen()) {
      navigation.reset({ index: 0, routes: [{ name: 'PlayGame' }] });
    }
  };

  const wordIsValid = word.length > 0 && isWordValid(word);

  // ===== Vue d'attente =====
  if (waitingOpponent) {
    return (
      <ScreenWrapper centered backgroundColor={colors.background}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />

        <View style={styles.successIconWrap}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={56} color={colors.white} />
          </View>
        </View>

        <Text style={styles.successTitle}>Mot validé !</Text>
        <Text style={styles.successSubtitle}>Ton mot secret est bien enregistré</Text>

        {/* Affichage caché du mot */}
        <View style={styles.hiddenWordContainer}>
          {word.split('').map((_, i) => (
            <View key={i} style={styles.hiddenLetter}>
              <Ionicons name="lock-closed" size={18} color={colors.primary} />
            </View>
          ))}
        </View>

        <View style={styles.waitingBox}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.waitingText}>En attente de l'adversaire...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  // ===== Vue de saisie =====
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header + fil d'Ariane */}
      <PageHeader
        breadcrumb={['Accueil', 'Duel de Mots', 'Choisir un mot']}
        right={
          <View style={styles.stepBadge}>
            <Ionicons name="create" size={16} color={colors.primary} />
            <Text style={styles.stepText}>Étape 1/2</Text>
          </View>
        }
      />

      <View style={styles.content}>
        {/* Titre */}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Choisis ton mot secret</Text>
          <Text style={styles.subtitle}>
            Ton adversaire devra le deviner lettre par lettre
          </Text>
        </View>

        {/* Input */}
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>TON MOT</Text>
          <TextInput
            style={styles.wordInput}
            placeholder="•••••"
            placeholderTextColor={colors.text.tertiary}
            value={word}
            onChangeText={handleWordChange}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={15}
            autoFocus
          />

          {word.length > 0 && (
            <View style={styles.validationRow}>
              <View style={styles.validationItem}>
                <Ionicons
                  name="text"
                  size={16}
                  color={colors.text.secondary}
                />
                <Text style={styles.validationLabel}>
                  {word.length} lettre{word.length > 1 ? 's' : ''}
                </Text>
              </View>

              <View style={styles.validationDivider} />

              <View style={styles.validationItem}>
                <Ionicons
                  name={wordIsValid ? 'checkmark-circle' : 'close-circle'}
                  size={16}
                  color={wordIsValid ? colors.secondary : colors.danger}
                />
                <Text
                  style={[
                    styles.validationLabel,
                    { color: wordIsValid ? colors.secondary : colors.danger },
                  ]}
                >
                  {wordIsValid ? 'Dans le dico' : 'Inconnu'}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Hint */}
        <View style={styles.hintBox}>
          <View style={styles.hintIcon}>
            <Ionicons name="bulb" size={18} color={colors.warning} />
          </View>
          <Text style={styles.hintText}>
            Le mot doit exister dans le dictionnaire français
          </Text>
        </View>

        {/* Bouton */}
        <Button
          title="Valider mon mot"
          onPress={handleValidate}
          icon="lock-closed"
          size="large"
          fullWidth
          disabled={!wordIsValid}
          style={styles.validateButton}
        />
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    alignItems: 'flex-start',
  },
  stepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary + '18',
    borderRadius: borderRadius.full,
  },
  stepText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },

  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },

  titleBlock: {
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    lineHeight: 22,
  },

  // Input Card
  inputCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  inputLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
    letterSpacing: 2,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  wordInput: {
    fontSize: 32,
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    textAlign: 'center',
    letterSpacing: 6,
    paddingVertical: spacing.sm,
  },
  validationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  validationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  validationLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  validationDivider: {
    width: 1,
    height: 16,
    backgroundColor: colors.border.medium,
  },

  // Hint
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warning + '12',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xl,
  },
  hintIcon: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: colors.warning + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },

  validateButton: {
    marginTop: spacing.sm,
  },

  // ===== Vue d'attente =====
  successIconWrap: {
    marginBottom: spacing.xl,
  },
  successIcon: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  successTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    letterSpacing: -0.3,
  },
  successSubtitle: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    marginBottom: spacing.xxl,
    textAlign: 'center',
  },
  hiddenWordContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
    paddingHorizontal: spacing.xl,
  },
  hiddenLetter: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.primary + '30',
  },
  waitingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    ...shadows.sm,
  },
  waitingText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.semibold,
  },
});
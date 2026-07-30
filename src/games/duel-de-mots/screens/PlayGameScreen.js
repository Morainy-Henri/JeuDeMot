import {
  StyleSheet,
  Text,
  View,
  Alert,
  BackHandler,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing, typography, borderRadius } from '../../../shared/styles/theme';
import useGameStore from '../store/gameStore';
import WordDisplay from '../components/WordDisplay';
import ProposedLetters from '../components/ProposedLetters';
import DuelHeader from '../components/DuelHeader';
import GameInput from '../components/GameInput';
import Confetti from '../components/Confetti';
import TopBar from '../../../shared/components/TopBar';
import { sendMessage, setHandlers } from '../utils/networkService';
import { MESSAGE_TYPES } from '../utils/messageTypes';
import { findLetterPositions, isWordMatch, normalizeWord } from '../utils/wordUtils';

export default function PlayGameScreen({ navigation }) {
  // ─── State UI ────────────────────────────────────────────────
  const [input, setInput] = useState('');
  const [isWordMode, setIsWordMode] = useState(false);
  const [turnNumber, setTurnNumber] = useState(1);
  const [history, setHistory] = useState([]);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // ─── Animation état central ──────────────────────────────────
  const [animState, setAnimState] = useState('idle');
  const [revealValue, setRevealValue] = useState('');
  const [revealSuccess, setRevealSuccess] = useState(true);

  // ─── State rejouer ───────────────────────────────────────────
  const [restartRequested, setRestartRequested] = useState(false);

  // ─── Store ───────────────────────────────────────────────────
  const {
    role,
    playerWord,
    opponentWordLength,
    revealedLetters,
    myWordRevealedLetters,
    proposedLetters,
    opponentProposedLetters,
    winner,
    isMyTurn,
    addProposedLetter,
    addOpponentProposedLetter,
    revealLetters,
    revealMyWordLetters,
    switchTurn,
    setWinner,
    resetGame,
    resetGameForReplay,
  } = useGameStore();

  const myTurn = isMyTurn();

  // ─── Stats ───────────────────────────────────────────────────
  const myStats = useMemo(() => {
    const found = proposedLetters.filter((l) =>
      revealedLetters.some((r) => r.letter === l)
    ).length;
    const missed = proposedLetters.length - found;
    return { found, missed };
  }, [proposedLetters, revealedLetters]);

  const oppStats = useMemo(() => {
    const found = opponentProposedLetters.filter((l) =>
      myWordRevealedLetters.some((r) => r.letter === l)
    ).length;
    const missed = opponentProposedLetters.length - found;
    return { found, missed };
  }, [opponentProposedLetters, myWordRevealedLetters]);

  // ─── Trigger animation centrale ──────────────────────────────
  const triggerAnim = (state, value = '', success = true) => {
    setAnimState(state);
    setRevealValue(value);
    setRevealSuccess(success);
    // Retour à idle après 2.5s
    setTimeout(() => setAnimState('idle'), 2500);
  };

  // ─── Keyboard listeners ──────────────────────────────────────
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true)
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // ─── Bouton retour Android ───────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        Alert.alert(
          'Abandonner ?',
          'Si tu quittes, tu perdras la partie !',
          [
            { text: 'Rester', style: 'cancel' },
            {
              text: 'Quitter',
              style: 'destructive',
              onPress: () => {
                sendMessage(MESSAGE_TYPES.PLAYER_LEFT);
                resetGame();
                navigation.navigate('Home');
              },
            },
          ]
        );
        return true;
      };
      BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () =>
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [])
  );

  // ─── Handlers réseau ─────────────────────────────────────────
  useEffect(() => {
    setHandlers({
      onMessage: (message) => handleMessage(message),
      onDisconnection: () => {
        Alert.alert('Déconnecté', 'La connexion a été perdue.');
        resetGame();
        navigation.navigate('Home');
      },
    });
  }, [proposedLetters, revealedLetters, myWordRevealedLetters, opponentProposedLetters]);

  // ─── Victoire auto (toutes lettres révélées) ─────────────────
  useEffect(() => {
    if (opponentWordLength > 0 && !winner) {
      const revealedPos = new Set(revealedLetters.map((r) => r.position));
      const allPos = Array.from({ length: opponentWordLength }, (_, i) => i);
      if (allPos.every((pos) => revealedPos.has(pos))) {
        setWinner('player');
        sendMessage(MESSAGE_TYPES.GAME_OVER, { winner: 'opponent' });
      }
    }
  }, [revealedLetters, opponentWordLength, winner]);

  // ─── Ajout à l'historique ────────────────────────────────────
  const addHistory = (entry) => setHistory((h) => [entry, ...h]);

  // ─── Gestion des messages réseau ─────────────────────────────
  const handleMessage = (message) => {
    switch (message.type) {

      case MESSAGE_TYPES.LETTER_PROPOSED: {
        const { letter } = message.payload;
        addOpponentProposedLetter(letter);
        const positions = findLetterPositions(playerWord, letter);
        const found = positions.length > 0;
        if (found) revealMyWordLetters(letter, positions);
        sendMessage(MESSAGE_TYPES.LETTER_RESULT, { letter, positions, found });
        addHistory({ author: 'opponent', type: 'letter', value: letter, success: found });
        // Animation reveal chez moi (je vois ce que l'adversaire propose)
        triggerAnim('reveal', letter, found);
        setTurnNumber((t) => t + 1);
        switchTurn();
        break;
      }

      case MESSAGE_TYPES.LETTER_RESULT: {
        const { letter, positions, found } = message.payload;
        addProposedLetter(letter);
        if (found && positions.length > 0) revealLetters(letter, positions);
        addHistory({ author: 'me', type: 'letter', value: letter, success: found });
        // Animation feedback pour moi
        triggerAnim(found ? 'success' : 'error', letter, found);
        break;
      }

      case MESSAGE_TYPES.WORD_PROPOSED: {
        const { word } = message.payload;
        const isCorrect = isWordMatch(playerWord, word);
        sendMessage(MESSAGE_TYPES.WORD_RESULT, { word, correct: isCorrect });
        addHistory({ author: 'opponent', type: 'word', value: word, success: isCorrect });
        triggerAnim('reveal', word, isCorrect);
        if (isCorrect) {
          setWinner('opponent');
          sendMessage(MESSAGE_TYPES.GAME_OVER, { winner: 'player' });
        } else {
          setTurnNumber((t) => t + 1);
          switchTurn();
        }
        break;
      }

      case MESSAGE_TYPES.WORD_RESULT: {
        const { word, correct } = message.payload;
        addHistory({ author: 'me', type: 'word', value: word || input, success: correct });
        triggerAnim(correct ? 'success' : 'error', word || input, correct);
        if (correct) {
          setWinner('player');
          sendMessage(MESSAGE_TYPES.GAME_OVER, { winner: 'opponent' });
        } else {
          Alert.alert(
            'Mauvaise réponse !',
            "Ce n'est pas le bon mot. Tu passes ton tour."
          );
        }
        break;
      }

      case MESSAGE_TYPES.GAME_OVER: {
        setWinner(message.payload.winner);
        break;
      }

      case MESSAGE_TYPES.PLAYER_LEFT: {
        Alert.alert('Victoire !', "L'adversaire a abandonné.");
        setWinner('player');
        break;
      }

      // ─── Rejouer ───────────────────────────────────────────
      case MESSAGE_TYPES.RESTART_REQUEST: {
        Alert.alert(
          'Rejouer ?',
          'Ton adversaire veut rejouer. Tu acceptes ?',
          [
            {
              text: 'Refuser',
              style: 'cancel',
              onPress: () => {
                sendMessage(MESSAGE_TYPES.RESTART_DECLINED);
              },
            },
            {
              text: 'Accepter',
              style: 'default',
              onPress: () => {
                sendMessage(MESSAGE_TYPES.RESTART_ACCEPTED);
                resetGameForReplay();
                navigation.navigate('ChooseWord');
              },
            },
          ]
        );
        break;
      }

      case MESSAGE_TYPES.RESTART_ACCEPTED: {
        resetGameForReplay();
        navigation.navigate('ChooseWord');
        break;
      }

      case MESSAGE_TYPES.RESTART_DECLINED: {
        Alert.alert(
          'Refus',
          "L'adversaire ne veut pas rejouer."
        );
        resetGame();
        navigation.navigate('GameSelection');
        break;
      }

      default:
        break;
    }
  };

  // ─── Proposition (lettre ou mot) ─────────────────────────────
  const handlePropose = () => {
    const normalized = normalizeWord(input);
    if (!normalized) {
      Alert.alert('Erreur', 'Entre quelque chose !');
      return;
    }

    if (isWordMode) {
      sendMessage(MESSAGE_TYPES.WORD_PROPOSED, { word: normalized });
      setTurnNumber((t) => t + 1);
      switchTurn();
    } else {
      const letter = normalized.charAt(0);
      if (proposedLetters.includes(letter)) {
        Alert.alert('Déjà proposée', 'Tu as déjà proposé cette lettre !');
        setInput('');
        return;
      }
      sendMessage(MESSAGE_TYPES.LETTER_PROPOSED, { letter });
      setTurnNumber((t) => t + 1);
      switchTurn();
    }
    setInput('');
  };

  // ─── Rejouer ─────────────────────────────────────────────────
  const handleRequestReplay = () => {
    setRestartRequested(true);
    sendMessage(MESSAGE_TYPES.RESTART_REQUEST);
  };

  const handleGoHome = () => {
    resetGame();
    navigation.navigate('GameSelection');
  };

  // ════════════════════════════════════════════════════════════
  // ÉCRAN DE FIN
  // ════════════════════════════════════════════════════════════
  if (winner) {
    const iWon = winner === 'player';

    return (
      <View style={styles.endContainer}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

        {/* Confettis si victoire */}
        {iWon && <Confetti active />}

        {/* Fond dégradé subtil */}
        <LinearGradient
          colors={
            iWon
              ? [colors.secondary + '18', colors.background, colors.background]
              : [colors.danger + '12', colors.background, colors.background]
          }
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.5 }}
        />

        <ScrollView
          contentContainerStyle={styles.endScroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Icône résultat */}
          <View style={styles.endIconWrap}>
            <LinearGradient
              colors={
                iWon
                  ? [colors.secondary, colors.secondaryDark]
                  : [colors.danger, '#C53030']
              }
              style={styles.endIconCircle}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons
                name={iWon ? 'trophy' : 'sad'}
                size={64}
                color={colors.white}
              />
            </LinearGradient>
          </View>

          {/* Titre */}
          <Text
            style={[
              styles.endTitle,
              { color: iWon ? colors.secondary : colors.danger },
            ]}
          >
            {iWon ? 'Victoire !' : 'Défaite'}
          </Text>
          <Text style={styles.endSubtitle}>
            {iWon
              ? 'Bravo, tu es un maître des mots !'
              : "Pas de chance, l'adversaire a été plus rapide."}
          </Text>

          {/* Card mot secret */}
          <View style={styles.wordRevealCard}>
            <Text style={styles.wordRevealLabel}>LE MOT SECRET ÉTAIT</Text>
            <Text style={styles.wordRevealValue}>{playerWord}</Text>
            <Text style={styles.wordRevealSub}>
              {playerWord.length} lettres
            </Text>
          </View>

          {/* Boutons */}
          <View style={styles.endButtons}>
            {/* Rejouer */}
            <TouchableOpacity
              style={[
                styles.endBtn,
                restartRequested && styles.endBtnDisabled,
              ]}
              onPress={handleRequestReplay}
              disabled={restartRequested}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={
                  restartRequested
                    ? [colors.gray.light, colors.gray.medium]
                    : [colors.primary, colors.primaryDark]
                }
                style={styles.endBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons
                  name={restartRequested ? 'hourglass' : 'refresh'}
                  size={20}
                  color={restartRequested ? colors.text.tertiary : colors.white}
                />
                <Text
                  style={[
                    styles.endBtnText,
                    restartRequested && { color: colors.text.tertiary },
                  ]}
                >
                  {restartRequested
                    ? 'En attente...'
                    : 'Rejouer'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Retour aux jeux */}
            <TouchableOpacity
              style={styles.endBtnOutline}
              onPress={handleGoHome}
              activeOpacity={0.8}
            >
              <Ionicons
                name="grid"
                size={18}
                color={colors.text.secondary}
              />
              <Text style={styles.endBtnOutlineText}>
                Retour aux jeux
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ════════════════════════════════════════════════════════════
  // ÉCRAN DE JEU PRINCIPAL
  // ════════════════════════════════════════════════════════════

  // Construction affichage "mon mot vu par l'adversaire"
  const myWordProgress = playerWord
    .split('')
    .map((letter, idx) => {
      const revealed = myWordRevealedLetters.find((r) => r.position === idx);
      return revealed ? letter : '.';
    })
    .join('');

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* ─── Scrollable content ─── */}
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          keyboardVisible && styles.scrollKeyboard,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* TopBar */}
        <TopBar title="DUEL DE MOTS" icon="flash" style={styles.topBar} />

        {/* DuelHeader */}
        <DuelHeader
          myTurn={myTurn}
          turnNumber={turnNumber}
          animationState={animState}
          revealValue={revealValue}
          revealSuccess={revealSuccess}
        />

        {/* Stats bar */}
        <View style={styles.statsBar}>
          {/* Mes stats */}
          <View style={styles.statsSide}>
            <Ionicons name="person" size={13} color={colors.primary} />
            <Text style={[styles.statNum, { color: colors.secondary }]}>
              {myStats.found}
              <Text style={styles.statIcon}>✓</Text>
            </Text>
            <Text style={[styles.statNum, { color: colors.danger }]}>
              {myStats.missed}
              <Text style={styles.statIcon}>✗</Text>
            </Text>
          </View>

          <Text style={styles.vsText}>VS</Text>

          {/* Stats adversaire */}
          <View style={[styles.statsSide, { justifyContent: 'flex-end' }]}>
            <Text style={[styles.statNum, { color: colors.danger }]}>
              {oppStats.missed}
              <Text style={styles.statIcon}>✗</Text>
            </Text>
            <Text style={[styles.statNum, { color: colors.secondary }]}>
              {oppStats.found}
              <Text style={styles.statIcon}>✓</Text>
            </Text>
            <Ionicons name="person-outline" size={13} color={colors.secondary} />
          </View>
        </View>

        {/* ─── Card principale ─── */}
        <View style={styles.mainCard}>
          {/* Section : Mon mot à deviner */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Ionicons name="search" size={13} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>
                MON MOT À DEVINER
              </Text>
            </View>

            <WordDisplay
              wordLength={opponentWordLength}
              revealedLetters={revealedLetters}
              accentColor={colors.secondary}
            />

            <Text style={styles.counter}>
              {revealedLetters
                .filter(
                  (r, i, arr) =>
                    arr.findIndex((x) => x.position === r.position) === i
                )
                .length}{' '}
              / {opponentWordLength} lettres
            </Text>
          </View>

          {/* Séparateur pointillé */}
          <View style={styles.dashedSep} />

          {/* Section : Progression adversaire sur mon mot */}
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Ionicons name="eye" size={13} color={colors.text.tertiary} />
              <Text style={[styles.sectionTitle, { color: colors.text.tertiary }]}>
                SON MOT · VOTRE PROGRESSION
              </Text>
            </View>

            <Text style={styles.monoProgress}>{myWordProgress}</Text>

            <Text style={styles.counter}>
              {myWordRevealedLetters.filter(
                (r, i, arr) =>
                  arr.findIndex((x) => x.position === r.position) === i
              ).length}{' '}
              / {playerWord.length}
            </Text>
          </View>
        </View>

        {/* Historique (caché si clavier visible) */}
        {!keyboardVisible && (
          <ProposedLetters history={history} />
        )}

        {/* Espace bas pour la bottom bar */}
        <View style={{ height: 160 }} />
      </ScrollView>

      {/* ─── Bottom bar fixe ─── */}
      <View style={styles.bottomBar}>
        <GameInput
          value={input}
          onChangeText={(text) => {
            const normalized = text
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .toUpperCase()
              .replace(/[^A-Z]/g, '');
            setInput(isWordMode ? normalized : normalized.charAt(0));
          }}
          onSubmit={handlePropose}
          isWordMode={isWordMode}
          onToggleMode={(val) => {
            setIsWordMode(val);
            setInput('');
          }}
          disabled={!myTurn}
          secretWord={playerWord}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingTop: 52,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  scrollKeyboard: {
    paddingBottom: spacing.sm,
  },

  topBar: {
    marginBottom: spacing.xs,
  },

  // ─── Stats bar ──────────────────────────────────────
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  statsSide: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statNum: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.extrabold,
  },
  statIcon: {
    fontSize: typography.sizes.sm,
  },
  vsText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.extrabold,
    color: colors.text.tertiary,
    letterSpacing: 1.5,
    marginHorizontal: spacing.md,
  },

  // ─── Main card ──────────────────────────────────────
  mainCard: {
    backgroundColor: colors.primary + '06',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.primary + '20',
    padding: spacing.lg,
    gap: spacing.md,
  },
  section: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 1.8,
  },
  counter: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  dashedSep: {
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primary + '25',
    marginHorizontal: spacing.sm,
  },
  monoProgress: {
    fontSize: 22,
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    letterSpacing: 5,
    fontVariant: ['tabular-nums'],
    paddingVertical: spacing.sm,
  },

  // ─── Bottom bar ─────────────────────────────────────
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: Platform.OS === 'ios' ? 30 : spacing.lg,
  },

  // ════════════════════════════════════════════════════
  // ÉCRAN DE FIN
  // ════════════════════════════════════════════════════
  endContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  endScroll: {
    flexGrow: 1,
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  endIconWrap: {
    marginBottom: spacing.sm,
  },
  endIconCircle: {
    width: 130,
    height: 130,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endTitle: {
    fontSize: typography.sizes.hero,
    fontWeight: typography.weights.extrabold,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  endSubtitle: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },

  // Card mot secret
  wordRevealCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.xs,
  },
  wordRevealLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
    letterSpacing: 2,
  },
  wordRevealValue: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    letterSpacing: 4,
  },
  wordRevealSub: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
  },

  // Boutons fin
  endButtons: {
    width: '100%',
    gap: spacing.md,
  },
  endBtn: {
    width: '100%',
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  endBtnDisabled: {
    opacity: 0.7,
  },
  endBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  endBtnText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.white,
  },
  endBtnOutline: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.full,
    borderWidth: 1.5,
    borderColor: colors.border.medium,
    backgroundColor: colors.surface,
  },
  endBtnOutlineText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.text.secondary,
  },
});
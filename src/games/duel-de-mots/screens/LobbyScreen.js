import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  StatusBar,
} from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import Button from '../../../shared/components/Button';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';
import useGameStore from '../store/gameStore';
import { startAsGuest, setHandlers, sendMessage } from '../utils/networkService';
import { MESSAGE_TYPES } from '../utils/messageTypes';

export default function LobbyScreen({ navigation, route }) {
  const isGuest = route.params?.isGuest || false;
  const { role, hostIpAddress, setRole, setConnected, isConnected } = useGameStore();

  const [guestIp, setGuestIp] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [waitingForGuest, setWaitingForGuest] = useState(!isGuest);

  useEffect(() => {
    setHandlers({
      onConnection: () => {
        setConnected(true);
        setWaitingForGuest(false);
        if (!isGuest) {
          sendMessage(MESSAGE_TYPES.PLAYER_JOINED);
        }
      },
      onDisconnection: () => {
        setConnected(false);
        Alert.alert('Déconnecté', 'La connexion a été perdue.');
        navigation.goBack();
      },
      onMessage: (message) => {
        handleMessage(message);
      },
    });
  }, [isGuest]);

  const handleMessage = (message) => {
    console.log('📩 Message reçu dans Lobby:', message);

    switch (message.type) {
      case MESSAGE_TYPES.PLAYER_JOINED:
        setConnected(true);
        setWaitingForGuest(false);
        break;

      case MESSAGE_TYPES.GAME_START:
        navigation.navigate('ChooseWord');
        break;

      default:
        break;
    }
  };

  const handleGuestConnect = async () => {
    if (!guestIp.trim()) {
      Alert.alert('Erreur', "Entre l'adresse IP de l'hôte");
      return;
    }
    setConnecting(true);
    try {
      setRole('guest');
      await startAsGuest(guestIp.trim());
      setConnected(true);
    } catch (error) {
      Alert.alert('Erreur', "Impossible de se connecter. Vérifie l'IP et le réseau.");
      console.error(error);
    } finally {
      setConnecting(false);
    }
  };

  const handleStartGame = () => {
    sendMessage(MESSAGE_TYPES.GAME_START);
    navigation.navigate('ChooseWord');
  };

  // ===== HEADER COMMUN =====
  const renderHeader = (label, iconName, iconColor) => (
    <View style={styles.headerWrap}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-back" size={24} color={colors.text.primary} />
      </TouchableOpacity>
      <View style={[styles.roleBadge, { backgroundColor: iconColor + '18' }]}>
        <Ionicons name={iconName} size={16} color={iconColor} />
        <Text style={[styles.roleBadgeText, { color: iconColor }]}>{label}</Text>
      </View>
    </View>
  );

  // ===== VUE HÔTE =====
  if (!isGuest) {
    return (
      <ScreenWrapper padding={0}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

        {renderHeader("Hôte", "wifi", colors.primary)}

        <View style={styles.content}>
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Partage ton code</Text>
            <Text style={styles.subtitle}>
              Ton adversaire doit entrer cette adresse pour te rejoindre
            </Text>
          </View>

          {/* Card IP */}
          <View style={styles.ipCard}>
            <View style={styles.ipIconCircle}>
              <Ionicons name="qr-code" size={28} color={colors.primary} />
            </View>
            <Text style={styles.ipLabel}>CODE DE CONNEXION</Text>
            <Text style={styles.ipValue}>{hostIpAddress || '...'}</Text>

            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isConnected
                    ? colors.secondary + '18'
                    : colors.warning + '18',
                },
              ]}
            >
              {!isConnected && (
                <ActivityIndicator size="small" color={colors.warning} />
              )}
              {isConnected && (
                <Ionicons name="checkmark-circle" size={18} color={colors.secondary} />
              )}
              <Text
                style={[
                  styles.statusText,
                  { color: isConnected ? colors.secondary : colors.warning },
                ]}
              >
                {isConnected ? 'Adversaire connecté !' : "En attente de l'adversaire..."}
              </Text>
            </View>
          </View>

          {/* Action */}
          {isConnected && (
            <Button
              title="Démarrer la partie"
              onPress={handleStartGame}
              icon="rocket"
              size="large"
              fullWidth
              style={styles.actionButton}
            />
          )}
        </View>
      </ScreenWrapper>
    );
  }

  // ===== VUE INVITÉ =====
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {renderHeader("Invité", "enter", colors.secondary)}

      <View style={styles.content}>
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Rejoins ton ami</Text>
          <Text style={styles.subtitle}>
            Entre l'adresse IP que l'hôte t'a partagée
          </Text>
        </View>

        {!isConnected ? (
          <>
            <View style={styles.inputCard}>
              <View style={styles.inputIcon}>
                <Ionicons name="wifi" size={22} color={colors.secondary} />
              </View>
              <TextInput
                style={styles.ipInput}
                placeholder="192.168.1.42"
                placeholderTextColor={colors.text.tertiary}
                value={guestIp}
                onChangeText={setGuestIp}
                keyboardType="numeric"
                autoCorrect={false}
              />
            </View>

            <Button
              title="Se connecter"
              onPress={handleGuestConnect}
              icon="arrow-forward"
              iconPosition="right"
              variant="secondary"
              size="large"
              loading={connecting}
              fullWidth
              style={styles.actionButton}
            />
          </>
        ) : (
          <View style={styles.ipCard}>
            <View style={[styles.ipIconCircle, { backgroundColor: colors.secondary + '18' }]}>
              <Ionicons name="checkmark-circle" size={28} color={colors.secondary} />
            </View>
            <Text style={styles.ipLabel}>CONNECTÉ À</Text>
            <Text style={[styles.ipValue, { color: colors.secondary }]}>{guestIp}</Text>

            <View style={[styles.statusBadge, { backgroundColor: colors.warning + '18' }]}>
              <ActivityIndicator size="small" color={colors.warning} />
              <Text style={[styles.statusText, { color: colors.warning }]}>
                En attente du démarrage...
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  roleBadgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },

  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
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

  // Card IP
  ipCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
    marginBottom: spacing.xl,
  },
  ipIconCircle: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary + '18',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  ipLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
    letterSpacing: 2,
    marginBottom: spacing.sm,
  },
  ipValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    letterSpacing: 1,
    marginBottom: spacing.lg,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
  },
  statusText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },

  // Input
  inputCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    padding: spacing.sm,
    paddingLeft: spacing.md,
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  inputIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary + '18',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  ipInput: {
    flex: 1,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    letterSpacing: 1,
    paddingVertical: spacing.md,
  },

  actionButton: {
    marginTop: spacing.md,
  },
});
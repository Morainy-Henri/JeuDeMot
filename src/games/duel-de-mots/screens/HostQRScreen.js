import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  StatusBar,
  ActivityIndicator,
  Platform,
  Linking,
} from 'react-native';
import { useState, useCallback, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import PageHeader from '../../../shared/components/PageHeader';
import Button from '../../../shared/components/Button';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';
import useGameStore from '../store/gameStore';
import { startAsHost, setHandlers, sendMessage } from '../utils/networkService';
import { MESSAGE_TYPES } from '../utils/messageTypes';
import { encodeQrPayload, guessHotspotGatewayIp } from '../utils/qrPayload';

/**
 * HostQRScreen — Génère un QR code permettant à l'adversaire de rejoindre
 * la partie SANS aucun Wi-Fi/box/données mobiles existant.
 *
 * Fonctionnement :
 * 1. L'hôte active le partage de connexion (hotspot personnel) de son
 *    téléphone — une fonctionnalité 100% native qui NE nécessite PAS
 *    d'accès internet.
 * 2. L'hôte indique le nom (SSID) et le mot de passe de ce hotspot
 *    (ceux qu'il a définis/vus en l'activant).
 * 3. L'app démarre le serveur de jeu et encode SSID + mot de passe + IP
 *    dans un QR code.
 * 4. L'adversaire scanne ce QR code : son téléphone rejoint automatiquement
 *    le hotspot puis se connecte à la partie, sans rien taper.
 */
export default function HostQRScreen({ navigation }) {
  const [step, setStep] = useState('instructions'); // 'instructions' | 'form' | 'advanced' | 'sharing'
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [manualIp, setManualIp] = useState('');
  const [starting, setStarting] = useState(false);
  const [connectedGuest, setConnectedGuest] = useState(false);

  const { setRole, setHostIpAddress, setHostPort, setHotspotCredentials, setConnected } =
    useGameStore();

  const openHotspotSettings = () => {
    if (Platform.OS === 'android') {
      Linking.sendIntent('android.settings.WIRELESS_SETTINGS').catch(() =>
        Linking.openSettings()
      );
    } else {
      // URL privée non garantie par Apple : simple best-effort, on retombe
      // sur les réglages généraux si indisponible.
      Linking.openURL('App-Prefs:root=INTERNET_TETHERING').catch(() =>
        Linking.openSettings()
      );
    }
  };

  const handleGenerate = async () => {
    if (!ssid.trim()) {
      Alert.alert('Erreur', 'Indique le nom (SSID) de ton hotspot.');
      return;
    }
    setStarting(true);
    try {
      const gatewayIp = manualIp.trim() || guessHotspotGatewayIp(Platform.OS);
      const port = 8080;

      setRole('host');
      // On démarre le serveur : sur le hotspot, l'IP de l'hôte est
      // presque toujours l'IP de la passerelle (gatewayIp).
      await startAsHost(port);

      setHostIpAddress(gatewayIp);
      setHostPort(port);
      setHotspotCredentials(ssid.trim(), password);

      setStep('sharing');
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', "Impossible de démarrer le serveur de partie.");
    } finally {
      setStarting(false);
    }
  };

  const listenForGuest = useCallback(() => {
    setHandlers({
      onConnection: () => {
        setConnected(true);
        setConnectedGuest(true);
        sendMessage(MESSAGE_TYPES.PLAYER_JOINED);
      },
      onDisconnection: () => {
        setConnected(false);
        setConnectedGuest(false);
        Alert.alert('Déconnecté', "L'adversaire a été déconnecté.");
      },
    });
  }, []);

  // Écoute la connexion de l'invité dès qu'on atteint l'étape de partage.
  useEffect(() => {
    if (step === 'sharing') {
      listenForGuest();
    }
  }, [step, listenForGuest]);

  const gatewayIp = manualIp.trim() || guessHotspotGatewayIp(Platform.OS);
  const qrValue = encodeQrPayload({
    ssid: ssid.trim(),
    password,
    ip: gatewayIp,
    port: 8080,
  });

  const handleStartGame = () => {
    sendMessage(MESSAGE_TYPES.GAME_START);
    navigation.reset({ index: 0, routes: [{ name: 'ChooseWord' }] });
  };

  // ═══════════════════ Étape 1 : instructions ═══════════════════
  if (step === 'instructions') {
    return (
      <ScreenWrapper padding={0}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <PageHeader
          breadcrumb={['Accueil', 'Mini-jeux', 'Duel de Mots', 'Créer une partie']}
          onBack={() => navigation.goBack()}
        />

        <View style={styles.content}>
          <View style={styles.iconCircle}>
            <Ionicons name="wifi" size={40} color={colors.white} />
          </View>
          <Text style={styles.title}>Crée un point d'accès direct</Text>
          <Text style={styles.subtitle}>
            Pas besoin de box internet, de Wi-Fi d'école ni de données mobiles :
            active simplement le partage de connexion (hotspot personnel) de ton
            téléphone. C'est gratuit et fonctionne partout.
          </Text>

          <View style={styles.stepsCard}>
            <Step number="1" text="Ouvre les réglages de partage de connexion" />
            <Step number="2" text="Active le hotspot personnel / point d'accès Wi-Fi" />
            <Step number="3" text="Note son nom (SSID) et son mot de passe" />
          </View>

          <Button
            title="Ouvrir les réglages"
            icon="settings"
            variant="secondary"
            size="large"
            fullWidth
            onPress={openHotspotSettings}
          />

          <TouchableOpacity onPress={() => setStep('form')} style={styles.nextLink}>
            <Text style={styles.nextLinkText}>J'ai activé mon hotspot, continuer</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </ScreenWrapper>
    );
  }

  // ═══════════════════ Étape 2 : saisie SSID / mot de passe ═══════════════════
  if (step === 'form') {
    return (
      <ScreenWrapper padding={0}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <PageHeader
          breadcrumb={['Accueil', 'Duel de Mots', 'Créer une partie', 'Hotspot']}
          onBack={() => setStep('instructions')}
        />

        <View style={styles.content}>
          <Text style={styles.title}>Infos de ton hotspot</Text>
          <Text style={styles.subtitle}>
            Renseigne exactement le nom et le mot de passe que tu as vus dans les réglages.
          </Text>

          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>NOM DU RÉSEAU (SSID)</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: iPhone de Jean"
              placeholderTextColor={colors.text.tertiary}
              value={ssid}
              onChangeText={setSsid}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>MOT DE PASSE</Text>
            <TextInput
              style={styles.input}
              placeholder="Mot de passe du hotspot"
              placeholderTextColor={colors.text.tertiary}
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
            />
          </View>

          <TouchableOpacity onPress={() => setStep('advanced')} style={styles.advancedLink}>
            <Ionicons name="options-outline" size={14} color={colors.text.tertiary} />
            <Text style={styles.advancedLinkText}>Réglage avancé (IP de l'hôte)</Text>
          </TouchableOpacity>

          <Button
            title="Générer le QR code"
            icon="qr-code"
            size="large"
            fullWidth
            loading={starting}
            disabled={starting}
            onPress={handleGenerate}
            style={{ marginTop: spacing.lg }}
          />
        </View>
      </ScreenWrapper>
    );
  }

  // ═══════════════════ Étape 2b : réglage avancé IP ═══════════════════
  if (step === 'advanced') {
    return (
      <ScreenWrapper padding={0}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <PageHeader
          breadcrumb={['Accueil', 'Duel de Mots', 'Créer une partie', 'IP de l\u2019hôte']}
          onBack={() => setStep('form')}
        />
        <View style={styles.content}>
          <Text style={styles.title}>Adresse IP de l'hôte</Text>
          <Text style={styles.subtitle}>
            Par défaut on utilise {guessHotspotGatewayIp(Platform.OS)}, l'adresse
            standard d'un hotspot. Ne modifie que si la connexion échoue.
          </Text>
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>ADRESSE IP</Text>
            <TextInput
              style={styles.input}
              placeholder={guessHotspotGatewayIp(Platform.OS)}
              placeholderTextColor={colors.text.tertiary}
              value={manualIp}
              onChangeText={setManualIp}
              keyboardType="numeric"
              autoCorrect={false}
            />
          </View>
          <Button
            title="Valider"
            icon="checkmark"
            size="large"
            fullWidth
            onPress={() => setStep('form')}
          />
        </View>
      </ScreenWrapper>
    );
  }

  // ═══════════════════ Étape 3 : partage du QR code ═══════════════════
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <PageHeader
        breadcrumb={['Accueil', 'Duel de Mots', 'Créer une partie', 'QR code']}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.title}>Fais scanner ce code</Text>
        <Text style={styles.subtitle}>
          Ton adversaire n'a qu'à ouvrir "Rejoindre un ami" puis scanner ce QR code.
        </Text>

        <View style={styles.qrCard}>
          <QRCode value={qrValue} size={220} backgroundColor={colors.white} color="#2B1A05" />
        </View>

        <View style={styles.infoRow}>
          <Ionicons name="wifi" size={16} color={colors.primary} />
          <Text style={styles.infoText}>{ssid}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: connectedGuest
                ? colors.secondary + '18'
                : colors.warning + '18',
            },
          ]}
        >
          {!connectedGuest && <ActivityIndicator size="small" color={colors.warning} />}
          {connectedGuest && (
            <Ionicons name="checkmark-circle" size={18} color={colors.secondary} />
          )}
          <Text
            style={[
              styles.statusText,
              { color: connectedGuest ? colors.secondary : colors.warning },
            ]}
          >
            {connectedGuest ? 'Adversaire connecté !' : "En attente de l'adversaire..."}
          </Text>
        </View>

        {connectedGuest && (
          <Button
            title="Démarrer la partie"
            icon="rocket"
            size="large"
            fullWidth
            onPress={handleStartGame}
            style={{ marginTop: spacing.lg }}
          />
        )}
      </View>
    </ScreenWrapper>
  );
}

function Step({ number, text }) {
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    ...shadows.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },

  stepsCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xxl,
    padding: spacing.lg,
    gap: spacing.md,
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary + '18',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
  },
  stepText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },

  nextLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xl,
    padding: spacing.sm,
  },
  nextLinkText: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
    fontSize: typography.sizes.sm,
  },

  inputCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  inputLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
    letterSpacing: 1.5,
    marginBottom: spacing.sm,
  },
  input: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    paddingVertical: spacing.xs,
  },

  advancedLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
    padding: spacing.sm,
  },
  advancedLinkText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    fontWeight: typography.weights.semibold,
  },

  qrCard: {
    backgroundColor: colors.white,
    padding: spacing.xl,
    borderRadius: borderRadius.xxl,
    marginBottom: spacing.lg,
    ...shadows.lg,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  infoText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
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
});

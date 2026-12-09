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
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import PageHeader from '../../../shared/components/PageHeader';
import Button from '../../../shared/components/Button';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';
import useGameStore from '../store/gameStore';
import { startAsHost, setHandlers, sendMessage } from '../utils/networkService';
import { MESSAGE_TYPES } from '../utils/messageTypes';
import { encodeQrPayload, guessHotspotGatewayIp } from '../utils/qrPayload';
import { detectHotspotCredentials } from '../utils/hotspotService';

/**
 * HostQRScreen — LE flux unique « Créer une partie » :
 *
 *   ① L'hôte active le partage de connexion (hotspot) de son téléphone
 *   ② Il note le nom (SSID) + mot de passe de ce réseau
 *   ③ Il appuie sur « Créer la partie » → un QR code s'affiche ;
 *      l'ami le scanne dans « Rejoindre » et rejoint automatiquement.
 *
 * L'IP du QR est la VRAIE IP lue sur le téléphone (plus la devinée !).
 */
export default function HostQRScreen({ navigation }) {
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [autoDetected, setAutoDetected] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [starting, setStarting] = useState(false);
  const [created, setCreated] = useState(false);
  const [gameIp, setGameIp] = useState('');
  const [connectedGuest, setConnectedGuest] = useState(false);

  const { setRole, setHostIpAddress, setHostPort, setHotspotCredentials, setConnected } =
    useGameStore();

  // ─── Remplissage AUTOMATIQUE du réseau ─────────────────────────
  // 1) lecture directe de la config du hotspot dans Android (SSID+mdp)
  // 2) SSID lu par le système (best effort)
  // 3) dernière utilisation mémorisée sur le téléphone
  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Valeurs mémorisées (au cas où)
      let savedSsid = '';
      let savedPwd = '';
      try {
        const saved = await AsyncStorage.getItem('@passion_hotspot');
        if (saved) {
          const data = JSON.parse(saved);
          savedSsid = data.ssid || '';
          savedPwd = data.password || '';
        }
      } catch (e) {
        // stockage indisponible : pas grave
      }
      if (!cancelled && (savedSsid || savedPwd)) {
        setSsid((s) => s || savedSsid);
        setPassword((p) => p || savedPwd);
      }

      // Détection automatique (la plus forte gagne)
      const detected = await detectHotspotCredentials();
      if (!cancelled && detected) {
        setSsid(detected.ssid || '');
        if (detected.password) setPassword(detected.password);
        setAutoDetected(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openHotspotSettings = () => {
    if (Platform.OS === 'android') {
      Linking.sendIntent('android.settings.WIRELESS_SETTINGS').catch(() =>
        Linking.openSettings()
      );
    } else {
      Linking.openURL('App-Prefs:root=INTERNET_TETHERING').catch(() =>
        Linking.openSettings()
      );
    }
  };

  // ─── Créer la partie : serveur + QR (une seule action) ────────
  const handleCreate = async () => {
    if (!ssid.trim()) {
      Alert.alert('Réseau manquant', 'Indique le nom (SSID) de ton partage de connexion.');
      return;
    }
    setStarting(true);
    try {
      const port = 8080;

      // 1) Démarre le serveur de jeu et récupère la VRAIE IP du téléphone
      const detectedIp = await startAsHost(port);

      // 2) IP dans le QR : la VRAIE IP détectée automatiquement,
      //    sinon l'adresse passerelle standard en dernier recours.
      const finalIp =
        detectedIp && detectedIp !== '0.0.0.0'
          ? detectedIp
          : guessHotspotGatewayIp(Platform.OS);

      setGameIp(finalIp);
      setRole('host');
      setHostIpAddress(finalIp);
      setHostPort(port);
      setHotspotCredentials(ssid.trim(), password);

      // Mémorise pour la prochaine fois (plus jamais à recopier)
      try {
        await AsyncStorage.setItem(
          '@passion_hotspot',
          JSON.stringify({ ssid: ssid.trim(), password })
        );
      } catch (e) {
        // stockage indisponible : pas grave
      }

      // 3) Écoute la connexion de l'ami
      setHandlers({
        onConnection: () => {
          setConnected(true);
          setConnectedGuest(true);
          sendMessage(MESSAGE_TYPES.PLAYER_JOINED);
        },
        onDisconnection: () => {
          setConnected(false);
          setConnectedGuest(false);
        },
      });

      setCreated(true);
    } catch (e) {
      console.error(e);
      Alert.alert('Erreur', "Impossible de démarrer la partie. Réessaie.");
    } finally {
      setStarting(false);
    }
  };

  const handleStartGame = () => {
    sendMessage(MESSAGE_TYPES.GAME_START);
    navigation.reset({ index: 0, routes: [{ name: 'ChooseWord' }] });
  };

  const qrValue = encodeQrPayload({
    ssid: ssid.trim(),
    password,
    ip: gameIp,
    port: 8080,
  });

  // ═══════════════ PHASE 1 : créer (3 étapes claires) ═══════════
  if (!created) {
    return (
      <ScreenWrapper padding={0}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <PageHeader
          breadcrumb={['Accueil', 'Duel de Mots', 'Créer une partie']}
          onBack={() => navigation.goBack()}
        />

        <View style={styles.content}>
          <Text style={styles.title}>Créer une partie</Text>
          <Text style={styles.subtitle}>
            Pas besoin d'internet : les deux téléphones se parlent directement.
          </Text>

          {/* Les 3 étapes */}
          <View style={styles.stepsCard}>
            <Step
              number="1"
              text="Active le partage de connexion (hotspot) de ce téléphone"
              action={
                <TouchableOpacity style={styles.stepBtn} onPress={openHotspotSettings}>
                  <Ionicons name="settings-outline" size={13} color={colors.gold} />
                  <Text style={styles.stepBtnText}>Réglages</Text>
                </TouchableOpacity>
              }
            />
            <Step
              number="2"
              text="Le nom du réseau et son mot de passe sont détectés automatiquement"
            />
            <Step number="3" text="Appuie sur « Créer la partie » : ton ami scannera le QR" />
          </View>

          {/* Formulaire : AFFICHAGE AUTOMATIQUE (saisie en secours) */}
          {autoDetected && !editMode ? (
            <>
              <View style={styles.inputCard}>
                <Text style={styles.inputLabel}>NOM DU RÉSEAU (SSID)</Text>
                <View style={styles.displayRow}>
                  <Ionicons name="wifi" size={18} color={colors.gold} />
                  <Text style={styles.displayValue}>{ssid || '—'}</Text>
                </View>
              </View>

              <View style={styles.inputCard}>
                <Text style={styles.inputLabel}>MOT DE PASSE</Text>
                <View style={styles.displayRow}>
                  <Text style={styles.displayValue}>
                    {showPassword ? password || '—' : '•'.repeat(Math.max(8, password.length))}
                  </Text>
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowPassword((s) => !s)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={20}
                      color={colors.gold}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={styles.advancedToggle}
                onPress={() => setEditMode(true)}
              >
                <Ionicons name="create-outline" size={14} color={colors.text.tertiary} />
                <Text style={styles.advancedText}>Ces infos sont fausses ? Corriger</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.inputCard}>
                <Text style={styles.inputLabel}>NOM DU RÉSEAU (SSID)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ex : AndroidAP_1234"
                  placeholderTextColor={colors.text.tertiary}
                  value={ssid}
                  onChangeText={setSsid}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputCard}>
                <Text style={styles.inputLabel}>MOT DE PASSE</Text>
                <View style={styles.passwordRow}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Clique sur l'œil du partage de connexion pour le voir"
                    placeholderTextColor={colors.text.tertiary}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity
                    style={styles.eyeBtn}
                    onPress={() => setShowPassword((s) => !s)}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off' : 'eye'}
                      size={20}
                      color={colors.gold}
                    />
                  </TouchableOpacity>
                </View>
                <Text style={styles.advancedHint}>
                  Astuce : si tu te trompes, ton ami verra « Réseau introuvable » ou
                  « Mot de passe incorrect » — rien de cassé, corrige et recommence.
                </Text>
              </View>
            </>
          )}

          {/* IP : AFFICHAGE uniquement, détectée automatiquement */}
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>IP DU TÉLÉPHONE HÔTE</Text>
            <View style={styles.displayRow}>
              <Ionicons name="phone-portrait-outline" size={18} color={colors.gold} />
              <Text style={styles.displayValue}>
                {gameIp || guessHotspotGatewayIp(Platform.OS)}
              </Text>
            </View>
            <Text style={styles.advancedHint}>
              Détectée automatiquement à la création de la partie — rien à saisir.
            </Text>
          </View>

          <Button
            title="Créer la partie"
            icon="qr-code"
            size="large"
            fullWidth
            loading={starting}
            disabled={starting}
            onPress={handleCreate}
            style={{ marginTop: spacing.lg }}
          />
        </View>
      </ScreenWrapper>
    );
  }

  // ═══════════════ PHASE 2 : QR + attente de l'ami ═════════════
  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <PageHeader
        breadcrumb={['Accueil', 'Duel de Mots', 'QR de connexion']}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.title}>Fais scanner ce code</Text>
        <Text style={styles.subtitle}>
          Ton ami ouvre « Rejoindre une partie » et scanne ce QR : il rejoint
          automatiquement.
        </Text>

        <View style={styles.qrCard}>
          <QRCode value={qrValue} size={210} backgroundColor={colors.white} color="#2B1A05" />
        </View>

        {/* Infos réseau (utiles en cas de connexion manuelle) */}
        <View style={styles.netInfo}>
          <View style={styles.netRow}>
            <Ionicons name="wifi" size={15} color={colors.gold} />
            <Text style={styles.netText} numberOfLines={1}>
              {ssid.trim()}
            </Text>
          </View>
          <View style={styles.netRow}>
            <Ionicons name="globe-outline" size={15} color={colors.gold} />
            <Text style={styles.netText}>
              {gameIp}:8080
            </Text>
          </View>
        </View>

        {/* Statut */}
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
            title="Commencer la partie"
            icon="play"
            size="large"
            fullWidth
            onPress={handleStartGame}
            style={{ marginTop: spacing.lg }}
          />
        )}

        <TouchableOpacity
          style={styles.backToForm}
          onPress={() => {
            setCreated(false);
            setConnectedGuest(false);
            setConnected(false);
          }}
        >
          <Text style={styles.backToFormText}>Modifier les infos réseau</Text>
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}

// ─── Petits composants ─────────────────────────────────────────
function Step({ number, text, action }) {
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{number}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fonts.display,
    color: colors.text.primary,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
    color: colors.text.secondary,
    lineHeight: 19,
    marginTop: -spacing.xs,
  },

  stepsCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    padding: spacing.lg,
    gap: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(245,196,67,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,67,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 12,
    fontFamily: typography.fonts.sansBold,
    color: colors.gold,
  },
  stepText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
    color: colors.text.primary,
    lineHeight: 18,
  },
  stepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(245,196,67,0.12)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(245,196,67,0.35)',
  },
  stepBtnText: {
    fontSize: 11,
    fontFamily: typography.fonts.sansBold,
    color: colors.gold,
  },

  inputCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    padding: spacing.lg,
    gap: spacing.sm,
  },
  inputLabel: {
    fontSize: 10,
    fontFamily: typography.fonts.sansBold,
    color: colors.text.tertiary,
    letterSpacing: 1.6,
  },
  input: {
    backgroundColor: colors.night,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.medium,
    paddingHorizontal: spacing.lg,
    paddingVertical: Platform.OS === 'ios' ? spacing.md : spacing.sm,
    fontSize: typography.sizes.md,
    fontFamily: typography.fonts.sans,
    color: colors.text.primary,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  displayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(245,196,67,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,67,0.25)',
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  displayValue: {
    flex: 1,
    fontSize: typography.sizes.md,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.text.primary,
  },
  eyeBtn: {
    width: 46,
    height: 46,
    borderRadius: borderRadius.lg,
    backgroundColor: 'rgba(245,196,67,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245,196,67,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  advancedText: {
    fontSize: typography.sizes.xs,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.text.tertiary,
    textDecorationLine: 'underline',
  },
  advancedHint: {
    fontSize: 11,
    fontFamily: typography.fonts.sans,
    color: colors.text.tertiary,
    lineHeight: 15,
  },

  qrCard: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: spacing.lg,
    ...shadows.lg,
  },
  netInfo: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    padding: spacing.md,
    gap: spacing.sm,
  },
  netRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  netText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.text.primary,
    letterSpacing: 0.4,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
  },
  statusText: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sansBold,
  },
  backToForm: {
    alignSelf: 'center',
    padding: spacing.sm,
  },
  backToFormText: {
    fontSize: typography.sizes.xs,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.text.tertiary,
    textDecorationLine: 'underline',
  },
});

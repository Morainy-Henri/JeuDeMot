import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  Platform,
  Linking,
} from 'react-native';
import { useState, useRef, useCallback, useEffect } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import PageHeader from '../../../shared/components/PageHeader';
import Button from '../../../shared/components/Button';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';
import useGameStore from '../store/gameStore';
import { decodeQrPayload } from '../utils/qrPayload';
import { joinWifiNetwork, isWifiJoinSupported } from '../utils/wifiService';
import { startAsGuest } from '../utils/networkService';

/**
 * QRScanScreen — LE flux unique « Rejoindre une partie » :
 *
 *   ① Scanne le QR affiché par l'hôte (IP + réseau contenus dedans)
 *   ② Rejoins automatiquement le réseau de l'hôte (ou guidage pas à pas)
 *   ③ Connexion automatique à la partie → c'est parti !
 *
 * Chaque échec indique EXACTEMENT quoi faire.
 */
export default function QRScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  // phase : 'scan' | 'bad-qr' | 'joining' | 'manual-wifi' | 'connecting' | 'error'
  const [phase, setPhase] = useState('scan');
  const [errorMsg, setErrorMsg] = useState('');
  const [joinError, setJoinError] = useState('');
  const [payload, setPayload] = useState(null);
  const lockRef = useRef(false);

  const { setRole, setHostIpAddress, setHostPort, setHotspotCredentials, setConnected } =
    useGameStore();

  // 📷 Demande la permission caméra DÈS l'ouverture de l'écran
  // (sans ça, la prévisualisation reste noire sur Android)
  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permission?.granted]);

  // Réactive le scan quand on revient sur l'écran
  useFocusEffect(
    useCallback(() => {
      lockRef.current = false;
      setPhase('scan');
      setErrorMsg('');
      setJoinError('');
      setPayload(null);
    }, [])
  );

  const openWifiSettings = () => {
    if (Platform.OS === 'android') {
      Linking.sendIntent('android.settings.WIFI_SETTINGS').catch(() =>
        Linking.openSettings()
      );
    } else {
      Linking.openURL('App-Prefs:root=WIFI').catch(() => Linking.openSettings());
    }
  };

  // ─── Connexion TCP à l'hôte (étape finale) ────────────────────
  const connectToGame = async (data) => {
    setPhase('connecting');
    try {
      setRole('guest');
      await startAsGuest(data.ip, data.port);
      setConnected(true);
      navigation.replace('Lobby', { isGuest: true, skipManualEntry: true });
    } catch (e) {
      console.error('Erreur connexion partie:', e);
      setErrorMsg(e?.message || "Impossible de joindre l'hôte.");
      setPhase('error');
    }
  };

  // ─── Traduit les erreurs Wi-Fi en message utile ───────────────
  const explainWifiError = (e) => {
    const msg = `${e?.message || e || ''}`.toLowerCase();
    if (msg.includes('didnotfindnetwork') || msg.includes('not find')) {
      return "Réseau introuvable : le nom du réseau saisi par l'hôte semble incorrect.";
    }
    if (
      msg.includes('authentication') ||
      msg.includes('password') ||
      msg.includes('passphrase')
    ) {
      return 'Mot de passe incorrect : vérifie-le sur l\'écran de l\'hôte.';
    }
    if (msg.includes('timeout')) {
      return 'Délai dépassé : le réseau est peut-être hors de portée.';
    }
    if (msg.includes('locationpermission')) {
      return 'Permission de localisation refusée (exigée par Android pour le Wi-Fi).';
    }
    if (msg.includes('locationservices')) {
      return 'La localisation est désactivée : active-la dans les réglages.';
    }
    if (msg.includes('userdenied')) {
      return 'Tu as refusé la connexion au réseau.';
    }
    return null;
  };

  // ─── Rejoindre le Wi-Fi puis la partie ────────────────────────
  const joinThenConnect = async (data) => {
    setPhase('joining');
    setJoinError('');
    try {
      if (data.ssid && isWifiJoinSupported()) {
        await joinWifiNetwork(data.ssid, data.password);
      } else if (data.ssid && !isWifiJoinSupported()) {
        // Pas d'auto-join sur cette plateforme : guidage manuel
        setPayload(data);
        setPhase('manual-wifi');
        return;
      }
      await connectToGame(data);
    } catch (e) {
      console.warn('Join Wi-Fi échoué:', e?.message);
      // L'auto-join a échoué : on guide l'utilisateur pas à pas,
      // avec la raison exacte quand on la connaît.
      setJoinError(explainWifiError(e) || '');
      setPayload(data);
      setPhase('manual-wifi');
    }
  };

  // ─── QR scanné ────────────────────────────────────────────────
  const handleBarcodeScanned = async ({ data }) => {
    if (lockRef.current) return;
    lockRef.current = true;

    const decoded = decodeQrPayload(data);
    if (!decoded) {
      setErrorMsg(
        "Ce QR code n'est pas un code de connexion de Passion. Demande à ton ami de régénérer le QR depuis « Créer une partie »."
      );
      setPhase('bad-qr');
      lockRef.current = false;
      return;
    }

    setPayload(decoded);
    setHotspotCredentials(decoded.ssid || '', decoded.password || '');
    setHostIpAddress(decoded.ip);
    setHostPort(decoded.port);

    // QR Wi-Fi standard (sans IP de jeu) → connexion manuelle guidée
    if (!decoded.ip) {
      setErrorMsg(
        "Ce QR contient le réseau Wi-Fi mais pas l'adresse de la partie. Utilise « Créer une partie » sur le téléphone de l'ami, ou connecte-toi manuellement."
      );
      setPhase('manual-wifi');
      lockRef.current = false;
      return;
    }

    await joinThenConnect(decoded);
    lockRef.current = false;
  };

  // ═══════════ Écran caméra (scan) ═══════════
  if (phase === 'scan' || phase === 'bad-qr') {
    const camReady = !!permission?.granted;
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        {camReady ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={phase === 'scan' ? handleBarcodeScanned : undefined}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.cameraOff]}>
            {!permission ? (
              <ActivityIndicator size="large" color={colors.gold} />
            ) : (
              <View style={styles.permissionCard}>
                <Ionicons name="camera" size={38} color={colors.gold} />
                <Text style={styles.permissionTitle}>Autorise la caméra</Text>
                <Text style={styles.permissionText}>
                  Elle sert uniquement à scanner le QR code affiché sur le téléphone
                  de ton ami pour rejoindre la partie.
                </Text>
                {permission.canAskAgain !== false ? (
                  <Button
                    title="Autoriser la caméra"
                    icon="camera"
                    onPress={() => requestPermission()}
                    variant="primary"
                    size="md"
                    style={{ marginTop: spacing.md, alignSelf: 'stretch' }}
                  />
                ) : (
                  <Button
                    title="Ouvrir les réglages"
                    icon="settings"
                    onPress={() => Linking.openSettings()}
                    variant="primary"
                    size="md"
                    style={{ marginTop: spacing.md, alignSelf: 'stretch' }}
                  />
                )}
              </View>
            )}
          </View>
        )}

        {camReady && (
          <View style={styles.overlay}>
            <PageHeader
              breadcrumb={['Accueil', 'Duel de Mots', 'Scanner']}
              onBack={() => navigation.goBack()}
              dark
            />

            <View style={styles.frameWrap}>
              <View style={styles.frame}>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
              </View>
              <Text style={styles.instruction}>
                {phase === 'bad-qr'
                  ? 'Réessaie avec le QR affiché sur le téléphone de ton ami'
                  : 'Vise le QR code affiché sur le téléphone de ton ami'}
              </Text>

              {phase === 'bad-qr' && (
                <View style={[styles.statusCard, styles.errorCard]}>
                  <Ionicons name="warning" size={20} color={colors.danger} />
                  <Text style={[styles.statusText, { color: colors.danger }]}>{errorMsg}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {!camReady && (
          <View style={styles.overlay} pointerEvents="box-none">
            <PageHeader
              breadcrumb={['Accueil', 'Duel de Mots', 'Scanner']}
              onBack={() => navigation.goBack()}
              dark
            />
          </View>
        )}
      </View>
    );
  }

  // ═══════════ Étapes de connexion (avec instructions) ═══════════
  const isJoining = phase === 'joining';
  const isConnecting = phase === 'connecting';
  const isManual = phase === 'manual-wifi';
  const isError = phase === 'error';

  return (
    <ScreenWrapper padding={0}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <PageHeader
        breadcrumb={['Accueil', 'Duel de Mots', 'Connexion']}
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.title}>Connexion à la partie</Text>

        {/* Étapes visuelles */}
        <View style={styles.stepsCard}>
          <StepRow done label="QR code lu" detail={payload?.ssid || ''} />
          <StepRow
            active={isJoining || isManual}
            done={isConnecting}
            label="Rejoindre le réseau de l'ami"
            detail={payload?.ssid || ''}
          />
          <StepRow
            active={isConnecting}
            done={false}
            label="Se connecter à la partie"
            detail={payload?.ip ? `${payload.ip}:${payload.port}` : ''}
          />
        </View>

        {(isJoining || isConnecting) && (
          <View style={styles.waitingBox}>
            <ActivityIndicator color={colors.gold} />
            <Text style={styles.waitingText}>
              {isJoining
                ? 'Connexion au réseau de ton ami...'
                : 'Connexion à la partie...'}
            </Text>
          </View>
        )}

        {/* Échec Wi-Fi auto : on explique EXACTEMENT quoi faire */}
        {isManual && (
          <View style={styles.helpCard}>
            {!!joinError && (
              <View style={styles.joinErrorBox}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.joinErrorText}>{joinError}</Text>
              </View>
            )}
            <Ionicons name="hand-left" size={22} color={colors.gold} />
            <Text style={styles.helpTitle}>Rejoins le réseau à la main</Text>
            <Text style={styles.helpText}>
              Ton téléphone n'a pas pu rejoindre automatiquement le réseau de
              ton ami. C'est normal sur certains téléphones :
            </Text>
            <View style={styles.helpStep}>
              <Text style={styles.helpStepText}>
                1. Ouvre les réglages Wi-Fi (bouton ci-dessous){'\n'}
                2. Rejoins le réseau{' '}
                <Text style={styles.helpStrong}>« {payload?.ssid || 'de ton ami'} »</Text>
                {payload?.password ? (
                  <>
                    {'\n'}3. Mot de passe :{' '}
                    <Text style={styles.helpStrong}>{payload.password}</Text>
                  </>
                ) : null}
                {'\n'}{payload?.password ? '4' : '3'}. Reviens dans l'app et appuie
                sur « C'est fait »
              </Text>
            </View>

            <Button
              title="Ouvrir les réglages Wi-Fi"
              icon="settings"
              variant="secondary"
              size="medium"
              fullWidth
              onPress={openWifiSettings}
            />
            <Button
              title="C'est fait, se connecter"
              icon="checkmark"
              size="large"
              fullWidth
              onPress={() => payload && connectToGame(payload)}
            />
            <TouchableOpacity
              style={styles.retryLink}
              onPress={() => payload && joinThenConnect(payload)}
            >
              <Text style={styles.retryLinkText}>Réessayer la connexion automatique</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Échec connexion TCP */}
        {isError && (
          <View style={styles.helpCard}>
            <Ionicons name="warning" size={22} color={colors.danger} />
            <Text style={styles.helpTitle}>Connexion impossible</Text>
            <Text style={styles.helpText}>{errorMsg}</Text>
            <Button
              title="Réessayer"
              icon="refresh"
              size="large"
              fullWidth
              onPress={() => payload && connectToGame(payload)}
            />
            <Button
              title="Connexion manuelle (IP)"
              icon="globe-outline"
              variant="neutral"
              size="medium"
              fullWidth
              onPress={() => navigation.navigate('Lobby', { isGuest: true, manual: true })}
            />
          </View>
        )}
      </View>
    </ScreenWrapper>
  );
}

// ─── Ligne d'étape ─────────────────────────────────────────────
function StepRow({ label, detail, active, done }) {
  return (
    <View style={styles.stepRow}>
      <View
        style={[
          styles.stepIcon,
          done && styles.stepIconDone,
          active && !done && styles.stepIconActive,
        ]}
      >
        {done ? (
          <Ionicons name="checkmark" size={13} color={colors.ink} />
        ) : active ? (
          <ActivityIndicator size="small" color={colors.gold} />
        ) : (
          <View style={styles.stepDot} />
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.stepLabel, done && styles.stepLabelDone]}>{label}</Text>
        {!!detail && (
          <Text style={styles.stepDetail} numberOfLines={1}>
            {detail}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.black,
  },
  cameraOff: {
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionCard: {
    margin: spacing.xl,
    padding: spacing.xl,
    borderRadius: borderRadius.xl,
    backgroundColor: colors.night,
    borderWidth: 1,
    borderColor: colors.border.medium,
    alignItems: 'center',
  },
  permissionTitle: {
    marginTop: spacing.md,
    fontSize: 20,
    fontFamily: typography.fonts.sansBold,
    color: colors.text.primary,
  },
  permissionText: {
    marginTop: spacing.sm,
    fontSize: 14,
    fontFamily: typography.fonts.sans,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  frameWrap: {
    alignItems: 'center',
    gap: spacing.xl,
    marginBottom: spacing.xxxl,
  },
  frame: {
    width: 250,
    height: 250,
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: colors.gold,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderLeftWidth: 5,
    borderTopWidth: 5,
    borderTopLeftRadius: borderRadius.lg,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderRightWidth: 5,
    borderTopWidth: 5,
    borderTopRightRadius: borderRadius.lg,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderLeftWidth: 5,
    borderBottomWidth: 5,
    borderBottomLeftRadius: borderRadius.lg,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderRightWidth: 5,
    borderBottomWidth: 5,
    borderBottomRightRadius: borderRadius.lg,
  },
  instruction: {
    color: colors.white,
    fontSize: typography.sizes.md,
    fontFamily: typography.fonts.sansSemibold,
    textAlign: 'center',
    paddingHorizontal: spacing.xxl,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(244,92,135,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(244,92,135,0.4)',
    marginHorizontal: spacing.xl,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    ...shadows.lg,
  },
  errorCard: {},
  statusText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
    color: colors.text.primary,
    lineHeight: 18,
  },

  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fonts.display,
    color: colors.text.primary,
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
  stepIcon: {
    width: 26,
    height: 26,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIconActive: {
    borderColor: 'rgba(245,196,67,0.5)',
  },
  stepIconDone: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  stepDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  stepLabel: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.text.secondary,
  },
  stepLabelDone: {
    color: colors.text.primary,
  },
  stepDetail: {
    fontSize: 11,
    fontFamily: typography.fonts.sans,
    color: colors.text.tertiary,
  },

  waitingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  waitingText: {
    fontSize: typography.sizes.md,
    fontFamily: typography.fonts.sans,
    color: colors.text.secondary,
  },

  helpCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    padding: spacing.xl,
    gap: spacing.md,
  },
  helpTitle: {
    fontSize: typography.sizes.lg,
    fontFamily: typography.fonts.displayBold,
    color: colors.text.primary,
  },
  helpText: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fonts.sans,
    color: colors.text.secondary,
    lineHeight: 19,
  },
  helpStep: {
    backgroundColor: 'rgba(245,196,67,0.10)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(245,196,67,0.25)',
    padding: spacing.md,
  },
  helpStepText: {
    fontSize: 13,
    fontFamily: typography.fonts.sans,
    color: colors.text.primary,
    lineHeight: 21,
  },
  helpStrong: {
    fontFamily: typography.fonts.sansBold,
    color: colors.gold,
  },
  joinErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(244,92,135,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(244,92,135,0.4)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  joinErrorText: {
    flex: 1,
    fontSize: 13,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.danger,
    lineHeight: 18,
  },
  retryLink: {
    alignSelf: 'center',
    padding: spacing.sm,
  },
  retryLinkText: {
    fontSize: typography.sizes.xs,
    fontFamily: typography.fonts.sansSemibold,
    color: colors.text.tertiary,
    textDecorationLine: 'underline',
  },
});

import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { useState, useRef, useCallback } from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import ScreenWrapper from '../../../shared/components/ScreenWrapper';
import RoundIconButton from '../../../shared/components/RoundIconButton';
import Button from '../../../shared/components/Button';
import { colors, spacing, typography, borderRadius, shadows } from '../../../shared/styles/theme';
import useGameStore from '../store/gameStore';
import { decodeQrPayload } from '../utils/qrPayload';
import { joinWifiNetwork, isWifiJoinSupported } from '../utils/wifiService';
import { startAsGuest } from '../utils/networkService';

/**
 * QRScanScreen — Scanne le QR code partagé par l'hôte pour rejoindre
 * la partie SANS aucun Wi-Fi/box/données mobiles existant :
 * 1) Décode le SSID + mot de passe du hotspot de l'hôte + son IP
 * 2) Rejoint automatiquement ce réseau Wi-Fi (hotspot local)
 * 3) Se connecte au serveur de jeu de l'hôte en TCP
 */
export default function QRScanScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [status, setStatus] = useState(''); // '' | 'joining-wifi' | 'connecting' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const lockRef = useRef(false);

  const { setRole, setHostIpAddress, setHostPort, setHotspotCredentials, setConnected } =
    useGameStore();

  // Réactive le scan si on revient sur cet écran après une erreur
  useFocusEffect(
    useCallback(() => {
      lockRef.current = false;
      setScanned(false);
      setStatus('');
      setErrorMsg('');
    }, [])
  );

  const handleBarcodeScanned = async ({ data }) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setScanned(true);

    const payload = decodeQrPayload(data);
    if (!payload) {
      setErrorMsg("Ce QR code n'est pas un code de connexion Duel de Mots valide.");
      setStatus('error');
      lockRef.current = false;
      setScanned(false);
      return;
    }

    const { ssid, password, ip, port } = payload;
    setHotspotCredentials(ssid, password);
    setHostIpAddress(ip);
    setHostPort(port);

    try {
      if (isWifiJoinSupported()) {
        setStatus('joining-wifi');
        await joinWifiNetwork(ssid, password);
      }

      setStatus('connecting');
      setRole('guest');
      await startAsGuest(ip, port);
      setConnected(true);

      navigation.replace('Lobby', { isGuest: true, skipManualEntry: true });
    } catch (error) {
      console.error('Erreur connexion QR:', error);
      setErrorMsg(
        error?.message ||
          "Impossible de se connecter. Vérifie que l'hôte a bien activé son partage de connexion."
      );
      setStatus('error');
      lockRef.current = false;
      setScanned(false);
    }
  };

  if (!permission) {
    return (
      <ScreenWrapper centered>
        <ActivityIndicator color={colors.primary} />
      </ScreenWrapper>
    );
  }

  if (!permission.granted) {
    return (
      <ScreenWrapper centered padding={spacing.xl}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
        <View style={styles.permissionIconCircle}>
          <Ionicons name="camera" size={40} color={colors.white} />
        </View>
        <Text style={styles.permissionTitle}>Accès à l'appareil photo</Text>
        <Text style={styles.permissionText}>
          On a besoin de la caméra pour scanner le QR code de ton adversaire.
        </Text>
        <Button
          title="Autoriser la caméra"
          icon="camera"
          onPress={requestPermission}
          size="large"
          fullWidth
          style={{ marginTop: spacing.xl }}
        />
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.linkBtn}>
          <Text style={styles.linkText}>Retour</Text>
        </TouchableOpacity>
      </ScreenWrapper>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={styles.topBar}>
          <RoundIconButton
            icon="chevron-back"
            size={44}
            variant="neutral"
            onPress={() => navigation.goBack()}
          />
        </View>

        <View style={styles.frameWrap}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <Text style={styles.instruction}>
            Vise le QR code affiché sur le téléphone de ton adversaire
          </Text>
        </View>

        {status !== '' && status !== 'error' && (
          <View style={styles.statusCard}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.statusText}>
              {status === 'joining-wifi'
                ? 'Connexion au Wi-Fi de ton adversaire...'
                : 'Connexion à la partie...'}
            </Text>
          </View>
        )}

        {status === 'error' && (
          <View style={[styles.statusCard, styles.errorCard]}>
            <Ionicons name="warning" size={20} color={colors.danger} />
            <Text style={[styles.statusText, { color: colors.danger }]}>{errorMsg}</Text>
          </View>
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
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    paddingTop: 56,
    paddingHorizontal: spacing.xl,
  },
  frameWrap: {
    alignItems: 'center',
    gap: spacing.xl,
  },
  frame: {
    width: 250,
    height: 250,
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: colors.secondary,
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
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
    paddingHorizontal: spacing.xxl,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.xxxl,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    ...shadows.lg,
  },
  errorCard: {
    backgroundColor: '#FEF2F2',
  },
  statusText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },

  // Permission screen
  permissionIconCircle: {
    width: 90,
    height: 90,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    ...shadows.lg,
  },
  permissionTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  linkBtn: {
    marginTop: spacing.lg,
    padding: spacing.sm,
  },
  linkText: {
    color: colors.text.secondary,
    fontWeight: typography.weights.semibold,
  },
});

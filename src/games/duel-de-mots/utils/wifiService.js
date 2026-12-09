import { Platform, PermissionsAndroid } from 'react-native';

/**
 * wifiService — Gère la connexion Wi-Fi "directe" (hotspot personnel),
 * pour jouer sans box internet, sans wifi d'école, ni données mobiles.
 *
 * Le principe :
 * - L'HÔTE active le partage de connexion (hotspot) de son téléphone
 *   (fonctionnalité 100% native, aucune connexion internet requise).
 * - L'INVITÉ scanne un QR code qui contient le SSID + mot de passe du
 *   hotspot + l'adresse IP de l'hôte. L'app rejoint alors automatiquement
 *   ce réseau Wi-Fi (sans que l'invité ait à ouvrir les réglages).
 *
 * Remarque : react-native-wifi-reborn nécessite un build natif
 * (déjà le cas ici via expo-dev-client / EAS build, comme pour la partie TCP).
 */

// Import "safe" : si le module natif n'est pas disponible (ex: Expo Go),
// on évite un crash au chargement du bundle.
let WifiManager = null;
try {
  WifiManager = require('react-native-wifi-reborn').default;
} catch (e) {
  console.warn('react-native-wifi-reborn indisponible :', e?.message);
}

export const isWifiJoinSupported = () => !!WifiManager;

/**
 * Tente de lire le SSID du réseau actuel (best effort).
 * Sur certains téléphones, retourne même le nom du hotspot quand il est
 * actif — sinon retourne null et l'utilisateur le saisit à la main.
 */
export const getCurrentSsid = async () => {
  if (!WifiManager) return null;
  try {
    const ssid = await WifiManager.getCurrentWifiSSID();
    if (
      ssid &&
      typeof ssid === 'string' &&
      ssid !== '<unknown ssid>' &&
      ssid !== '0x' &&
      !ssid.startsWith('<')
    ) {
      return ssid.replace(/^"|"$/g, '');
    }
  } catch (e) {
    // Pas de réseau lu : normal sur un hotspot iOS par exemple
  }
  return null;
};

/**
 * Demande la permission de localisation (obligatoire sur Android pour
 * scanner/rejoindre un réseau Wi-Fi par programmation).
 */
export const requestWifiPermissions = async () => {
  if (Platform.OS !== 'android') return true;
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Autorisation de localisation requise',
        message:
          "Android exige cette autorisation pour se connecter automatiquement au réseau Wi-Fi de l'hôte (aucune donnée de position n'est utilisée).",
        buttonNegative: 'Refuser',
        buttonPositive: 'Autoriser',
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (e) {
    console.error('Erreur permission Wi-Fi:', e);
    return false;
  }
};

/**
 * Rejoint automatiquement le réseau Wi-Fi (hotspot de l'hôte).
 * Ne nécessite ni internet, ni données mobiles : c'est une connexion
 * Wi-Fi locale directe entre les deux téléphones.
 */
export const joinWifiNetwork = async (ssid, password, { timeout = 20 } = {}) => {
  if (!WifiManager) {
    throw new Error(
      "La connexion Wi-Fi automatique n'est pas disponible sur cette build. Rejoins le réseau manuellement dans les réglages."
    );
  }

  const hasPermission = await requestWifiPermissions();
  if (!hasPermission) {
    throw new Error('Permission de localisation refusée : impossible de rejoindre le Wi-Fi automatiquement.');
  }

  await WifiManager.connectToProtectedWifiSSID({
    ssid,
    password,
    isWEP: false,
    isHidden: false,
    timeout,
  });

  // Sur Android, le réseau de l'hôte n'a pas d'accès Internet : on force
  // le système à quand même router notre trafic vers ce réseau, sinon
  // Android peut couper la connexion au bout de quelques secondes.
  if (Platform.OS === 'android') {
    try {
      await WifiManager.forceWifiUsageWithOptions(true, { noInternet: true });
    } catch (e) {
      console.warn('forceWifiUsageWithOptions a échoué (non bloquant) :', e?.message);
    }
  }

  return true;
};

/**
 * À appeler quand on quitte la partie : on redonne la main au système
 * pour le choix du réseau (Internet / données mobiles).
 */
export const releaseWifiUsage = async () => {
  if (!WifiManager || Platform.OS !== 'android') return;
  try {
    await WifiManager.forceWifiUsageWithOptions(false, { noInternet: false });
  } catch (e) {
    // Non bloquant
  }
};

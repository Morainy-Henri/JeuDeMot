import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';
import { getCurrentSsid } from './wifiService';

/**
 * hotspotService — détection AUTOMATIQUE des informations du point
 * d'accès mobile (hotspot) de ce téléphone, pour que l'utilisateur
 * n'ait jamais à saisir le nom du réseau ni le mot de passe.
 *
 * Chaîne de détection (du plus fiable au plus simple) :
 *   1) Module natif PassionHotspot : lit la config du hotspot
 *      (SSID + mot de passe) directement dans Android
 *   2) getCurrentSsid() : le SSID lu par le système (best effort)
 *   3) → null : l'écran affiche les valeurs mémorisées, puis la saisie
 */

let NativeHotspot = null;
if (Platform.OS === 'android') {
  try {
    NativeHotspot = requireNativeModule('PassionHotspot');
  } catch (e) {
    // Module indisponible (Expo Go, ancien build…) → repli
    NativeHotspot = null;
  }
}

export const isHotspotReadSupported = () => !!NativeHotspot;

/**
 * Tente de lire les identifiants du hotspot.
 * @returns {Promise<{ssid: string, password: string, source: 'hotspot'|'wifi'}|null>}
 */
export const detectHotspotCredentials = async () => {
  // 1) Config complète lue dans Android (SSID + mot de passe)
  try {
    if (NativeHotspot) {
      const cfg = await NativeHotspot.getHotspotConfig();
      if (cfg && cfg.available && cfg.ssid) {
        return {
          ssid: cfg.ssid,
          password: cfg.password || '',
          source: 'hotspot',
        };
      }
    }
  } catch (e) {
    // lecture refusée sur ce téléphone → on continue
  }

  // 2) SSID lu par le système (sans le mot de passe)
  try {
    const ssid = await getCurrentSsid();
    if (ssid) {
      return { ssid, password: '', source: 'wifi' };
    }
  } catch (e) {
    // rien à lire
  }

  return null;
};

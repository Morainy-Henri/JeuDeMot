/**
 * wifiService (version WEB) — stub
 *
 * La connexion Wi-Fi automatique (react-native-wifi-reborn) est native :
 * indisponible sur navigateur. Retourne toujours « non supporté ».
 */

export const isWifiJoinSupported = () => false;

export const getCurrentSsid = async () => null;

export const requestWifiPermissions = async () => false;

export const joinWifiNetwork = async () => {
  throw new Error(
    "La connexion Wi-Fi automatique n'est pas disponible sur le navigateur."
  );
};

export const releaseWifiUsage = async () => {};

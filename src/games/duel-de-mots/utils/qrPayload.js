/**
 * qrPayload — Format d'échange encodé dans le QR code de connexion.
 *
 * Contient tout ce qu'il faut à l'invité pour rejoindre l'hôte
 * SANS aucun réseau Wi-Fi/box/données mobiles préexistant :
 * - Le SSID + mot de passe du hotspot personnel de l'hôte
 *   (l'invité rejoint ce réseau automatiquement, sans passer par les réglages)
 * - L'adresse IP + port du serveur de jeu de l'hôte sur ce réseau
 */

const MAGIC = 'jeudemot-hotspot';
const VERSION = 1;

export const encodeQrPayload = ({ ssid, password, ip, port }) => {
  return JSON.stringify({
    t: MAGIC,
    v: VERSION,
    ssid,
    pwd: password,
    ip,
    port,
  });
};

export const decodeQrPayload = (raw) => {
  try {
    const data = JSON.parse(raw);
    if (!data || data.t !== MAGIC) return null;
    if (!data.ssid || !data.ip || !data.port) return null;
    return {
      ssid: data.ssid,
      password: data.pwd || '',
      ip: data.ip,
      port: data.port,
    };
  } catch (e) {
    return null;
  }
};

/**
 * Adresse IP passerelle par défaut lorsqu'un hotspot personnel est activé.
 * Utile car il n'existe pas d'API fiable multiplateforme pour lire l'IP
 * exacte d'un point d'accès Wi-Fi qu'on héberge soi-même : on propose donc
 * une valeur par défaut cohérente avec la grande majorité des téléphones,
 * modifiable manuellement par l'utilisateur si besoin.
 */
export const guessHotspotGatewayIp = (platformOS) => {
  return platformOS === 'ios' ? '172.20.10.1' : '192.168.43.1';
};

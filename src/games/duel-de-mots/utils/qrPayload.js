/**
 * qrPayload — Format d'échange du QR code de connexion.
 *
 * FLUX UNIQUE : l'hôte crée une partie (son hotspot + serveur de jeu),
 * l'invité scanne le QR et rejoint automatiquement.
 *
 * Le QR contient tout ce qu'il faut à l'invité :
 *   - l'adresse IP + le port du serveur de jeu de l'hôte
 *   - le SSID + mot de passe du hotspot (pour rejoindre le réseau automatiquement)
 *
 * Le décodage est TOLÉRANT : on accepte le format de l'app (JSON),
 * un format simple « PASSION|ip|port|ssid|pwd », et même les QR Wi-Fi
 * standards (WIFI:T:WPA;S:...;P:...;;) créés par les téléphones.
 */

const MAGIC = 'jeudemot-hotspot';

const isValidIp = (ip) => {
  if (typeof ip !== 'string') return false;
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(ip.trim());
};

const isValidPort = (port) => {
  const n = Number(port);
  return Number.isInteger(n) && n > 0 && n <= 65535;
};

export const encodeQrPayload = ({ ssid, password, ip, port }) => {
  return JSON.stringify({
    t: MAGIC,
    v: 2,
    ssid: ssid || '',
    pwd: password || '',
    ip,
    port,
  });
};

/** Format WIFI:T:WPA;S:ssid;P:pass;; (QR Wi-Fi standard des téléphones) */
const parseWifiQr = (raw) => {
  if (!/^WIFI:/i.test(raw)) return null;
  const field = (key) => {
    const m = raw.match(new RegExp(`${key}:((?:[^;\\\\]|\\\\.)*);`, 'i'));
    return m ? m[1].replace(/\\(.)/g, '$1') : '';
  };
  const ssid = field('S');
  if (!ssid) return null;
  return { ssid, password: field('P'), ip: null, port: null };
};

export const decodeQrPayload = (raw) => {
  try {
    if (!raw || typeof raw !== 'string') return null;
    let text = raw.trim().replace(/^\uFEFF/, '').replace(/^["']|["']$/g, '').trim();
    if (!text) return null;

    // 1) Format de l'app : JSON
    if (text.startsWith('{')) {
      try {
        const data = JSON.parse(text);
        if (data && data.t === MAGIC && isValidIp(data.ip) && isValidPort(data.port)) {
          return {
            ssid: data.ssid || '',
            password: data.pwd || '',
            ip: String(data.ip).trim(),
            port: Number(data.port),
          };
        }
      } catch (e) {
        /* on essaie les autres formats */
      }
    }

    // 2) Format simple : PASSION|ip|port|ssid|motdepasse
    if (text.includes('|')) {
      const parts = text.split('|');
      if (parts[0] === 'PASSION' && isValidIp(parts[1]) && isValidPort(parts[2])) {
        return {
          ssid: parts[3] || '',
          password: parts[4] || '',
          ip: parts[1].trim(),
          port: Number(parts[2]),
        };
      }
    }

    // 3) QR Wi-Fi standard (sans IP de jeu) : on garde ssid/password,
    //    l'IP sera demandée/guée à l'étape suivante.
    const wifi = parseWifiQr(text);
    if (wifi) return wifi;

    return null;
  } catch (e) {
    return null;
  }
};

/**
 * Adresse IP passerelle par défaut d'un hotspot personnel.
 * ⚠️ Ce n'est qu'un SECOURS : l'app lit normalement la vraie IP du
 * téléphone hôte (via expo-network) et met celle-ci dans le QR.
 * (Samsung utilise par ex. 192.168.49.1, iOS 172.20.10.1…)
 */
export const guessHotspotGatewayIp = (platformOS) => {
  return platformOS === 'ios' ? '172.20.10.1' : '192.168.43.1';
};

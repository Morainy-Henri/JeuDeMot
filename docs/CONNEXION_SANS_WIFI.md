# Connexion sans Wi-Fi/box/données mobiles — comment ça marche

L'objectif : que deux téléphones puissent jouer ensemble **sans box internet, sans
Wi-Fi d'école, et sans données mobiles activées**.

## Principe

1. **L'hôte** active le **partage de connexion (hotspot personnel)** de son
   téléphone. C'est une fonctionnalité native d'Android/iOS qui ne nécessite
   **aucun accès Internet** — elle transforme simplement le téléphone en petit
   point d'accès Wi-Fi local.
2. Dans l'app, l'hôte va sur **"Créer une partie"** (`HostQRScreen`), indique le
   nom (SSID) et le mot de passe de son hotspot (visibles dans les réglages),
   puis l'app démarre son serveur de jeu et affiche un **QR code**.
3. **L'invité** va sur **"Rejoindre un ami"** (`QRScanScreen`) et scanne ce QR
   code :
   - Le SSID + mot de passe + IP de l'hôte sont décodés (`utils/qrPayload.js`).
   - Le téléphone de l'invité **rejoint automatiquement** ce réseau Wi-Fi via
     `react-native-wifi-reborn` (`utils/wifiService.js`) — sans que l'utilisateur
     ait besoin d'ouvrir ses réglages Wi-Fi.
   - L'app se connecte ensuite au serveur de jeu de l'hôte en TCP
     (`react-native-tcp-socket`, déjà utilisé par le jeu).
4. Les deux téléphones sont maintenant connectés en pair-à-pair, sans aucun
   accès Internet requis à aucune étape.

## Fallback manuel

Si les deux téléphones sont déjà sur le même réseau Wi-Fi (box internet, école,
etc.), un lien "Connexion manuelle" reste disponible sur l'écran de sélection
du rôle : l'invité peut alors entrer directement l'adresse IP de l'hôte
(ancien flux, conservé pour compatibilité).

## Limites connues

- Nécessite un **build natif** (EAS Build / `expo-dev-client`), pas compatible
  avec Expo Go, car `expo-camera` (scanner), `react-native-wifi-reborn`
  (rejoindre le Wi-Fi automatiquement) et `react-native-tcp-socket` (jeu en
  réseau) sont des modules natifs.
- Sur Android, rejoindre automatiquement un réseau Wi-Fi nécessite la
  permission de localisation (imposée par le système, aucune donnée de
  position n'est utilisée par le jeu).
- Sur iOS, l'API de connexion Wi-Fi automatique est plus restreinte : si la
  connexion échoue automatiquement, on affiche un message clair invitant
  l'utilisateur à rejoindre manuellement le hotspot indiqué à l'écran.
- L'adresse IP de la passerelle du hotspot est déduite par défaut
  (`192.168.43.1` sur Android, `172.20.10.1` sur iOS, valeurs standards) ; un
  réglage avancé permet de la corriger si besoin.

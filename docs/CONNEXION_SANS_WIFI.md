# La connexion entre les deux téléphones — comment ça marche

## Le principe en une phrase

Les deux téléphones se parlent **directement**, sans internet : l'hôte crée
son propre réseau Wi-Fi (son **partage de connexion**), l'ami y accède via un
**QR code**, puis les deux jeux s'échangent les messages par une **connexion
socket directe** (TCP).

C'est le même principe que les jeux de société en ligne type Jackbox, adapté
téléphone à téléphone.

## Le flux unique (3 + 3 étapes)

### 📱 Téléphone A — « Créer une partie » (l'hôte)

1. **Active le partage de connexion** (hotspot personnel) — c'est une
   fonction native du téléphone, ça ne consomme pas de données.
2. **Note le nom (SSID) et le mot de passe** de ce réseau.
3. **Entre-les dans l'app et appuie sur « Créer la partie »** :
   - l'app démarre un petit **serveur de jeu** sur le téléphone ;
   - elle lit la **vraie adresse IP** du téléphone sur ce réseau (ex :
     `192.168.43.1`) ;
   - un **QR code** s'affiche avec tout : IP, port, réseau, mot de passe.

Quand l'ami est connecté, l'hôte appuie sur **« Commencer la partie »**.

### 📱 Téléphone B — « Rejoindre une partie » (l'ami)

1. **Scanne le QR code** affiché par l'hôte.
2. L'app **rejoint automatiquement** le réseau de l'hôte. Si le téléphone
   refuse (fréquent sur iOS ou certains Android), l'app affiche les
   instructions exactes : rejoins le réseau à la main dans les réglages,
   puis appuie sur « C'est fait ».
3. L'app se **connecte automatiquement** à la partie → le jeu démarre.

### 🆘 Secours (si le scan ne marche pas)

Un lien discret « Connexion manuelle » permet de taper l'adresse IP affichée
sur l'écran de l'hôte (les deux téléphones doivent alors être sur le même
réseau).

## Ce qu'il y a sous le capot

| Étape | Technologie |
|---|---|
| Partage de réseau | Hotspot natif du téléphone (aucun internet) |
| Transfert des infos de connexion | QR code (IP + port + SSID + mot de passe) |
| Rejoindre le réseau automatiquement | `react-native-wifi-reborn` (+ `forceWifiUsageWithOptions` pour les réseaux sans internet sur Android) |
| Communication entre les jeux | TCP direct (`react-native-tcp-socket`), messages JSON |
| IP de l'hôte | Lue automatiquement (`expo-network`), avec repli sur l'IP passerelle standard (`192.168.43.1` Android / `172.20.10.1` iOS) |

## Pourquoi ça peut échouer (et que fait l'app)

| Problème | Comportement de l'app |
|---|---|
| iOS refuse la connexion Wi-Fi auto | Instructions exactes à l'écran + bouton « C'est fait » |
| Android coupe le réseau « sans internet » | `forceWifiUsageWithOptions(noInternet)` force le routage |
| L'IP devinée est fausse (Samsung : `192.168.49.1`…) | L'app lit la **vraie IP** ; réglage avancé en secours |
| Le QR n'est pas reconnu | Message clair + rescan ; format tolérant (JSON, `PASSION\|ip\|port\|…`, QR Wi-Fi standard) |
| Connexion TCP impossible | Timeout 12 s max + bouton « Réessayer » + connexion manuelle |

## Test sans téléphones

Sur navigateur (`npm run web`), un **adversaire simulé** remplace la connexion :
on peut tester tout le parcours (création, choix du mot, partie, revanche).

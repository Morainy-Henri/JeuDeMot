import TcpSocket from 'react-native-tcp-socket';
import { createMessage, parseMessage } from './messageTypes';
import * as Network from 'expo-network';

let server = null;
let clientSocket = null;
let messageHandler = null;
let connectionHandler = null;
let disconnectionHandler = null;

/**
 * Récupère l'adresse IP locale du téléphone
 */
export const getLocalIpAddress = async () => {
  try {
    const ip = await Network.getIpAddressAsync();
    return ip;
  } catch (error) {
    console.error('Erreur récupération IP:', error);
    return null;
  }
};

/**
 * Démarre le serveur TCP (rôle Hôte)
 */
export const startServer = (port = 8080) => {
  return new Promise((resolve, reject) => {
    try {
      server = TcpSocket.createServer((socket) => {
        clientSocket = socket;
        console.log('Invité connecté !');

        // Notifie la connexion
        if (connectionHandler) connectionHandler();

        // Buffer pour accumuler les données
        let buffer = '';

        // Écoute les messages de l'invité
        socket.on('data', (data) => {
          buffer += data.toString();
          
          // Tenter de parser les messages complets (délimités par \n)
          const messages = buffer.split('\n');
          buffer = messages.pop(); // Garde le dernier fragment incomplet
          
          messages.forEach((msgStr) => {
            if (msgStr.trim()) {
              const message = parseMessage(msgStr);
              if (message && messageHandler) {
                messageHandler(message);
              }
            }
          });
        });

        // Gère la déconnexion
        socket.on('close', () => {
          console.log('Client déconnecté');
          clientSocket = null;
          if (disconnectionHandler) disconnectionHandler();
        });

        // Gère les erreurs
        socket.on('error', (error) => {
          console.error('Erreur socket client:', error);
        });
      });

      server.listen({ port, host: '0.0.0.0' }, () => {
        console.log(`Serveur démarré sur le port ${port}`);
        resolve(port);
      });

      server.on('error', (error) => {
        console.error('Erreur serveur:', error);
        reject(error);
      });

    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Envoie un message à l'invité
 */
export const sendToClient = (type, payload = {}) => {
  if (clientSocket) {
    try {
      const message = createMessage(type, payload) + '\n';
      clientSocket.write(message);
      return true;
    } catch (error) {
      console.warn('Envoi impossible (socket fermée ?):', error?.message);
      return false;
    }
  }
  console.warn('Pas de client connecté');
  return false;
};

/**
 * Définit les handlers d'événements
 */
export const setHostHandlers = ({
  onMessage,
  onConnection,
  onDisconnection,
}) => {
  messageHandler = onMessage;
  connectionHandler = onConnection;
  disconnectionHandler = onDisconnection;
};

/**
 * Arrête le serveur
 */
export const stopServer = () => {
  // Toujours tolérant : la fermeture ne doit jamais faire planter l'app
  if (clientSocket) {
    try {
      clientSocket.destroy();
    } catch (error) {
      // socket déjà fermée
    }
    clientSocket = null;
  }
  if (server) {
    try {
      server.close();
    } catch (error) {
      // serveur déjà fermé
    }
    server = null;
  }
  messageHandler = null;
  connectionHandler = null;
  disconnectionHandler = null;
};

/**
 * Vérifie si un client est connecté
 */
export const isClientConnected = () => {
  return clientSocket !== null;
};
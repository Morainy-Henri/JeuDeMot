import TcpSocket from 'react-native-tcp-socket';
import { createMessage, parseMessage } from './messageTypes';

let socket = null;
let handlers = {
  onMessage: null,
  onConnection: null,
  onDisconnection: null,
};

/**
 * Connecte l'invité au serveur de l'hôte
 */
export const connectToHost = (ipAddress, port = 8080) => {
  return new Promise((resolve, reject) => {
    try {
      socket = TcpSocket.createConnection(
        {
          port,
          host: ipAddress,
        },
        () => {
          console.log('Connecté à l\'hôte !');
          if (handlers.onConnection) handlers.onConnection();
          resolve();
        }
      );

      let buffer = '';

      socket.on('data', (data) => {
        buffer += data.toString();
        const messages = buffer.split('\n');
        buffer = messages.pop();

        messages.forEach((msgStr) => {
          if (msgStr.trim()) {
            console.log('📩 Données TCP reçues (invité):', msgStr);
            const message = parseMessage(msgStr);
            if (message) {
              console.log('📩 Message parsé (invité):', message);
              if (handlers.onMessage) {
                handlers.onMessage(message);
              } else {
                console.warn('⚠️ Pas de handler onMessage défini !');
              }
            }
          }
        });
      });

      socket.on('close', () => {
        console.log('Déconnecté de l\'hôte');
        socket = null;
        if (handlers.onDisconnection) handlers.onDisconnection();
      });

      socket.on('error', (error) => {
        console.error('Erreur connexion:', error);
        reject(error);
      });

    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Envoie un message à l'hôte
 */
export const sendToHost = (type, payload = {}) => {
  if (socket) {
    try {
      const message = createMessage(type, payload) + '\n';
      socket.write(message);
      return true;
    } catch (error) {
      console.warn('Envoi impossible (socket fermée ?):', error?.message);
      return false;
    }
  }
  console.warn('Pas de connexion à l\'hôte');
  return false;
};

/**
 * Définit les handlers
 * Mise à jour en temps réel, même si déjà connecté
 */
export const setGuestHandlers = (newHandlers) => {
  handlers = {
    onMessage: newHandlers.onMessage || null,
    onConnection: newHandlers.onConnection || null,
    onDisconnection: newHandlers.onDisconnection || null,
  };
  console.log('✅ Handlers invité mis à jour');
};

/**
 * Déconnecte l'invité
 */
export const disconnect = () => {
  if (socket) {
    try {
      socket.destroy();
    } catch (error) {
      // socket déjà fermée
    }
    socket = null;
  }
  handlers = {
    onMessage: null,
    onConnection: null,
    onDisconnection: null,
  };
};

/**
 * Vérifie si connecté
 */
export const isConnected = () => {
  return socket !== null;
};
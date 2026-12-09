import * as HostService from './hostService';
import * as GuestService from './guestService';

let role = null; // 'host' | 'guest'
let globalHandlers = {
  onMessage: null,
  onConnection: null,
  onDisconnection: null,
};

/**
 * Démarre en tant qu'hôte
 */
export const startAsHost = async (port = 8080) => {
  role = 'host';
  const ip = await HostService.getLocalIpAddress();
  await HostService.startServer(port);

  // Applique les handlers si déjà définis
  HostService.setHostHandlers(globalHandlers);

  return ip;
};

/**
 * Démarre en tant qu'invité
 */
export const startAsGuest = async (ipAddress, port = 8080) => {
  role = 'guest';

  // Applique les handlers AVANT la connexion
  GuestService.setGuestHandlers(globalHandlers);

  await GuestService.connectToHost(ipAddress, port);
};

/**
 * Envoie un message (peu importe le rôle)
 */
export const sendMessage = (type, payload = {}) => {
  if (role === 'host') {
    return HostService.sendToClient(type, payload);
  } else if (role === 'guest') {
    return GuestService.sendToHost(type, payload);
  }
  return false;
};

/**
 * Définit les handlers (peu importe le rôle)
 * Peut être appelé à tout moment, les handlers seront appliqués immédiatement
 */
export const setHandlers = (handlers) => {
  // Sauvegarde les handlers globalement
  globalHandlers = {
    onMessage: handlers.onMessage || null,
    onConnection: handlers.onConnection || null,
    onDisconnection: handlers.onDisconnection || null,
  };

  // Applique immédiatement selon le rôle
  if (role === 'host') {
    HostService.setHostHandlers(globalHandlers);
  } else if (role === 'guest') {
    GuestService.setGuestHandlers(globalHandlers);
  }
};

/**
 * Récupère le rôle actuel
 */
export const getRole = () => role;

/**
 * Déconnexion propre
 */
export const cleanup = () => {
  // 1) On vide d'abord les handlers pour qu'aucun événement de fermeture
  //    ne rappelle un écran pendant le teardown (évite les crashs de navigation).
  globalHandlers = {
    onMessage: null,
    onConnection: null,
    onDisconnection: null,
  };
  if (role === 'host') {
    HostService.stopServer();
  } else if (role === 'guest') {
    GuestService.disconnect();
  }
  role = null;
};
export const MESSAGE_TYPES = {
  // Connexion
  PLAYER_JOINED: 'PLAYER_JOINED',
  PLAYER_READY: 'PLAYER_READY',
  GAME_START: 'GAME_START',
  PLAYER_LEFT: 'PLAYER_LEFT',

  // Phase de choix du mot
  WORD_CHOSEN: 'WORD_CHOSEN',
  BOTH_WORDS_CHOSEN: 'BOTH_WORDS_CHOSEN',

  // Phase de jeu
  LETTER_PROPOSED: 'LETTER_PROPOSED',
  WORD_PROPOSED: 'WORD_PROPOSED',
  LETTER_RESULT: 'LETTER_RESULT',
  WORD_RESULT: 'WORD_RESULT',
  TURN_CHANGE: 'TURN_CHANGE',

  // Fin de partie
  GAME_OVER: 'GAME_OVER',

  // Rejouer
  RESTART_REQUEST: 'RESTART_REQUEST',   // Un joueur veut rejouer
  RESTART_ACCEPTED: 'RESTART_ACCEPTED', // L'autre accepte
  RESTART_DECLINED: 'RESTART_DECLINED', // L'autre refuse

  // Utilitaires
  PING: 'PING',
  PONG: 'PONG',
  ERROR: 'ERROR',
};

export const createMessage = (type, payload = {}) => {
  return JSON.stringify({
    type,
    payload,
    timestamp: Date.now(),
  });
};

export const parseMessage = (rawMessage) => {
  try {
    return JSON.parse(rawMessage);
  } catch (error) {
    console.error('Erreur parsing message:', error);
    return null;
  }
};

export const isValidMessage = (message) => {
  if (!message || typeof message !== 'object') return false;
  if (!message.type || typeof message.type !== 'string') return false;
  if (!Object.values(MESSAGE_TYPES).includes(message.type)) return false;
  return true;
};

export const createErrorMessage = (errorCode, errorMessage) => {
  return createMessage(MESSAGE_TYPES.ERROR, {
    code: errorCode,
    message: errorMessage,
  });
};

export const getMessagePayload = (message) => {
  if (!isValidMessage(message)) return null;
  return message.payload || null;
};
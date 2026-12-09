/**
 * networkService (version WEB) — simulateur d'adversaire local 🤖
 *
 * Sur navigateur, les modules natifs (TCP, Wi-Fi) ne sont pas disponibles.
 * Ce fichier remplace donc `networkService.js` (résolution Metro `.web.js`)
 * par un petit adversaire simulé, pour pouvoir tester TOUTE l'application
 * (connexion, choix du mot, partie, fin de partie, revanche) dans le
 * navigateur — sans deux téléphones.
 *
 * ⚠️  Le vrai multijoueur (QR code, hotspot, TCP) reste réservé aux
 * téléphones via l'APK natif.
 */

const MESSAGE_TYPES = {
  PLAYER_JOINED: 'PLAYER_JOINED',
  GAME_START: 'GAME_START',
  PLAYER_LEFT: 'PLAYER_LEFT',
  WORD_CHOSEN: 'WORD_CHOSEN',
  LETTER_PROPOSED: 'LETTER_PROPOSED',
  WORD_PROPOSED: 'WORD_PROPOSED',
  LETTER_RESULT: 'LETTER_RESULT',
  WORD_RESULT: 'WORD_RESULT',
  GAME_OVER: 'GAME_OVER',
  RESTART_REQUEST: 'RESTART_REQUEST',
  RESTART_ACCEPTED: 'RESTART_ACCEPTED',
  RESTART_DECLINED: 'RESTART_DECLINED',
};

// Mots possibles pour l'adversaire simulé (français, dans le dictionnaire)
const FAKE_WORDS = ['PASSION', 'AMOUR', 'BONHEUR', 'DUEL', 'JEUX', 'SOLEIL', 'AVION'];

// Lettres par ordre de fréquence en français (l'IA joue « raisonnablement »)
const LETTER_ORDER = 'EAISNRTOULDCPMVGBQHFYXJKWZ'.split('');

let role = null;
let handlers = {
  onMessage: null,
  onConnection: null,
  onDisconnection: null,
};

// État de la partie simulée
let fakeWord = 'PASSION';
let playerWordLength = 0;
let simProposed = []; // lettres déjà proposées par l'IA
let simFoundPositions = new Set(); // positions du mot joueur trouvées par l'IA
let gameOver = false;
let timers = [];

const later = (fn, ms) => {
  const t = setTimeout(() => {
    timers = timers.filter((x) => x !== t);
    try {
      fn();
    } catch (e) {
      console.warn('[web-sim]', e?.message);
    }
  }, ms);
  timers.push(t);
  return t;
};

const clearTimers = () => {
  timers.forEach((t) => clearTimeout(t));
  timers = [];
};

/** Envoie un message simulé → écran actif */
const emit = (type, payload = {}) => {
  later(() => {
    if (handlers.onMessage) {
      handlers.onMessage({ type, payload, timestamp: Date.now() });
    }
  }, 30);
};

const resetMatch = () => {
  fakeWord = FAKE_WORDS[Math.floor(Math.random() * FAKE_WORDS.length)];
  playerWordLength = 0;
  simProposed = [];
  simFoundPositions = new Set();
  gameOver = false;
};

/** Tour de l'IA : propose une lettre au joueur */
const scheduleOpponentTurn = () => {
  if (gameOver || !role) return;
  later(() => {
    if (gameOver || !role) return;
    const next = LETTER_ORDER.find((l) => !simProposed.includes(l)) || 'E';
    simProposed.push(next);
    emit(MESSAGE_TYPES.LETTER_PROPOSED, { letter: next });
  }, 1300);
};

/**
 * Démarre en tant qu'hôte (web) : un « invité » simulé rejoint la partie.
 */
export const startAsHost = async (port = 8080) => {
  role = 'host';
  resetMatch();
  later(() => {
    if (handlers.onConnection) handlers.onConnection();
  }, 1400);
  return '127.0.0.1';
};

/**
 * Démarre en tant qu'invité (web) : l'« hôte » simulé lance la partie.
 */
export const startAsGuest = async (ipAddress, port = 8080) => {
  role = 'guest';
  resetMatch();
  later(() => {
    if (handlers.onConnection) handlers.onConnection();
    // L'hôte simulé appuie sur « Commencer la partie »
    later(() => emit(MESSAGE_TYPES.GAME_START), 1200);
  }, 700);
};

/**
 * Envoie un message à l'adversaire simulé et déclenche ses réponses.
 */
export const sendMessage = (type, payload = {}) => {
  if (!role) return false;

  switch (type) {
    // ── Choix du mot ──────────────────────────────────────────
    case MESSAGE_TYPES.WORD_CHOSEN: {
      playerWordLength = payload.wordLength || 0;
      fakeWord = FAKE_WORDS[Math.floor(Math.random() * FAKE_WORDS.length)];
      simProposed = [];
      simFoundPositions = new Set();
      gameOver = false;
      emit(MESSAGE_TYPES.WORD_CHOSEN, { wordLength: fakeWord.length });
      break;
    }

    // ── Le joueur propose une lettre ─────────────────────────
    case MESSAGE_TYPES.LETTER_PROPOSED: {
      const letter = String(payload.letter || '').toUpperCase();
      const positions = [];
      for (let i = 0; i < fakeWord.length; i++) {
        if (fakeWord[i] === letter) positions.push(i);
      }
      const found = positions.length > 0;
      emit(MESSAGE_TYPES.LETTER_RESULT, { letter, positions, found });
      if (!gameOver) scheduleOpponentTurn();
      break;
    }

    // ── Le joueur propose un mot entier ──────────────────────
    case MESSAGE_TYPES.WORD_PROPOSED: {
      const correct = String(payload.word || '').toUpperCase() === fakeWord;
      emit(MESSAGE_TYPES.WORD_RESULT, { word: payload.word, correct });
      if (!correct && !gameOver) scheduleOpponentTurn();
      break;
    }

    // ── Réponse du joueur à une lettre de l'IA ───────────────
    case MESSAGE_TYPES.LETTER_RESULT: {
      (payload.positions || []).forEach((p) => simFoundPositions.add(p));
      // L'IA a-t-elle trouvé tout le mot du joueur ?
      if (
        playerWordLength > 0 &&
        simFoundPositions.size >= playerWordLength &&
        !gameOver
      ) {
        gameOver = true;
        // Depuis la vue du joueur : le gagnant est « opponent » (défaite)
        emit(MESSAGE_TYPES.GAME_OVER, { winner: 'opponent' });
      }
      break;
    }

    // ── Fin de partie annoncée par le joueur ─────────────────
    case MESSAGE_TYPES.GAME_OVER: {
      gameOver = true;
      break;
    }

    // ── Revanche : l'IA accepte toujours ─────────────────────
    case MESSAGE_TYPES.RESTART_REQUEST: {
      resetMatch();
      emit(MESSAGE_TYPES.RESTART_ACCEPTED);
      break;
    }

    default:
      break;
  }
  return true;
};

/**
 * Définit les handlers d'événements (même API que la version native).
 */
export const setHandlers = (newHandlers = {}) => {
  handlers = {
    onMessage: newHandlers.onMessage || null,
    onConnection: newHandlers.onConnection || null,
    onDisconnection: newHandlers.onDisconnection || null,
  };
};

export const getRole = () => role;

/**
 * Déconnexion propre (annule aussi les actions de l'IA).
 */
export const cleanup = () => {
  clearTimers();
  role = null;
  handlers = {
    onMessage: null,
    onConnection: null,
    onDisconnection: null,
  };
};

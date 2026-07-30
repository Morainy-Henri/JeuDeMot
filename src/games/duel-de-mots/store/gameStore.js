import { create } from 'zustand';

const useGameStore = create((set, get) => ({
  // Réseau
  role: null,
  isConnected: false,
  hostIpAddress: null,
  hostPort: 8080,

  // Hotspot (connexion sans wifi/box/données mobiles)
  hotspotSsid: '',
  hotspotPassword: '',

  // État de la partie
  gameState: 'waiting',

  // Mots
  playerWord: '',
  opponentWordLength: 0,

  // Lettres révélées du mot adverse (ce que JE vois)
  revealedLetters: [],

  // Lettres révélées de MON mot (ce que l'adversaire voit)
  myWordRevealedLetters: [],

  // Lettres proposées par MOI
  proposedLetters: [],

  // Lettres proposées par l'ADVERSAIRE
  opponentProposedLetters: [],

  // Tour actuel
  currentTurn: 'player',

  // Gagnant
  winner: null,

  // Flags
  playerWordChosen: false,
  opponentWordChosen: false,

  // ─── Actions réseau ───────────────────────────────────
  setRole: (role) => set({ role }),
  setConnected: (isConnected) => set({ isConnected }),
  setHostIpAddress: (ip) => set({ hostIpAddress: ip }),
  setHostPort: (port) => set({ hostPort: port }),
  setHotspotCredentials: (ssid, password) =>
    set({ hotspotSsid: ssid, hotspotPassword: password }),

  // ─── Actions de jeu ───────────────────────────────────
  setGameState: (gameState) => set({ gameState }),

  setPlayerWord: (word) =>
    set({
      playerWord: word.toUpperCase(),
      playerWordChosen: true,
    }),

  setOpponentWordLength: (length) =>
    set({
      opponentWordLength: length,
      opponentWordChosen: true,
    }),

  addProposedLetter: (letter) =>
    set((state) => ({
      proposedLetters: [...state.proposedLetters, letter.toUpperCase()],
    })),

  addOpponentProposedLetter: (letter) =>
    set((state) => ({
      opponentProposedLetters: [
        ...state.opponentProposedLetters,
        letter.toUpperCase(),
      ],
    })),

  revealLetters: (letter, positions) =>
    set((state) => ({
      revealedLetters: [
        ...state.revealedLetters,
        ...positions.map((pos) => ({
          letter: letter.toUpperCase(),
          position: pos,
        })),
      ],
    })),

  revealMyWordLetters: (letter, positions) =>
    set((state) => ({
      myWordRevealedLetters: [
        ...state.myWordRevealedLetters,
        ...positions.map((pos) => ({
          letter: letter.toUpperCase(),
          position: pos,
        })),
      ],
    })),

  switchTurn: () =>
    set((state) => ({
      currentTurn: state.currentTurn === 'player' ? 'opponent' : 'player',
    })),

  setWinner: (winner) => set({ winner, gameState: 'finished' }),

  isMyTurn: () => {
    const state = get();
    if (state.role === 'host') return state.currentTurn === 'player';
    if (state.role === 'guest') return state.currentTurn === 'opponent';
    return false;
  },

  areBothWordsChosen: () => {
    const state = get();
    return state.playerWordChosen && state.opponentWordChosen;
  },

  // ─── Reset complet (retour accueil) ───────────────────
  resetGame: () =>
    set({
      role: null,
      isConnected: false,
      hostIpAddress: null,
      hostPort: 8080,
      hotspotSsid: '',
      hotspotPassword: '',
      gameState: 'waiting',
      playerWord: '',
      opponentWordLength: 0,
      revealedLetters: [],
      myWordRevealedLetters: [],
      proposedLetters: [],
      opponentProposedLetters: [],
      currentTurn: 'player',
      winner: null,
      playerWordChosen: false,
      opponentWordChosen: false,
    }),

  // ─── Reset partiel (rejouer) ───────────────────────────
  // Garde : role, isConnected, hostIpAddress
  // Remet à zéro : tout ce qui concerne la partie en cours
  resetGameForReplay: () =>
    set({
      gameState: 'waiting',
      playerWord: '',
      opponentWordLength: 0,
      revealedLetters: [],
      myWordRevealedLetters: [],
      proposedLetters: [],
      opponentProposedLetters: [],
      currentTurn: 'player',
      winner: null,
      playerWordChosen: false,
      opponentWordChosen: false,
    }),
}));

export default useGameStore;
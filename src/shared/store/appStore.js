import { create } from 'zustand';

const useAppStore = create((set) => ({
  // État des joueurs
  players: {
    player1: { name: 'Joueur 1', isReady: false },
    player2: { name: 'Joueur 2', isReady: false },
  },

  // Paramètres globaux
  settings: {
    soundEnabled: true,
    vibrationEnabled: true,
  },

  // Actions pour modifier l'état
  setPlayerName: (playerNumber, name) =>
    set((state) => ({
      players: {
        ...state.players,
        [`player${playerNumber}`]: {
          ...state.players[`player${playerNumber}`],
          name,
        },
      },
    })),

  setPlayerReady: (playerNumber, isReady) =>
    set((state) => ({
      players: {
        ...state.players,
        [`player${playerNumber}`]: {
          ...state.players[`player${playerNumber}`],
          isReady,
        },
      },
    })),

  toggleSound: () =>
    set((state) => ({
      settings: {
        ...state.settings,
        soundEnabled: !state.settings.soundEnabled,
      },
    })),

  toggleVibration: () =>
    set((state) => ({
      settings: {
        ...state.settings,
        vibrationEnabled: !state.settings.vibrationEnabled,
      },
    })),

  // Reset complet
  reset: () =>
    set({
      players: {
        player1: { name: 'Joueur 1', isReady: false },
        player2: { name: 'Joueur 2', isReady: false },
      },
    }),
}));

export default useAppStore;
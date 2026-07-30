import dictionary from '../data/dictionary.json';

/**
 * Normalise un mot
 * Supprime accents, met en majuscules, retire espaces
 */
export const normalizeWord = (word) => {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
};

/**
 * Vérifie si un mot existe dans le dictionnaire
 * Compare les versions normalisées
 */
export const isWordValid = (word) => {
  const normalizedInput = normalizeWord(word);

  // Cherche dans le dictionnaire en normalisant chaque mot
  return dictionary.some(
    (dictWord) => normalizeWord(dictWord) === normalizedInput
  );
};

/**
 * Vérifie le format du mot (longueur, caractères)
 */
export const isWordFormatValid = (word, maxLength = 15) => {
  const normalizedWord = normalizeWord(word);

  if (normalizedWord.length === 0 || normalizedWord.length > maxLength) {
    return false;
  }

  const onlyLetters = /^[A-Z]+$/;
  return onlyLetters.test(normalizedWord);
};

/**
 * Trouve toutes les positions d'une lettre dans un mot
 */
export const findLetterPositions = (word, letter) => {
  const normalizedWord = normalizeWord(word);
  const normalizedLetter = normalizeWord(letter);
  const positions = [];

  for (let i = 0; i < normalizedWord.length; i++) {
    if (normalizedWord[i] === normalizedLetter) {
      positions.push(i);
    }
  }

  return positions;
};

/**
 * Vérifie si le mot proposé correspond au mot secret
 */
export const isWordMatch = (secretWord, proposedWord) => {
  return normalizeWord(secretWord) === normalizeWord(proposedWord);
};

/**
 * Récupère un mot aléatoire du dictionnaire
 */
export const getRandomWord = () => {
  const randomIndex = Math.floor(Math.random() * dictionary.length);
  return dictionary[randomIndex];
};
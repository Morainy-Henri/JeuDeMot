const fs = require('fs');
const path = require('path');

// Dossier contenant les fichiers .txt
const LAROUSSE_DIR = path.join(__dirname, '../larousse');

// Fichier de sortie
const OUTPUT_FILE = path.join(
  __dirname,
  '../src/games/duel-de-mots/data/dictionary.json'
);

/**
 * Normalise un mot pour vérification uniquement
 * (on ne stocke pas la version normalisée)
 */
const normalizeForCheck = (word) => {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
};

/**
 * Vérifie si un mot est valide
 * On garde le mot original s'il passe la validation
 */
const isValidWord = (word) => {
  const normalized = normalizeForCheck(word);

  // Doit contenir uniquement des lettres (pas de tiret, espace, chiffre, etc.)
  const onlyLetters = /^[a-z]+$/;
  return onlyLetters.test(normalized);
};

/**
 * Conversion principale
 */
const convertDictionary = () => {
  console.log('🔄 Début de la conversion...');

  // Récupère tous les fichiers .txt du dossier larousse
  const files = fs.readdirSync(LAROUSSE_DIR)
    .filter(file => file.endsWith('.txt'))
    .sort(); // Ordre alphabétique

  console.log(`📁 ${files.length} fichiers trouvés :`, files);

  const allWords = new Set(); // Set pour éviter les doublons
  let totalLines = 0;
  let ignoredLines = 0;

  files.forEach((file) => {
    const filePath = path.join(LAROUSSE_DIR, file);
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    console.log(`\n📄 Traitement de ${file} (${lines.length} lignes)...`);

    lines.forEach((line) => {
      const word = line.trim();
      totalLines++;

      if (!word) {
        ignoredLines++;
        return; // Ligne vide
      }

      if (isValidWord(word)) {
        allWords.add(word); // Garde le mot original avec accents
      } else {
        ignoredLines++;
      }
    });
  });

  // Trie les mots alphabétiquement
  const sortedWords = Array.from(allWords).sort();

  // Crée le JSON
  const output = JSON.stringify(sortedWords, null, 2);

  // Écrit le fichier
  fs.writeFileSync(OUTPUT_FILE, output, 'utf-8');

  console.log('\n✅ Conversion terminée !');
  console.log(`📊 Statistiques :`);
  console.log(`   - Lignes totales lues : ${totalLines}`);
  console.log(`   - Lignes ignorées : ${ignoredLines}`);
  console.log(`   - Mots valides : ${sortedWords.length}`);
  console.log(`   - Fichier généré : ${OUTPUT_FILE}`);
};

// Lancement
convertDictionary();
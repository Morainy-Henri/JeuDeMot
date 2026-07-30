import { StyleSheet, Text, View, TextInput } from 'react-native';
import { useState } from 'react';
import { normalizeWord, isWordValid, findLetterPositions } from '../utils/wordUtils';
import { commonStyles } from '../../../shared/styles/commonStyles';
import { colors, spacing } from '../../../shared/styles/theme';

export default function GameScreen() {
  const [word, setWord] = useState('');

  // Gestion de la saisie : conversion auto en majuscules + filtrage
  const handleWordChange = (text) => {
    // Normaliser (enlever accents) puis filtrer uniquement les lettres
    const normalized = text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
      .toUpperCase() // Majuscules
      .replace(/[^A-Z]/g, ''); // Garde seulement A-Z
    
    setWord(normalized);
  };

  return (
    <View style={commonStyles.centeredContainer}>
      <Text style={commonStyles.title}>Test Dictionnaire</Text>
      
      <TextInput
        style={[commonStyles.input, styles.wordInput]}
        placeholder="Tape un mot"
        value={word}
        onChangeText={handleWordChange}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={15}
      />
      
      <View style={styles.resultBox}>
        <Text style={commonStyles.text}>
          Mot saisi : <Text style={styles.highlight}>{word || '-'}</Text>
        </Text>
        <Text style={commonStyles.text}>
          Valide dans le dico : <Text style={styles.highlight}>
            {word ? (isWordValid(word) ? '✅ Oui' : '❌ Non') : '-'}
          </Text>
        </Text>
        {word && (
          <Text style={commonStyles.text}>
            Positions du 'A' : <Text style={styles.highlight}>
              {JSON.stringify(findLetterPositions(word, 'A'))}
            </Text>
          </Text>
        )}
      </View>

      <View style={styles.hintBox}>
        <Text style={styles.hintText}>💡 Essaye : ecole, cafe, riviere</Text>
        <Text style={styles.hintText}>Les accents sont automatiquement enlevés</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wordInput: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 2,
  },
  resultBox: {
    backgroundColor: colors.gray.light,
    padding: spacing.lg,
    borderRadius: 10,
    width: '100%',
    marginTop: spacing.md,
  },
  highlight: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  hintBox: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.secondary + '20',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: colors.secondary,
  },
  hintText: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 5,
  },
});
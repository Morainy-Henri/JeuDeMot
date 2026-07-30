import { StyleSheet, View, Text, ScrollView, Dimensions } from 'react-native';
import {
  colors,
  spacing,
  typography,
  borderRadius,
} from '../../../shared/styles/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const calculateBoxSize = (wordLength) => {
  const availableWidth = SCREEN_WIDTH - spacing.lg * 6;
  const gap = 5;
  const totalGap = gap * (wordLength - 1);
  const boxWidth = Math.floor((availableWidth - totalGap) / wordLength);

  const minSize = 28;
  const maxSize = 46;

  const finalWidth = Math.max(minSize, Math.min(maxSize, boxWidth));
  const finalHeight = finalWidth + 6;
  const fontSize = Math.max(13, Math.min(20, finalWidth * 0.48));

  return { width: finalWidth, height: finalHeight, fontSize, gap };
};

/**
 * WordDisplay — Affichage des cases du mot
 *
 * Props :
 * - wordLength : int
 * - revealedLetters : [{ letter, position }]
 * - accentColor : string (override couleur des cases révélées)
 */
export default function WordDisplay({
  wordLength,
  revealedLetters,
  accentColor = colors.secondary,
}) {
  const letters = Array.from({ length: wordLength }, (_, index) => {
    const revealed = revealedLetters.find((r) => r.position === index);
    return revealed ? revealed.letter : null;
  });

  const boxSize = calculateBoxSize(wordLength);
  const needsScroll = wordLength > 11;

  const wordRow = (
    <View style={[styles.container, { gap: boxSize.gap }]}>
      {letters.map((letter, index) => {
        const isRevealed = !!letter;
        return (
          <View
            key={index}
            style={[
              styles.box,
              {
                width: boxSize.width,
                height: boxSize.height,
              },
              isRevealed
                ? {
                    backgroundColor: accentColor + '20',
                    borderColor: accentColor + '80',
                  }
                : styles.boxEmpty,
            ]}
          >
            {isRevealed ? (
              <Text
                style={[
                  styles.letter,
                  {
                    fontSize: boxSize.fontSize,
                    color: accentColor,
                  },
                ]}
              >
                {letter}
              </Text>
            ) : (
              <View style={styles.dash} />
            )}
          </View>
        );
      })}
    </View>
  );

  if (needsScroll) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {wordRow}
      </ScrollView>
    );
  }

  return <View style={styles.wrapper}>{wordRow}</View>;
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignItems: 'center',
  },
  box: {
    borderRadius: borderRadius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxEmpty: {
    backgroundColor: colors.surface,
    borderColor: colors.border.light,
  },
  letter: {
    fontWeight: typography.weights.extrabold,
    letterSpacing: 0.3,
  },
  dash: {
    width: 10,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.border.medium,
  },
});
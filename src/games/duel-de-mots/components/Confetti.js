import { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Dimensions } from 'react-native';

const { width: W, height: H } = Dimensions.get('window');

const CONFETTI_COLORS = [
  '#6366F1', // primary
  '#10B981', // secondary
  '#F59E0B', // warning
  '#EF4444', // danger
  '#818CF8', // primaryLight
  '#34D399', // secondaryLight
  '#FCD34D', // yellow
  '#F9A8D4', // pink
];

const CONFETTI_COUNT = 60;

function createPiece(index) {
  return {
    id: index,
    color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
    x: Math.random() * W,
    width: Math.random() * 8 + 5,
    height: Math.random() * 12 + 6,
    delay: Math.random() * 1200,
    duration: Math.random() * 1500 + 2000,
    isRect: Math.random() > 0.4,
  };
}

function ConfettiPiece({ piece }) {
  const translateY = useRef(new Animated.Value(-20)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const drift = (Math.random() - 0.5) * 120;

    Animated.sequence([
      Animated.delay(piece.delay),
      Animated.parallel([
        // Tombe vers le bas
        Animated.timing(translateY, {
          toValue: H * 0.85,
          duration: piece.duration,
          useNativeDriver: true,
        }),
        // Dérive latérale
        Animated.timing(translateX, {
          toValue: drift,
          duration: piece.duration,
          useNativeDriver: true,
        }),
        // Rotation
        Animated.timing(rotate, {
          toValue: Math.random() > 0.5 ? 8 : -8,
          duration: piece.duration,
          useNativeDriver: true,
        }),
        // Apparition puis disparition
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.delay(piece.duration - 700),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  }, []);

  const rotateInterpolate = rotate.interpolate({
    inputRange: [-8, 8],
    outputRange: ['-720deg', '720deg'],
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        {
          left: piece.x,
          width: piece.width,
          height: piece.height,
          backgroundColor: piece.color,
          borderRadius: piece.isRect ? 2 : piece.width / 2,
          opacity,
          transform: [
            { translateY },
            { translateX },
            { rotate: rotateInterpolate },
            { scale },
          ],
        },
      ]}
    />
  );
}

export default function Confetti({ active = true }) {
  const pieces = useRef(
    Array.from({ length: CONFETTI_COUNT }, (_, i) => createPiece(i))
  ).current;

  if (!active) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {pieces.map((piece) => (
        <ConfettiPiece key={piece.id} piece={piece} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  piece: {
    position: 'absolute',
    top: 0,
  },
});
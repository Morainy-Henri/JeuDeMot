import { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, borderRadius } from '../../../shared/styles/theme';

/**
 * GameInput — Input premium avec bouton envoyer + bouton clé (mot secret)
 *
 * Props :
 * - value : string
 * - onChangeText : fn
 * - onSubmit : fn
 * - isWordMode : bool
 * - onToggleMode : fn
 * - disabled : bool
 * - secretWord : string
 */
export default function GameInput({
  value,
  onChangeText,
  onSubmit,
  isWordMode,
  onToggleMode,
  disabled = false,
  secretWord = '',
}) {
  const [popoverVisible, setPopoverVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Animation bouton envoyer au press
  const sendScale = useRef(new Animated.Value(1)).current;

  const handleSendPress = () => {
    Animated.sequence([
      Animated.timing(sendScale, {
        toValue: 0.88,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(sendScale, {
        toValue: 1,
        tension: 120,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
    onSubmit();
  };

  const canSend = !disabled && value.length > 0;

  return (
    <View style={styles.wrapper}>
      {/* ─── Toggle Lettre / Mot ─── */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={styles.toggleSide}
          onPress={() => !disabled && onToggleMode(false)}
          activeOpacity={0.7}
        >
          <Ionicons
            name="text"
            size={13}
            color={!isWordMode ? colors.primary : colors.text.tertiary}
          />
          <Text
            style={[
              styles.toggleLabel,
              { color: !isWordMode ? colors.primary : colors.text.tertiary },
            ]}
          >
            Lettre
          </Text>
        </TouchableOpacity>

        {/* Switch custom */}
        <TouchableOpacity
          style={[
            styles.switchTrack,
            {
              backgroundColor: isWordMode
                ? colors.secondary
                : colors.primary,
            },
          ]}
          onPress={() => !disabled && onToggleMode(!isWordMode)}
          activeOpacity={0.9}
        >
          <Animated.View
            style={[
              styles.switchThumb,
              {
                alignSelf: isWordMode ? 'flex-end' : 'flex-start',
              },
            ]}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.toggleSide}
          onPress={() => !disabled && onToggleMode(true)}
          activeOpacity={0.7}
        >
          <Ionicons
            name="reorder-three"
            size={13}
            color={isWordMode ? colors.secondary : colors.text.tertiary}
          />
          <Text
            style={[
              styles.toggleLabel,
              {
                color: isWordMode ? colors.secondary : colors.text.tertiary,
              },
            ]}
          >
            Mot
          </Text>
        </TouchableOpacity>
      </View>

      {/* ─── Input row ─── */}
      <View style={styles.inputRow}>
        {/* Input */}
        <View
          style={[
            styles.inputContainer,
            isFocused && !disabled && styles.inputContainerFocused,
            disabled && styles.inputContainerDisabled,
          ]}
        >
          <TextInput
            style={styles.input}
            placeholder={
              disabled
                ? "Tour de l'adversaire..."
                : isWordMode
                ? 'Tape un mot...'
                : 'Tape une lettre...'
            }
            placeholderTextColor={colors.text.tertiary}
            value={value}
            onChangeText={onChangeText}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            maxLength={isWordMode ? 15 : 1}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!disabled}
            // ✅ Fix Android texte blanc sur fond blanc
            color={colors.text.primary}
            underlineColorAndroid="transparent"
          />
        </View>

        {/* Bouton clé (mot secret) */}
        <TouchableOpacity
          style={styles.keyButton}
          onPress={() => setPopoverVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="key" size={18} color={colors.text.secondary} />
        </TouchableOpacity>

        {/* Bouton envoyer */}
        <Animated.View style={{ transform: [{ scale: sendScale }] }}>
          <TouchableOpacity
            onPress={handleSendPress}
            disabled={!canSend}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={
                canSend
                  ? isWordMode
                    ? [colors.secondary, colors.secondaryDark]
                    : [colors.primary, colors.primaryDark]
                  : [colors.gray.light, colors.gray.medium]
              }
              style={styles.sendButton}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons
                name="paper-plane"
                size={20}
                color={canSend ? colors.white : colors.text.tertiary}
              />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* ─── Popover mot secret ─── */}
      <SecretWordPopover
        visible={popoverVisible}
        secretWord={secretWord}
        onClose={() => setPopoverVisible(false)}
      />
    </View>
  );
}

// ─────────────────────────────────────────────────────────
// Popover mot secret
// ─────────────────────────────────────────────────────────
function SecretWordPopover({ visible, secretWord, onClose }) {
  const slideAnim = useRef(new Animated.Value(8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Animation entrée/sortie
  const animate = (show) => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: show ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: show ? 0 : 8,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  if (visible) animate(true);

  const handleClose = () => {
    animate(false);
    setTimeout(onClose, 200);
  };

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.popoverOverlay} onPress={handleClose}>
        <Animated.View
          style={[
            styles.popover,
            {
              opacity: opacityAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Flèche */}
          <View style={styles.popoverArrow} />

          {/* Contenu */}
          <View style={styles.popoverContent}>
            <View style={styles.popoverHeader}>
              <Ionicons name="key" size={14} color={colors.primary} />
              <Text style={styles.popoverTitle}>Mon mot secret</Text>
            </View>

            <Text style={styles.popoverWord}>{secretWord}</Text>

            <View style={styles.popoverHintRow}>
              <Ionicons
                name="shield-checkmark"
                size={12}
                color={colors.text.tertiary}
              />
              <Text style={styles.popoverHint}>
                Garde bien ton mot secret, ne le montre pas à ton adversaire !
              </Text>
            </View>
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },

  // ─── Toggle ───────────────────────────────────────
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  toggleSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toggleLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  switchTrack: {
    width: 42,
    height: 22,
    borderRadius: borderRadius.full,
    padding: 3,
    justifyContent: 'center',
  },
  switchThumb: {
    width: 16,
    height: 16,
    borderRadius: borderRadius.full,
    backgroundColor: colors.white,
  },

  // ─── Input row ────────────────────────────────────
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.full,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: 50,
    justifyContent: 'center',
  },
  inputContainerFocused: {
    borderColor: colors.primary + '80',
  },
  inputContainerDisabled: {
    backgroundColor: colors.gray.light,
    opacity: 0.7,
  },
  input: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    backgroundColor: 'transparent',
    padding: 0,
    margin: 0,
  },

  // ─── Bouton clé ───────────────────────────────────
  keyButton: {
    width: 46,
    height: 46,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border.light,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Bouton envoyer ───────────────────────────────
  sendButton: {
    width: 50,
    height: 50,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Popover ──────────────────────────────────────
  popoverOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'flex-end',
    paddingBottom: 140,
    paddingHorizontal: spacing.xl,
  },
  popover: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border.light,
    overflow: 'visible',
  },
  popoverArrow: {
    position: 'absolute',
    bottom: -8,
    right: 64,
    width: 14,
    height: 14,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border.light,
    transform: [{ rotate: '45deg' }],
  },
  popoverContent: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  popoverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  popoverTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.text.secondary,
    letterSpacing: 0.3,
  },
  popoverWord: {
    fontSize: typography.sizes.xxxl,
    fontWeight: typography.weights.extrabold,
    color: colors.primary,
    letterSpacing: 4,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  popoverHintRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  popoverHint: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    lineHeight: 16,
  },
});
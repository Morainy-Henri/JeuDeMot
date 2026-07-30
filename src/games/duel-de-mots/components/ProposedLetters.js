import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  spacing,
  typography,
  borderRadius,
} from '../../../shared/styles/theme';

/**
 * Historique dépliable des propositions
 *
 * Props :
 * - history : [{ author: 'me'|'opponent', type: 'letter'|'word', value: string, success: bool }]
 */
export default function ProposedLetters({ history = [] }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');

  if (history.length === 0) return null;

  const filtered =
    filter === 'all'
      ? history
      : history.filter((h) => h.author === filter);

  return (
    <View style={styles.wrapper}>
      {/* ─── Header cliquable ─── */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => setOpen(!open)}
        activeOpacity={0.85}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="time" size={16} color={colors.warning} />
          <Text style={styles.headerTitle}>HISTORIQUE</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{history.length}</Text>
          </View>
        </View>
        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.warning}
        />
      </TouchableOpacity>

      {/* ─── Contenu déplié ─── */}
      {open && (
        <View style={styles.body}>
          {/* Filtres */}
          <View style={styles.filters}>
            {[
              { key: 'all', label: 'Tous', icon: null },
              { key: 'me', label: 'Moi', icon: 'person' },
              { key: 'opponent', label: 'Lui', icon: 'person-outline' },
            ].map((f) => (
              <TouchableOpacity
                key={f.key}
                style={[
                  styles.chip,
                  filter === f.key && styles.chipActive,
                ]}
                onPress={() => setFilter(f.key)}
                activeOpacity={0.8}
              >
                {f.icon && (
                  <Ionicons
                    name={f.icon}
                    size={11}
                    color={
                      filter === f.key ? colors.white : colors.text.secondary
                    }
                  />
                )}
                <Text
                  style={[
                    styles.chipText,
                    filter === f.key && styles.chipTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ─── Vue filtrée (Moi / Lui) → inline ─── */}
          {filter !== 'all' ? (
            <View style={styles.inlineBox}>
              {filtered.length === 0 ? (
                <Text style={styles.emptyText}>Aucune proposition</Text>
              ) : (
                <Text style={styles.inlineText}>
                  {filtered.map((item, idx) => (
                    <Text key={idx}>
                      <Text
                        style={{
                          color: item.success
                            ? colors.secondary
                            : colors.danger,
                          fontWeight: typography.weights.extrabold,
                          fontSize: typography.sizes.md,
                        }}
                      >
                        {item.value}
                      </Text>
                      {idx < filtered.length - 1 && (
                        <Text style={styles.sep}> · </Text>
                      )}
                    </Text>
                  ))}
                </Text>
              )}
            </View>
          ) : (
            /* ─── Vue Tous → liste détaillée ─── */
            <ScrollView
              style={styles.listScroll}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
            >
              <View style={styles.list}>
                {filtered.map((item, idx) => (
                  <HistoryRow key={idx} item={item} />
                ))}
              </View>
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
}

function HistoryRow({ item }) {
  const isMe = item.author === 'me';
  const authorColor = isMe ? colors.primary : colors.secondary;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: authorColor + '08',
          borderColor: authorColor + '25',
          flexDirection: isMe ? 'row' : 'row-reverse',
        },
      ]}
    >
      {/* Avatar */}
      <View style={[styles.rowAvatar, { backgroundColor: authorColor + '18' }]}>
        <Ionicons
          name={isMe ? 'person' : 'person-outline'}
          size={11}
          color={authorColor}
        />
      </View>

      {/* Contenu */}
      <View
        style={[
          styles.rowContent,
          { alignItems: isMe ? 'flex-start' : 'flex-end' },
        ]}
      >
        <Text style={styles.rowType}>
          {item.type === 'letter' ? 'LETTRE' : 'MOT'}{' '}
          <Text style={[styles.rowValue, { color: authorColor }]}>
            {item.value}
          </Text>
        </Text>
      </View>

      {/* Résultat */}
      <View
        style={[
          styles.rowResult,
          {
            backgroundColor: item.success
              ? colors.secondary + '18'
              : colors.danger + '18',
          },
        ]}
      >
        <Ionicons
          name={item.success ? 'checkmark' : 'close'}
          size={13}
          color={item.success ? colors.secondary : colors.danger}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.warning + '10',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.warning + '30',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.extrabold,
    color: colors.warning,
    letterSpacing: 2,
  },
  countBadge: {
    backgroundColor: colors.warning + '25',
    borderRadius: borderRadius.full,
    paddingHorizontal: 7,
    paddingVertical: 1,
  },
  countText: {
    fontSize: 11,
    fontWeight: typography.weights.extrabold,
    color: colors.warning,
  },

  // ─── Body ───────────────────────────────────────
  body: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },

  // ─── Filtres ────────────────────────────────────
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.secondary,
  },
  chipTextActive: {
    color: colors.white,
  },

  // ─── Inline (Moi/Lui) ───────────────────────────
  inlineBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  inlineText: {
    textAlign: 'center',
    flexWrap: 'wrap',
    lineHeight: 24,
  },
  sep: {
    color: colors.text.tertiary,
    fontWeight: typography.weights.regular,
    fontSize: typography.sizes.md,
  },
  emptyText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    fontStyle: 'italic',
  },

  // ─── Liste détaillée ────────────────────────────
  listScroll: {
    maxHeight: 220,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
  },
  rowAvatar: {
    width: 22,
    height: 22,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: {
    flex: 1,
  },
  rowType: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
    letterSpacing: 0.8,
  },
  rowValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.extrabold,
    letterSpacing: 0.5,
  },
  rowResult: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
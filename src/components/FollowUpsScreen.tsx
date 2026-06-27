import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '../context/DataContext';
import { followUpItemKey } from '../lib/followups';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { FollowUpItem } from '../lib/types';
import { FollowUpCalendarView } from './FollowUpCalendarView';
import { FollowUpCard } from './FollowUpCard';
import { FollowUpDetailScreen } from './FollowUpDetailScreen';

type FilterKey = FollowUpItem['urgency'];
type ViewMode = 'list' | 'calendar';

const FILTERS: {
  key: FilterKey;
  label: string;
  color: string;
  bg: string;
}[] = [
  { key: 'overdue', label: 'Overdue', color: colors.filterOverdue, bg: colors.filterOverdueBg },
  { key: 'today', label: 'Now', color: colors.filterNow, bg: colors.filterNowBg },
  { key: 'upcoming', label: 'Upcoming', color: colors.filterUpcoming, bg: colors.filterUpcomingBg },
];

function SegmentSwitch({
  counts,
  active,
  onChange,
}: {
  counts: Record<FilterKey, number>;
  active: FilterKey;
  onChange: (key: FilterKey) => void;
}) {
  return (
    <View style={styles.segmentTrack}>
      {FILTERS.map(({ key, label, color, bg }) => {
        const selected = active === key;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            style={[
              styles.segment,
              selected && { backgroundColor: bg },
            ]}
          >
            <Text
              style={[
                styles.segmentCount,
                { color: selected ? color : colors.textTertiary },
              ]}
            >
              {counts[key]}
            </Text>
            <Text
              style={[
                styles.segmentLabel,
                selected && { color, fontFamily: fonts.semibold },
              ]}
            >
              {label}
            </Text>
            {selected && (
              <View style={[styles.segmentIndicator, { backgroundColor: color }]} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function FollowUpsScreen() {
  const { followUps, sentFollowUps, loading } = useData();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<FollowUpItem | null>(null);
  const [edits, setEdits] = useState<Record<string, string>>({});

  const messageKey = (item: FollowUpItem) => followUpItemKey(item);

  const getMessage = (item: FollowUpItem) =>
    edits[messageKey(item)] ?? item.message;

  const setMessage = (item: FollowUpItem, text: string) => {
    setEdits((prev) => ({ ...prev, [messageKey(item)]: text }));
  };

  const counts = useMemo(
    () => ({
      overdue: followUps.filter((f) => f.urgency === 'overdue').length,
      today: followUps.filter((f) => f.urgency === 'today').length,
      upcoming: followUps.filter((f) => f.urgency === 'upcoming').length,
    }),
    [followUps]
  );

  const defaultFilter = useMemo((): FilterKey => {
    if (counts.overdue > 0) return 'overdue';
    if (counts.today > 0) return 'today';
    return 'upcoming';
  }, [counts.overdue, counts.today]);

  const [filter, setFilter] = useState<FilterKey>(defaultFilter);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const activeFilter = followUps.length > 0 ? filter : defaultFilter;

  const filtered = useMemo(
    () => followUps.filter((f) => f.urgency === activeFilter),
    [followUps, activeFilter]
  );

  const totalPending = followUps.length;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Follow-Ups</Text>
            <Text style={styles.subtitle}>
              {totalPending === 0
                ? 'Nothing pending right now'
                : `${totalPending} pending`}
            </Text>
          </View>
          <Pressable
            onPress={() =>
              setViewMode((mode) => (mode === 'list' ? 'calendar' : 'list'))
            }
            hitSlop={8}
            style={({ pressed }) => [
              styles.viewToggle,
              pressed && styles.viewTogglePressed,
            ]}
            accessibilityLabel={
              viewMode === 'list' ? 'Switch to calendar view' : 'Switch to list view'
            }
          >
            <Ionicons
              name={viewMode === 'list' ? 'calendar-outline' : 'list-outline'}
              size={22}
              color={colors.text}
            />
          </Pressable>
        </View>
      </View>

      {viewMode === 'list' ? (
        <>
          <View style={styles.segmentWrap}>
            <SegmentSwitch counts={counts} active={activeFilter} onChange={setFilter} />
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.list,
              { paddingBottom: insets.bottom + 110 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {loading ? (
              <Text style={styles.empty}>Loading…</Text>
            ) : filtered.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>
                  {totalPending === 0
                    ? 'All caught up'
                    : `No ${FILTERS.find((f) => f.key === activeFilter)?.label.toLowerCase()} follow-ups`}
                </Text>
                <Text style={styles.emptyBody}>
                  {totalPending === 0
                    ? 'Add leads, schedule follow-ups, or move stages on the pipeline.'
                    : 'Switch to another tab above to see other follow-ups.'}
                </Text>
              </View>
            ) : (
              filtered.map((item) => (
                <FollowUpCard
                  key={messageKey(item)}
                  item={item}
                  message={getMessage(item)}
                  onMessageChange={(text) => setMessage(item, text)}
                  onOpenDetail={setSelected}
                />
              ))
            )}
          </ScrollView>
        </>
      ) : (
        <FollowUpCalendarView
          followUps={followUps}
          onOpenDetail={setSelected}
          bottomInset={insets.bottom + 110}
        />
      )}

      <FollowUpDetailScreen
        item={selected}
        message={selected ? getMessage(selected) : ''}
        onMessageChange={(text) => selected && setMessage(selected, text)}
        sentFollowUps={sentFollowUps}
        onClose={() => setSelected(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  viewToggle: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginTop: 2,
  },
  viewTogglePressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.borderStrong,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: typography.title,
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  segmentWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  segmentTrack: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 3,
    gap: 2,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: radius.sm + 2,
    position: 'relative',
  },
  segmentCount: {
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 24,
  },
  segmentLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.small,
    color: colors.textSecondary,
    marginTop: 1,
  },
  segmentIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 20,
    height: 3,
    borderRadius: 2,
  },
  list: {
    paddingHorizontal: spacing.lg,
  },
  empty: {
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  emptyState: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.heading,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: fonts.regular,
    fontSize: typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});

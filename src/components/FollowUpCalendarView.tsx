import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  addMonthsDate,
  buildMonthGrid,
  countFollowUpsByDate,
  dateKey,
  followUpItemKey,
  followUpsOnDate,
  formatDueDate,
  heatLevel,
  isSameCalendarDay,
  startOfMonthDate,
  urgencyColor,
  urgencyLabel,
} from '../lib/followups';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { FollowUpItem, STAGE_COLORS, leadDisplayName } from '../lib/types';
import { LineChevron } from './LineChevron';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const HEAT_AMBER = [
  'transparent',
  'rgba(201, 146, 10, 0.16)',
  'rgba(201, 146, 10, 0.32)',
  'rgba(201, 146, 10, 0.52)',
  'rgba(201, 146, 10, 0.78)',
] as const;

const HEAT_OVERDUE = [
  'transparent',
  'rgba(214, 59, 59, 0.14)',
  'rgba(214, 59, 59, 0.28)',
  'rgba(214, 59, 59, 0.46)',
  'rgba(214, 59, 59, 0.68)',
] as const;

interface Props {
  followUps: FollowUpItem[];
  onOpenDetail: (item: FollowUpItem) => void;
  bottomInset?: number;
}

export function FollowUpCalendarView({
  followUps,
  onOpenDetail,
  bottomInset = 0,
}: Props) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewMonth, setViewMonth] = useState(() => startOfMonthDate(today));
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    const hasToday = followUps.some((item) =>
      isSameCalendarDay(item.dueDate, today)
    );
    return hasToday ? today : null;
  });

  const countsByDate = useMemo(
    () => countFollowUpsByDate(followUps),
    [followUps]
  );

  const monthCells = useMemo(() => buildMonthGrid(viewMonth), [viewMonth]);

  const monthCounts = useMemo(() => {
    const values: number[] = [];
    for (const date of monthCells) {
      if (!date) continue;
      const count = countsByDate.get(dateKey(date));
      if (count) values.push(count);
    }
    return values;
  }, [monthCells, countsByDate]);

  const maxMonthCount = monthCounts.length > 0 ? Math.max(...monthCounts) : 0;

  const monthLabel = viewMonth.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  const selectedItems = selectedDate
    ? followUpsOnDate(followUps, selectedDate)
    : [];

  const getDayMeta = (date: Date) => {
    const count = countsByDate.get(dateKey(date)) ?? 0;
    const items = followUpsOnDate(followUps, date);
    const hasOverdue = items.some((item) => item.urgency === 'overdue');
    const level = heatLevel(count, maxMonthCount);
    return { count, hasOverdue, level };
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: bottomInset + spacing.md },
      ]}
    >
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Follow-up load</Text>
        <View style={styles.legendRow}>
          <Text style={styles.legendLabel}>Light</Text>
          <View style={styles.legendGradient}>
            {[1, 2, 3, 4].map((level) => (
              <View
                key={level}
                style={[
                  styles.legendSwatch,
                  { backgroundColor: HEAT_AMBER[level], flex: 1 },
                ]}
              />
            ))}
          </View>
          <Text style={[styles.legendLabel, styles.legendLabelEnd]}>Heavy</Text>
        </View>
        <Text style={styles.legendHint}>
          Darker days have more follow-ups due. Red tint = overdue items.
        </Text>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <Pressable
            onPress={() => setViewMonth((m) => addMonthsDate(m, -1))}
            hitSlop={8}
            style={({ pressed }) => [
              styles.monthNavBtn,
              pressed && styles.monthNavBtnPressed,
            ]}
          >
            <LineChevron direction="left" size={18} color={colors.text} />
          </Pressable>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <Pressable
            onPress={() => setViewMonth((m) => addMonthsDate(m, 1))}
            hitSlop={8}
            style={({ pressed }) => [
              styles.monthNavBtn,
              pressed && styles.monthNavBtnPressed,
            ]}
          >
            <LineChevron direction="right" size={18} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.weekdayRow}>
          {WEEKDAYS.map((d) => (
            <Text key={d} style={styles.weekday}>
              {d}
            </Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {monthCells.map((date, i) => {
            if (!date) {
              return <View key={`empty-${i}`} style={styles.dayCell} />;
            }

            const { count, hasOverdue, level } = getDayMeta(date);
            const isSelected =
              selectedDate !== null && isSameCalendarDay(date, selectedDate);
            const isToday = isSameCalendarDay(date, today);
            const heatPalette = hasOverdue ? HEAT_OVERDUE : HEAT_AMBER;

            return (
              <Pressable
                key={date.toISOString()}
                onPress={() => setSelectedDate(date)}
                style={({ pressed }) => [
                  styles.dayCell,
                  count > 0 && { backgroundColor: heatPalette[level] },
                  isToday && !isSelected && styles.dayCellToday,
                  isSelected && styles.dayCellSelected,
                  pressed && styles.dayCellPressed,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    isSelected && styles.dayTextSelected,
                    count === 0 && styles.dayTextMuted,
                  ]}
                >
                  {date.getDate()}
                </Text>
                {count > 0 ? (
                  <Text
                    style={[
                      styles.dayCount,
                      isSelected && styles.dayCountSelected,
                      hasOverdue && !isSelected && styles.dayCountOverdue,
                    ]}
                  >
                    {count}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.dayPanel}>
        {selectedDate ? (
          <>
            <View style={styles.dayPanelHeader}>
              <Text style={styles.dayPanelTitle}>
                {formatDueDate(selectedDate)}
              </Text>
              <Text style={styles.dayPanelMeta}>
                {selectedItems.length === 0
                  ? 'No follow-ups'
                  : `${selectedItems.length} follow-up${selectedItems.length === 1 ? '' : 's'}`}
              </Text>
            </View>

            {selectedItems.length === 0 ? (
              <Text style={styles.dayPanelEmpty}>
                Nothing scheduled for this day — pick another date on the
                calendar.
              </Text>
            ) : (
              selectedItems.map((item) => (
                <Pressable
                  key={followUpItemKey(item)}
                  onPress={() => onOpenDetail(item)}
                  style={({ pressed }) => [
                    styles.dayItem,
                    pressed && styles.dayItemPressed,
                  ]}
                >
                  <View style={styles.dayItemTop}>
                    <View style={styles.dayItemLead}>
                      <Text style={styles.dayItemName} numberOfLines={1}>
                        {leadDisplayName(item.lead)}
                      </Text>
                      <View style={styles.dayItemStageRow}>
                        <View
                          style={[
                            styles.stageDot,
                            { backgroundColor: STAGE_COLORS[item.lead.stage] },
                          ]}
                        />
                        <Text style={styles.dayItemStage} numberOfLines={1}>
                          {item.kind === 'scheduled'
                            ? 'Scheduled'
                            : item.lead.stage}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.dayItemUrgency,
                        { color: urgencyColor(item.urgency) },
                      ]}
                      numberOfLines={2}
                    >
                      {urgencyLabel(item)}
                    </Text>
                  </View>
                  <Text style={styles.dayItemMessage} numberOfLines={2}>
                    {item.message}
                  </Text>
                  <View style={styles.dayItemAction}>
                    <Text style={styles.dayItemActionText}>View details</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={14}
                      color={colors.textSecondary}
                    />
                  </View>
                </Pressable>
              ))
            )}
          </>
        ) : (
          <Text style={styles.dayPanelEmpty}>
            Tap a day on the calendar to see who you need to follow up with.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
  },
  legend: {
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  legendTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  legendGradient: {
    flex: 1,
    flexDirection: 'row',
    gap: 3,
  },
  legendSwatch: {
    height: 20,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  legendLabel: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textTertiary,
    width: 36,
  },
  legendLabelEnd: {
    textAlign: 'right',
  },
  legendHint: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  calendarCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  monthNavBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  monthNavBtnPressed: {
    backgroundColor: colors.primaryMuted,
  },
  monthLabel: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: typography.small,
    color: colors.textTertiary,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    position: 'relative',
  },
  dayCellToday: {
    borderWidth: 2,
    borderColor: colors.text,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
  },
  dayCellPressed: {
    opacity: 0.85,
  },
  dayText: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.text,
  },
  dayTextSelected: {
    color: '#FFFFFF',
    fontFamily: fonts.semibold,
  },
  dayTextMuted: {
    color: colors.textSecondary,
  },
  dayCount: {
    position: 'absolute',
    bottom: 4,
    fontFamily: fonts.semibold,
    fontSize: 9,
    color: colors.filterUpcoming,
  },
  dayCountSelected: {
    color: '#FFFFFF',
  },
  dayCountOverdue: {
    color: colors.filterOverdue,
  },
  dayPanel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  dayPanelHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  dayPanelTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    flex: 1,
  },
  dayPanelMeta: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  dayPanelEmpty: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  dayItem: {
    paddingVertical: spacing.sm + 2,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  dayItemPressed: {
    backgroundColor: colors.primaryMuted,
    marginHorizontal: -spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  dayItemTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 6,
  },
  dayItemLead: {
    flex: 1,
    minWidth: 0,
  },
  dayItemName: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  dayItemStageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  stageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  dayItemStage: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  dayItemUrgency: {
    fontFamily: fonts.semibold,
    fontSize: typography.small,
    textAlign: 'right',
    flexShrink: 0,
    maxWidth: '42%',
    lineHeight: 16,
  },
  dayItemMessage: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  dayItemAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: spacing.sm,
  },
  dayItemActionText: {
    fontFamily: fonts.medium,
    fontSize: typography.small,
    color: colors.textSecondary,
  },
});

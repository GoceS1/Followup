import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  addDaysFromToday,
  dueDateISO,
  formatDueDate,
  isSameCalendarDay,
  presetDaysForDate,
  SEND_DATE_PRESETS,
} from '../lib/followups';
import { fonts } from '../lib/fonts';
import { colors, input, radius, spacing, typography } from '../lib/theme';
import { LineChevron } from './LineChevron';

interface Props {
  value: Date;
  onChange: (date: Date) => void;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function startOfMonth(date: Date): Date {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return startOfMonth(d);
}

function buildMonthGrid(viewMonth: Date): (Date | null)[] {
  const first = startOfMonth(viewMonth);
  const startPad = first.getDay();
  const daysInMonth = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0
  ).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(first.getFullYear(), first.getMonth(), day));
  }
  return cells;
}

function CalendarModal({
  visible,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: Date;
  onSelect: (date: Date) => void;
  onClose: () => void;
}) {
  const [viewMonth, setViewMonth] = useState(startOfMonth(value));
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const cells = useMemo(() => buildMonthGrid(viewMonth), [viewMonth]);
  const monthLabel = viewMonth.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.calendarOverlay} onPress={onClose}>
        <Pressable style={styles.calendarSheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.calendarHeader}>
            <Pressable
              onPress={() => setViewMonth((m) => addMonths(m, -1))}
              hitSlop={8}
              style={({ pressed }) => [styles.monthNavBtn, pressed && styles.monthNavBtnPressed]}
            >
              <LineChevron direction="left" size={18} color={colors.text} />
            </Pressable>
            <Text style={styles.monthLabel}>{monthLabel}</Text>
            <Pressable
              onPress={() => setViewMonth((m) => addMonths(m, 1))}
              hitSlop={8}
              style={({ pressed }) => [styles.monthNavBtn, pressed && styles.monthNavBtnPressed]}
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
            {cells.map((date, i) => {
              if (!date) {
                return <View key={`empty-${i}`} style={styles.dayCell} />;
              }
              const isPast = date.getTime() < today.getTime();
              const isSelected = isSameCalendarDay(date, value);
              const isToday = isSameCalendarDay(date, today);
              return (
                <Pressable
                  key={date.toISOString()}
                  disabled={isPast}
                  onPress={() => {
                    onSelect(date);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.dayCell,
                    isSelected && styles.dayCellSelected,
                    isToday && !isSelected && styles.dayCellToday,
                    isPast && styles.dayCellPast,
                    pressed && !isPast && styles.dayCellPressed,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected && styles.dayTextSelected,
                      isPast && styles.dayTextPast,
                    ]}
                  >
                    {date.getDate()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function SendDatePicker({ value, onChange }: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const matchedPresetDays = presetDaysForDate(value);
  const isCustomDate = matchedPresetDays === null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.summary}>{formatDueDate(value)}</Text>

      <View style={styles.presetList}>
        {SEND_DATE_PRESETS.map((preset) => {
          const date = addDaysFromToday(preset.days);
          const isSelected = matchedPresetDays === preset.days;
          return (
            <Pressable
              key={preset.key}
              onPress={() => onChange(date)}
              style={({ pressed }) => [
                styles.presetOption,
                isSelected && styles.presetOptionSelected,
                pressed && styles.presetOptionPressed,
              ]}
            >
              <Text
                style={[styles.presetLabel, isSelected && styles.presetLabelSelected]}
              >
                {preset.label}
              </Text>
              <Text style={styles.presetMeta}>{formatDueDate(date)}</Text>
            </Pressable>
          );
        })}

        <Pressable
          onPress={() => setCalendarOpen(true)}
          style={({ pressed }) => [
            styles.presetOption,
            styles.calendarOption,
            isCustomDate && styles.presetOptionSelected,
            pressed && styles.presetOptionPressed,
          ]}
        >
          <Text
            style={[styles.presetLabel, isCustomDate && styles.presetLabelSelected]}
          >
            Pick on calendar
          </Text>
          <Text style={styles.presetMeta}>
            {isCustomDate ? formatDueDate(value) : 'Choose any date'}
          </Text>
        </Pressable>
      </View>

      <CalendarModal
        visible={calendarOpen}
        value={value}
        onSelect={onChange}
        onClose={() => setCalendarOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  summary: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  presetList: {
    gap: spacing.sm,
  },
  presetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: input.height + 8,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    gap: spacing.sm,
  },
  presetOptionSelected: {
    borderColor: colors.text,
    backgroundColor: colors.primaryMuted,
  },
  presetOptionPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.text,
  },
  calendarOption: {
    marginTop: spacing.xs,
  },
  presetLabel: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    flex: 1,
  },
  presetLabelSelected: {
    fontFamily: fonts.semibold,
  },
  presetMeta: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 0,
    textAlign: 'right',
  },
  calendarOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  calendarSheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  calendarHeader: {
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
    borderRadius: radius.full,
  },
  dayCellSelected: {
    backgroundColor: colors.primary,
  },
  dayCellToday: {
    borderWidth: 2,
    borderColor: colors.text,
  },
  dayCellPast: {
    opacity: 0.35,
  },
  dayCellPressed: {
    backgroundColor: colors.primaryMuted,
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
  dayTextPast: {
    color: colors.textTertiary,
  },
});

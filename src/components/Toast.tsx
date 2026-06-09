import React, { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { STAGE_COLORS, Stage } from '../lib/types';
import { LineUndo } from './LineChevron';

export type MoveToastData = {
  leadId: number;
  leadName: string;
  stage: Stage;
  previousStage: Stage;
};

interface Props {
  move: MoveToastData | null;
  bottom: number;
  onHide: () => void;
  onUndo?: () => void;
  durationMs?: number;
}

export function Toast({ move, bottom, onHide, onUndo, durationMs = 2400 }: Props) {
  useEffect(() => {
    if (!move) return;
    const timer = setTimeout(onHide, durationMs);
    return () => clearTimeout(timer);
  }, [move, onHide, durationMs]);

  if (!move) return null;

  return (
    <View style={[styles.wrapper, { bottom }]} pointerEvents="box-none">
      {onUndo && (
        <View style={styles.undoRow} pointerEvents="box-none">
          <Pressable
            onPress={onUndo}
            hitSlop={8}
            accessibilityLabel="Undo move"
            style={({ pressed }) => [styles.undoBtn, pressed && styles.undoBtnPressed]}
          >
            <LineUndo size={20} color={colors.text} />
          </Pressable>
        </View>
      )}
      <View style={styles.toast}>
        <View style={styles.messageRow}>
          <Text style={styles.text} numberOfLines={1} ellipsizeMode="tail">
            Moved {move.leadName} to{' '}
          </Text>
          <View
            style={[styles.stageDot, { backgroundColor: STAGE_COLORS[move.stage] }]}
          />
          <Text style={[styles.text, styles.stageText]} numberOfLines={1}>
            {move.stage}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 100,
  },
  undoRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  undoBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  undoBtnPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.borderStrong,
  },
  toast: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingVertical: 16,
    paddingHorizontal: spacing.lg,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  messageRow: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minWidth: 0,
  },
  text: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    lineHeight: 22,
    flexShrink: 1,
  },
  stageText: {
    flexShrink: 0,
  },
  stageDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
});

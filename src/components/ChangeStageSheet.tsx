import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getPipelineNext } from '../lib/pipeline';
import { fonts } from '../lib/fonts';
import { colors, input, radius, spacing, typography } from '../lib/theme';
import { Lead, STAGE_COLORS, STAGES, Stage } from '../lib/types';
import { LineArrowRight } from './LineChevron';

function StagePill({
  stage,
  label,
  muted = false,
}: {
  stage?: Stage;
  label?: string;
  muted?: boolean;
}) {
  return (
    <View style={[styles.pill, muted && styles.pillMuted]}>
      {stage && (
        <View style={[styles.pillDot, { backgroundColor: STAGE_COLORS[stage] }]} />
      )}
      <Text
        style={[styles.pillText, muted && styles.pillTextMuted]}
        numberOfLines={1}
      >
        {stage ?? label}
      </Text>
    </View>
  );
}

interface Props {
  lead: Lead | null;
  onClose: () => void;
  onSelectStage: (stage: Stage) => void;
}

export function ChangeStageSheet({ lead, onClose, onSelectStage }: Props) {
  return (
    <Modal
      visible={lead !== null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      {lead ? (
        <Pressable style={styles.overlay} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.handle} />

            <Text style={styles.name}>
              {lead.first_name} {lead.last_name}
            </Text>

            <View style={styles.flowRow}>
              <StagePill stage={lead.stage} />
              <LineArrowRight size={20} color={colors.text} />
              <StagePill label="New stage" muted />
            </View>

            <Text style={styles.subtitle}>Change stage</Text>

            <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
              {STAGES.map((stage) => {
                const isCurrent = lead.stage === stage;
                const isSuggested =
                  !isCurrent && getPipelineNext(lead.stage) === stage;

                return (
                  <Pressable
                    key={stage}
                    disabled={isCurrent}
                    onPress={() => onSelectStage(stage)}
                    style={({ pressed }) => [
                      styles.option,
                      isCurrent && styles.optionCurrent,
                      isSuggested && styles.optionSuggested,
                      pressed && !isCurrent && styles.optionPressed,
                    ]}
                  >
                    <View style={styles.optionLeft}>
                      <View
                        style={[
                          styles.optionDot,
                          { backgroundColor: STAGE_COLORS[stage] },
                        ]}
                      />
                      <Text
                        style={[
                          styles.optionText,
                          isCurrent && styles.optionTextCurrent,
                        ]}
                      >
                        {stage}
                      </Text>
                    </View>
                    {isCurrent ? (
                      <Text style={styles.optionMeta}>Current</Text>
                    ) : isSuggested ? (
                      <Text style={styles.optionMeta}>Next stage</Text>
                    ) : (
                      <LineArrowRight size={16} color={colors.textTertiary} />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
    zIndex: 1000,
    elevation: 1000,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + 24,
    maxHeight: '85%',
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.borderStrong,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  name: {
    fontFamily: fonts.bold,
    fontSize: typography.heading,
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
    flexWrap: 'wrap',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.text,
    maxWidth: '42%',
  },
  pillMuted: {
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  pillDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  pillText: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.text,
    flexShrink: 1,
  },
  pillTextMuted: {
    fontFamily: fonts.medium,
    color: colors.textTertiary,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  list: {
    maxHeight: 400,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: input.height + 8,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  optionCurrent: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.borderStrong,
    opacity: 0.55,
  },
  optionSuggested: {
    borderColor: colors.text,
  },
  optionPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.text,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  optionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  optionText: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    flex: 1,
  },
  optionTextCurrent: {
    color: colors.textSecondary,
  },
  optionMeta: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 0,
  },
});

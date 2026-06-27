import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '../context/DataContext';
import { formatSentDate, getSentFollowUpsForLead } from '../lib/followups';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { Lead, STAGE_COLORS, SCHEDULED_SENT_INDEX, SentFollowUp, Stage } from '../lib/types';
import { getTeamMember } from '../lib/team';
import { LineChevron } from './LineChevron';
import { TeamMemberAvatar } from './TeamMemberAvatar';
import { TransferLeadSheet } from './TransferLeadSheet';

interface Props {
  lead: Lead | null;
  sentFollowUps?: SentFollowUp[];
  onClose: () => void;
}

function stagesForLead(current: Stage, sent: SentFollowUp[]): Stage[] {
  const seen = new Set<Stage>([current]);
  for (const s of sent) seen.add(s.stage);
  return Array.from(seen);
}

export function LeadDetailScreen({
  lead,
  sentFollowUps = [],
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const { leads } = useData();
  const [transferOpen, setTransferOpen] = useState(false);

  const liveLead = lead ? leads.find((l) => l.id === lead.id) ?? lead : null;

  const sentForLead = useMemo(
    () => (liveLead ? getSentFollowUpsForLead(liveLead.id, sentFollowUps) : []),
    [liveLead, sentFollowUps]
  );

  const stages = useMemo(
    () => (liveLead ? stagesForLead(liveLead.stage, sentForLead) : []),
    [liveLead, sentForLead]
  );

  if (!liveLead) return null;

  const assignee = getTeamMember(liveLead.assigned_to_id);
  const fullName = `${liveLead.first_name} ${liveLead.last_name}`;

  return (
    <>
      <Modal
        visible
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={onClose}
      >
        <View style={[styles.screen, { paddingTop: insets.top }]}>
          <View style={styles.topBar}>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              style={({ pressed }) => [styles.backBtn, pressed && styles.backBtnPressed]}
            >
              <LineChevron direction="left" size={20} color={colors.text} />
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            <Text style={styles.stageBadge}>{liveLead.stage}</Text>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.content,
              { paddingBottom: insets.bottom + spacing.xl },
            ]}
          >
            <Text style={styles.profileName}>{fullName}</Text>
            <Text style={styles.profilePhone}>{liveLead.phone}</Text>

            {liveLead.address.trim() ? (
              <Text style={styles.profileAddress}>{liveLead.address}</Text>
            ) : null}

            {liveLead.second_homeowner_name.trim() || liveLead.second_phone.trim() ? (
              <View style={styles.profileSection}>
                <Text style={styles.profileLabel}>Second contact</Text>
                <Text style={styles.profileSecondary}>
                  {liveLead.second_homeowner_name.trim() || '—'}
                  {liveLead.second_phone.trim()
                    ? ` · ${liveLead.second_phone.trim()}`
                    : ''}
                </Text>
              </View>
            ) : null}

            <View style={styles.profileSection}>
              <Text style={styles.profileLabel}>Assigned to</Text>
              {assignee ? (
                <View style={styles.assigneeRow}>
                  <TeamMemberAvatar member={assignee} size={36} />
                  <View style={styles.assigneeTextBlock}>
                    <Text style={styles.assigneeName}>{assignee.name}</Text>
                    <Text style={styles.assigneeRole}>{assignee.email}</Text>
                  </View>
                </View>
              ) : (
                <Text style={styles.profileSecondary}>Unassigned</Text>
              )}
              <Pressable
                onPress={() => setTransferOpen(true)}
                style={({ pressed }) => [
                  styles.transferBtn,
                  pressed && styles.transferBtnPressed,
                ]}
              >
                <Text style={styles.transferBtnText}>Assign to teammate</Text>
              </Pressable>
            </View>

            <View style={styles.profileSection}>
              <Text style={styles.profileLabel}>Stage</Text>
              <View style={styles.stageRow}>
                {stages.map((stage) => {
                  const isCurrent = stage === liveLead.stage;
                  return (
                    <View
                      key={stage}
                      style={[styles.stagePill, isCurrent && styles.stagePillCurrent]}
                    >
                      <View
                        style={[
                          styles.stageDot,
                          { backgroundColor: STAGE_COLORS[stage] },
                        ]}
                      />
                      <Text
                        style={[
                          styles.stageText,
                          isCurrent && styles.stageTextCurrent,
                        ]}
                      >
                        {stage}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {liveLead.note.trim() ? (
              <View style={styles.profileSection}>
                <Text style={styles.profileLabel}>Note</Text>
                <View style={styles.noteBlock}>
                  <Text style={styles.noteText}>{liveLead.note}</Text>
                </View>
              </View>
            ) : null}

            {sentForLead.length > 0 ? (
              <View style={styles.profileSection}>
                <Text style={styles.profileLabel}>Previous follow-ups</Text>
                {sentForLead.map((sent) => (
                  <View key={sent.id} style={styles.historyItem}>
                    <View style={styles.historyMeta}>
                      <Text style={styles.historyStage}>
                        {sent.sequence_index === SCHEDULED_SENT_INDEX
                          ? 'Scheduled follow-up'
                          : `${sent.stage} · Message ${sent.sequence_index + 1}`}
                      </Text>
                      <Text style={styles.historyDate}>
                        {formatSentDate(sent.sent_at)}
                      </Text>
                    </View>
                    <Text style={styles.historyMessage}>{sent.message_text}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>
        </View>
      </Modal>

      <TransferLeadSheet
        lead={transferOpen ? liveLead : null}
        visible={transferOpen}
        onClose={() => setTransferOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingRight: spacing.sm,
  },
  backBtnPressed: {
    opacity: 0.6,
  },
  backText: {
    fontFamily: fonts.medium,
    fontSize: typography.body,
    color: colors.text,
  },
  stageBadge: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  profileName: {
    fontFamily: fonts.bold,
    fontSize: typography.title,
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  profilePhone: {
    fontFamily: fonts.regular,
    fontSize: typography.body,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  profileAddress: {
    fontFamily: fonts.regular,
    fontSize: typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  profileSecondary: {
    fontFamily: fonts.regular,
    fontSize: typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  profileSection: {
    marginBottom: spacing.lg,
  },
  profileLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  assigneeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  assigneeTextBlock: {
    flex: 1,
    minWidth: 0,
  },
  assigneeName: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  assigneeRole: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  transferBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 14,
  },
  transferBtnPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.text,
  },
  transferBtnText: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  stageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  stagePillCurrent: {
    borderColor: colors.text,
  },
  stageDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  stageText: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  stageTextCurrent: {
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  noteBlock: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm,
  },
  noteText: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.text,
    lineHeight: 20,
  },
  historyItem: {
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: 6,
  },
  historyStage: {
    fontFamily: fonts.medium,
    fontSize: typography.small,
    color: colors.textSecondary,
    flex: 1,
  },
  historyDate: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textTertiary,
    flexShrink: 0,
  },
  historyMessage: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.text,
    lineHeight: 20,
  },
});

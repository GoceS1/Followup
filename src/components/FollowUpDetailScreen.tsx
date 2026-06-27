import * as Linking from 'expo-linking';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '../context/DataContext';
import {
  formatSentDate,
  getSentFollowUpsForLead,
  urgencyColor,
  urgencyLabel,
} from '../lib/followups';
import { normalizePhoneForSms } from '../lib/phone';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { FollowUpItem, STAGE_COLORS, SCHEDULED_SENT_INDEX, SentFollowUp, Stage } from '../lib/types';
import { getTeamMember } from '../lib/team';
import { LineChevron } from './LineChevron';
import { TeamMemberAvatar } from './TeamMemberAvatar';
import { TransferLeadSheet } from './TransferLeadSheet';

interface Props {
  item: FollowUpItem | null;
  message: string;
  onMessageChange: (text: string) => void;
  sentFollowUps: SentFollowUp[];
  onClose: () => void;
}

function stagesForLead(current: Stage, sent: SentFollowUp[]): Stage[] {
  const seen = new Set<Stage>([current]);
  for (const s of sent) seen.add(s.stage);
  return Array.from(seen);
}

export function FollowUpDetailScreen({
  item,
  message,
  onMessageChange,
  sentFollowUps,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const { sendFollowUp, leads } = useData();
  const [transferOpen, setTransferOpen] = useState(false);

  const liveLead = item
    ? leads.find((l) => l.id === item.lead.id) ?? item.lead
    : null;

  const sentForLead = useMemo(
    () => (item ? getSentFollowUpsForLead(item.lead.id, sentFollowUps) : []),
    [item, sentFollowUps]
  );

  const stages = useMemo(
    () => (item ? stagesForLead(item.lead.stage, sentForLead) : []),
    [item, sentForLead]
  );

  if (!item || !liveLead) return null;

  const assignee = getTeamMember(liveLead.assigned_to_id);
  const fullName = `${liveLead.first_name} ${liveLead.last_name}`;

  const handleSend = async () => {
    const phone = normalizePhoneForSms(liveLead.phone);
    if (!phone) {
      Alert.alert('Invalid phone', 'Please update this lead with a valid US phone number.');
      return;
    }

    const body = encodeURIComponent(message.trim());
    const url = `sms:${phone}?body=${body}`;

    try {
      await sendFollowUp(item, message.trim());
      await Linking.openURL(url);
      onClose();
    } catch {
      Alert.alert('Error', 'Could not open the Messages app.');
    }
  };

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
            <Text style={[styles.timing, { color: urgencyColor(item.urgency) }]}>
              {urgencyLabel(item)}
            </Text>
          </View>

          <ScrollView
            style={styles.profileScroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.profileContent}
            keyboardShouldPersistTaps="handled"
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

            <View style={styles.profileSection}>
              <Text style={styles.profileLabel}>Previous follow-ups</Text>
              {sentForLead.length === 0 ? (
                <Text style={styles.historyEmpty}>Nothing sent yet</Text>
              ) : (
                sentForLead.map((sent) => (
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
                ))
              )}
            </View>
          </ScrollView>

          <View
            style={[
              styles.composeFooter,
              { paddingBottom: insets.bottom + spacing.md },
            ]}
          >
            <Text style={styles.composeLabel}>Your message</Text>
            <TextInput
              value={message}
              onChangeText={onMessageChange}
              multiline
              style={styles.messageInput}
              placeholderTextColor={colors.textTertiary}
            />
            <Pressable
              onPress={handleSend}
              style={({ pressed }) => [
                styles.sendButton,
                pressed && styles.sendButtonPressed,
              ]}
            >
              <Text style={styles.sendText}>Send via SMS</Text>
            </Pressable>
          </View>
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
  timing: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    flexShrink: 1,
    textAlign: 'right',
    maxWidth: '50%',
  },
  profileScroll: {
    flex: 1,
  },
  profileContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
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
    gap: 16,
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
  historyEmpty: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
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
  composeFooter: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.bg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  composeLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  messageInput: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
    minHeight: 64,
    maxHeight: 120,
    padding: 0,
    marginBottom: spacing.md,
    textAlignVertical: 'top',
  },
  sendButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
  },
  sendButtonPressed: {
    opacity: 0.85,
  },
  sendText: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: '#FFFFFF',
  },
});

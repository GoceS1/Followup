import * as Linking from 'expo-linking';
import React, { useMemo } from 'react';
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
import { FollowUpItem, STAGE_COLORS, SentFollowUp, Stage } from '../lib/types';
import { LineChevron } from './LineChevron';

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
  const { sendFollowUp } = useData();

  const sentForLead = useMemo(
    () => (item ? getSentFollowUpsForLead(item.lead.id, sentFollowUps) : []),
    [item, sentFollowUps]
  );

  const stages = useMemo(
    () => (item ? stagesForLead(item.lead.stage, sentForLead) : []),
    [item, sentForLead]
  );

  if (!item) return null;

  const fullName = `${item.lead.first_name} ${item.lead.last_name}`;

  const handleSend = async () => {
    const phone = normalizePhoneForSms(item.lead.phone);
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

        <View style={styles.stickyCompose}>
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

        <ScrollView
          style={styles.profileScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.profileContent,
            { paddingBottom: insets.bottom + spacing.xl },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.profileName}>{fullName}</Text>
          <Text style={styles.profilePhone}>{item.lead.phone}</Text>

          <View style={styles.profileSection}>
            <Text style={styles.profileLabel}>Stage</Text>
            <View style={styles.stageRow}>
              {stages.map((stage) => {
                const isCurrent = stage === item.lead.stage;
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

          {item.lead.note.trim() ? (
            <View style={styles.profileSection}>
              <Text style={styles.profileLabel}>Note</Text>
              <View style={styles.noteBlock}>
                <Text style={styles.noteText}>{item.lead.note}</Text>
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
                      {sent.stage} · Message {sent.sequence_index + 1}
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
      </View>
    </Modal>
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
  stickyCompose: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
    backgroundColor: colors.bg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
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
  profileScroll: {
    flex: 1,
  },
  profileContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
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
    marginBottom: spacing.lg,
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
});

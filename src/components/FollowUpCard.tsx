import * as Linking from 'expo-linking';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useData } from '../context/DataContext';
import { followUpItemKey, urgencyColor, urgencyLabel } from '../lib/followups';
import { normalizePhoneForSms } from '../lib/phone';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { FollowUpItem, STAGE_COLORS } from '../lib/types';

interface Props {
  item: FollowUpItem;
  message: string;
  onMessageChange: (text: string) => void;
  onOpenDetail: (item: FollowUpItem) => void;
}

export function FollowUpCard({
  item,
  message,
  onMessageChange,
  onOpenDetail,
}: Props) {
  const { sendFollowUp } = useData();
  const [editing, setEditing] = useState(false);
  const fullName = `${item.lead.first_name} ${item.lead.last_name}`;

  useEffect(() => {
    setEditing(false);
  }, [followUpItemKey(item)]);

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
    } catch {
      Alert.alert('Error', 'Could not open the Messages app.');
    }
  };

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onOpenDetail(item)}
        style={({ pressed }) => [styles.cardHeader, pressed && styles.cardHeaderPressed]}
      >
        <View style={styles.cardHeaderLeft}>
          <Text style={styles.name}>{fullName}</Text>
          <View style={styles.stageRow}>
            <View
              style={[
                styles.stageDot,
                { backgroundColor: STAGE_COLORS[item.lead.stage] },
              ]}
            />
            <Text style={styles.stage}>
              {item.kind === 'scheduled' ? 'Scheduled' : item.lead.stage}
            </Text>
          </View>
        </View>
        <Text style={[styles.timing, { color: urgencyColor(item.urgency) }]}>
          {urgencyLabel(item)}
        </Text>
      </Pressable>

      <Pressable onPress={() => setEditing(true)}>
        <TextInput
          value={message}
          onChangeText={onMessageChange}
          multiline
          editable
          onFocus={() => setEditing(true)}
          onBlur={() => setEditing(false)}
          style={[styles.message, editing && styles.messageEditing]}
          placeholderTextColor={colors.textTertiary}
        />
      </Pressable>

      <Pressable
        onPress={handleSend}
        style={({ pressed }) => [styles.sendButton, pressed && styles.sendButtonPressed]}
      >
        <Text style={styles.sendText}>Send via SMS</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
    marginHorizontal: -4,
    marginTop: -4,
    padding: 4,
    borderRadius: radius.sm,
  },
  cardHeaderPressed: {
    backgroundColor: colors.primaryMuted,
  },
  cardHeaderLeft: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  stageRow: {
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
  stage: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  timing: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    textAlign: 'right',
    flexShrink: 0,
    maxWidth: '46%',
  },
  message: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 24,
    color: colors.text,
    padding: 0,
    marginBottom: spacing.md,
    minHeight: 48,
    textAlignVertical: 'top',
  },
  messageEditing: {
    fontFamily: fonts.regular,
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

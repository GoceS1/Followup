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
import { fonts } from '../lib/fonts';
import { getPipelineNext } from '../lib/pipeline';
import { colors, radius, spacing, typography } from '../lib/theme';
import { Lead } from '../lib/types';
import { LineArrowRight } from './LineChevron';

export function LeadCard({
  lead,
  onAdvance,
  onOtherStage,
  onOpenDetail,
}: {
  lead: Lead;
  onAdvance: (lead: Lead) => void;
  onOtherStage: (lead: Lead) => void;
  onOpenDetail: (lead: Lead) => void;
}) {
  const { updateLeadNote } = useData();
  const nextStage = getPipelineNext(lead.stage);
  const [draft, setDraft] = useState(lead.note);

  useEffect(() => {
    setDraft(lead.note);
  }, [lead.id, lead.note]);

  const saveNote = async () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      Alert.alert('Missing note', 'Add a note so you remember this lead.');
      setDraft(lead.note);
      return;
    }
    setDraft(trimmed);
    if (trimmed !== lead.note) {
      await updateLeadNote(lead.id, trimmed);
    }
  };

  return (
    <View style={styles.card}>
      <Pressable
        onPress={() => onOpenDetail(lead)}
        style={({ pressed }) => [styles.openArea, pressed && styles.openAreaPressed]}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardName} numberOfLines={1}>
            {lead.first_name} {lead.last_name}
          </Text>
          <Text style={styles.openChevron}>›</Text>
        </View>

        <Text style={styles.cardPhone} numberOfLines={1}>
          {lead.phone}
        </Text>

        {lead.address.trim() ? (
          <Text style={styles.cardAddress} numberOfLines={2}>
            {lead.address}
          </Text>
        ) : null}

        {lead.second_homeowner_name.trim() || lead.second_phone.trim() ? (
          <Text style={styles.cardSecondContact} numberOfLines={2}>
            {lead.second_homeowner_name.trim()
              ? `Also: ${lead.second_homeowner_name.trim()}`
              : 'Also:'}
            {lead.second_phone.trim() ? ` · ${lead.second_phone.trim()}` : ''}
          </Text>
        ) : null}
      </Pressable>

      <View style={styles.noteSection}>
        <Text style={styles.noteLabel}>Note</Text>
        <View style={styles.noteBox}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            multiline
            onBlur={saveNote}
            style={styles.noteInput}
            placeholderTextColor={colors.textTertiary}
            underlineColorAndroid="transparent"
          />
        </View>
      </View>

      <View style={styles.actions}>
        {nextStage && (
          <Pressable
            onPress={() => onAdvance(lead)}
            style={({ pressed }) => [
              styles.primaryBtn,
              styles.actionBtn,
              pressed && styles.primaryBtnPressed,
            ]}
          >
            <Text style={styles.primaryBtnText} numberOfLines={1}>
              Next stage
            </Text>
            <LineArrowRight size={14} color="#FFFFFF" />
          </Pressable>
        )}
        <Pressable
          onPress={() => onOtherStage(lead)}
          style={({ pressed }) => [
            styles.secondaryBtn,
            styles.actionBtn,
            !nextStage && styles.actionBtnFull,
            pressed && styles.secondaryBtnPressed,
          ]}
        >
          <Text style={styles.secondaryBtnText} numberOfLines={1}>
            Change stage
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  openArea: {
    marginHorizontal: -4,
    marginTop: -4,
    padding: 4,
    borderRadius: radius.sm,
    gap: 2,
  },
  openAreaPressed: {
    backgroundColor: colors.primaryMuted,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardName: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
    flex: 1,
  },
  openChevron: {
    fontFamily: fonts.regular,
    fontSize: 20,
    color: colors.textTertiary,
    flexShrink: 0,
  },
  cardPhone: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textSecondary,
  },
  cardAddress: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  cardSecondContact: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textTertiary,
    lineHeight: 18,
  },
  noteSection: {
    gap: 0,
  },
  noteLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  noteBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm,
  },
  noteInput: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.text,
    lineHeight: 18,
    minHeight: 44,
    padding: 0,
    margin: 0,
    textAlignVertical: 'top',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 10,
  },
  actionBtnFull: {
    flex: 1,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 12,
  },
  primaryBtnPressed: {
    opacity: 0.85,
  },
  primaryBtnText: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: '#FFFFFF',
    flexShrink: 1,
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  secondaryBtnPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.borderStrong,
  },
  secondaryBtnText: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
});

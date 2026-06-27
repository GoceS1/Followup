import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useData } from '../context/DataContext';
import { useTeam } from '../context/TeamContext';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { Lead, leadDisplayName } from '../lib/types';
import { CURRENT_USER_ID, ROLE_LABELS, TeamMember, getTeamMember } from '../lib/team';
import { TeamMemberAvatar } from './TeamMemberAvatar';

interface Props {
  lead: Lead | null;
  visible: boolean;
  onClose: () => void;
}

function MemberOption({
  member,
  selected,
  onPress,
}: {
  member: TeamMember;
  selected: boolean;
  onPress: () => void;
}) {
  const isSelf = member.id === CURRENT_USER_ID;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.memberRow,
        selected && styles.memberRowSelected,
        pressed && styles.memberRowPressed,
      ]}
    >
      <TeamMemberAvatar member={member} size={36} />
      <View style={styles.memberText}>
        <Text style={styles.memberName}>
          {member.name}
          {isSelf ? ' (you)' : ''}
        </Text>
        <Text style={styles.memberRole}>{ROLE_LABELS[member.role]}</Text>
      </View>
    </Pressable>
  );
}

export function TransferLeadSheet({ lead, visible, onClose }: Props) {
  const { refresh } = useData();
  const { team, transferLead } = useTeam();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setSelectedId(null);
    setNote('');
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleConfirm = async () => {
    if (!lead || !selectedId) {
      Alert.alert('Select a teammate', 'Pick who should receive this lead.');
      return;
    }
    setSaving(true);
    try {
      await transferLead(lead.id, selectedId, note);
      await refresh();
      const member = getTeamMember(selectedId);
      if (selectedId === CURRENT_USER_ID) {
        Alert.alert('Assigned', 'Lead assigned to you.');
      } else {
        Alert.alert(
          'Transfer sent',
          `${member?.name ?? 'Teammate'} will get a notification to accept this lead.`
        );
      }
      handleClose();
    } catch {
      Alert.alert('Error', 'Could not transfer lead. Try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!lead) return null;

  const currentAssignee = getTeamMember(lead.assigned_to_id);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <Text style={styles.title}>Assign to teammate</Text>
            <Text style={styles.subtitle}>
              {leadDisplayName(lead)} · transfer stays within PlugPV
            </Text>

            {currentAssignee ? (
              <View style={styles.currentRow}>
                <Text style={styles.currentLabel}>Currently assigned to</Text>
                <View style={styles.currentAssignee}>
                  <TeamMemberAvatar member={currentAssignee} size={24} />
                  <Text style={styles.currentName}>{currentAssignee.name}</Text>
                </View>
              </View>
            ) : null}

            <Text style={styles.sectionLabel}>Transfer to</Text>
            <View style={styles.memberList}>
              {team.map((member) => (
                <MemberOption
                  key={member.id}
                  member={member}
                  selected={selectedId === member.id}
                  onPress={() => setSelectedId(member.id)}
                />
              ))}
            </View>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Note for recipient (optional)</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                style={styles.noteInput}
                placeholder="Qualified homeowner — ready for demo scheduling…"
                placeholderTextColor={colors.textTertiary}
                multiline
              />
            </View>

            <Pressable
              onPress={handleConfirm}
              disabled={saving}
              style={({ pressed }) => [
                styles.confirmBtn,
                (pressed || saving) && styles.confirmBtnPressed,
              ]}
            >
              <Text style={styles.confirmText}>
                {saving ? 'Sending…' : 'Send transfer'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    zIndex: 1000,
    elevation: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    maxHeight: '92%',
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.borderStrong,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + 8,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  currentRow: {
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.bg,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  currentLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.small,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  currentAssignee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  currentName: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  sectionLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  memberList: { gap: spacing.sm, marginBottom: spacing.md },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  memberRowSelected: {
    borderColor: colors.text,
    backgroundColor: colors.primaryMuted,
  },
  memberRowPressed: {
    opacity: 0.9,
  },
  memberText: { flex: 1, minWidth: 0 },
  memberName: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  memberRole: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  field: { marginBottom: spacing.md },
  fieldLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  noteInput: {
    minHeight: 72,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    textAlignVertical: 'top',
  },
  confirmBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: 52,
  },
  confirmBtnPressed: { opacity: 0.85 },
  confirmText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});

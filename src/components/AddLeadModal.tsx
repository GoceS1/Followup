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
import { fonts } from '../lib/fonts';
import { formatPhoneInput, isValidUsPhone } from '../lib/phone';
import { colors, input, radius, spacing, typography } from '../lib/theme';
import { STAGE_COLORS, STAGES, Stage } from '../lib/types';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const FIELD_HEIGHT = 44;
const FIELD_FONT = 15;

export function AddLeadModal({ visible, onClose }: Props) {
  const { addLead } = useData();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [secondHomeownerName, setSecondHomeownerName] = useState('');
  const [secondPhone, setSecondPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [stage, setStage] = useState<Stage>('New Lead');
  const [stagePickerOpen, setStagePickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setSecondHomeownerName('');
    setSecondPhone('');
    setAddress('');
    setNote('');
    setStage('New Lead');
    setStagePickerOpen(false);
  };

  const handleSelectStage = (s: Stage) => {
    setStage(s);
    setStagePickerOpen(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert('Missing info', 'Please enter first and last name.');
      return;
    }
    if (!isValidUsPhone(phone)) {
      Alert.alert('Invalid phone', 'Enter a valid 10-digit US phone number.');
      return;
    }
    if (secondPhone.trim() && !isValidUsPhone(secondPhone)) {
      Alert.alert('Invalid phone', 'Enter a valid 10-digit US phone number for the second contact.');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Missing address', 'Enter the property address for this lead.');
      return;
    }
    if (!note.trim()) {
      Alert.alert('Missing note', 'Add a note so you remember this lead.');
      return;
    }

    setSaving(true);
    try {
      await addLead({
        firstName,
        lastName,
        phone,
        secondHomeownerName: secondHomeownerName.trim() || undefined,
        secondPhone: secondPhone.trim() || undefined,
        address,
        note,
        stage,
      });
      handleClose();
    } catch {
      Alert.alert('Error', 'Could not save lead. Try again.');
    } finally {
      setSaving(false);
    }
  };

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
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.sheetContent}
          >
            <Text style={styles.title}>Add Lead</Text>

            <Text style={styles.sectionHeading}>Primary homeowner</Text>
            <View style={styles.field}>
              <Text style={styles.label}>First name</Text>
              <TextInput
                value={firstName}
                onChangeText={setFirstName}
                style={styles.fieldControl}
                placeholder="Jordan"
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Last name</Text>
              <TextInput
                value={lastName}
                onChangeText={setLastName}
                style={styles.fieldControl}
                placeholder="Smith"
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Phone</Text>
              <TextInput
                value={phone}
                onChangeText={(t) => setPhone(formatPhoneInput(t))}
                style={styles.fieldControl}
                placeholder="(555) 123-4567"
                placeholderTextColor={colors.textTertiary}
                keyboardType="phone-pad"
              />
            </View>

            <Text style={styles.sectionHeading}>Second contact (optional)</Text>
            <Text style={styles.sectionHint}>
              Backup person to reach if the primary homeowner is unavailable.
            </Text>
            <View style={styles.field}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                value={secondHomeownerName}
                onChangeText={setSecondHomeownerName}
                style={styles.fieldControl}
                placeholder="Spouse or co-owner"
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Phone</Text>
              <TextInput
                value={secondPhone}
                onChangeText={(t) => setSecondPhone(formatPhoneInput(t))}
                style={styles.fieldControl}
                placeholder="(555) 123-4567"
                placeholderTextColor={colors.textTertiary}
                keyboardType="phone-pad"
              />
            </View>

            <Text style={styles.sectionHeading}>Property</Text>
            <View style={styles.field}>
              <Text style={styles.label}>Address</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                style={styles.fieldControl}
                placeholder="123 Main St, Austin, TX 78701"
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Note</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                style={styles.fieldControl}
                placeholder="Met at door knock, interested in savings…"
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="sentences"
              />
            </View>

            <View style={styles.stageSection}>
              <Text style={styles.stageHeading}>Starting stage</Text>

              {!stagePickerOpen ? (
                <Pressable
                  onPress={() => setStagePickerOpen(true)}
                  style={({ pressed }) => [
                    styles.stageCollapsed,
                    pressed && styles.stageCollapsedPressed,
                  ]}
                >
                  <View style={styles.stageOptionLeft}>
                    <View
                      style={[
                        styles.stageDot,
                        { backgroundColor: STAGE_COLORS[stage] },
                      ]}
                    />
                    <Text style={styles.stageCollapsedText}>{stage}</Text>
                  </View>
                  <Text style={styles.stageChangeAction}>Change</Text>
                </Pressable>
              ) : (
                <>
                  <Text style={styles.stageHint}>
                    Where should this lead enter the pipeline?
                  </Text>
                  <View style={styles.stageList}>
                    {STAGES.map((s) => {
                      const isSelected = stage === s;
                      const isDefault = s === 'New Lead' && !isSelected;
                      return (
                        <Pressable
                          key={s}
                          onPress={() => handleSelectStage(s)}
                          style={({ pressed }) => [
                            styles.stageOption,
                            isSelected && styles.stageOptionSelected,
                            pressed && styles.stageOptionPressed,
                          ]}
                        >
                          <View style={styles.stageOptionLeft}>
                            <View
                              style={[
                                styles.stageDot,
                                { backgroundColor: STAGE_COLORS[s] },
                              ]}
                            />
                            <Text style={styles.stageOptionText}>{s}</Text>
                          </View>
                          {isDefault ? (
                            <Text style={styles.stageOptionMeta}>Default</Text>
                          ) : null}
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              )}
            </View>

            <Pressable
              onPress={handleSave}
              disabled={saving}
              style={({ pressed }) => [
                styles.saveButton,
                (pressed || saving) && styles.saveButtonPressed,
              ]}
            >
              <Text style={styles.saveText}>
                {saving ? 'Saving…' : 'Add lead'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const fieldBase = {
  height: FIELD_HEIGHT,
  borderRadius: radius.md,
  paddingHorizontal: 14,
  borderWidth: StyleSheet.hairlineWidth,
  borderColor: colors.border,
  backgroundColor: colors.bg,
} as const;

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
  sheetContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + 8,
    paddingTop: spacing.md,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.borderStrong,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.lg,
    marginTop: spacing.md,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: typography.heading,
    color: colors.text,
    marginBottom: spacing.md,
  },
  sectionHeading: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.text,
    marginBottom: 4,
    marginTop: spacing.xs,
  },
  sectionHint: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textTertiary,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  fieldControl: {
    ...fieldBase,
    fontFamily: fonts.regular,
    fontSize: FIELD_FONT,
    color: colors.text,
    paddingVertical: 0,
  },
  stageSection: {
    marginBottom: spacing.md,
  },
  stageHeading: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  stageHint: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  stageCollapsed: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: FIELD_HEIGHT,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.bg,
    gap: spacing.sm,
  },
  stageCollapsedPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.text,
  },
  stageCollapsedText: {
    fontFamily: fonts.regular,
    fontSize: FIELD_FONT,
    color: colors.text,
    flex: 1,
  },
  stageChangeAction: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  stageList: {
    gap: spacing.sm,
  },
  stageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: input.height + 8,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  stageOptionSelected: {
    borderColor: colors.text,
    backgroundColor: colors.primaryMuted,
  },
  stageOptionPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.text,
  },
  stageOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  stageDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  stageOptionText: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    flex: 1,
  },
  stageOptionMeta: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  saveButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    height: FIELD_HEIGHT + 8,
    marginTop: spacing.xs,
  },
  saveButtonPressed: {
    opacity: 0.85,
  },
  saveText: {
    fontFamily: fonts.semibold,
    fontSize: FIELD_FONT,
    color: '#FFFFFF',
  },
});

import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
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
import { addDaysFromToday, dueDateISO } from '../lib/followups';
import { fonts } from '../lib/fonts';
import { formatPhoneInput, isValidUsPhone } from '../lib/phone';
import { leadMatchesSearch } from '../lib/search';
import { colors, input, radius, spacing, typography } from '../lib/theme';
import { Lead, STAGE_COLORS, STAGES, Stage } from '../lib/types';
import { SendDatePicker } from './SendDatePicker';

function formatLeadWithStage(lead: Lead): string {
  return `${lead.first_name} ${lead.last_name} · ${lead.stage}`;
}

interface Props {
  visible: boolean;
  onClose: () => void;
}

type LeadMode = 'existing' | 'new';

const FIELD_HEIGHT = 44;
const FIELD_FONT = 15;

export function ScheduleFollowUpModal({ visible, onClose }: Props) {
  const { leads, addLead, addScheduledFollowUp } = useData();

  const [leadMode, setLeadMode] = useState<LeadMode>('existing');
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [leadPickerOpen, setLeadPickerOpen] = useState(false);
  const [leadSearch, setLeadSearch] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [secondHomeownerName, setSecondHomeownerName] = useState('');
  const [secondPhone, setSecondPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');

  const [message, setMessage] = useState('');
  const [dueDate, setDueDate] = useState(() => addDaysFromToday(1));
  const [saving, setSaving] = useState(false);

  const selectedLead = leads.find((l) => l.id === selectedLeadId) ?? null;

  const isSearching = leadSearch.trim().length > 0;

  const leadsByStage = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((s) => [s, [] as Lead[]])) as Record<
      Stage,
      Lead[]
    >;
    for (const lead of leads) {
      map[lead.stage]?.push(lead);
    }
    return map;
  }, [leads]);

  const filteredLeadsByStage = useMemo(() => {
    const map = Object.fromEntries(STAGES.map((s) => [s, [] as Lead[]])) as Record<
      Stage,
      Lead[]
    >;
    for (const lead of leads) {
      if (leadMatchesSearch(lead, leadSearch)) {
        map[lead.stage]?.push(lead);
      }
    }
    return map;
  }, [leads, leadSearch]);

  const visibleStages = useMemo(() => {
    const source = isSearching ? filteredLeadsByStage : leadsByStage;
    return STAGES.filter((stage) => source[stage].length > 0);
  }, [isSearching, filteredLeadsByStage, leadsByStage]);

  const reset = () => {
    setLeadMode('existing');
    setSelectedLeadId(null);
    setLeadPickerOpen(false);
    setLeadSearch('');
    setFirstName('');
    setLastName('');
    setPhone('');
    setSecondHomeownerName('');
    setSecondPhone('');
    setAddress('');
    setNote('');
    setMessage('');
    setDueDate(addDaysFromToday(1));
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSelectLead = (lead: Lead) => {
    setSelectedLeadId(lead.id);
    setLeadPickerOpen(false);
    setLeadSearch('');
  };

  const handleSave = async () => {
    if (!message.trim()) {
      Alert.alert('Missing message', 'Write the follow-up message to send on that day.');
      return;
    }

    setSaving(true);
    try {
      let leadId = selectedLeadId;

      if (leadMode === 'existing') {
        if (!leadId) {
          Alert.alert('Select a lead', 'Pick an existing lead for this follow-up.');
          setSaving(false);
          return;
        }
      } else {
        if (!firstName.trim() || !lastName.trim()) {
          Alert.alert('Missing info', 'Please enter first and last name.');
          setSaving(false);
          return;
        }
        if (!isValidUsPhone(phone)) {
          Alert.alert('Invalid phone', 'Enter a valid 10-digit US phone number.');
          setSaving(false);
          return;
        }
        if (secondPhone.trim() && !isValidUsPhone(secondPhone)) {
          Alert.alert(
            'Invalid phone',
            'Enter a valid 10-digit US phone number for the second contact.'
          );
          setSaving(false);
          return;
        }
        if (!address.trim()) {
          Alert.alert('Missing address', 'Enter the property address for this lead.');
          setSaving(false);
          return;
        }
        if (!note.trim()) {
          Alert.alert('Missing note', 'Add a note so you remember this lead.');
          setSaving(false);
          return;
        }
        const lead = await addLead({
          firstName,
          lastName,
          phone,
          secondHomeownerName: secondHomeownerName.trim() || undefined,
          secondPhone: secondPhone.trim() || undefined,
          address,
          note,
          stage: 'New Lead',
        });
        leadId = lead.id;
      }

      await addScheduledFollowUp(leadId!, message, dueDateISO(dueDate));
      handleClose();
    } catch {
      Alert.alert('Error', 'Could not schedule follow-up. Try again.');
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
            <Text style={styles.title}>Schedule Follow-Up</Text>
            <Text style={styles.subtitle}>
              Pre-write a message and pick the day it should appear in your queue.
            </Text>

            <View style={styles.modeRow}>
              <Pressable
                onPress={() => {
                  setLeadMode('existing');
                  setLeadPickerOpen(false);
                }}
                style={[
                  styles.modeChip,
                  leadMode === 'existing' && styles.modeChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    leadMode === 'existing' && styles.modeChipTextActive,
                  ]}
                >
                  Existing lead
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setLeadMode('new');
                  setLeadPickerOpen(false);
                }}
                style={[styles.modeChip, leadMode === 'new' && styles.modeChipActive]}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    leadMode === 'new' && styles.modeChipTextActive,
                  ]}
                >
                  New lead
                </Text>
              </Pressable>
            </View>

            {leadMode === 'existing' ? (
              <View style={styles.field}>
                <Text style={styles.label}>Lead</Text>
                {!leadPickerOpen ? (
                  <Pressable
                    onPress={() => setLeadPickerOpen(true)}
                    style={({ pressed }) => [
                      styles.collapsedField,
                      pressed && styles.collapsedFieldPressed,
                    ]}
                  >
                    {selectedLead ? (
                      <View style={styles.leadSummary}>
                        <View
                          style={[
                            styles.stageDot,
                            { backgroundColor: STAGE_COLORS[selectedLead.stage] },
                          ]}
                        />
                        <Text style={styles.collapsedText} numberOfLines={1}>
                          {formatLeadWithStage(selectedLead)}
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.collapsedPlaceholder}>Select a lead</Text>
                    )}
                    <Text style={styles.changeAction}>Change</Text>
                  </Pressable>
                ) : (
                  <View style={styles.pickerList}>
                    <View style={styles.searchField}>
                      <Ionicons name="search" size={18} color={colors.text} />
                      <TextInput
                        value={leadSearch}
                        onChangeText={setLeadSearch}
                        style={styles.searchInputInner}
                        placeholder="Search name, phone, or address"
                        placeholderTextColor={colors.textTertiary}
                        autoCapitalize="none"
                        autoCorrect={false}
                        clearButtonMode="while-editing"
                      />
                    </View>
                    {isSearching && visibleStages.length === 0 ? (
                      <Text style={styles.noResults}>No leads found</Text>
                    ) : (
                      visibleStages.map((stage) => {
                        const stageLeads = isSearching
                          ? filteredLeadsByStage[stage]
                          : leadsByStage[stage];
                        return (
                          <View key={stage} style={styles.stageGroup}>
                            <View style={styles.stageGroupHeader}>
                              <View
                                style={[
                                  styles.stageDot,
                                  { backgroundColor: STAGE_COLORS[stage] },
                                ]}
                              />
                              <Text style={styles.stageGroupTitle}>{stage}</Text>
                              <Text style={styles.stageGroupCount}>{stageLeads.length}</Text>
                            </View>
                            <View style={styles.stageGroupBody}>
                              {stageLeads.map((lead) => {
                                const isSelected = lead.id === selectedLeadId;
                                return (
                                  <Pressable
                                    key={lead.id}
                                    onPress={() => handleSelectLead(lead)}
                                    style={({ pressed }) => [
                                      styles.pickerOption,
                                      isSelected && styles.pickerOptionSelected,
                                      pressed && styles.pickerOptionPressed,
                                    ]}
                                  >
                                    <View style={styles.leadOptionText}>
                                      <Text style={styles.pickerOptionTitle}>
                                        {lead.first_name} {lead.last_name}
                                      </Text>
                                      <Text style={styles.pickerOptionMeta}>{lead.phone}</Text>
                                    </View>
                                  </Pressable>
                                );
                              })}
                            </View>
                          </View>
                        );
                      })
                    )}
                  </View>
                )}
              </View>
            ) : (
              <>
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
                    placeholder="Said to text back next Wednesday…"
                    placeholderTextColor={colors.textTertiary}
                    autoCapitalize="sentences"
                  />
                </View>
              </>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Message</Text>
              <TextInput
                value={message}
                onChangeText={setMessage}
                style={styles.messageControl}
                placeholder="Hey [Name], checking in like we talked…"
                placeholderTextColor={colors.textTertiary}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Send date</Text>
              <SendDatePicker value={dueDate} onChange={setDueDate} />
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
                {saving ? 'Saving…' : 'Schedule follow-up'}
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
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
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
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  modeChip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: FIELD_HEIGHT,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  modeChipActive: {
    borderColor: colors.text,
    backgroundColor: colors.primaryMuted,
  },
  modeChipText: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  modeChipTextActive: {
    fontFamily: fonts.semibold,
    color: colors.text,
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
  messageControl: {
    ...fieldBase,
    height: undefined,
    minHeight: 96,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: FIELD_FONT,
    color: colors.text,
    lineHeight: 22,
  },
  collapsedField: {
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
  collapsedFieldPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.text,
  },
  collapsedText: {
    fontFamily: fonts.regular,
    fontSize: FIELD_FONT,
    color: colors.text,
    flex: 1,
  },
  collapsedPlaceholder: {
    fontFamily: fonts.regular,
    fontSize: FIELD_FONT,
    color: colors.textTertiary,
    flex: 1,
  },
  changeAction: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 0,
  },
  leadSummary: {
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
  pickerList: {
    gap: spacing.sm,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: FIELD_HEIGHT,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  searchInputInner: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: FIELD_FONT,
    color: colors.text,
    paddingVertical: 0,
    height: FIELD_HEIGHT,
  },
  noResults: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingVertical: spacing.md,
  },
  stageGroup: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  stageGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  stageGroupTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.text,
    flex: 1,
  },
  stageGroupCount: {
    fontFamily: fonts.medium,
    fontSize: typography.small,
    color: colors.textTertiary,
    backgroundColor: colors.bg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
    minWidth: 24,
    textAlign: 'center',
  },
  stageGroupBody: {
    padding: spacing.sm,
    gap: spacing.sm,
  },
  pickerOption: {
    minHeight: input.height + 8,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  pickerOptionSelected: {
    borderColor: colors.text,
    backgroundColor: colors.primaryMuted,
  },
  pickerOptionPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.text,
  },
  leadOptionText: {
    flex: 1,
    minWidth: 0,
  },
  pickerOptionTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  pickerOptionMeta: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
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

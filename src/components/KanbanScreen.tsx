import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChangeStageSheet } from './ChangeStageSheet';
import { LineChevron } from './LineChevron';
import { LeadCard } from './LeadCard';
import { LeadDetailScreen } from './LeadDetailScreen';
import { Toast, MoveToastData } from './Toast';
import { useData } from '../context/DataContext';
import { getPipelineNext } from '../lib/pipeline';
import { leadMatchesSearch } from '../lib/search';
import { fonts } from '../lib/fonts';
import { colors, input, radius, spacing, typography } from '../lib/theme';
import { Lead, STAGE_COLORS, STAGES, Stage } from '../lib/types';

function collapsedState(): Record<Stage, boolean> {
  return Object.fromEntries(STAGES.map((s) => [s, false])) as Record<Stage, boolean>;
}

function StageSection({
  stage,
  leads,
  expanded,
  expandLocked = false,
  onToggle,
  onAdvance,
  onOtherStage,
  onOpenDetail,
}: {
  stage: Stage;
  leads: Lead[];
  expanded: boolean;
  expandLocked?: boolean;
  onToggle: () => void;
  onAdvance: (lead: Lead) => void;
  onOtherStage: (lead: Lead) => void;
  onOpenDetail: (lead: Lead) => void;
}) {
  const isOpen = expandLocked || expanded;

  return (
    <View style={styles.section}>
      <Pressable
        onPress={expandLocked ? undefined : onToggle}
        style={({ pressed }) => [
          styles.sectionHeader,
          !expandLocked && pressed && styles.sectionHeaderPressed,
        ]}
      >
        <View style={[styles.stageDot, { backgroundColor: STAGE_COLORS[stage] }]} />
        <Text style={styles.sectionTitle}>{stage}</Text>
        <Text style={styles.sectionCount}>{leads.length}</Text>
        {!expandLocked && <LineChevron direction={isOpen ? 'up' : 'down'} />}
      </Pressable>
      {isOpen && (
        <View style={styles.sectionBody}>
          {leads.length === 0 ? (
            <Text style={styles.emptyStage}>No leads in this stage</Text>
          ) : (
            leads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onAdvance={onAdvance}
                onOtherStage={onOtherStage}
                onOpenDetail={onOpenDetail}
              />
            ))
          )}
        </View>
      )}
    </View>
  );
}

export function KanbanScreen() {
  const { leads, moveLead } = useData();
  const insets = useSafeAreaInsets();
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  const [expandedStages, setExpandedStages] = useState<Record<Stage, boolean>>(collapsedState);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<MoveToastData | null>(null);

  const isSearching = searchQuery.trim().length > 0;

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
      if (leadMatchesSearch(lead, searchQuery)) {
        map[lead.stage]?.push(lead);
      }
    }
    return map;
  }, [leads, searchQuery]);

  const visibleStages = useMemo(() => {
    if (!isSearching) return STAGES;
    return STAGES.filter((stage) => filteredLeadsByStage[stage].length > 0);
  }, [isSearching, filteredLeadsByStage]);

  const notifyMove = (lead: Lead, newStage: Stage) => {
    if (lead.stage === newStage) return;
    setToast({
      leadId: lead.id,
      leadName: lead.first_name,
      stage: newStage,
      previousStage: lead.stage,
    });
  };

  const handleUndoMove = async () => {
    if (!toast) return;
    await moveLead(toast.leadId, toast.previousStage);
    setToast(null);
  };

  const handleAdvance = async (lead: Lead) => {
    const next = getPipelineNext(lead.stage);
    if (!next) return;
    await moveLead(lead.id, next);
    notifyMove(lead, next);
  };

  const handleMove = async (stage: Stage) => {
    if (!selectedLead) return;
    const lead = selectedLead;
    await moveLead(lead.id, stage);
    setSelectedLead(null);
    notifyMove(lead, stage);
  };

  const collapseAll = () => {
    setExpandedStages(collapsedState());
  };

  const toggleStage = (stage: Stage) => {
    setExpandedStages((prev) => ({ ...prev, [stage]: !prev[stage] }));
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Pipeline</Text>
        {!isSearching && (
          <Pressable
            onPress={collapseAll}
            accessibilityLabel="Collapse all stages"
            hitSlop={4}
            style={({ pressed }) => [
              styles.collapseAllBtn,
              pressed && styles.collapseAllBtnPressed,
            ]}
          >
            <Text style={styles.collapseAllBtnText}>Collapse all</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.searchWrap}>
        <View style={styles.searchField}>
          <Ionicons name="search" size={18} color={colors.text} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search name, phone, or address"
            placeholderTextColor={colors.textTertiary}
            style={styles.searchInput}
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        {isSearching && visibleStages.length === 0 ? (
          <Text style={styles.noResults}>No leads found</Text>
        ) : (
          visibleStages.map((stage) => (
            <StageSection
              key={stage}
              stage={stage}
              leads={
                isSearching ? filteredLeadsByStage[stage] : leadsByStage[stage]
              }
              expanded={isSearching ? true : expandedStages[stage]}
              expandLocked={isSearching}
              onToggle={() => toggleStage(stage)}
              onAdvance={handleAdvance}
              onOtherStage={setSelectedLead}
              onOpenDetail={setDetailLead}
            />
          ))
        )}
      </ScrollView>

      <ChangeStageSheet
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onSelectStage={handleMove}
      />

      <LeadDetailScreen
        lead={detailLead}
        onClose={() => setDetailLead(null)}
      />

      <Toast
        move={toast}
        bottom={insets.bottom + 102}
        onHide={() => setToast(null)}
        onUndo={toast ? handleUndoMove : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: typography.title,
    lineHeight: typography.title + 2,
    color: colors.text,
    letterSpacing: -0.5,
    flex: 1,
  },
  collapseAllBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    flexShrink: 0,
  },
  collapseAllBtnPressed: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.borderStrong,
  },
  collapseAllBtnText: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  searchWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: input.height,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: input.fontSize,
    color: colors.text,
    paddingVertical: 0,
    height: input.height,
  },
  noResults: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textTertiary,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
  list: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  sectionHeaderPressed: {
    backgroundColor: colors.primaryMuted,
  },
  stageDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  sectionTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    flex: 1,
  },
  sectionCount: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textTertiary,
    backgroundColor: colors.bg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
    minWidth: 24,
    textAlign: 'center',
  },
  sectionBody: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  emptyStage: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textTertiary,
    paddingVertical: spacing.sm,
  },
});

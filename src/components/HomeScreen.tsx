import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB, useAppNavigation } from '../context/AppNavigationContext';
import { useData } from '../context/DataContext';
import { useTeam } from '../context/TeamContext';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { leadDisplayName } from '../lib/types';
import { CURRENT_USER_ID, getTeamMember } from '../lib/team';
import { TeamMemberAvatar } from './TeamMemberAvatar';

function StatCard({
  label,
  value,
  color,
  bg,
  onPress,
}: {
  label: string;
  value: number;
  color: string;
  bg: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.statCard,
        { backgroundColor: bg },
        pressed && styles.statCardPressed,
      ]}
    >
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { goToTab } = useAppNavigation();
  const { followUps, leads, loading, refresh } = useData();
  const { currentUser, org, incomingTransfers, acceptTransfer, declineTransfer } =
    useTeam();

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const counts = useMemo(
    () => ({
      overdue: followUps.filter((f) => f.urgency === 'overdue').length,
      today: followUps.filter((f) => f.urgency === 'today').length,
      upcoming: followUps.filter((f) => f.urgency === 'upcoming').length,
      myLeads: leads.filter((l) => l.assigned_to_id === CURRENT_USER_ID).length,
    }),
    [followUps, leads]
  );

  const handleAccept = async (transferId: string) => {
    await acceptTransfer(transferId);
    await refresh();
  };

  const handleDecline = async (transferId: string) => {
    await declineTransfer(transferId);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.greeting}>
          {greeting}, {currentUser.name.split(' ')[0]}
        </Text>
        <Text style={styles.orgLine}>{org.name}</Text>

        <View style={styles.statsRow}>
          <StatCard
            label="Overdue"
            value={counts.overdue}
            color={colors.filterOverdue}
            bg={colors.filterOverdueBg}
            onPress={() => goToTab(TAB.followUps)}
          />
          <StatCard
            label="Due now"
            value={counts.today}
            color={colors.filterNow}
            bg={colors.filterNowBg}
            onPress={() => goToTab(TAB.followUps)}
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard
            label="My leads"
            value={counts.myLeads}
            color={colors.text}
            bg={colors.surface}
            onPress={() => goToTab(TAB.pipeline)}
          />
          <StatCard
            label="Upcoming"
            value={counts.upcoming}
            color={colors.filterUpcoming}
            bg={colors.filterUpcomingBg}
            onPress={() => goToTab(TAB.followUps)}
          />
        </View>

        {incomingTransfers.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Incoming transfers</Text>
            <Text style={styles.sectionHint}>
              Accept to take ownership — stays within your org.
            </Text>
            {incomingTransfers.map((transfer) => {
              const lead = leads.find((l) => l.id === transfer.lead_id);
              const from = getTeamMember(transfer.from_user_id);
              if (!lead) return null;
              return (
                <View key={transfer.id} style={styles.transferCard}>
                  <View style={styles.transferHeader}>
                    <TeamMemberAvatar
                      member={from ?? { initials: '?', name: 'Unknown' }}
                      size={32}
                    />
                    <View style={styles.transferMeta}>
                      <Text style={styles.transferFrom}>
                        From {from?.name ?? 'Teammate'}
                      </Text>
                      <Text style={styles.transferLead}>
                        {leadDisplayName(lead)} · {lead.stage}
                      </Text>
                    </View>
                  </View>
                  {transfer.message.trim() ? (
                    <Text style={styles.transferNote}>{transfer.message}</Text>
                  ) : null}
                  <View style={styles.transferActions}>
                    <Pressable
                      onPress={() => handleDecline(transfer.id)}
                      style={({ pressed }) => [
                        styles.declineBtn,
                        pressed && styles.secondaryPressed,
                      ]}
                    >
                      <Text style={styles.declineText}>Decline</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleAccept(transfer.id)}
                      style={({ pressed }) => [
                        styles.acceptBtn,
                        pressed && styles.primaryPressed,
                      ]}
                    >
                      <Text style={styles.acceptText}>Accept lead</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick links</Text>
          <Pressable
            onPress={() => goToTab(TAB.pipeline)}
            style={({ pressed }) => [styles.linkRow, pressed && styles.linkPressed]}
          >
            <Text style={styles.linkText}>Open pipeline</Text>
            <Text style={styles.linkChevron}>›</Text>
          </Pressable>
          <Pressable
            onPress={() => goToTab(TAB.followUps)}
            style={({ pressed }) => [styles.linkRow, pressed && styles.linkPressed]}
          >
            <Text style={styles.linkText}>View follow-ups</Text>
            <Text style={styles.linkChevron}>›</Text>
          </Pressable>
        </View>

        <View style={styles.tipBox}>
          <Text style={styles.tipTitle}>Hand off a lead</Text>
          <Text style={styles.tipBody}>
            Pipeline → tap a lead card → Assign to teammate → pick who should take it
            (e.g. setter to closer). They accept on Home when you send a transfer.
          </Text>
        </View>

        {loading ? (
          <Text style={styles.loadingHint}>Syncing…</Text>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  greeting: {
    fontFamily: fonts.bold,
    fontSize: typography.title,
    color: colors.text,
    letterSpacing: -0.5,
  },
  orgLine: {
    fontFamily: fonts.regular,
    fontSize: typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statCard: {
    flex: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  statCardPressed: { opacity: 0.88 },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 32,
  },
  statLabel: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    marginTop: 4,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  sectionHint: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  transferCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  transferHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  transferMeta: { flex: 1, minWidth: 0 },
  transferFrom: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  transferLead: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    marginTop: 2,
  },
  transferNote: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  transferActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  declineBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  acceptBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  declineText: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textSecondary,
  },
  acceptText: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: '#FFFFFF',
  },
  secondaryPressed: { backgroundColor: colors.primaryMuted },
  primaryPressed: { opacity: 0.85 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  linkPressed: { backgroundColor: colors.primaryMuted },
  linkText: {
    fontFamily: fonts.medium,
    fontSize: typography.body,
    color: colors.text,
  },
  linkChevron: {
    fontFamily: fonts.regular,
    fontSize: 20,
    color: colors.textTertiary,
  },
  loadingHint: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textTertiary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  tipBox: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  tipTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.caption,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  tipBody: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});

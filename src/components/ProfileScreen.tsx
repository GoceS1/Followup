import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTeam } from '../context/TeamContext';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { CURRENT_USER_ID, ROLE_LABELS } from '../lib/team';
import { TeamMemberAvatar } from './TeamMemberAvatar';

function AccountRow({
  label,
  value,
  onPress,
  destructive,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  destructive?: boolean;
}) {
  const content = (
    <View style={styles.accountRow}>
      <Text style={[styles.accountLabel, destructive && styles.destructive]}>
        {label}
      </Text>
      {value ? (
        <Text style={styles.accountValue} numberOfLines={1}>
          {value}
        </Text>
      ) : (
        <Text style={styles.accountChevron}>›</Text>
      )}
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.rowPressed]}
    >
      {content}
    </Pressable>
  );
}

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { currentUser, org, team, pendingCount } = useTeam();

  const demoAlert = (title: string) => {
    Alert.alert(title, 'Account features will connect to your org backend in a future release.');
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
        <Text style={styles.title}>Profile</Text>

        <View style={styles.profileCard}>
          <TeamMemberAvatar member={currentUser} size={56} />
          <View style={styles.profileText}>
            <Text style={styles.profileName}>{currentUser.name}</Text>
            <Text style={styles.profileEmail}>{currentUser.email}</Text>
            <Text style={styles.profileRole}>{ROLE_LABELS[currentUser.role]}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Organization</Text>
        <View style={styles.card}>
          <AccountRow label="Company" value={org.name} />
          <View style={styles.divider} />
          <AccountRow label="Your role" value={ROLE_LABELS[currentUser.role]} />
          {pendingCount > 0 ? (
            <>
              <View style={styles.divider} />
              <AccountRow
                label="Action needed on Home"
                value={`${pendingCount} transfer${pendingCount === 1 ? '' : 's'}`}
              />
            </>
          ) : null}
        </View>

        <Text style={styles.sectionTitle}>Team</Text>
        <Text style={styles.sectionHint}>
          Everyone on your PlugPV team — leads can only be assigned within this group.
        </Text>
        <View style={styles.card}>
          {team.map((member, index) => (
            <View key={member.id}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <View style={styles.teamRow}>
                <TeamMemberAvatar member={member} size={40} />
                <View style={styles.teamText}>
                  <Text style={styles.teamName}>
                    {member.name}
                    {member.id === CURRENT_USER_ID ? ' · You' : ''}
                  </Text>
                  <Text style={styles.teamEmail}>{member.email}</Text>
                </View>
                <Text style={styles.teamRole}>{ROLE_LABELS[member.role]}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <AccountRow
            label="Reset password"
            onPress={() => demoAlert('Reset password')}
          />
          <View style={styles.divider} />
          <AccountRow
            label="Sign out"
            destructive
            onPress={() => demoAlert('Sign out')}
          />
        </View>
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
  title: {
    fontFamily: fonts.bold,
    fontSize: typography.title,
    color: colors.text,
    letterSpacing: -0.5,
    marginBottom: spacing.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  profileText: { flex: 1, minWidth: 0 },
  profileName: {
    fontFamily: fonts.bold,
    fontSize: typography.heading,
    color: colors.text,
  },
  profileEmail: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileRole: {
    fontFamily: fonts.medium,
    fontSize: typography.caption,
    color: colors.textTertiary,
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sectionHint: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
    marginTop: -4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  accountLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.body,
    color: colors.text,
  },
  accountValue: {
    fontFamily: fonts.regular,
    fontSize: typography.caption,
    color: colors.textSecondary,
    flexShrink: 1,
    textAlign: 'right',
  },
  accountChevron: {
    fontFamily: fonts.regular,
    fontSize: 20,
    color: colors.textTertiary,
  },
  destructive: { color: colors.filterOverdue },
  rowPressed: { backgroundColor: colors.primaryMuted },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginHorizontal: spacing.md,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  teamText: { flex: 1, minWidth: 0 },
  teamName: {
    fontFamily: fonts.semibold,
    fontSize: typography.body,
    color: colors.text,
  },
  teamEmail: {
    fontFamily: fonts.regular,
    fontSize: typography.small,
    color: colors.textSecondary,
    marginTop: 2,
  },
  teamRole: {
    fontFamily: fonts.medium,
    fontSize: typography.small,
    color: colors.textTertiary,
    flexShrink: 0,
    maxWidth: 88,
    textAlign: 'right',
  },
});

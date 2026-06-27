import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '../lib/fonts';
import { colors, radius, typography } from '../lib/theme';
import { TeamMember } from '../lib/team';

export function TeamMemberAvatar({
  member,
  size = 28,
}: {
  member: Pick<TeamMember, 'initials' | 'name'>;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>
        {member.initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.primaryMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.semibold,
    color: colors.text,
  },
});

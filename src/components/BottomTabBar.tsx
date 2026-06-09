import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '../lib/fonts';
import { colors, radius, spacing, typography } from '../lib/theme';
import { TabIcon } from './TabIcon';

interface Props {
  activeIndex: number;
  onTabPress: (index: number) => void;
  onAddPress: () => void;
}

const ICON_SLOT = 36;
const ICON_SIZES = { group: 32, send: 24 } as const;

function TabItem({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: 'group' | 'send';
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.tab} hitSlop={8}>
      <View style={styles.iconSlot}>
        <TabIcon name={icon} active={active} size={ICON_SIZES[icon]} />
      </View>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

export function BottomTabBar({ activeIndex, onTabPress, onAddPress }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <TabItem
        label="Pipeline"
        icon="group"
        active={activeIndex === 0}
        onPress={() => onTabPress(0)}
      />

      <View style={styles.fabSlot}>
        <Pressable
          onPress={onAddPress}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          hitSlop={8}
        >
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </Pressable>
      </View>

      <TabItem
        label="Follow-Ups"
        icon="send"
        active={activeIndex === 1}
        onPress={() => onTabPress(1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 6,
    paddingBottom: 2,
  },
  iconSlot: {
    width: ICON_SLOT,
    height: ICON_SLOT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontFamily: fonts.medium,
    fontSize: typography.small,
    lineHeight: 13,
    marginTop: 5,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  tabLabelActive: {
    fontFamily: fonts.semibold,
    color: colors.text,
  },
  fabSlot: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    marginBottom: 4,
  },
  fabPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.96 }],
  },
});

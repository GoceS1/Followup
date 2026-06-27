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

/** Fixed slot so every tab glyph aligns; Pipeline/Follow-Ups SVGs use viewBox scaling. */
const ICON_SLOT = 36;
const SVG_SIZES = { group: 32, send: 24 } as const;
const ION_SIZE = 26;

function TabItem({
  label,
  active,
  onPress,
  children,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable onPress={onPress} style={styles.tab} hitSlop={6}>
      <View style={styles.iconSlot}>{children}</View>
      <Text
        style={[styles.tabLabel, active && styles.tabLabelActive]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function BottomTabBar({ activeIndex, onTabPress, onAddPress }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <TabItem label="Home" active={activeIndex === 0} onPress={() => onTabPress(0)}>
        <Ionicons
          name={activeIndex === 0 ? 'home' : 'home-outline'}
          size={ION_SIZE}
          color={activeIndex === 0 ? colors.text : colors.textTertiary}
        />
      </TabItem>

      <TabItem label="Pipeline" active={activeIndex === 1} onPress={() => onTabPress(1)}>
        <TabIcon name="group" active={activeIndex === 1} size={SVG_SIZES.group} />
      </TabItem>

      <View style={styles.fabSlot}>
        <Pressable
          onPress={onAddPress}
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          hitSlop={8}
        >
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </Pressable>
      </View>

      <TabItem label="Follow-Ups" active={activeIndex === 2} onPress={() => onTabPress(2)}>
        <TabIcon name="send" active={activeIndex === 2} size={SVG_SIZES.send} />
      </TabItem>

      <TabItem label="Profile" active={activeIndex === 3} onPress={() => onTabPress(3)}>
        <Ionicons
          name={activeIndex === 3 ? 'person' : 'person-outline'}
          size={ION_SIZE}
          color={activeIndex === 3 ? colors.text : colors.textTertiary}
        />
      </TabItem>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 6,
    paddingBottom: 2,
    minWidth: 0,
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
    width: 56,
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

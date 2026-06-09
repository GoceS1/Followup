import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../lib/theme';
import {
  GROUP_ICON_PATH,
  GROUP_ICON_VIEWBOX,
  SEND_ICON_PATH,
  SEND_ICON_VIEWBOX,
} from './icons/paths';

const icons = {
  send: { path: SEND_ICON_PATH, viewBox: SEND_ICON_VIEWBOX },
  group: { path: GROUP_ICON_PATH, viewBox: GROUP_ICON_VIEWBOX },
} as const;

interface Props {
  name: keyof typeof icons;
  active?: boolean;
  size?: number;
}

export function TabIcon({ name, active = false, size = 32 }: Props) {
  const color = active ? colors.text : colors.textTertiary;
  const { path, viewBox } = icons[name];

  return (
    <Svg width={size} height={size} viewBox={viewBox}>
      <Path fill={color} d={path} />
    </Svg>
  );
}

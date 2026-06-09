import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../lib/theme';

interface Props {
  direction: 'up' | 'down' | 'left';
  size?: number;
  color?: string;
}

export function LineChevron({
  direction,
  size = 18,
  color = colors.textTertiary,
}: Props) {
  const d =
    direction === 'down'
      ? 'M4.5 7.5 L9 12 L13.5 7.5'
      : direction === 'up'
        ? 'M4.5 12.5 L9 8 L13.5 12.5'
        : 'M12.5 4.5 L8 9 L12.5 13.5';

  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path
        d={d}
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function LineArrowRight({
  size = 16,
  color = colors.text,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path
        d="M4 9 H13 M10 6 L13 9 L10 12"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function LineArrowLeft({
  size = 20,
  color = colors.filterOverdue,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path
        d="M14 9 H5 M8 6 L5 9 L8 12"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

export function LineUndo({
  size = 18,
  color = colors.filterOverdue,
}: {
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 18 18">
      <Path
        d="M6.5 5.5 L4 8 L6.5 10.5"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M4 8 H10.5 C12.5 8 14 9.8 14 12 C14 14.2 12.2 16 10 16 C8.2 16 6.7 14.9 6.2 13.3"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Svg>
  );
}

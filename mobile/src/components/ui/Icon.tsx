import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { colors } from '@/config/theme';

export type IconName = keyof typeof Ionicons.glyphMap;

type Props = {
  name: IconName;
  size?: number;
  color?: string;
};

/**
 * Thin wrapper over Ionicons so the rest of the app references a single icon
 * set with consistent defaults. Swap the underlying set here if the brand
 * ever changes.
 */
export default function Icon({ name, size = 20, color = colors.text }: Props) {
  return <Ionicons name={name} size={size} color={color} />;
}

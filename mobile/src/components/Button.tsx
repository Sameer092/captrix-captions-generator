import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, gradients, radius, shadow, spacing } from '@/config/theme';
import Icon, { IconName } from '@/components/ui/Icon';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  /** Leading Ionicons glyph. */
  icon?: IconName;
  style?: ViewStyle;
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  style,
}: Props) {
  const isDisabled = disabled || loading;

  const fgColor =
    variant === 'primary'
      ? '#fff'
      : variant === 'ghost'
        ? colors.textMuted
        : colors.text;

  const content = loading ? (
    <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.text} />
  ) : (
    <View style={styles.row}>
      {icon ? <Icon name={icon} size={18} color={fgColor} /> : null}
      <Text
        style={[
          styles.text,
          variant === 'secondary' && { color: colors.text },
          variant === 'ghost' && { color: colors.textMuted, fontFamily: fonts.body },
        ]}
      >
        {title}
      </Text>
    </View>
  );

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={({ pressed }) => [
          styles.shadowWrap,
          shadow.glow,
          pressed && !isDisabled && { transform: [{ scale: 0.98 }] },
          isDisabled && { opacity: 0.5 },
          style,
        ]}
      >
        <LinearGradient
          colors={gradients.button}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.base}
        >
          {content}
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        pressed && !isDisabled && { opacity: 0.7 },
        isDisabled && { opacity: 0.5 },
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: radius.md,
  },
  base: {
    paddingVertical: 16,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontFamily: fonts.heading,
    fontWeight: '700',
  },
});

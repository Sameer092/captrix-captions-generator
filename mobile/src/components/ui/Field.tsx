import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { colors, fonts, radius, spacing } from '@/config/theme';
import Icon, { IconName } from './Icon';

type Props = TextInputProps & {
  label: string;
  /** Leading Ionicons glyph shown inside the field. */
  icon?: IconName;
  /** Renders a show/hide toggle and starts masked. */
  secure?: boolean;
};

export default function Field({
  label,
  icon,
  secure,
  style,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secure);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, focused && styles.fieldFocused]}>
        {icon ? (
          <View style={styles.icon}>
            <Icon
              name={icon}
              size={18}
              color={focused ? colors.primary : colors.textFaint}
            />
          </View>
        ) : null}
        <TextInput
          placeholderTextColor={colors.textFaint}
          secureTextEntry={hidden}
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, style]}
        />
        {secure ? (
          <Pressable
            hitSlop={10}
            onPress={() => setHidden((h) => !h)}
            style={styles.toggle}
          >
            <Text style={styles.toggleText}>{hidden ? 'Show' : 'Hide'}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    marginBottom: 8,
    marginLeft: 4,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
  },
  fieldFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.bgElevated,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 15,
  },
  toggle: { paddingLeft: 10 },
  toggleText: {
    color: colors.primary,
    fontFamily: fonts.body,
    fontSize: 13,
  },
});

import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from '@components/common/Icon';
import colors, { gradients } from '@colors';
import { Bold } from '@fonts';
import { wp, hp } from '@utils/utilities';

function Content({ label, loading, icon, color, labelStyle }) {
  if (loading) return <ActivityIndicator color={color} />;
  return (
    <View style={styles.row}>
      {icon ? <Icon name={icon} size={wp(4.6)} color={color} /> : null}
      <Text style={[styles.label, { color }, labelStyle]}>{label}</Text>
    </View>
  );
}

function Button({ label, onPress, loading, disabled, icon, variant = 'primary', buttonStyle, labelStyle }) {
  const isDisabled = disabled || loading;

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        disabled={isDisabled}
        onPress={onPress}
        style={[styles.shadow, isDisabled && styles.disabled, buttonStyle]}
      >
        <LinearGradient
          colors={gradients.button}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.button}
        >
          <Content label={label} loading={loading} icon={icon} color={colors.white} labelStyle={labelStyle} />
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const isGhost = variant === 'ghost';
  const color = isGhost ? colors.txtSecondary : colors.txtPrimary;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.button,
        isGhost ? styles.ghost : styles.secondary,
        isDisabled && styles.disabled,
        buttonStyle,
      ]}
    >
      <Content label={label} loading={loading} icon={icon} color={color} labelStyle={labelStyle} />
    </TouchableOpacity>
  );
}

export default Button;

const styles = StyleSheet.create({
  shadow: {
    borderRadius: wp(3.5),
    shadowColor: colors.primary,
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10
  },
  button: {
    height: hp(6.5),
    borderRadius: wp(3.5),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    overflow: 'hidden'
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border
  },
  ghost: {
    backgroundColor: colors.transparent,
    height: hp(5.5)
  },
  disabled: {
    opacity: 0.5
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2)
  },
  label: {
    fontFamily: Bold,
    fontSize: wp(4)
  }
});

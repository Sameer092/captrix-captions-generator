import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from '@components/common/Icon';
import colors from '@colors';
import { Bold, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';

function EmptyState({ icon = 'sparkles-outline', title, subtitle }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.badge}>
        <Icon name={icon} size={wp(8)} color={colors.primary} />
      </View>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export default EmptyState;

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(8),
    gap: hp(1)
  },
  badge: {
    width: wp(18),
    height: wp(18),
    borderRadius: wp(9),
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1)
  },
  title: {
    fontFamily: Bold,
    fontSize: wp(4.6),
    color: colors.txtPrimary,
    textAlign: 'center'
  },
  subtitle: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary,
    textAlign: 'center',
    lineHeight: wp(5.4)
  }
});

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from '@components/common/Icon';
import colors from '@colors';
import { Bold } from '@fonts';
import { wp, hp } from '@utils/utilities';

function Header({ title, onBack, right }) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.side}>
          <Icon name="arrow-back" size={wp(6)} color={colors.txtPrimary} />
        </TouchableOpacity>
      ) : (
        <View style={styles.side} />
      )}
      <Text style={styles.title}>{title}</Text>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

export default Header;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(5),
    paddingVertical: hp(1.6),
    backgroundColor: colors.background
  },
  side: {
    width: wp(9),
    alignItems: 'flex-start'
  },
  right: {
    alignItems: 'flex-end'
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: Bold,
    fontSize: wp(4.6),
    color: colors.txtPrimary
  }
});

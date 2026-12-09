import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { connect } from 'react-redux';
import colors from '@colors';
import { Medium } from '@fonts';
import { wp, hp } from '@utils/utilities';

function Loader({ visible, status }) {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.box}>
        <ActivityIndicator size="large" color={colors.primary} />
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </View>
    </View>
  );
}

const connectState = (state) => ({
  visible: state.Loader.loader.get('visible'),
  status: state.Loader.loader.get('status'),
});

export default connect(connectState)(Loader);

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999
  },
  box: {
    minWidth: wp(28),
    paddingHorizontal: wp(5),
    paddingVertical: hp(2.5),
    borderRadius: wp(4),
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: hp(1)
  },
  status: {
    fontFamily: Medium,
    fontSize: wp(3.4),
    color: colors.txtSecondary
  }
});

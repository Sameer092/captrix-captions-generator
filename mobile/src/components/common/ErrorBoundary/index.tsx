import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Button from '@components/common/Button';
import Icon from '@components/common/Icon';
import colors from '@colors';
import { Black, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';

class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('[captrix] screen crashed:', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <View style={styles.root}>
        <Icon name="alert-circle-outline" size={wp(12)} color={colors.danger} />
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.body}>
          The app hit an unexpected error. Your exported videos are safe. Try again.
        </Text>
        <Button label="Try again" icon="refresh" onPress={() => this.setState({ failed: false })} />
      </View>
    );
  }
}

export default ErrorBoundary;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: wp(8),
    gap: hp(1.6)
  },
  title: {
    fontFamily: Black,
    fontSize: wp(6),
    color: colors.txtPrimary
  },
  body: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary,
    textAlign: 'center',
    lineHeight: wp(5.4),
    marginBottom: hp(1)
  }
});

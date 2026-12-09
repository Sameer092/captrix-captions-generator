import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { connect } from 'react-redux';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import colors from '@colors';
import * as AuthActions from '@store/Auth/actions';
import { onAuthStateChange } from '@store/Auth/api';
import AuthStack from '@stacks/AuthStack';
import MainStack from '@stacks/MainStack';

let connectState = (state) => ({
  user: state.Auth.auth.get('user'),
  ready: state.Auth.auth.get('ready'),
});

let enhancer = connect(connectState, { ...AuthActions });

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.background,
    text: colors.txtPrimary,
    primary: colors.primary,
    border: colors.border,
  },
};

function Main({ user, ready, setUser, setReady }) {
  useEffect(() => {
    const unsubscribe = onAuthStateChange((nextUser) => {
      setUser(nextUser);
      setReady(true);
    });
    return unsubscribe;
  }, []);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>{user ? <MainStack /> : <AuthStack />}</NavigationContainer>
  );
}

export default enhancer(Main);

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background
  }
});

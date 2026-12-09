import React from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Constants from 'expo-constants';
import { connect } from 'react-redux';
import { Aurora, Button, Icon } from '@components/common';
import colors, { gradients } from '@colors';
import { Black, Bold, Medium, Regular } from '@fonts';
import { wp, hp, getInitials } from '@utils/utilities';
import * as AuthActions from '@store/Auth/actions';
import * as LoaderActions from '@store/Loader/actions';

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Icon name={icon} size={wp(4.4)} color={colors.txtSecondary} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function Profile({ user, signOut, deleteAccount, showHUD, hideHUD }) {
  const version = Constants.expoConfig?.version ?? '0.1.0';

  const onSignOut = () =>
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => signOut().catch((e) => Alert.alert('Sign out failed', e.message)),
      },
    ]);

  const runDelete = async () => {
    showHUD('Deleting account');
    try {
      await deleteAccount();
    } catch (e) {
      Alert.alert(
        e.code === 'auth/requires-recent-login' ? 'Sign in again first' : 'Could not delete account',
        e.message || 'Try again.',
      );
    } finally {
      hideHUD();
    }
  };

  const onDelete = () =>
    Alert.alert(
      'Delete account',
      'This permanently deletes your account and your saved projects. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: runDelete },
      ],
    );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Aurora />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={gradients.card}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerCard}
        >
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{getInitials(user?.displayName || user?.email)}</Text>
          </LinearGradient>
          <Text style={styles.name}>{user?.displayName || 'Captrix creator'}</Text>
          {user?.email ? <Text style={styles.email}>{user.email}</Text> : null}
          <View style={styles.badge}>
            <Icon name="sparkles" size={wp(3)} color={colors.primary} />
            <Text style={styles.badgeText}>Creator</Text>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <InfoRow icon="person-circle-outline" label="Account" value={user?.email ?? '—'} />
          <View style={styles.divider} />
          <InfoRow icon="key-outline" label="Sign-in method" value={user?.providerId === 'google.com' ? 'Google' : 'Email'} />
          <View style={styles.divider} />
          <InfoRow icon="cube-outline" label="App version" value={version} />
        </View>

        <View style={{ height: hp(4) }} />
        <Button label="Sign out" icon="log-out-outline" variant="secondary" onPress={onSignOut} />
        <Button
          label="Delete account"
          icon="trash-outline"
          variant="ghost"
          labelStyle={styles.deleteLabel}
          onPress={onDelete}
        />
        <Text style={styles.footer}>Made for creators · Captrix</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const connectState = (state) => ({
  user: state.Auth.auth.get('user'),
});

export default connect(connectState, { ...AuthActions, ...LoaderActions })(Profile);

const styles = StyleSheet.create({
  deleteLabel: {
    color: colors.danger
  },
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  body: {
    paddingHorizontal: wp(5),
    paddingTop: hp(4),
    paddingBottom: hp(4)
  },
  headerCard: {
    alignItems: 'center',
    borderRadius: wp(6),
    paddingVertical: hp(4),
    paddingHorizontal: wp(5),
    borderWidth: 1,
    borderColor: colors.border
  },
  avatar: {
    width: wp(22),
    height: wp(22),
    borderRadius: wp(11),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(2)
  },
  avatarText: {
    color: colors.white,
    fontSize: wp(8),
    fontFamily: Black
  },
  name: {
    fontFamily: Black,
    fontSize: wp(5.6),
    color: colors.txtPrimary
  },
  email: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary,
    marginTop: hp(0.5)
  },
  badge: {
    marginTop: hp(2),
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
    borderWidth: 1,
    paddingHorizontal: wp(3.5),
    paddingVertical: hp(0.7),
    borderRadius: 999
  },
  badgeText: {
    color: colors.primary,
    fontFamily: Bold,
    fontSize: wp(3)
  },
  section: {
    marginTop: hp(2.4),
    backgroundColor: colors.surface,
    borderRadius: wp(4.5),
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: wp(4)
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: hp(2)
  },
  rowIcon: {
    width: wp(7)
  },
  rowLabel: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: Medium,
    fontSize: wp(3.6),
    color: colors.txtPrimary,
    marginLeft: wp(4)
  },
  divider: {
    height: 1,
    backgroundColor: colors.border
  },
  footer: {
    textAlign: 'center',
    fontFamily: Regular,
    fontSize: wp(3),
    color: colors.txtTertiary,
    marginTop: hp(2.4)
  }
});

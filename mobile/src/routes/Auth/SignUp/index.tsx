import React from 'react';
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { connect } from 'react-redux';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Aurora, BrandMark, Button, Icon, TextField } from '@components/common';
import colors from '@colors';
import { Black, Bold, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';
import * as AuthActions from '@store/Auth/actions';
import * as LoaderActions from '@store/Loader/actions';

const schema = Yup.object().shape({
  displayName: Yup.string(),
  email: Yup.string().email('Enter a valid email').required('Required'),
  password: Yup.string().min(6, 'Min 6 characters').required('Required'),
});

const PERKS = [
  'On-device captions, no cloud upload',
  'Studio-grade styles in a tap',
  'Record, caption & share in minutes',
];

let enhancer = connect(null, { ...AuthActions, ...LoaderActions });

function SignUp({ navigation, signUp, showHUD, hideHUD }) {
  const submit = async (values) => {
    showHUD('Creating account');
    try {
      await signUp({
        email: values.email.trim(),
        password: values.password,
        displayName: values.displayName.trim() || undefined,
      });
    } catch (e) {
      Alert.alert('Sign up failed', e.message || 'Please try again.');
    } finally {
      hideHUD();
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Aurora />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brandRow}>
            <BrandMark size={wp(13)} />
            <Text style={styles.brand}>Captrix</Text>
          </View>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Join creators captioning videos in seconds.</Text>

          <View style={styles.perks}>
            {PERKS.map((perk) => (
              <View key={perk} style={styles.perkRow}>
                <Icon name="checkmark-circle" size={wp(4)} color={colors.accent} />
                <Text style={styles.perkText}>{perk}</Text>
              </View>
            ))}
          </View>

          <Formik
            initialValues={{ displayName: '', email: '', password: '' }}
            validationSchema={schema}
            onSubmit={submit}
          >
            {({ handleChange, handleSubmit, values, errors, touched }) => (
              <View style={styles.form}>
                <TextField
                  label="Display name"
                  placeholder="Optional"
                  value={values.displayName}
                  onChangeText={handleChange('displayName')}
                  icon="person-outline"
                />
                <TextField
                  label="Email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChangeText={handleChange('email')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon="mail-outline"
                  error={touched.email && errors.email}
                />
                <TextField
                  label="Password"
                  placeholder="At least 6 characters"
                  value={values.password}
                  onChangeText={handleChange('password')}
                  password
                  icon="lock-closed-outline"
                  error={touched.password && errors.password}
                />
                <Button label="Create account" onPress={handleSubmit} />
              </View>
            )}
          </Formik>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.link}> Sign in</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default enhancer(SignUp);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  flex: {
    flex: 1
  },
  scroll: {
    flexGrow: 1,
    padding: wp(6),
    justifyContent: 'center'
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(3),
    marginBottom: hp(2.4)
  },
  brand: {
    fontFamily: Bold,
    fontSize: wp(5.6),
    color: colors.txtPrimary
  },
  title: {
    fontFamily: Black,
    fontSize: wp(7.5),
    color: colors.txtPrimary
  },
  subtitle: {
    fontFamily: Regular,
    fontSize: wp(3.8),
    color: colors.txtSecondary,
    marginTop: hp(0.5)
  },
  perks: {
    marginVertical: hp(2.4),
    gap: hp(1.2)
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2.5)
  },
  perkText: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary
  },
  form: {
    marginBottom: hp(1)
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: hp(3)
  },
  footerText: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary
  },
  link: {
    fontFamily: Bold,
    fontSize: wp(3.6),
    color: colors.primary
  }
});

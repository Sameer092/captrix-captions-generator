import React, { useEffect } from 'react';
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
import { Aurora, BrandMark, Button, TextField } from '@components/common';
import { useGoogleAuth } from '@library/google';
import colors from '@colors';
import { Black, Bold, Regular } from '@fonts';
import { wp, hp } from '@utils/utilities';
import * as AuthActions from '@store/Auth/actions';
import * as LoaderActions from '@store/Loader/actions';

const schema = Yup.object().shape({
  email: Yup.string().email('Enter a valid email').required('Required'),
  password: Yup.string().required('Required'),
});

let enhancer = connect(null, { ...AuthActions, ...LoaderActions });

function Login({ navigation, signIn, signInWithGoogle, sendPasswordReset, showHUD, hideHUD }) {
  const [request, response, promptAsync] = useGoogleAuth();

  useEffect(() => {
    const idToken = response?.type === 'success' ? response.params?.id_token : null;
    if (idToken) {
      signInWithGoogle(idToken).catch((e) =>
        Alert.alert('Google sign-in failed', e.message || 'Try again.'),
      );
    }
  }, [response]);

  const submit = async (values) => {
    showHUD('Signing in');
    try {
      await signIn({ email: values.email.trim(), password: values.password });
    } catch (e) {
      Alert.alert('Sign in failed', e.message || 'Check your credentials.');
    } finally {
      hideHUD();
    }
  };

  const resetPassword = async (rawEmail) => {
    const email = rawEmail.trim();
    if (!Yup.string().email().required().isValidSync(email)) {
      Alert.alert('Reset password', 'Enter your email address first.');
      return;
    }
    showHUD('Sending reset link');
    try {
      await sendPasswordReset(email);
      Alert.alert('Check your email', `If an account exists for ${email}, a reset link is on its way.`);
    } catch (e) {
      Alert.alert('Could not send reset link', e.message || 'Try again.');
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
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to keep creating captioned videos.</Text>

          <Formik
            initialValues={{ email: '', password: '' }}
            validationSchema={schema}
            onSubmit={submit}
          >
            {({ handleChange, handleSubmit, values, errors, touched }) => (
              <View style={styles.form}>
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
                  placeholder="Your password"
                  value={values.password}
                  onChangeText={handleChange('password')}
                  password
                  icon="lock-closed-outline"
                  error={touched.password && errors.password}
                />
                <TouchableOpacity
                  onPress={() => resetPassword(values.email)}
                  style={styles.forgot}
                  hitSlop={8}
                >
                  <Text style={styles.link}>Forgot password?</Text>
                </TouchableOpacity>
                <Button label="Sign in" onPress={handleSubmit} />
                <View style={styles.divider}>
                  <View style={styles.line} />
                  <Text style={styles.dividerText}>or continue with</Text>
                  <View style={styles.line} />
                </View>
                <Button
                  label="Continue with Google"
                  icon="logo-google"
                  variant="secondary"
                  disabled={!request}
                  onPress={() => promptAsync()}
                />
              </View>
            )}
          </Formik>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
              <Text style={styles.link}> Sign up</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default enhancer(Login);

const styles = StyleSheet.create({
  forgot: {
    alignSelf: 'flex-end'
  },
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
    marginBottom: hp(3)
  },
  brand: {
    fontFamily: Bold,
    fontSize: wp(5.6),
    color: colors.txtPrimary
  },
  title: {
    fontFamily: Black,
    fontSize: wp(8),
    color: colors.txtPrimary
  },
  subtitle: {
    fontFamily: Regular,
    fontSize: wp(3.8),
    color: colors.txtSecondary,
    marginTop: hp(0.5),
    marginBottom: hp(3)
  },
  form: {
    marginBottom: hp(1)
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: hp(2.4)
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border
  },
  dividerText: {
    fontFamily: Regular,
    fontSize: wp(3),
    color: colors.txtTertiary,
    paddingHorizontal: wp(3)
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

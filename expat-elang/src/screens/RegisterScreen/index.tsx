import React, {useEffect, useLayoutEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Keyboard,
  ScrollView,
} from 'react-native';

import Icon from '@react-native-vector-icons/ionicons';
import {useForm, SubmitHandler} from 'react-hook-form';
import CheckBox from '@react-native-community/checkbox';

import COLORS from '../../constants/colors';
import StyledText from '../../components/common/StyledText';
import {useAuthMutations} from '../../hooks/useAuthMutations';
import {useLoadingOverlayStore} from '../../store/useLoadingOverlayStore';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/types';
import FormInput from '../../components/common/FormInput';
import SubmitButton from '../../components/common/SubmitButton';
import {Controller} from 'react-hook-form';

interface RegisterFormData {
  full_name: string;
  mobile_phone: string;
  email: string;
  password: string;
  confirm_password: string;
  accept_terms: boolean;
}

interface RegisterScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'Register'> {}

const RegisterScreen = ({navigation}: RegisterScreenProps) => {
  const {show, hide} = useLoadingOverlayStore();
  const {register, isRegistering, registrationError} = useAuthMutations();

  const {
    control,
    handleSubmit,
    watch,
    formState: {errors},
  } = useForm<RegisterFormData>({
    defaultValues: {
      full_name: '',
      mobile_phone: '',
      email: '',
      password: '',
      confirm_password: '',
      accept_terms: false,
    },
    mode: 'onChange',
  });

  // Get current password value for comparison with confirm password
  const password = watch('password');

  const onSubmit: SubmitHandler<RegisterFormData> = async data => {
    Keyboard.dismiss();

    if (!data.accept_terms) {
      Alert.alert(
        'Terms & Conditions',
        'Please accept the terms and conditions to continue',
      );
      return;
    }

    try {
      show();
      await register({
        full_name: data.full_name,
        mobile_phone: data.mobile_phone,
        email: data.email,
        password: data.password,
      });

      // Show success message and navigate to login
      Alert.alert(
        'Registration Successful',
        'Your account has been created. Please login with your credentials.',
        [
          {
            text: 'Login Now',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } catch (e: any) {
      console.log('Registration Error:', e);
      Alert.alert('Registration Failed', e.message);
    }

    hide();
  };

  useEffect(() => {
    if (registrationError) {
      console.log('Registration Error:', registrationError.message);
      Alert.alert('Registration Error', registrationError.message);
    }

    return () => {};
  }, [registrationError]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight() {
        return (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{padding: 10}}>
            <Icon name="close" size={32} color={COLORS.textPrimary} />
          </TouchableOpacity>
        );
      },
    });

    return () => {};
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor={COLORS.white} barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          {/* --- Header Teks --- */}
          <StyledText style={styles.mainTitle}>Create Your Account</StyledText>
          <StyledText style={styles.subTitle}>
            Join the expat community
          </StyledText>

          {/* --- Form Input --- */}
          <View style={styles.form}>
            {/* Full Name Input */}
            <FormInput
              control={control}
              name="full_name"
              label="Full Name"
              rules={{required: 'Full name is required'}}
              error={errors.full_name?.message}
              isDisabled={isRegistering}
              placeholder="Enter your full name"
              autoCapitalize="words"
            />

            {/* Mobile Phone Input */}
            <FormInput
              control={control}
              name="mobile_phone"
              label="Mobile Phone"
              rules={{
                required: 'Mobile phone is required',
                pattern: {
                  value: /^\+1.*/,
                  message: 'Phone number must start with +1',
                },
              }}
              error={errors.mobile_phone?.message}
              isDisabled={isRegistering}
              placeholder="Example: +1 234 567 8900"
              keyboardType="phone-pad"
            />

            {/* Email Input */}
            <FormInput
              control={control}
              name="email"
              label="Email"
              rules={{
                required: 'Email is required',
                pattern: {
                  value: /\S+@\S+\.\S+/,
                  message: 'Please enter a valid email',
                },
              }}
              error={errors.email?.message}
              isDisabled={isRegistering}
              placeholder="Enter your email address"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Password Input */}
            <FormInput
              control={control}
              name="password"
              label="Password"
              rules={{
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
                pattern: {
                  value:
                    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
                  message:
                    'Password must contain letters, numbers and at least one special character',
                },
              }}
              error={errors.password?.message}
              isDisabled={isRegistering}
              placeholder="Create a password"
              secureTextEntry
              autoCapitalize="none"
            />

            {/* Confirm Password Input */}
            <FormInput
              control={control}
              name="confirm_password"
              label="Confirm Password"
              rules={{
                required: 'Please confirm your password',
                validate: value =>
                  value === password || 'Passwords do not match',
              }}
              error={errors.confirm_password?.message}
              isDisabled={isRegistering}
              placeholder="Confirm your password"
              secureTextEntry
              autoCapitalize="none"
            />

            {/* Terms and Conditions Checkbox */}
            <Controller
              control={control}
              name="accept_terms"
              rules={{required: 'You must accept the Terms & Conditions'}}
              render={({field: {onChange, value}}) => (
                <View style={styles.checkboxContainer}>
                  <CheckBox
                    disabled={isRegistering}
                    value={value}
                    onValueChange={onChange}
                    tintColors={{
                      true: COLORS.primary,
                      false: COLORS.greyMedium,
                    }}
                    style={styles.checkbox}
                  />
                  <View style={styles.termsTextContainer}>
                    <Text style={styles.termsText}>
                      I accept the{' '}
                      <Text style={styles.termsLink}>Terms & Conditions</Text>
                    </Text>
                    {errors.accept_terms && (
                      <Text style={styles.errorText}>
                        {errors.accept_terms.message}
                      </Text>
                    )}
                  </View>
                </View>
              )}
            />

            <SubmitButton
              onPress={handleSubmit(onSubmit)}
              isLoading={isRegistering}
              label="Register"
            />

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account?</Text>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.loginButton}>
                <Text style={styles.loginButtonText}>Login</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    paddingHorizontal: 25,
    alignItems: 'center',
    marginTop: 100,
  },
  mainTitle: {
    fontFamily: 'Roboto-Bold',
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 10,
  },
  subTitle: {
    fontFamily: 'Roboto-Regular',
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {
    width: '100%',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 5,
  },
  checkbox: {
    marginRight: 10,
  },
  termsTextContainer: {
    flex: 1,
  },
  termsText: {
    fontFamily: 'Roboto-Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  termsLink: {
    fontFamily: 'Roboto-Medium',
    color: COLORS.primary,
  },
  errorText: {
    color: COLORS.primary,
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'Roboto-Regular',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  loginText: {
    fontFamily: 'Roboto-Regular',
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  loginButton: {
    marginLeft: 5,
    padding: 5,
  },
  loginButtonText: {
    fontFamily: 'Roboto-Medium',
    fontSize: 14,
    color: COLORS.primary,
  },
});

export default RegisterScreen;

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
} from 'react-native';

import Icon from '@react-native-vector-icons/ionicons';
import {useForm, SubmitHandler} from 'react-hook-form';

import COLORS from '../../constants/colors';
import StyledText from '../../components/common/StyledText';
import {useAuthMutations} from '../../hooks/useAuthMutations';
import {useLoadingOverlayStore} from '../../store/useLoadingOverlayStore';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../navigation/types';
import FormInput from '../../components/common/FormInput';
import SubmitButton from '../../components/common/SubmitButton';

interface ForgotPasswordFormData {
  email: string;
}

interface ForgotPasswordScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'ForgotPassword'> {}

const ForgotPasswordScreen = ({navigation}: ForgotPasswordScreenProps) => {
  const {show, hide} = useLoadingOverlayStore();
  const {forgotPassword, isResettingPassword, forgotPasswordError} =
    useAuthMutations();

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm<ForgotPasswordFormData>({
    defaultValues: {
      email: '',
    },
    mode: 'onChange',
  });

  const onSubmit: SubmitHandler<ForgotPasswordFormData> = async data => {
    Keyboard.dismiss();

    show();
    try {
      const response = await forgotPassword({email: data.email});
      if (!response) {
        throw new Error('Failed to send reset password instructions.');
      }

      // Reset email input
      console.log('Reset Password Success:', response.message);

      // delete h1 from message
      const msg = response.message.replace(/<h1>/g, '').replace(/<\/h1>/g, '');

      // Show success message
      Alert.alert('Reset Password', msg, [
        {
          text: 'Back to Login',
          onPress: () =>
            navigation.navigate(
              'LoginV1',
              {goto: undefined},
              {
                pop: true,
              },
            ),
        },
      ]);
    } catch (e: any) {
      console.log('Reset Password Error:', e);
      Alert.alert('Reset Password Failed', e.message);
    } finally {
      hide();
    }
  };

  useEffect(() => {
    if (forgotPasswordError) {
      console.log('Reset Password Error:', forgotPasswordError.message);
      Alert.alert('Reset Password Error', forgotPasswordError.message);
    }

    return () => {};
  }, [forgotPasswordError]);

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

      <View style={styles.container}>
        {/* --- Header Text --- */}
        <StyledText style={styles.mainTitle}>Forgot Password</StyledText>
        <StyledText style={styles.subTitle}>
          Enter your email to receive password reset instructions
        </StyledText>

        {/* --- Form Input --- */}
        <View style={styles.form}>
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
            isDisabled={isResettingPassword}
            placeholder="Enter your email address"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <SubmitButton
            onPress={handleSubmit(onSubmit)}
            isLoading={isResettingPassword}
            label="Reset Password"
          />

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Remember your password?</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(
                  'LoginV1',
                  {goto: undefined},
                  {
                    pop: true,
                  },
                )
              }
              style={styles.loginButton}>
              <Text style={styles.loginButtonText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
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

export default ForgotPasswordScreen;


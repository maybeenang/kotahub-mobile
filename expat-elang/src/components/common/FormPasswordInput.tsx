import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  Platform,
  TouchableOpacity,
} from 'react-native';
import {Control, Controller, FieldValues, Path} from 'react-hook-form';
import Icon from '@react-native-vector-icons/ionicons';
import COLORS from '../../constants/colors';
import ErrorLabel from './ErrorLabel';

interface FormPasswordInputProps<T extends FieldValues> extends TextInputProps {
  control: Control<T>;
  name: Path<T>;
  label: string;
  rules?: object;
  error?: string;
  isDisabled?: boolean;
}

const FormPasswordInput = <T extends FieldValues>({
  control,
  name,
  label,
  rules,
  error,
  isDisabled,
  ...props
}: FormPasswordInputProps<T>) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({field: {onChange, onBlur, value}}) => (
          <View style={styles.passwordContainer}>
            <TextInput
              style={[
                styles.input,
                styles.inputPassword,
                isDisabled && styles.disabledInput,
                error && styles.errorInput,
              ]}
              placeholderTextColor={COLORS.greyDark}
              value={value || ''}
              onChangeText={onChange}
              onBlur={onBlur}
              editable={!isDisabled}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              {...props}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
              activeOpacity={0.7}
              disabled={isDisabled}>
              <Icon
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={isDisabled ? COLORS.greyMedium : COLORS.greyDark}
              />
            </TouchableOpacity>
          </View>
        )}
      />
      <ErrorLabel error={error} />
    </View>
  );
};

const styles = StyleSheet.create({
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Roboto-Medium',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
    backgroundColor: COLORS.white,
  },
  inputPassword: {
    flex: 1,
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 15,
    height: '100%',
    justifyContent: 'center',
    paddingLeft: 10,
  },
  disabledInput: {
    backgroundColor: COLORS.greyLight,
    opacity: 0.7,
  },
  errorInput: {
    borderColor: COLORS.red,
  },
});

export default FormPasswordInput; 
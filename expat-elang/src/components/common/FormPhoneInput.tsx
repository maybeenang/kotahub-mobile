import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Platform,
  TextInputProps,
} from 'react-native';
import {Control, Controller, FieldValues, Path} from 'react-hook-form';
import COLORS from '../../constants/colors';
import ErrorLabel from './ErrorLabel';

interface FormPhoneInputProps<T extends FieldValues> extends TextInputProps {
  control: Control<T>;
  name: Path<T>;
  label: string;
  rules?: object;
  error?: string;
  isDisabled?: boolean;
  placeholder?: string;
  countryCode?: string; // Optional country code prop
}

const FormPhoneInput = <T extends FieldValues>({
  control,
  name,
  label,
  rules,
  error,
  isDisabled,
  placeholder = 'Enter phone number',
  countryCode,
  ...props
}: FormPhoneInputProps<T>) => {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({field: {onChange, value}}) => (
          <View style={styles.inputContainer}>
            <Text style={styles.prefix}>+{countryCode}</Text>
            <TextInput
              style={[
                styles.input,
                isDisabled && styles.disabledInput,
                error && styles.errorInput,
              ]}
              value={value ? value.replace('+', '') : ''}
              onChangeText={text => {
                // Remove any non-digit characters
                const cleaned = text.replace(/\D/g, '');
                // Add + prefix when displaying
                onChange(cleaned);
              }}
              placeholder={placeholder}
              placeholderTextColor={COLORS.greyMedium}
              editable={!isDisabled}
              keyboardType="phone-pad"
              {...props}
            />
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    backgroundColor: COLORS.white,
  },
  prefix: {
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    paddingRight: 15,
  },
  disabledInput: {
    backgroundColor: COLORS.greyLight,
    opacity: 0.7,
  },
  errorInput: {
    borderColor: COLORS.red,
  },
});

export default FormPhoneInput;


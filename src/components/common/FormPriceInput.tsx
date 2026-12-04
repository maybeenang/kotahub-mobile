import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  Platform,
} from 'react-native';
import {Control, Controller, FieldValues, Path} from 'react-hook-form';
import COLORS from '../../constants/colors';
import ErrorLabel from './ErrorLabel';

interface FormPriceInputProps<T extends FieldValues> extends TextInputProps {
  control: Control<T>;
  name: Path<T>;
  label: string;
  rules?: object;
  error?: string;
  isDisabled?: boolean;
  currencySymbol?: string;
}

const FormPriceInput = <T extends FieldValues>({
  control,
  name,
  label,
  rules,
  error,
  isDisabled,
  currencySymbol = '$',
  ...props
}: FormPriceInputProps<T>) => {
  const formatWithSeparator = (value: string) => {
    // Remove all non-digit characters except decimal point
    const numericValue = value.replace(/[^\d.]/g, '');
    
    // Ensure only one decimal point
    const parts = numericValue.split('.');
    if (parts.length > 2) {
      return parts[0] + '.' + parts.slice(1).join('');
    }
    
    // Add thousand separators (comma) to the whole number part
    const wholePart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    
    // Limit decimal places to 2
    const decimalPart = parts.length > 1 ? parts[1].slice(0, 2) : '';
    
    // Return with decimal part if it exists
    return parts.length > 1 ? `${wholePart}.${decimalPart}` : wholePart;
  };

  const removeSeparator = (value: string) => {
    // Remove thousand separators but keep decimal point
    return value.replace(/,/g, '');
  };

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <Controller
        control={control}
        name={name}
        rules={rules}
        render={({field: {onChange, onBlur, value}}) => (
          <View style={styles.inputContainer}>
            <Text style={styles.prefix}>{currencySymbol}</Text>
            <TextInput
              style={[
                styles.input,
                isDisabled && styles.disabledInput,
                error && styles.errorInput,
              ]}
              placeholderTextColor={COLORS.greyDark}
              value={value ? formatWithSeparator(value) : ''}
              onChangeText={text => {
                // Remove separators before updating form value
                onChange(removeSeparator(text));
              }}
              onBlur={onBlur}
              editable={!isDisabled}
              keyboardType="decimal-pad"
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

export default FormPriceInput; 
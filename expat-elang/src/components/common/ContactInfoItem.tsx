import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Linking} from 'react-native';
import Icon from '@react-native-vector-icons/ionicons';
import COLORS from '../../constants/colors';

type IconName = 'mail-outline' | 'call-outline' | 'person-outline';

interface ContactInfoItemProps {
  type: 'email' | 'phone';
  value: string | null;
  label: string;
  icon?: IconName;
  iconSize?: number;
  iconColor?: string;
  textColor?: string;
  disabled?: boolean;
}

const ContactInfoItem = ({
  type,
  value,
  label,
  icon,
  iconSize = 16,
  iconColor = COLORS.textSecondary,
  textColor = COLORS.textPrimary,
  disabled = false,
}: ContactInfoItemProps) => {
  const handlePress = async () => {
    if (disabled || !value) return;

    try {
      if (type === 'email') {
        await Linking.openURL(`mailto:${value}`);
      } else if (type === 'phone') {
        const phoneNumber = value.startsWith('+') ? value : `+${value}`;
        await Linking.openURL(`tel:${phoneNumber}`);
      }
    } catch (error) {
      console.error('Error opening link:', error);
    }
  };

  const defaultIcon: IconName =
    type === 'email'
      ? 'mail-outline'
      : type === 'phone'
      ? 'call-outline'
      : 'person-outline';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      disabled={disabled || !value}>
      <View style={styles.content}>
        <Icon
          name={icon || defaultIcon}
          size={iconSize}
          color={disabled ? COLORS.textPrimary : iconColor}
          style={styles.icon}
        />
        <View style={styles.textContainer}>
          <Text style={[styles.label, {color: textColor}]}>{label}</Text>
          <Text
            style={[
              styles.value,
              {
                color:
                  disabled || !value ? COLORS.textSecondary : COLORS.primary,
              },
            ]}>
            {value || 'Tidak diketahui'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: 8,
  },
  textContainer: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    fontFamily: 'Roboto-Medium',
  },
});

export default ContactInfoItem;


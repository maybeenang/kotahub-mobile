import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Control, UseFieldArrayReturn} from 'react-hook-form';
import Icon from '@react-native-vector-icons/ionicons';

import COLORS from '../../constants/colors';
import FormDropdown from '../common/FormDropdown';
import FormInput from '../common/FormInput';

interface Option {
  label: string;
  value: string;
}

export interface KtDetailItem {
  id?: string | null;
  type_details: string;
  nama_details1: string;
  nama_details2: string;
  desc: string;
}

interface FacilityDetailsManagerProps {
  control: Control<any>;
  fieldArray: UseFieldArrayReturn<any, 'kt_details', 'id'>;
  errors: any;
  typeDetailsOptions: Option[];
  typeDetails2Options: Option[];
  mainTypeValue: string | undefined;
  isDisabled: boolean;
  watch: any;
}

const FacilityDetailsManager = ({
  control,
  fieldArray,
  errors,
  typeDetailsOptions,
  typeDetails2Options,
  mainTypeValue,
  isDisabled,
  watch,
}: FacilityDetailsManagerProps) => {
  const {fields, append, remove} = fieldArray;

  return (
    <View style={styles.detailsSection}>
      <View style={styles.detailsHeaderRow}>
        <Text style={styles.detailsSectionTitle}>Detail Fasilitas/Ruangan</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>
            append({
              type_details: '',
              nama_details1: '',
              nama_details2: '',
              desc: '',
            })
          }
          disabled={isDisabled}>
          <Icon name="add-circle" size={24} color={COLORS.primary} />
          <Text style={styles.addButtonText}>Tambah</Text>
        </TouchableOpacity>
      </View>

      {fields.map((field, index) => {
        const isMainType =
          watch(`kt_details.${index}.type_details`) === mainTypeValue;

        return (
          <View key={field.id} style={styles.detailItemContainer}>
            <View style={styles.detailItemHeader}>
              <Text style={styles.detailItemIndex}>Detail #{index + 1}</Text>
              {fields.length > 1 && (
                <TouchableOpacity
                  onPress={() => remove(index)}
                  disabled={isDisabled}
                  style={styles.removeDetailButton}>
                  <Icon name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              )}
            </View>

            <FormDropdown
              control={control}
              name={`kt_details.${index}.type_details`}
              label="Tipe Detail *"
              options={typeDetailsOptions}
              rules={{required: 'Tipe detail harus dipilih'}}
              error={errors.kt_details?.[index]?.type_details?.message}
              isDisabled={isDisabled}
              placeholder="Pilih Tipe Detail"
            />

            <FormInput
              control={control}
              name={`kt_details.${index}.nama_details1`}
              label="Nama Detail *"
              rules={{required: 'Nama detail harus diisi'}}
              error={errors.kt_details?.[index]?.nama_details1?.message}
              isDisabled={isDisabled}
              placeholder="Contoh: Kamar Mandi, AC, dll"
            />

            {isMainType ? (
              <FormDropdown
                control={control}
                name={`kt_details.${index}.nama_details2`}
                label="Status *"
                options={typeDetails2Options}
                rules={{required: 'Status harus dipilih'}}
                error={errors.kt_details?.[index]?.nama_details2?.message}
                isDisabled={isDisabled}
                placeholder="Pilih Status"
              />
            ) : (
              <FormInput
                control={control}
                name={`kt_details.${index}.nama_details2`}
                label="Sub Detail (Opsional)"
                error={errors.kt_details?.[index]?.nama_details2?.message}
                isDisabled={isDisabled}
                placeholder="Contoh: Dalam/Luar, Jumlah, dll"
              />
            )}

            <FormInput
              control={control}
              name={`kt_details.${index}.desc`}
              label="Deskripsi (Opsional)"
              error={errors.kt_details?.[index]?.desc?.message}
              isDisabled={isDisabled}
              placeholder="Deskripsi tambahan jika ada"
              multiline
            />
          </View>
        );
      })}

      {fields.length === 0 && (
        <TouchableOpacity
          style={[styles.addDetailButton, isDisabled && styles.disabledInput]}
          onPress={() =>
            !isDisabled &&
            append({
              type_details: '',
              nama_details1: '',
              nama_details2: '',
              desc: '',
            })
          }
          disabled={isDisabled}>
          <Icon name="add-circle-outline" size={22} color={COLORS.primary} />
          <Text style={styles.addDetailButtonText}>Tambah Detail</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  detailsSection: {
    marginTop: 10,
    marginBottom: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.greyLight,
    paddingTop: 20,
  },
  detailsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailsSectionTitle: {
    fontSize: 16,
    fontFamily: 'Roboto-Bold',
    color: COLORS.textPrimary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: COLORS.primary,
    marginLeft: 5,
    fontFamily: 'Roboto-Medium',
  },
  detailItemContainer: {
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    backgroundColor: COLORS.greyLight,
  },
  detailItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.greyLight,
  },
  detailItemIndex: {
    fontSize: 14,
    fontFamily: 'Roboto-Medium',
    color: COLORS.textSecondary,
  },
  removeDetailButton: {
    padding: 5,
  },
  addDetailButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    borderRadius: 8,
    marginTop: 5,
  },
  addDetailButtonText: {
    marginLeft: 8,
    fontSize: 15,
    color: COLORS.primary,
    fontFamily: 'Roboto-Medium',
  },
  disabledInput: {
    opacity: 0.5,
  },
});

export default FacilityDetailsManager; 
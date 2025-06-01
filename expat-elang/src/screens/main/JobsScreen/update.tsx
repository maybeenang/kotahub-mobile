import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Platform,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Controller, SubmitHandler, useForm} from 'react-hook-form';

import COLORS from '../../../constants/colors';
import {RootStackParamList} from '../../../navigation/types';
import LoadingScreen from '../../LoadingScreen';
import ErrorScreen from '../../ErrorScreen';
import {useLoadingOverlayStore} from '../../../store/useLoadingOverlayStore';
import {
  useJobDetailUnprocessedQuery,
  useJobUpdateMutation,
} from '../../../hooks/useJobsQuery';

import {useAllJobOptions} from '../../../hooks/useJobsOptionsQuery';
import {UpdateJobPayload} from '../../../types/jobs';
import GooglePlacesInput from '../../../components/common/GooglePlacesInput';
import FormInput from '../../../components/common/FormInput';
import FormDropdown from '../../../components/common/FormDropdown';
import FormDatePicker from '../../../components/common/FormDatePicker';
import SubmitButton from '../../../components/common/SubmitButton';

interface JobsUpdateScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'JobUpdate'> {} // Use 'JobUpdate' route name

const JobUpdateScreen = ({navigation, route}: JobsUpdateScreenProps) => {
  const {jobId, categoryId} = route.params; // Get jobId from navigation parameters

  const {
    isLoading: isLoadingOptions,
    paidStatus: paidStatusOptions,
    companies: companyOptions,
    currencies: currencyOptions,
    error: errorOptions,
  } = useAllJobOptions();

  const {
    data: jobDetail, // This will be of type JobItemApi (raw API data)
    isLoading: isLoadingDetail,
    error: errorDetail,
    refetch: refetchDetail,
  } = useJobDetailUnprocessedQuery(jobId, categoryId);

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors, isSubmitting},
    setValue,
  } = useForm<UpdateJobPayload>();

  // --- Placeholder for Update Mutation ---
  const updateMutation = useJobUpdateMutation();

  const {hide, show} = useLoadingOverlayStore();

  // --- State for Date Picker ---
  const [date, setDate] = useState(new Date());

  // --- Effect to Populate Form with Detail Data ---
  useEffect(() => {
    // Only reset form when detail data is available and options might be ready
    if (jobDetail) {
      console.log('Populating form with:', jobDetail);
      // Reset the form with fetched values
      reset({
        id: jobDetail.id, // API gives ID, RHF state needs ID
        jobs_slug: jobDetail.jobs_slug,
        jobs_title: jobDetail.jobs_judul,
        id_company: jobDetail.id_company, // API gives ID, RHF state needs ID
        status_paid: jobDetail.is_paid ?? '0', // Use '0' if is_paid is null
        jobs_desc: jobDetail.jobs_desc,
        salary_currency: jobDetail.salary_currency ?? 'Rp', // Default to Rp if null
        salary_range_start: jobDetail.salary_range_start ?? '',
        salary_range_end: jobDetail.salary_range_end ?? '',
        jobs_post_exp_date: jobDetail.jobs_post_exp_date
          ? jobDetail.jobs_post_exp_date.split(' ')[0] // Extract YYYY-MM-DD part
          : '',
        jobs_location_city: jobDetail.jobs_location_city,
        jobs_location_state: jobDetail.jobs_location_state,
        jobs_location_country: jobDetail.jobs_location_country,
        contact_info_phone: jobDetail.contact_info_phone ?? '',
        contact_info_email: jobDetail.contact_info_email ?? '',
        contact_info_web: jobDetail.contact_info_web ?? '',
      });

      // Set initial date for the picker if expiry date exists
      if (jobDetail.jobs_post_exp_date) {
        try {
          // Attempt to parse the date part only
          const datePart = jobDetail.jobs_post_exp_date.split(' ')[0];
          const parsedDate = new Date(datePart);
          if (!isNaN(parsedDate.getTime())) {
            setDate(parsedDate);
          }
        } catch (e) {
          console.error('Error parsing expiry date for picker:', e);
        }
      }
    }
  }, [jobDetail, reset]); // Re-run ONLY when jobDetail data changes

  // --- Submit Handler ---
  const onSubmit: SubmitHandler<UpdateJobPayload> = async data => {
    console.log('Form Data for Update:', data);
    show();
    try {
      // Call the UPDATE mutation
      await updateMutation.mutateAsync(data); // Send updated data
      Alert.alert('Success', 'Job berhasil diperbarui', [
        {
          text: 'OK',
          // Navigate back or to detail screen after update
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e) {
      console.error('Error updating job:', e);
      Alert.alert('Error', 'Gagal memperbarui lowongan. Silakan coba lagi.');
    } finally {
      hide();
    }
  };

  // --- Render Loading/Error for Initial Data ---
  if (isLoadingOptions || isLoadingDetail) {
    return <LoadingScreen text="Memuat data lowongan..." />;
  }

  // Handle error fetching detail OR options
  const combinedError = errorOptions || errorDetail;
  if (combinedError) {
    return (
      <ErrorScreen
        error={combinedError}
        placeholder="Gagal memuat data untuk update"
        refetch={refetchDetail}
      />
    );
  }
  // Ensure options are loaded before rendering dropdowns
  if (!paidStatusOptions || !companyOptions || !currencyOptions) {
    return <LoadingScreen text="Memuat opsi..." />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{flex: 1}}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContentContainer}
          keyboardShouldPersistTaps="handled">
          <View style={styles.formContainer}>
            <Text style={styles.screenTitle}>Edit Lowongan</Text>

            {/* Status Dropdown */}
            <FormDropdown
              control={control}
              name="status_paid"
              label="Status Publikasi *"
              options={paidStatusOptions}
              rules={{required: 'Status publikasi harus dipilih'}}
              error={errors.status_paid?.message}
              isDisabled={isSubmitting}
              placeholder="Pilih Status (Free/Paid)"
            />

            {/* Company Dropdown */}
            <FormDropdown
              control={control}
              name="id_company"
              label="Perusahaan *"
              options={companyOptions as any[]}
              rules={{required: 'Silahkan pilih perusahaan'}}
              error={errors.id_company?.message}
              isDisabled={isSubmitting}
              placeholder="Pilih Perusahaan"
            />

            {/* Jobs Title */}
            <FormInput
              control={control}
              name="jobs_title"
              label="Judul Lowongan *"
              rules={{required: 'Judul lowongan harus diisi'}}
              error={errors.jobs_title?.message}
              isDisabled={isSubmitting}
              placeholder="Contoh: Senior React Native Developer"
            />

            {/* Jobs Description */}
            <FormInput
              control={control}
              name="jobs_desc"
              label="Deskripsi Pekerjaan *"
              rules={{required: 'Deskripsi pekerjaan harus diisi'}}
              error={errors.jobs_desc?.message}
              isDisabled={isSubmitting}
              placeholder="Jelaskan tanggung jawab, kualifikasi, dll."
              multiline={true}
              numberOfLines={5}
            />

            {/* Salary Section */}
            <View style={styles.salaryRow}>
              {/* Salary Currency Dropdown */}
              <View style={[styles.inputGroup, styles.salaryCurrency]}>
                <FormDropdown
                  control={control}
                  name="salary_currency"
                  label="Mata Uang"
                  options={currencyOptions}
                  error={errors.salary_currency?.message}
                  isDisabled={isSubmitting}
                  placeholder="Pilih Mata Uang"
                />
              </View>
              {/* Salary Range Start */}
              <View style={[styles.inputGroup, styles.salaryRange]}>
                <FormInput
                  control={control}
                  name="salary_range_start"
                  label="Gaji Mulai"
                  rules={{pattern: {value: /^[0-9]*$/, message: 'Hanya angka'}}}
                  error={errors.salary_range_start?.message}
                  isDisabled={isSubmitting}
                  placeholder="Contoh: 5000"
                  keyboardType="numeric"
                />
              </View>
              {/* Salary Range End */}
              <View style={[styles.inputGroup, styles.salaryRange]}>
                <FormInput
                  control={control}
                  name="salary_range_end"
                  label="Gaji Akhir"
                  rules={{pattern: {value: /^[0-9]*$/, message: 'Hanya angka'}}}
                  error={errors.salary_range_end?.message}
                  isDisabled={isSubmitting}
                  placeholder="Contoh: 7000"
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Jobs Post Exp Date */}
            <FormDatePicker
              control={control}
              name="jobs_post_exp_date"
              label="Tanggal Kadaluarsa *"
              rules={{required: 'Tanggal kadaluarsa harus diisi'}}
              error={errors.jobs_post_exp_date?.message}
              isDisabled={isSubmitting}
              placeholder="Pilih Tanggal"
              mode="date"
              minimumDate={new Date()}
            />

            {/* Location - GooglePlacesInput */}
            <Controller
              control={control}
              name="jobs_location_city"
              rules={{required: 'Kota harus diisi'}}
              render={({field: {onChange, value}}) => (
                <GooglePlacesInput
                  label="Lokasi Pekerjaan *"
                  placeholder="Cari lokasi pekerjaan"
                  value={value}
                  error={errors.jobs_location_city?.message}
                  isDisabled={isSubmitting}
                  onPlaceSelect={(data, details) => {
                    if (details) {
                      // Use the formatted address data from getDetailAddress
                      if (details.formattedAddress) {
                        const addressInfo = details.formattedAddress;

                        // Set city
                        if (addressInfo.city) {
                          onChange(addressInfo.city);
                          // Also update state and country
                          if (addressInfo.state) {
                            setValue('jobs_location_state', addressInfo.state);
                          }
                          if (addressInfo.country) {
                            setValue(
                              'jobs_location_country',
                              addressInfo.country,
                            );
                          } else {
                            setValue('jobs_location_country', 'Indonesia');
                          }
                        } else if (data.description) {
                          onChange(data.description);
                        }
                      } else if (details.address_components) {
                        // Fallback to previous implementation
                        const cityComponent = details.address_components.find(
                          (component: any) =>
                            component.types.includes('locality') ||
                            component.types.includes(
                              'administrative_area_level_2',
                            ),
                        );

                        const stateComponent = details.address_components.find(
                          (component: any) =>
                            component.types.includes(
                              'administrative_area_level_1',
                            ),
                        );

                        const countryComponent =
                          details.address_components.find((component: any) =>
                            component.types.includes('country'),
                          );

                        if (cityComponent) {
                          onChange(cityComponent.long_name);
                        } else if (data.description) {
                          onChange(data.description);
                        }

                        if (stateComponent) {
                          setValue(
                            'jobs_location_state',
                            stateComponent.long_name,
                          );
                        }

                        if (countryComponent) {
                          setValue(
                            'jobs_location_country',
                            countryComponent.long_name,
                          );
                        } else {
                          setValue('jobs_location_country', 'Indonesia'); // Default to Indonesia
                        }
                      }
                    } else if (data && data.description) {
                      onChange(data.description);
                    }
                  }}
                />
              )}
            />

            {/* Provinsi - ReadOnly */}
            <FormInput
              control={control}
              name="jobs_location_state"
              label="Provinsi Lokasi *"
              rules={{required: 'Provinsi harus diisi'}}
              error={errors.jobs_location_state?.message}
              isDisabled={true}
              placeholder="Otomatis terisi dari Lokasi Pekerjaan"
            />

            {/* Negara - ReadOnly */}
            <FormInput
              control={control}
              name="jobs_location_country"
              label="Negara Lokasi *"
              rules={{required: 'Negara harus diisi'}}
              error={errors.jobs_location_country?.message}
              isDisabled={true}
              placeholder="Otomatis terisi dari Lokasi Pekerjaan"
            />

            {/* Contact Info Inputs */}
            <FormInput
              control={control}
              name="contact_info_phone"
              label="Telepon Kontak"
              error={errors.contact_info_phone?.message}
              isDisabled={isSubmitting}
              placeholder="Contoh: 628123456789"
              keyboardType="phone-pad"
            />

            <FormInput
              control={control}
              name="contact_info_email"
              label="Email Kontak *"
              rules={{
                required: 'Email kontak harus diisi',
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: 'Format email tidak valid',
                },
              }}
              error={errors.contact_info_email?.message}
              isDisabled={isSubmitting}
              placeholder="Contoh: hr@perusahaan.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <FormInput
              control={control}
              name="contact_info_web"
              label="Website Kontak"
              error={errors.contact_info_web?.message}
              isDisabled={isSubmitting}
              placeholder="Contoh: https://perusahaan.com/karir"
              keyboardType="url"
              autoCapitalize="none"
            />

            {/* Submit Button */}
            <SubmitButton
              onPress={handleSubmit(onSubmit)}
              isLoading={isSubmitting}
              label="Simpan Perubahan"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // ... (semua style lain sama seperti Create Screen) ...
  safeArea: {flex: 1, backgroundColor: COLORS.white},
  scrollView: {flex: 1},
  scrollContentContainer: {paddingBottom: 30},
  formContainer: {padding: 20},
  screenTitle: {
    fontSize: 22,
    fontFamily: 'Roboto-Bold',
    color: COLORS.textPrimary,
    marginBottom: 25,
    textAlign: 'center',
  },
  inputGroup: {marginBottom: 15}, // Kurangi margin bottom sedikit
  label: {
    fontSize: 14,
    fontFamily: 'Roboto-Medium',
    color: COLORS.textSecondary,
    marginBottom: 6,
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
  textArea: {height: 120, paddingTop: 12},
  dropdownPlaceholder: {
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    paddingHorizontal: 15,
    height: Platform.OS === 'ios' ? 50 : 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  dropdownText: {
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
  },
  // --- Style Dropdown dari react-native-element-dropdown ---
  dropdown: {
    height: Platform.OS === 'ios' ? 50 : 48,
    borderColor: COLORS.greyMedium,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    backgroundColor: COLORS.white,
  },
  dropdownFocus: {borderColor: COLORS.primary},
  dropdownSmall: {
    height: Platform.OS === 'ios' ? 48 : 46,
    paddingHorizontal: 6,
  },
  icon: {marginRight: 5},
  iconSmall: {marginRight: 4},
  placeholderStyle: {
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.greyDark,
    marginLeft: 10,
  },
  selectedTextStyle: {
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
    marginLeft: 10,
  },
  iconStyle: {width: 20, height: 20},
  inputSearchStyle: {height: 40, fontSize: 15, fontFamily: 'Roboto-Regular'},
  // ---------------------------------------------------------
  salaryRow: {flexDirection: 'row', marginHorizontal: -5, marginBottom: 0}, // Kurangi margin bottom
  salaryCurrency: {flex: 2, paddingHorizontal: 5, marginBottom: 0}, // Kurangi margin bottom
  salaryRange: {flex: 3, paddingHorizontal: 5, marginBottom: 0}, // Kurangi margin bottom
  errorRow: {
    // Container untuk error salary agar tidak menambah tinggi
    flexDirection: 'row',
    marginHorizontal: -5,
    marginBottom: 15, // Beri margin bawah setelah error
    minHeight: 18, // Beri tinggi minimum agar layout tidak lompat
  },
  salaryErrorLabel: {
    // Style untuk error di baris salary
    flex: 1, // Bagi ruang error
    paddingHorizontal: 5,
    fontSize: 11, // Lebih kecil
  },
  inputError: {borderColor: COLORS.primary}, // Style error umum
  errorText: {
    color: COLORS.primary,
    fontSize: 12,
    fontFamily: 'Roboto-Regular',
    marginTop: 4,
    marginLeft: 2,
  }, // Error di bawah input
  inlineLoader: {position: 'absolute', right: 10, top: 35}, // Loading di dalam dropdown
  inlineLoaderSmall: {position: 'absolute', right: 10, top: 32}, // Loading dropdown kecil
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  }, // Margin atas lebih besar
  submitButtonDisabled: {backgroundColor: COLORS.greyMedium}, // Warna saat disable
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Roboto-Bold',
  },
});

export default JobUpdateScreen;

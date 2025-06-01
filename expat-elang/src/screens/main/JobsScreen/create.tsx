import React, {useEffect} from 'react';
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
import COLORS from '../../../constants/colors';
import {useAllJobOptions} from '../../../hooks/useJobsOptionsQuery';
import LoadingScreen from '../../LoadingScreen';
import ErrorScreen from '../../ErrorScreen';
import {Controller, SubmitHandler, useForm} from 'react-hook-form';
import {CreateJobPayload} from '../../../types/jobs';
import {useJobCreateMutation} from '../../../hooks/useJobsQuery';
import {useLoadingOverlayStore} from '../../../store/useLoadingOverlayStore';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {RootStackParamList} from '../../../navigation/types';
import GooglePlacesInput from '../../../components/common/GooglePlacesInput';
import FormInput from '../../../components/common/FormInput';
import FormDropdown from '../../../components/common/FormDropdown';
import FormDatePicker from '../../../components/common/FormDatePicker';
import SubmitButton from '../../../components/common/SubmitButton';

interface JobsCreateScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'JobCreate'> {}

const JobsCreateScreen = ({navigation}: JobsCreateScreenProps) => {
  const {isLoading, paidStatus, companies, currencies, error} =
    useAllJobOptions();

  const {
    control,
    handleSubmit,
    setValue,
    formState: {errors},
  } = useForm<CreateJobPayload>({
    defaultValues: {
      jobs_desc: '',
      id_company: '',
      jobs_title: '',
      status_paid: '0',
      salary_currency: 'Rp',
      contact_info_web: '',
      salary_range_end: '',
      salary_range_start: '',
      contact_info_email: '',
      contact_info_phone: '',
      jobs_location_city: '',
      jobs_location_state: '',
      jobs_post_exp_date: '',
      jobs_location_country: '',
    },
  });

  const mutation = useJobCreateMutation();

  const {hide, show} = useLoadingOverlayStore();

  const onSubmit: SubmitHandler<CreateJobPayload> = async data => {
    console.log('Form Data:', data);

    show();
    try {
      await mutation.mutateAsync(data);

      Alert.alert('Success', 'Job berhasil dibuat', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e) {
      console.log('Error creating job:', e);
      Alert.alert('Error', 'Gagal membuat forum. Silakan coba lagi.');
    } finally {
      hide();
    }
  };

  useEffect(() => {
    if (!paidStatus || !companies || !currencies) {
      return;
    }

    if (paidStatus.length > 0) {
      setValue('status_paid', paidStatus[0].value);
    }

    if (companies.length > 0) {
      setValue('id_company', companies[0].value);
    }
    if (currencies.length > 0) {
      setValue('salary_currency', currencies[0].value);
    }

    return () => {};
  }, [paidStatus, companies, currencies, setValue]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (error) {
    return <ErrorScreen error={error} placeholder="Gagal memuat data" />;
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
            <Text style={styles.screenTitle}>Buat Lowongan Baru</Text>

            {/* Status Dropdown */}
            <FormDropdown
              control={control}
              name="status_paid"
              label="Status Publikasi *"
              options={paidStatus as any[]}
              rules={{required: 'Status publikasi harus dipilih'}}
              error={errors.status_paid?.message}
              isDisabled={mutation.isPending}
              placeholder="Pilih Status (Free/Paid)"
            />

            {/* Company Dropdown */}
            <FormDropdown
              control={control}
              name="id_company"
              label="Perusahaan *"
              options={companies as any[]}
              rules={{required: 'Silahkan pilih perusahaan'}}
              error={errors.id_company?.message}
              isDisabled={mutation.isPending}
              placeholder="Pilih Perusahaan"
            />

            {/* Jobs Title */}
            <FormInput
              control={control}
              name="jobs_title"
              label="Judul Lowongan *"
              rules={{required: 'Judul lowongan harus diisi'}}
              error={errors.jobs_title?.message}
              isDisabled={mutation.isPending}
              placeholder="Contoh: Senior React Native Developer"
            />

            {/* Jobs Description */}
            <FormInput
              control={control}
              name="jobs_desc"
              label="Deskripsi Pekerjaan *"
              rules={{required: 'Deskripsi pekerjaan harus diisi'}}
              error={errors.jobs_desc?.message}
              isDisabled={mutation.isPending}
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
                  options={currencies as any[]}
                  rules={{required: 'Mata uang harus dipilih'}}
                  error={errors.salary_currency?.message}
                  isDisabled={mutation.isPending}
                  placeholder="Pilih Mata Uang"
                />
              </View>
              {/* Salary Range Start */}
              <View style={[styles.inputGroup, styles.salaryRange]}>
                <FormInput
                  control={control}
                  name="salary_range_start"
                  label="Gaji Mulai"
                  rules={{required: 'Gaji mulai harus diisi'}}
                  error={errors.salary_range_start?.message}
                  isDisabled={mutation.isPending}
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
                  rules={{required: 'Gaji akhir harus diisi'}}
                  error={errors.salary_range_end?.message}
                  isDisabled={mutation.isPending}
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
              isDisabled={mutation.isPending}
              placeholder="Pilih Tanggal"
              mode="date"
              minimumDate={new Date()}
            />

            {/* Location - GooglePlacesInput */}
            <Controller
              control={control}
              name="jobs_location_city"
              rules={{required: 'Lokasi pekerjaan harus diisi'}}
              render={({field: {onChange, value}}) => (
                <GooglePlacesInput
                  label="Lokasi Pekerjaan *"
                  placeholder="Cari lokasi pekerjaan"
                  value={value}
                  error={errors.jobs_location_city?.message}
                  isDisabled={mutation.isPending}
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
              rules={{required: 'Provinsi Lokasi harus diisi'}}
              error={errors.jobs_location_state?.message}
              isDisabled={true}
              placeholder="Otomatis terisi dari Lokasi Pekerjaan"
            />

            {/* Negara - ReadOnly */}
            <FormInput
              control={control}
              name="jobs_location_country"
              label="Negara Lokasi *"
              rules={{required: 'Negara Lokasi harus diisi'}}
              error={errors.jobs_location_country?.message}
              isDisabled={true}
              placeholder="Otomatis terisi dari Lokasi Pekerjaan"
            />

            {/* Contact Info */}
            <FormInput
              control={control}
              name="contact_info_phone"
              label="Telepon Kontak *"
              rules={{required: 'Kontak telepon harus diisi'}}
              error={errors.contact_info_phone?.message}
              isDisabled={mutation.isPending}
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
                  value: /\S+@\S+\.\S+/,
                  message: 'Email tidak valid',
                },
              }}
              error={errors.contact_info_email?.message}
              isDisabled={mutation.isPending}
              placeholder="Contoh: hr@perusahaan.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <FormInput
              control={control}
              name="contact_info_web"
              label="Website Kontak *"
              rules={{required: 'Website kontak harus diisi'}}
              error={errors.contact_info_web?.message}
              isDisabled={mutation.isPending}
              placeholder="Contoh: https://perusahaan.com/karir"
              keyboardType="url"
              autoCapitalize="none"
            />

            {/* Submit Button */}
            <SubmitButton
              onPress={handleSubmit(onSubmit)}
              isLoading={mutation.isPending}
              label="Publikasikan Lowongan"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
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
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Roboto-Medium',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10, // iOS butuh padding lebih
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary,
    backgroundColor: COLORS.white,
  },
  textArea: {
    height: 120, // Tinggi lebih besar untuk deskripsi
    paddingTop: 12, // Padding atas untuk multiline
  },
  dropdownPlaceholder: {
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    paddingHorizontal: 15,
    height: Platform.OS === 'ios' ? 50 : 48, // Sesuaikan tinggi agar mirip input
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  dropdownText: {
    fontSize: 15,
    fontFamily: 'Roboto-Regular',
    color: COLORS.textPrimary, // Atau greyDark jika ingin seperti placeholder
  },
  salaryRow: {
    flexDirection: 'row',
    // justifyContent: 'space-between', // Tidak perlu jika pakai flex
    marginHorizontal: -5, // Negatif margin untuk compensate padding inputGroup
  },
  salaryCurrency: {
    flex: 2, // Lebar relatif (2:3:3)
    paddingHorizontal: 5, // Padding antar kolom
  },
  salaryRange: {
    flex: 3, // Lebar relatif
    paddingHorizontal: 5,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Roboto-Bold',
  },
});

export default JobsCreateScreen;

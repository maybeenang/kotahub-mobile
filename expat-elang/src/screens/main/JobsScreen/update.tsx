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
import FormInput from '../../../components/common/FormInput';
import FormDropdown from '../../../components/common/FormDropdown';
import FormDatePicker from '../../../components/common/FormDatePicker';
import SubmitButton from '../../../components/common/SubmitButton';
import NominatimPlacesInput from '../../../components/common/NominatimPlacesInput';
import RichTextEditor from '../../../components/common/RichTextEditor';
import FormPhoneInput from '../../../components/common/FormPhoneInput';
import FormPriceInput from '../../../components/common/FormPriceInput';

interface JobsUpdateScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'JobUpdate'> {}

const JobUpdateScreen = ({navigation, route}: JobsUpdateScreenProps) => {
  const {jobId, categoryId} = route.params;

  const {
    isLoading: isLoadingOptions,
    paidStatus: paidStatusOptions,
    currencies: currencyOptions,
    salaryTypes,
    error: errorOptions,
  } = useAllJobOptions();

  const {
    data: jobDetail,
    isLoading: isLoadingDetail,
    error: errorDetail,
    refetch: refetchDetail,
  } = useJobDetailUnprocessedQuery(jobId, categoryId);

  const {
    control,
    handleSubmit,
    reset,
    formState: {errors},
    setValue,
    watch,
  } = useForm<UpdateJobPayload>();

  const updateMutation = useJobUpdateMutation();
  const {hide, show} = useLoadingOverlayStore();

  // Watch salary type for conditional validation
  const watchedSalaryType = watch('salary_tipe');

  useEffect(() => {
    if (jobDetail) {
      reset({
        id: jobDetail.id,
        jobs_slug: jobDetail.jobs_slug,
        jobs_title: jobDetail.jobs_judul,
        status_paid: jobDetail.is_paid ?? '0',
        jobs_desc: jobDetail.jobs_desc,
        salary_currency: jobDetail.salary_currency ?? 'Rp',
        salary_tipe: jobDetail.salary_tipe ?? 'MONTHLY',
        salary_range_start: jobDetail.salary_range_start ?? '',
        salary_range_end: jobDetail.salary_range_end ?? '',
        jobs_post_exp_date: jobDetail.jobs_post_exp_date ?? '',
        jobs_location: jobDetail.jobs_location_city,
        jobs_location_city: jobDetail.jobs_location_city,
        jobs_location_state: jobDetail.jobs_location_state,
        jobs_location_country: jobDetail.jobs_location_country,
        contact_info_phone: jobDetail.contact_info_phone ?? '',
        contact_info_email: jobDetail.contact_info_email ?? '',
        contact_info_web: jobDetail.contact_info_web ?? '',
      });
    }
  }, [jobDetail, reset]);

  const onSubmit: SubmitHandler<UpdateJobPayload> = async data => {
    show();
    try {
      await updateMutation.mutateAsync(data);
      Alert.alert('Success', 'Job berhasil diperbarui', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e: any) {
      console.error('Error updating job:', e);
      Alert.alert(
        'Error',
        e.response?.data?.message || 'Gagal memperbarui lowongan',
      );
    } finally {
      hide();
    }
  };

  if (isLoadingOptions || isLoadingDetail) {
    return <LoadingScreen text="Memuat data lowongan..." />;
  }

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

  if (!paidStatusOptions || !currencyOptions || !salaryTypes) {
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

            <FormInput
              control={control}
              name="jobs_title"
              label="Judul Lowongan *"
              rules={{required: 'Judul lowongan harus diisi'}}
              error={errors.jobs_title?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Contoh: Senior React Native Developer"
            />

            <Text style={styles.label}>Deskripsi Pekerjaan *</Text>
            <Controller
              control={control}
              name="jobs_desc"
              rules={{required: 'Deskripsi pekerjaan harus diisi'}}
              render={({field: {onChange}}) => (
                <RichTextEditor
                  initialContent={jobDetail?.jobs_desc || ''}
                  onContentChange={onChange}
                  editorHeight={200}
                  disabled={updateMutation.isPending}
                />
              )}
            />

            <FormDropdown
              control={control}
              name="salary_currency"
              label="Salary Currency *"
              options={currencyOptions}
              rules={{required: 'Mata uang harus dipilih'}}
              error={errors.salary_currency?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Pilih Mata Uang"
            />

            <FormDropdown
              control={control}
              name="salary_tipe"
              label="Salary Type *"
              options={(salaryTypes || []).map(type => ({
                label: type.label,
                value: type.id,
              }))}
              rules={{required: 'Salary type harus dipilih'}}
              error={errors.salary_tipe?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Pilih Salary Type"
            />

            {watchedSalaryType !== 'DOE' && (
              <View style={styles.salaryRow}>
                <View style={[styles.inputGroup, styles.salaryRange]}>
                  <FormPriceInput
                    currencySymbol={watch('salary_currency')}
                    control={control}
                    name="salary_range_start"
                    label="Gaji Mulai *"
                    rules={{required: 'Gaji mulai harus diisi'}}
                    error={errors.salary_range_start?.message}
                    isDisabled={updateMutation.isPending}
                    placeholder="Contoh: 5000"
                    keyboardType="numeric"
                  />
                </View>
                <View style={[styles.inputGroup, styles.salaryRange]}>
                  <FormPriceInput
                    currencySymbol={watch('salary_currency')}
                    control={control}
                    name="salary_range_end"
                    label="Gaji Akhir *"
                    rules={{required: 'Gaji akhir harus diisi'}}
                    error={errors.salary_range_end?.message}
                    isDisabled={updateMutation.isPending}
                    placeholder="Contoh: 7000"
                    keyboardType="numeric"
                  />
                </View>
              </View>
            )}

            <Controller
              control={control}
              name="jobs_location"
              rules={{required: 'Lokasi pekerjaan harus diisi'}}
              render={({field: {onChange, value}}) => (
                <NominatimPlacesInput
                  label="Lokasi Pekerjaan *"
                  placeholder="Cari lokasi pekerjaan"
                  value={value}
                  error={errors.jobs_location?.message}
                  isDisabled={updateMutation.isPending}
                  onPlaceSelect={(data, details) => {
                    if (details) {
                      onChange(details.formatted_address || data.description);
                      if (details.formattedAddress) {
                        const addressInfo = details.formattedAddress;
                        if (addressInfo.city) {
                          setValue('jobs_location_city', addressInfo.city);
                        }
                        if (addressInfo.state) {
                          setValue('jobs_location_state', addressInfo.state);
                        }
                        if (addressInfo.country) {
                          setValue(
                            'jobs_location_country',
                            addressInfo.country,
                          );
                        }
                      } else if (details.address_components) {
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
                          setValue(
                            'jobs_location_city',
                            cityComponent.long_name,
                          );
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
                        }
                      }
                    } else if (data && data.description) {
                      onChange(data.description);
                    }
                  }}
                />
              )}
            />

            <FormDatePicker
              control={control}
              name="jobs_post_exp_date"
              label="Tanggal Kadaluarsa *"
              rules={{required: 'Tanggal kadaluarsa harus diisi'}}
              error={errors.jobs_post_exp_date?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Pilih Tanggal & Waktu"
              mode="datetime"
              minimumDate={new Date()}
            />

            <FormInput
              control={control}
              name="jobs_location_city"
              label="City *"
              rules={{required: 'City harus diisi'}}
              error={errors.jobs_location_city?.message}
              isDisabled={updateMutation.isPending}
              readOnly
            />

            <FormInput
              control={control}
              name="jobs_location_state"
              label="Provinsi Lokasi *"
              rules={{required: 'Provinsi Lokasi harus diisi'}}
              error={errors.jobs_location_state?.message}
              isDisabled={updateMutation.isPending}
              readOnly
            />

            <FormInput
              control={control}
              name="jobs_location_country"
              label="Negara Lokasi *"
              rules={{required: 'Negara Lokasi harus diisi'}}
              error={errors.jobs_location_country?.message}
              isDisabled={updateMutation.isPending}
              readOnly
            />

            <FormPhoneInput
              control={control}
              name="contact_info_phone"
              label="Telepon Kontak *"
              rules={{required: 'Kontak telepon harus diisi'}}
              error={errors.contact_info_phone?.message}
              isDisabled={updateMutation.isPending}
            />

            <FormInput
              control={control}
              name="contact_info_email"
              label="Email Kontak"
              rules={{
                pattern: {
                  value: /\S+@\S+\.\S+/,
                  message: 'Email tidak valid',
                },
              }}
              error={errors.contact_info_email?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Contoh: hr@perusahaan.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <FormInput
              control={control}
              name="contact_info_web"
              label="Website Kontak"
              error={errors.contact_info_web?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Contoh: https://perusahaan.com/karir"
              keyboardType="url"
              autoCapitalize="none"
            />

            <SubmitButton
              onPress={handleSubmit(onSubmit)}
              isLoading={updateMutation.isPending}
              label="Simpan Perubahan"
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
  salaryRow: {
    flexDirection: 'row',
    marginHorizontal: -5,
  },
  salaryRange: {
    flex: 1,
    paddingHorizontal: 5,
  },
});

export default JobUpdateScreen;

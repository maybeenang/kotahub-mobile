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
import {SubmitHandler, useForm, Controller} from 'react-hook-form';
import {parseISO} from 'date-fns'; // Untuk format tanggal

// --- Import Konstanta, Tipe, Hook, Komponen Kustom ---
import COLORS from '../../../constants/colors'; // Sesuaikan path
import {RootStackParamList} from '../../../navigation/types'; // Sesuaikan path
import LoadingScreen from '../../LoadingScreen'; // Sesuaikan path
import ErrorScreen from '../../ErrorScreen'; // Sesuaikan path
import {useLoadingOverlayStore} from '../../../store/useLoadingOverlayStore'; // Sesuaikan path
import {CreateEventPayload} from '../../../types/event';
import {
  useEventAllOptions,
  useEventCreateMutation,
} from '../../../hooks/useEventQuery';
import FormInput from '../../../components/common/FormInput';
import FormDropdown from '../../../components/common/FormDropdown';
import FormDatePicker from '../../../components/common/FormDatePicker';
import SubmitButton from '../../../components/common/SubmitButton';
import ImageSelectionManager, {
  EnhancedImageAsset,
  prepareImagesForSubmission,
} from '../../../components/common/ImageSelectionManager';
import RichTextEditor from '../../../components/common/RichTextEditor';
import NominatimPlacesInput from '../../../components/common/NominatimPlacesInput';
import FormTimePicker from '../../../components/common/FormTimePicker';
import FormPhoneInput from '../../../components/common/FormPhoneInput';

interface EventsCreateScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'EventCreate'> {}

const EventsCreateScreen = ({navigation}: EventsCreateScreenProps) => {
  const {
    isLoading: isLoadingOptions,
    categoryOptions: categories,
    priceOptions: prices,
    typeOptions: eventTypes,
    daysOptions: days,
    error: optionsError,
  } = useEventAllOptions(); // Hook untuk fetch category & price options
  const mutation = useEventCreateMutation(); // Hook untuk mutasi create event
  const {show, hide} = useLoadingOverlayStore();

  // State for images
  const [enhancedImages, setEnhancedImages] = useState<EnhancedImageAsset[]>(
    [],
  );

  // --- React Hook Form ---
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: {errors},
  } = useForm<CreateEventPayload>({
    defaultValues: {
      event_title: '',
      category: '',
      description: '',
      location: '',
      max_capacity: '',
      price: '', // Atau nilai default 'free' jika ada
      organizer_name: '',
      organizer_email: '',
      organizer_phone: '',
      event_type: 'ONE-TIME', // Default ke ONE-TIME
      event_start: '',
      event_end: '',
      city: '',
      country: '',
      address: '',
    },
  });

  // Watch tanggal untuk validasi
  const watchedStartDate = watch('event_start');

  // Watch event type for conditional validation
  const watchedEventType = watch('event_type');

  // --- Efek Samping ---
  // Set nilai default untuk dropdown jika data sudah ada
  useEffect(() => {
    if (categories && categories.length > 0 && !watch('category')) {
      setValue('category', categories[0].id);
    }
    if (prices && prices.length > 0 && !watch('price')) {
      setValue('price', prices[0].id);
    }
  }, [categories, prices, setValue, watch]);

  // --- Fungsi Handler ---
  const onSubmit: SubmitHandler<CreateEventPayload> = async data => {
    if (enhancedImages.length === 0) {
      Alert.alert('Error', 'Pilih minimal satu gambar untuk event');
      return;
    }

    // Check for feature image
    const hasFeatureImage = enhancedImages.some(img => img.isFeature);
    if (!hasFeatureImage) {
      Alert.alert('Error', 'Pilih satu gambar sebagai gambar utama');
      return;
    }

    // Prepare images for submission
    const {featureImageId, imagesToUpload, imageInfo} =
      prepareImagesForSubmission(enhancedImages);

    const payload: CreateEventPayload = {
      ...data,
      is_feature: featureImageId,
      file: imagesToUpload.length > 0 ? imagesToUpload : undefined,
      image_title: imageInfo.titles,
      image_alt: imageInfo.alts,
      max_capacity: data.max_capacity || '', // Bisa kosong
    };

    show();
    try {
      await mutation.mutateAsync(payload);
      Alert.alert('Sukses', 'Event berhasil dibuat', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e: any) {
      console.error('Error creating event:', e);
      const errorMessage =
        e?.response?.data?.message ||
        e?.message ||
        'Gagal membuat event. Silakan coba lagi.';
      Alert.alert('Error', errorMessage);
    } finally {
      hide();
    }
  };

  // --- Render Loading/Error State ---
  if (isLoadingOptions) {
    return <LoadingScreen />;
  }

  if (optionsError) {
    return (
      <ErrorScreen error={optionsError} placeholder="Gagal memuat data opsi" />
    );
  }

  // --- Render Komponen ---
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContentContainer}
          keyboardShouldPersistTaps="handled">
          <View style={styles.formContainer}>
            <Text style={styles.screenTitle}>Basic Information</Text>

            <FormInput
              control={control}
              name="event_title"
              label="Judul Event *"
              rules={{required: 'Judul event harus diisi'}}
              error={errors.event_title?.message}
              placeholder="Workshop React Native Advanced"
              isDisabled={mutation.isPending}
            />
            <FormDropdown
              control={control}
              name="category"
              label="Kategori Event *"
              options={(categories ?? []).map((c: any) => ({
                label: c.name,
                value: c.id,
              }))}
              rules={{required: 'Kategori harus dipilih'}}
              error={errors.category?.message}
              placeholder="Pilih Kategori"
              isDisabled={mutation.isPending}
            />

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Deskripsi Event *</Text>
              {errors.description && (
                <Text style={styles.errorText}>
                  {errors.description.message}
                </Text>
              )}
              <Controller
                control={control}
                name="description"
                rules={{required: 'Deskripsi event harus diisi'}}
                render={({field: {onChange, value}}) => (
                  <RichTextEditor
                    initialContent={value}
                    onContentChange={onChange}
                    editorHeight={200}
                    disabled={mutation.isPending}
                  />
                )}
              />
            </View>

            {/* Image Selection Component */}
            <ImageSelectionManager
              selectedImages={enhancedImages}
              onImagesChange={setEnhancedImages}
              maxImages={5}
              isDisabled={mutation.isPending}
              label="Gambar Event (Maks. 5) *"
            />

            <Text style={styles.screenTitle}>Date & Time</Text>

            <FormDropdown
              control={control}
              name="event_type"
              label="Event Type *"
              options={(eventTypes || []).map(c => ({
                label: c.label,
                value: c.id,
              }))}
              rules={{required: 'Event Type harus dipilih'}}
              error={errors.event_type?.message}
              placeholder="Pilih Event Type"
              isDisabled={mutation.isPending}
            />

            {watchedEventType === 'ONE-TIME' ? (
              <>
                <FormDatePicker
                  control={control}
                  name="event_start"
                  label="Waktu Mulai *"
                  rules={{required: 'Waktu mulai harus diisi'}}
                  error={errors.event_start?.message}
                  isDisabled={mutation.isPending}
                  placeholder="Pilih Tanggal & Waktu Mulai"
                  mode="datetime"
                  minimumDate={new Date()}
                />
                <FormDatePicker
                  control={control}
                  name="event_end"
                  label="Waktu Selesai *"
                  rules={{
                    required: 'Waktu selesai harus diisi',
                    validate: (value: string) => {
                      if (!watchedStartDate || !value) {
                        return true;
                      }
                      return (
                        parseISO(value) >= parseISO(watchedStartDate) ||
                        'Waktu selesai tidak boleh sebelum waktu mulai'
                      );
                    },
                  }}
                  error={errors.event_end?.message}
                  isDisabled={mutation.isPending || !watchedStartDate}
                  placeholder="Pilih Tanggal & Waktu Selesai"
                  mode="datetime"
                />
              </>
            ) : watchedEventType === 'WEEKLY' ? (
              <>
                <FormDropdown
                  control={control}
                  name="event_day"
                  label="Event Day *"
                  options={(days || []).map(d => ({
                    label: d.label,
                    value: d.id,
                  }))}
                  rules={{required: 'Event day must be selected'}}
                  error={errors.event_day?.message}
                  placeholder="Select Event Day"
                  isDisabled={mutation.isPending}
                />
                <FormTimePicker
                  control={control}
                  name="event_start_time"
                  label="Waktu Mulai *"
                  rules={{required: 'Waktu mulai harus diisi'}}
                  error={errors.event_start_time?.message}
                  isDisabled={mutation.isPending}
                  placeholder="Pilih Waktu Mulai"
                />
                <FormTimePicker
                  control={control}
                  name="event_end_time"
                  label="Waktu Selesai *"
                  rules={{
                    required: 'Waktu selesai harus diisi',
                    validate: (value: string) => {
                      const startTime = watch('event_start_time');
                      if (!startTime || !value) {
                        return true;
                      }
                      return (
                        value > startTime ||
                        'Waktu selesai tidak boleh sebelum waktu mulai'
                      );
                    },
                  }}
                  error={errors.event_end_time?.message}
                  isDisabled={mutation.isPending || !watch('event_start_time')}
                  placeholder="Pilih Waktu Selesai"
                />
              </>
            ) : null}

            <Text style={styles.screenTitle}>Location</Text>
            <Controller
              control={control}
              name="location"
              rules={{required: 'Location must be filled'}}
              render={({
                field: {onChange, value},
                fieldState: {error: fieldError},
              }) => (
                <NominatimPlacesInput
                  label="Location *"
                  placeholder="Search event location"
                  value={value || ''}
                  error={fieldError?.message || errors.location?.message}
                  isDisabled={mutation.isPending}
                  onPlaceSelect={(data, details) => {
                    if (details) {
                      // Set the full address
                      onChange(details.formatted_address || data.description);

                      // Use the formatted address data from getDetailAddress
                      if (details.formattedAddress) {
                        const addressInfo = details.formattedAddress;

                        // Update city field - prefer city from formatted data
                        if (addressInfo.city) {
                          setValue('city', addressInfo.city);
                        }

                        // Update city field - prefer city from formatted data
                        if (addressInfo.country) {
                          setValue('country', addressInfo.country);
                        }
                      } else if (details.address_components) {
                        // Fallback to previous implementation if formattedAddress not available
                        // Find city (locality or sublocality)
                        const cityComponent = details.address_components.find(
                          (component: any) =>
                            component.types.includes('locality') ||
                            component.types.includes(
                              'administrative_area_level_2',
                            ),
                        );

                        // Update the city and state fields and make them read-only
                        if (cityComponent) {
                          setValue('city', cityComponent.long_name);
                        }
                      }
                    } else if (data && data.description) {
                      onChange(data.description);
                    }
                  }}
                />
              )}
            />

            <FormInput
              control={control}
              name="address"
              label="Address"
              error={errors.address?.message}
              placeholder="Enter detailed address"
              isDisabled={mutation.isPending}
            />

            <View style={styles.row}>
              <View style={styles.halfWidth}>
                <FormInput
                  control={control}
                  name="city"
                  label="City"
                  error={errors.city?.message}
                  placeholder="City"
                  isDisabled={mutation.isPending}
                  readOnly
                />
              </View>
              <View style={styles.halfWidth}>
                <FormInput
                  control={control}
                  name="country"
                  label="Country"
                  error={errors.country?.message}
                  placeholder="Country"
                  isDisabled={mutation.isPending}
                  readOnly
                />
              </View>
            </View>

            <Text style={styles.screenTitle}>Capacity & Registration</Text>

            <FormInput
              control={control}
              name="max_capacity"
              label="Kapasitas Maksimal"
              rules={{
                pattern: {
                  value: /^[0-9]\d*$/,
                  message: 'Kapasitas harus berupa angka positif',
                },
              }}
              error={errors.max_capacity?.message}
              placeholder="100"
              isDisabled={mutation.isPending}
              keyboardType="number-pad"
            />
            <FormDropdown
              control={control}
              name="price"
              label="Harga Tiket *"
              options={(prices ?? []).map((p: any) => ({
                label: p.name,
                value: p.id,
              }))}
              rules={{required: 'Harga tiket harus dipilih'}}
              error={errors.price?.message}
              placeholder="Pilih Harga (Gratis/Berbayar)"
              isDisabled={mutation.isPending}
            />

            <Text style={styles.screenTitle}>Organizer Information</Text>

            <FormInput
              control={control}
              name="organizer_name"
              label="Nama Penyelenggara"
              error={errors.organizer_name?.message}
              placeholder="Komunitas Developer XYZ"
              isDisabled={mutation.isPending}
            />
            <FormInput
              control={control}
              name="organizer_email"
              label="Email Penyelenggara"
              error={errors.organizer_email?.message}
              placeholder="contact@komunitasxyz.org"
              isDisabled={mutation.isPending}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <FormPhoneInput
              control={control}
              name="organizer_phone"
              label="No Telepon Penyelenggara"
              error={errors.organizer_phone?.message}
              placeholder="8123456789"
              isDisabled={mutation.isPending}
            />

            <FormPhoneInput
              control={control}
              name="no_whatsapp"
              label="WhatsApp Penyelenggara"
              error={errors.organizer_phone?.message}
              placeholder="8123456789"
              isDisabled={mutation.isPending}
            />

            <SubmitButton
              onPress={handleSubmit(onSubmit)}
              isLoading={mutation.isPending}
              label="Buat Event"
              isDisabled={mutation.isPending}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.white},
  keyboardAvoid: {flex: 1},
  scrollView: {flex: 1},
  scrollContentContainer: {paddingBottom: 40}, // Lebih banyak padding bawah
  formContainer: {padding: 20},
  screenTitle: {
    fontSize: 22,
    fontFamily: 'Roboto-Bold', // Sesuaikan font family jika perlu
    color: COLORS.textPrimary,
    marginVertical: 25,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    fontSize: 15,
    fontFamily: 'Roboto-Regular', // Sesuaikan font family jika perlu
    color: COLORS.textPrimary,
    backgroundColor: COLORS.white,
  },
  textArea: {
    height: 120,
    paddingTop: 12,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Roboto-Medium',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 14,
    marginBottom: 5,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  halfWidth: {
    flex: 1,
  },
});

export default EventsCreateScreen;

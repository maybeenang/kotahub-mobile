import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {SubmitHandler, useForm, Controller} from 'react-hook-form';
import {format, parseISO, isValid} from 'date-fns';

// --- Import Konstanta, Tipe, Hook, Komponen Kustom ---
import COLORS from '../../../constants/colors';
import {RootStackParamList} from '../../../navigation/types';
import LoadingScreen from '../../LoadingScreen';
import ErrorScreen from '../../ErrorScreen';
import {useLoadingOverlayStore} from '../../../store/useLoadingOverlayStore';
import {UpdateEventPayload, EventItemApi} from '../../../types/event';
import {
  useEventAllOptions,
  useEventDetailUnprocessedQuery,
  useEventUpdateMutation,
} from '../../../hooks/useEventQuery';
import {capitalizeFirstChar} from '../../../utils/helpers';

// --- Import Reusable Components ---
import FormInput from '../../../components/common/FormInput';
import FormDropdown from '../../../components/common/FormDropdown';
import FormDatePicker from '../../../components/common/FormDatePicker';
import ImageSelectionManager, {
  EnhancedImageAsset,
  ExistingImageType,
  prepareImagesForSubmission,
} from '../../../components/common/ImageSelectionManager';
import RichTextEditor from '../../../components/common/RichTextEditor';
import NominatimPlacesInput from '../../../components/common/NominatimPlacesInput';
import FormTimePicker from '../../../components/common/FormTimePicker';
import FormPhoneInput from '../../../components/common/FormPhoneInput';

// --- Props Komponen ---
interface EventUpdateScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'EventUpdate'> {}

const formatDataForForm = (data: EventItemApi): UpdateEventPayload => {
  const parsedStartDate = parseISO(data.event_start ? data.event_start : '');
  const parsedEndDate = parseISO(data.event_end ? data.event_end : '');

  return {
    id: data.id,
    event_url: data.event_slug,
    event_title: data.event_title,
    category: data.id_ref_indo_global_event_category,
    description: data.event_description,
    event_type: data.event_type || 'ONE-TIME',
    event_start: isValid(parsedStartDate)
      ? format(parsedStartDate, 'yyyy-MM-dd HH:mm')
      : '',
    event_end: isValid(parsedEndDate)
      ? format(parsedEndDate, 'yyyy-MM-dd HH:mm')
      : '',
    event_day: data.event_day || '',
    event_start_time: data.event_start_time || '',
    event_end_time: data.event_end_time || '',
    location: data.location,
    address: data.address || '',
    city: data.city || '',
    country: data.country || '',
    max_capacity: data?.max_capacity ? String(data.max_capacity) : '',
    price: capitalizeFirstChar(data.price),
    organizer_name: data?.organizer_name || '',
    organizer_email: data?.organizer_email || '',
    organizer_phone: data?.organizer_phone || '',
    no_whatsapp: data?.no_whatsapp || '',
  };
};

const EventUpdateScreen = ({navigation, route}: EventUpdateScreenProps) => {
  const {eventId} = route.params;

  const {
    data: eventData,
    isLoading: isLoadingDetail,
    error: detailError,
    refetch: refetchDetail,
  } = useEventDetailUnprocessedQuery(eventId);

  const {
    isLoading: isLoadingOptions,
    categoryOptions: categories,
    priceOptions: prices,
    daysOptions: days,
    typeOptions: types,
    error: optionsError,
  } = useEventAllOptions();

  const updateMutation = useEventUpdateMutation(); // Hook mutasi update
  const {show, hide} = useLoadingOverlayStore();

  // --- State Lokal untuk UI ---
  const [existingImages, setExistingImages] = useState<ExistingImageType[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [enhancedImages, setEnhancedImages] = useState<EnhancedImageAsset[]>(
    [],
  );

  // --- React Hook Form ---
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: {errors},
    setValue,
  } = useForm<UpdateEventPayload>();

  // Watch tanggal untuk validasi
  const watchedStartDate = watch('event_start');

  // Watch event type for conditional validation
  const watchedEventType = watch('event_type');

  useEffect(() => {
    if (eventData) {
      const formattedData = formatDataForForm(eventData.mainEvent);
      reset(formattedData);

      if (eventData.mainEvent.images && eventData.mainEvent.images.length > 0) {
        const existingImagesData = eventData.mainEvent.images.map(
          (img, index) => ({
            id: img.id,
            img_url: img.img_url,
            title: img.img_title || `Image ${index + 1}`,
            alt: img.img_alt || 'Event image',
            isFeature: img.is_feature === '1',
          }),
        );

        setExistingImages(existingImagesData);
      } else {
        setExistingImages([]);
      }

      setImagesToDelete([]);
      setEnhancedImages([]);
    }
  }, [eventData, reset]);

  // Handler Submit Form Update
  const onSubmit: SubmitHandler<UpdateEventPayload> = async data => {
    const totalImagesAfterUpdate =
      existingImages.filter(img => !imagesToDelete.includes(img.id)).length +
      enhancedImages.length;

    if (totalImagesAfterUpdate === 0) {
      Alert.alert('Error', 'Minimal harus ada satu gambar untuk event');
      return;
    }

    // Check that a feature image is selected
    const hasFeatureImage =
      existingImages.some(
        img => img.isFeature && !imagesToDelete.includes(img.id),
      ) || enhancedImages.some(img => img.isFeature);

    if (!hasFeatureImage) {
      Alert.alert('Error', 'Pilih satu gambar sebagai gambar feature');
      return;
    }

    const {featureImageId, imagesToUpload, imageInfo} =
      prepareImagesForSubmission(
        enhancedImages,
        existingImages,
        imagesToDelete,
      );

    const payload: UpdateEventPayload = {
      ...data,
      is_feature: featureImageId,
      file: imagesToUpload.length > 0 ? imagesToUpload : undefined,
      image_title: imageInfo.titles,
      image_alt: imageInfo.alts,
      max_capacity: data.max_capacity || undefined,
      organizer_name: data.organizer_name || undefined,
      organizer_email: data.organizer_email || undefined,
      organizer_phone: data.organizer_phone
        ? data.organizer_phone.replace('+1', '')
        : undefined,
      images_deleted: imagesToDelete.length > 0 ? imagesToDelete : undefined,
    };

    show();
    try {
      await updateMutation.mutateAsync(payload);
      Alert.alert('Sukses', 'Event berhasil diperbarui', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (e: any) {
      console.error('Error updating event:', e);
      const errorMessage =
        e?.response?.data?.message ||
        e?.message ||
        'Gagal memperbarui event. Silakan coba lagi.';
      Alert.alert('Error', errorMessage);
    } finally {
      hide();
    }
  };

  // --- Prepare dropdown options ---
  const categoryOptions =
    categories?.map(cat => ({
      label: cat.name,
      value: cat.id,
    })) || [];

  const priceOptions =
    prices?.map(price => ({
      label: price.name,
      value: price.id,
    })) || [];

  // --- Render Loading/Error State ---
  const isLoading = isLoadingOptions || isLoadingDetail;
  const error = optionsError || detailError;

  if (isLoading && !eventData) {
    return <LoadingScreen text="Memuat data event..." />;
  }

  if (error) {
    return (
      <ErrorScreen
        error={error}
        placeholder="Gagal memuat data event atau opsi"
        refetch={refetchDetail}
      />
    );
  }

  if (!eventData) {
    return (
      <ErrorScreen
        placeholder={`Event dengan ID ${eventId} tidak ditemukan.`}
        error={new Error('Event not found')}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContentContainer}
          keyboardShouldPersistTaps="handled">
          <View style={styles.formContainer}>
            <Text style={styles.screenTitle}>Edit Event</Text>

            <FormInput
              control={control}
              name="event_title"
              label="Judul Event *"
              placeholder="Contoh: Workshop React Native Advanced"
              rules={{required: 'Judul event harus diisi'}}
              error={errors.event_title?.message}
              isDisabled={updateMutation.isPending}
            />

            <FormDropdown
              control={control}
              name="category"
              label="Kategori Event *"
              placeholder="Pilih Kategori"
              options={categoryOptions}
              rules={{required: 'Kategori harus dipilih'}}
              error={errors.category?.message}
              isDisabled={
                updateMutation.isPending || categoryOptions.length === 0
              }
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
                render={({field: {onChange}}) => (
                  <RichTextEditor
                    initialContent={eventData.mainEvent.event_description}
                    onContentChange={onChange}
                    editorHeight={200}
                    disabled={updateMutation.isPending}
                  />
                )}
              />
            </View>

            {/* Image Selection Component */}
            <ImageSelectionManager
              selectedImages={enhancedImages}
              onImagesChange={setEnhancedImages}
              existingImages={existingImages}
              onExistingImagesChange={setExistingImages}
              imagesToDelete={imagesToDelete}
              onImagesToDeleteChange={setImagesToDelete}
              maxImages={5}
              isDisabled={updateMutation.isPending}
              label="Gambar Event (Maks. 5) *"
              showExistingImagesLabel="Gambar Tersimpan"
              addNewImagesLabel="Tambah Gambar Baru"
            />

            <Text style={styles.screenTitle}>Date & Time</Text>

            <FormDropdown
              control={control}
              name="event_type"
              label="Event Type *"
              options={(types || []).map(c => ({
                label: c.label,
                value: c.id,
              }))}
              rules={{required: 'Event Type must be selected'}}
              error={errors.event_type?.message}
              placeholder="Select Event Type"
              isDisabled={updateMutation.isPending}
            />

            {watchedEventType === 'ONE-TIME' ? (
              <>
                <FormDatePicker
                  control={control}
                  name="event_start"
                  label="Start Time *"
                  rules={{required: 'Start time must be filled'}}
                  error={errors.event_start?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="Select Start Date & Time"
                  mode="datetime"
                  minimumDate={new Date()}
                />
                <FormDatePicker
                  control={control}
                  name="event_end"
                  label="End Time *"
                  rules={{
                    required: 'End time must be filled',
                    validate: (value: string) => {
                      if (!watchedStartDate || !value) {
                        return true;
                      }
                      return (
                        parseISO(value) >= parseISO(watchedStartDate) ||
                        'End time cannot be before start time'
                      );
                    },
                  }}
                  error={errors.event_end?.message}
                  isDisabled={updateMutation.isPending || !watchedStartDate}
                  placeholder="Select End Date & Time"
                  mode="datetime"
                />
              </>
            ) : watchedEventType === 'WEEKLY' ? (
              <>
                <FormDropdown
                  control={control}
                  name="event_day"
                  label="Event Day *"
                  options={(days || []).map(c => ({
                    label: c.label,
                    value: c.id,
                  }))}
                  rules={{required: 'Event day must be selected'}}
                  error={errors.event_day?.message}
                  placeholder="Select Event Day"
                  isDisabled={updateMutation.isPending}
                />
                <FormTimePicker
                  control={control}
                  name="event_start_time"
                  label="Start Time *"
                  rules={{required: 'Start time must be filled'}}
                  error={errors.event_start_time?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="Select Start Time"
                />
                <FormTimePicker
                  control={control}
                  name="event_end_time"
                  label="End Time *"
                  rules={{
                    required: 'End time must be filled',
                    validate: (value: string) => {
                      const startTime = watch('event_start_time');
                      if (!startTime || !value) {
                        return true;
                      }
                      return (
                        value > startTime ||
                        'End time cannot be before start time'
                      );
                    },
                  }}
                  error={errors.event_end_time?.message}
                  isDisabled={
                    updateMutation.isPending || !watch('event_start_time')
                  }
                  placeholder="Select End Time"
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
                  isDisabled={updateMutation.isPending}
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

                        // Update country field - prefer country from formatted data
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

                        // Update the city field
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
              isDisabled={updateMutation.isPending}
            />

            <View style={styles.row}>
              <View style={styles.halfWidth}>
                <FormInput
                  control={control}
                  name="city"
                  label="City"
                  error={errors.city?.message}
                  placeholder="City"
                  isDisabled={updateMutation.isPending}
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
                  isDisabled={updateMutation.isPending}
                  readOnly
                />
              </View>
            </View>

            <Text style={styles.screenTitle}>Capacity & Registration</Text>

            <FormInput
              control={control}
              name="max_capacity"
              label="Maximum Capacity"
              rules={{
                pattern: {
                  value: /^[1-9]\d*$/,
                  message: 'Capacity must be a positive number',
                },
              }}
              error={errors.max_capacity?.message}
              placeholder="100"
              isDisabled={updateMutation.isPending}
              keyboardType="number-pad"
            />
            <FormDropdown
              control={control}
              name="price"
              label="Ticket Price *"
              options={priceOptions}
              rules={{required: 'Ticket price must be selected'}}
              error={errors.price?.message}
              placeholder="Select Price (Free/Paid)"
              isDisabled={updateMutation.isPending || priceOptions.length === 0}
            />

            <Text style={styles.screenTitle}>Organizer Information</Text>

            <FormInput
              control={control}
              name="organizer_name"
              label="Organizer Name"
              error={errors.organizer_name?.message}
              placeholder="Community Developer XYZ"
              isDisabled={updateMutation.isPending}
            />
            <FormInput
              control={control}
              name="organizer_email"
              label="Organizer Email"
              error={errors.organizer_email?.message}
              placeholder="contact@communityxyz.org"
              isDisabled={updateMutation.isPending}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <FormPhoneInput
              control={control}
              name="organizer_phone"
              label="Organizer Phone"
              error={errors.organizer_phone?.message}
              placeholder="8123456789"
              isDisabled={updateMutation.isPending}
            />

            <FormPhoneInput
              control={control}
              name="no_whatsapp"
              label="Organizer WhatsApp"
              error={errors.no_whatsapp?.message}
              placeholder="8123456789"
              isDisabled={updateMutation.isPending}
            />

            <TouchableOpacity
              style={[
                styles.submitButton,
                updateMutation.isPending && styles.submitButtonDisabled,
              ]}
              activeOpacity={0.8}
              onPress={
                !updateMutation.isPending ? handleSubmit(onSubmit) : undefined
              }
              disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (
                <ActivityIndicator color={COLORS.white} size="small" />
              ) : (
                <Text style={styles.submitButtonText}>Simpan Perubahan</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {flex: 1, backgroundColor: COLORS.white},
  keyboardAvoid: {flex: 1},
  scrollView: {flex: 1},
  scrollContentContainer: {paddingBottom: 40},
  formContainer: {padding: 20},
  screenTitle: {
    fontSize: 22,
    fontFamily: 'Roboto-Bold',
    color: COLORS.textPrimary,
    marginBottom: 25,
    textAlign: 'center',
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
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.primaryDisabled,
    opacity: 0.6,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Roboto-Bold',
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

export default EventUpdateScreen;

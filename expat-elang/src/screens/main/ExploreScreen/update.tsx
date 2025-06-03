import React, {useEffect, useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Platform,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {
  SubmitHandler,
  useForm,
  useFieldArray,
  Controller,
} from 'react-hook-form';
import {format, parseISO, isValid} from 'date-fns';
import Icon from '@react-native-vector-icons/ionicons';

// --- Imports ---
import COLORS from '../../../constants/colors';
import {RootStackParamList} from '../../../navigation/types';
import LoadingScreen from '../../LoadingScreen';
import ErrorScreen from '../../ErrorScreen';
import {useLoadingOverlayStore} from '../../../store/useLoadingOverlayStore';
import {useAllRentalOptions} from '../../../hooks/useRentalOptionQuery';
import {
  useRentalDetailUnprocessedQuery,
  useRentalUpdateMutation,
} from '../../../hooks/useRentalQuery';
import {UpdateRentalFormData} from '../../../types/rental';

// --- Reusable Components ---
import FormInput from '../../../components/common/FormInput';
import FormDropdown from '../../../components/common/FormDropdown';
import FormDatePicker from '../../../components/common/FormDatePicker';
import SubmitButton from '../../../components/common/SubmitButton';
import FormPriceInput from '../../../components/common/FormPriceInput';
import RichTextEditor from '../../../components/common/RichTextEditor';
import ImageSelectionManager, {
  EnhancedImageAsset,
  ExistingImageType,
  prepareImagesForSubmission,
} from '../../../components/common/ImageSelectionManager';
import NominatimPlacesInput from '../../../components/common/NominatimPlacesInput';

// --- Props ---
interface RentalsUpdateScreenProps
  extends NativeStackScreenProps<RootStackParamList, 'RentalUpdate'> {}

const RentalsUpdateScreen = ({navigation, route}: RentalsUpdateScreenProps) => {
  const {rentalId} = route.params;

  // --- Data Fetching & Mutation Hooks ---
  const {
    data: rentalData,
    isLoading: isLoadingDetail,
    error: detailError,
  } = useRentalDetailUnprocessedQuery(rentalId);

  const {
    isLoading: isLoadingOptions,
    type: typeOptions = [],
    paid: paidOptions = [],
    stayType: stayTypeOptions = [],
    typeDetails: typeDetailsOptions = [],
    typeDetails2: typeDetails2Options = [],
    error: optionsError,
  } = useAllRentalOptions();

  const updateMutation = useRentalUpdateMutation();
  const {show, hide} = useLoadingOverlayStore();

  // --- Local UI State ---
  const [existingImages, setExistingImages] = useState<ExistingImageType[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [enhancedImages, setEnhancedImages] = useState<EnhancedImageAsset[]>(
    [],
  );

  // --- React Hook Form Setup ---
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: {errors},
    trigger,
  } = useForm<UpdateRentalFormData>();

  const {fields, append, remove, replace} = useFieldArray({
    control,
    name: 'kt_details',
  });

  // Find the 'value' (ID) corresponding to the 'MAIN' label
  const mainTypeValue = useMemo(
    () =>
      typeDetailsOptions.find(opt => opt.label.toUpperCase() === 'MAIN')?.value,
    [typeDetailsOptions],
  );

  // --- Form Population Effect ---
  useEffect(() => {
    // Proceed only when detail data AND options are loaded
    if (rentalData && !isLoadingOptions) {
      // --- Combine all detail types from API into one array for the form ---
      const combinedApiDetails = [
        ...(rentalData.details_main || []),
        ...(rentalData.details_feature || []),
        ...(rentalData.details_in_room || []),
        ...(rentalData.details_shared_common || []),
        ...(rentalData.details_house_rules || []),
      ];

      // --- Map combined API details to the form's kt_details structure ---
      const formattedKtDetails = combinedApiDetails.map(detail => {
        const typeDetailOption = typeDetailsOptions.find(
          opt => opt.value.toUpperCase() === detail.tipe?.toUpperCase(),
        );
        const isMainApiType = detail.tipe?.toUpperCase() === 'MAIN';
        const namaDetails2Option = isMainApiType
          ? typeDetails2Options.find(opt => opt.label === detail.nama_details2) // Match by label from API
          : null;

        return {
          id: detail.id || null, // Use ID from API
          type_details: typeDetailOption?.value || '', // Use the found 'value' (ID)
          nama_details1: detail.nama_details1 ?? '',
          nama_details2:
            namaDetails2Option?.value ??
            (isMainApiType ? '' : detail.nama_details2 ?? ''), // Use found 'value' or original string if not MAIN/found
          desc: detail.desc ?? '',
        };
      });

      // --- Format other fields for the form ---
      //
      let parsedAvailability;
      if (rentalData.rent_availability) {
        parsedAvailability = parseISO(rentalData?.rent_availability);
      }

      // Find option values based on API strings (case-insensitive for safety)
      const statusPaidValue = paidOptions.find(
        opt =>
          opt.label.toUpperCase() === rentalData.is_paid_display?.toUpperCase(),
      )?.value;
      const typeValue = typeOptions.find(
        opt =>
          opt.label.toUpperCase() ===
          mapRentalTypeToLabel(rentalData.type).toUpperCase(),
      )?.value;
      const stayTypeValue = stayTypeOptions.find(
        opt =>
          opt.label.toUpperCase() ===
          rentalData.rent_stay_min_type?.toUpperCase(),
      )?.value; // Assuming min/max/price type are the same

      // --- Prepare data for reset ---
      const formDataToReset: UpdateRentalFormData = {
        id: rentalData.id,
        rent_slug: rentalData.rent_slug,
        title: rentalData.rent_title,
        status_paid: statusPaidValue || '', // Use found value or fallback
        type: typeValue || '', // Use found value or fallback
        address: rentalData.rent_address,
        address2: rentalData.rent_address2 ?? '',
        city: rentalData.rent_city,
        state: rentalData.rent_state,
        zip: rentalData.rent_zip,
        description: rentalData.rent_descriptions,
        availability: isValid(parsedAvailability)
          ? // @ts-ignore
            format(parsedAvailability, 'yyyy-MM-dd')
          : '',
        price: rentalData.rent_price_number ?? '', // Already a string in API
        stay_min: rentalData.rent_stay_min_number ?? '',
        stay_max: rentalData.rent_stay_max_number ?? '',
        stay_type: stayTypeValue || '', // Use found value or fallback
        kt_details: formattedKtDetails,
      };

      reset(formDataToReset); // Reset the entire form

      // --- Handle Images ---
      const apiImages: ExistingImageType[] = [];

      // Add feature image if exists
      if (rentalData.image_feature) {
        apiImages.push({
          id: rentalData.image_feature.id,
          img_url: rentalData.image_feature.img_url,
          title: rentalData.image_feature.img_title || '',
          alt: rentalData.image_feature.img_alt || '',
          isFeature: true,
        });
      }

      // Add other images
      (rentalData.image_lists || []).forEach((img: any) => {
        // Avoid adding duplicates if feature image is also in lists
        if (
          img &&
          img.id &&
          img.img_url &&
          !apiImages.some(existing => existing.id === img.id)
        ) {
          apiImages.push({
            id: img.id,
            img_url: img.img_url,
            title: img.img_title || '',
            alt: img.img_alt || '',
            isFeature: false,
          });
        }
      });

      setExistingImages(apiImages);
      setImagesToDelete([]);
      setEnhancedImages([]);

      if (formattedKtDetails.length > 0) {
        replace(formattedKtDetails);
      } else if (
        !isLoadingDetail &&
        !isLoadingOptions &&
        fields.length === 0
      ) {
        // If loading is finished, data is null/empty, and form is empty, add one default
        append({
          type_details: '',
          nama_details1: '',
          nama_details2: '',
          desc: '',
        });
      }
    } else if (!isLoadingDetail && !isLoadingOptions && fields.length === 0) {
      // If loading is finished, data is null/empty, and form is empty, add one default
      append({
        type_details: '',
        nama_details1: '',
        nama_details2: '',
        desc: '',
      });
    }
  }, [
    rentalData,
    isLoadingOptions,
    isLoadingDetail,
    reset,
    setValue,
    replace,
    append,
    fields.length,
    paidOptions,
    typeOptions,
    stayTypeOptions,
    typeDetailsOptions,
    typeDetails2Options,
  ]);

  const formatSimpleDateForAPI = (date: Date): string =>
    format(date, 'yyyy-MM-dd');

  const onSubmit: SubmitHandler<UpdateRentalFormData> = async data => {
    if (!data.kt_details || data.kt_details.length === 0) {
      Alert.alert('Error', 'Harap tambahkan minimal satu detail.');
      return;
    }

    const totalImagesAfterUpdate =
      existingImages.filter(img => !imagesToDelete.includes(img.id)).length +
      enhancedImages.length;

    if (totalImagesAfterUpdate === 0) {
      Alert.alert('Error', 'Minimal harus ada satu gambar untuk properti');
      return;
    }

    // Check that a feature image is selected
    const hasFeatureImage =
      existingImages.some(
        img => img.isFeature && !imagesToDelete.includes(img.id),
      ) || enhancedImages.some(img => img.isFeature);

    if (!hasFeatureImage) {
      Alert.alert('Error', 'Pilih satu gambar sebagai gambar utama');
      return;
    }

    // Prepare images for submission
    const {featureImageId, imagesToUpload, imageInfo} =
      prepareImagesForSubmission(
        enhancedImages,
        existingImages,
        imagesToDelete,
      );

    const updatePayload: UpdateRentalFormData = {
      ...data,
      images: imagesToUpload,
      is_feature: featureImageId,
      image_title: imageInfo.titles,
      image_alt: imageInfo.alts,
      images_deleted: imagesToDelete.length > 0 ? imagesToDelete : undefined,
    };

    show();
    try {
      await updateMutation.mutateAsync(updatePayload);
      Alert.alert('Sukses', 'Rental berhasil diperbarui', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } catch (e: any) {
      const errorMessage =
        e?.response?.data?.message || e?.message || 'Gagal memperbarui rental.';
      Alert.alert('Error', errorMessage);
    } finally {
      hide();
    }
  };

  // --- Loading & Error Rendering ---
  if (isLoadingOptions || (isLoadingDetail && !rentalData)) {
    return <LoadingScreen text="Memuat data rental..." />;
  }
  if (detailError && !rentalData) {
    return (
      <ErrorScreen
        error={detailError}
        placeholder="Gagal memuat detail rental"
      />
    );
  }
  if (!rentalData) {
    return (
      <ErrorScreen
        placeholder={`Rental dengan ID ${rentalId} tidak ditemukan.`}
        error={new Error('Rental not found')}
      />
    );
  }
  if (optionsError) {
    return (
      <ErrorScreen error={optionsError} placeholder="Gagal memuat opsi form" />
    );
  } // Handle options error after detail check

  // --- Main Form Render ---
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
            <Text style={styles.screenTitle}>Edit Rental</Text>

            {/* --- Standard Fields --- */}
            <FormInput
              control={control}
              name="title"
              label="Judul/Nama Properti *"
              rules={{required: 'Judul properti harus diisi'}}
              error={errors.title?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Contoh: Kost Eksklusif Mawar"
            />

            <FormDropdown
              control={control}
              name="status_paid"
              label="Status Pembayaran *"
              options={paidOptions}
              rules={{required: 'Status pembayaran harus dipilih'}}
              error={errors.status_paid?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Pilih Status Pembayaran"
            />

            <FormDropdown
              control={control}
              name="type"
              label="Tipe Properti *"
              options={typeOptions}
              rules={{required: 'Tipe properti harus dipilih'}}
              error={errors.type?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Pilih Tipe Properti"
            />

            {/* --- Location Fields --- */}
            <Controller
              control={control}
              name="address"
              rules={{required: 'Alamat harus diisi'}}
              render={({field: {onChange, value}}) => (
                <>
                  <NominatimPlacesInput
                    label="Alamat Lengkap *"
                    placeholder="Cari alamat properti"
                    value={value}
                    error={errors.address?.message}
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

                          // Update state field - prefer state from formatted data
                          if (addressInfo.state) {
                            setValue('state', addressInfo.state);
                          }

                          // Update zip field if available
                          if (addressInfo.zip) {
                            setValue('zip', addressInfo.zip);
                          }
                        }
                        
                        trigger(['city', 'state']);
                      }
                    }}
                  />
                </>
              )}
            />

            <FormInput
              control={control}
              name="address2"
              label="Alamat Tambahan (Opsional)"
              error={errors.address2?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Unit/Lantai/Blok/dll"
            />

            <View style={styles.addressRow}>
              <View style={[styles.inputGroup, styles.addressCity]}>
                <FormInput
                  control={control}
                  name="city"
                  label="Kota *"
                  rules={{required: 'Kota harus diisi'}}
                  error={errors.city?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="Jakarta Pusat"
                />
              </View>
              <View style={[styles.inputGroup, styles.addressState]}>
                <FormInput
                  control={control}
                  name="state"
                  label="Provinsi *"
                  rules={{required: 'Provinsi harus diisi'}}
                  error={errors.state?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="DKI Jakarta"
                />
              </View>
              <View style={[styles.inputGroup, styles.addressZip]}>
                <FormInput
                  control={control}
                  name="zip"
                  label="Kode Pos *"
                  rules={{
                    required: 'Kode pos harus diisi',
                    pattern: {
                      value: /^\d{5}$/,
                      message: 'Kode pos harus 5 digit angka',
                    },
                  }}
                  error={errors.zip?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="12345"
                  keyboardType="number-pad"
                  maxLength={5}
                />
              </View>
            </View>

            {/* --- Description (Rich Text) --- */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Deskripsi Properti *</Text>
              <Controller
                control={control}
                name="description"
                rules={{required: 'Deskripsi properti harus diisi'}}
                render={({field: {onChange}}) => (
                  <RichTextEditor
                    initialContent={rentalData.rent_descriptions || ''}
                    onContentChange={onChange}
                    editorHeight={250}
                    disabled={updateMutation.isPending}
                  />
                )}
              />
              {errors.description?.message && (
                <Text style={styles.errorText}>
                  {errors.description.message}
                </Text>
              )}
            </View>

            <FormDatePicker
              control={control}
              name="availability"
              label="Tersedia Mulai Tanggal *"
              rules={{required: 'Tanggal ketersediaan harus diisi'}}
              error={errors.availability?.message}
              isDisabled={updateMutation.isPending}
              placeholder="Pilih Tanggal"
              mode="date"
              minimumDate={new Date()}
            />

            <FormPriceInput
              control={control}
              name="price"
              label="Harga Sewa (per satuan waktu) *"
              rules={{
                required: 'Harga sewa harus diisi',
                pattern: {value: /^\d+$/, message: 'Harga harus angka'},
              }}
              error={errors.price?.message}
              isDisabled={updateMutation.isPending}
              placeholder="500000"
            />

            {/* --- Stay Details Row --- */}
            <View style={styles.stayRow}>
              <View style={[styles.inputGroup, styles.stayDuration]}>
                <FormInput
                  control={control}
                  name="stay_min"
                  label="Min. Sewa *"
                  rules={{
                    required: 'Min. sewa harus diisi',
                    pattern: {value: /^[1-9]\d*$/, message: 'Harus angka > 0'},
                  }}
                  error={errors.stay_min?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="2"
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.inputGroup, styles.stayDuration]}>
                <FormInput
                  control={control}
                  name="stay_max"
                  label="Maks. Sewa *"
                  rules={{
                    required: 'Maks. sewa harus diisi',
                    pattern: {value: /^[1-9]\d*$/, message: 'Harus angka > 0'},
                    validate: (val: string) =>
                      parseInt(val || '0') >=
                        parseInt(watch('stay_min') || '0') ||
                      'Maksimal < minimal',
                  }}
                  error={errors.stay_max?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="12"
                  keyboardType="number-pad"
                />
              </View>
              <View style={[styles.inputGroup, styles.stayType]}>
                <FormDropdown
                  control={control}
                  name="stay_type"
                  label="Satuan *"
                  options={stayTypeOptions}
                  rules={{required: 'Satuan waktu sewa harus dipilih'}}
                  error={errors.stay_type?.message}
                  isDisabled={updateMutation.isPending}
                  placeholder="Bulan/Tahun"
                />
              </View>
            </View>

            {/* --- Facilities/Details Sections --- */}
            <View style={styles.detailsSection}>
              <View style={styles.detailsHeaderRow}>
                <Text style={styles.detailsSectionTitle}>
                  Detail Fasilitas/Ruangan
                </Text>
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
                  disabled={updateMutation.isPending}>
                  <Icon name="add-circle" size={24} color={COLORS.primary} />
                  <Text style={styles.addButtonText}>Tambah</Text>
                </TouchableOpacity>
              </View>

              {fields.map((field, index) => {
                const currentTypeDetailsId = watch(
                  `kt_details.${index}.type_details`,
                );
                const isMainType =
                  !!mainTypeValue && currentTypeDetailsId === mainTypeValue;

                return (
                  <View key={field.id} style={styles.detailItemContainer}>
                    <View style={styles.detailItemHeader}>
                      <Text style={styles.detailItemIndex}>
                        Detail #{index + 1}
                      </Text>
                      {fields.length > 1 && (
                        <TouchableOpacity
                          onPress={() => !updateMutation.isPending && remove(index)}
                          disabled={updateMutation.isPending}
                          style={styles.removeDetailButton}>
                          <Icon
                            name="trash-outline"
                            size={20}
                            color={COLORS.error}
                          />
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
                      isDisabled={updateMutation.isPending}
                      placeholder="Pilih Tipe (Main/Features/etc)"
                    />

                    <FormInput
                      control={control}
                      name={`kt_details.${index}.nama_details1`}
                      label="Detail Kuantitas/Nama 1"
                      rules={{
                        required: isMainType
                          ? 'Detail kuantitas harus diisi jika tipe MAIN'
                          : false,
                      }}
                      error={errors.kt_details?.[index]?.nama_details1?.message}
                      isDisabled={updateMutation.isPending || !isMainType}
                      placeholder={
                        isMainType
                          ? 'Contoh: 2'
                          : '(Hanya aktif jika tipe MAIN)'
                      }
                      keyboardType={isMainType ? 'number-pad' : 'default'}
                    />

                    {isMainType ? (
                      <FormDropdown
                        control={control}
                        name={`kt_details.${index}.nama_details2`}
                        label="Detail Unit/Nama 2"
                        options={typeDetails2Options}
                        rules={{
                          required: isMainType
                            ? 'Detail unit/nama 2 harus dipilih jika tipe MAIN'
                            : false,
                        }}
                        error={
                          errors.kt_details?.[index]?.nama_details2?.message
                        }
                        isDisabled={updateMutation.isPending}
                        placeholder="Pilih Unit (Bathroom/etc)"
                      />
                    ) : (
                      <FormInput
                        control={control}
                        name={`kt_details.${index}.nama_details2`}
                        label="Detail Unit/Nama 2"
                        isDisabled={true}
                        placeholder="(Hanya aktif jika tipe MAIN)"
                      />
                    )}

                    <FormInput
                      control={control}
                      name={`kt_details.${index}.desc`}
                      label="Deskripsi Detail"
                      isDisabled={updateMutation.isPending}
                      placeholder="AC, Wifi, Lemari (jika tipe FEATURES)"
                    />
                  </View>
                );
              })}

              {fields.length === 0 && (
                <TouchableOpacity
                  style={[
                    styles.addDetailButton,
                    updateMutation.isPending && styles.disabledInput,
                  ]}
                  onPress={() =>
                    !updateMutation.isPending &&
                    append({
                      type_details: '',
                      nama_details1: '',
                      nama_details2: '',
                      desc: '',
                    })
                  }
                  disabled={updateMutation.isPending}>
                  <Icon
                    name="add-circle-outline"
                    size={22}
                    color={COLORS.primary}
                  />
                  <Text style={styles.addDetailButtonText}>Tambah Detail</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* --- Image Upload Section --- */}
            <ImageSelectionManager
              selectedImages={enhancedImages}
              onImagesChange={setEnhancedImages}
              existingImages={existingImages}
              onExistingImagesChange={setExistingImages}
              imagesToDelete={imagesToDelete}
              onImagesToDeleteChange={setImagesToDelete}
              maxImages={10}
              isDisabled={updateMutation.isPending}
              label="Gambar Properti (Maks. 10)"
              showExistingImagesLabel="Gambar Tersimpan"
              addNewImagesLabel="Tambah Gambar Baru"
            />

            {/* --- Submit Button --- */}
            <SubmitButton
              onPress={handleSubmit(onSubmit)}
              isLoading={updateMutation.isPending}
              label="Perbarui Rental"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: 30,
  },
  formContainer: {
    padding: 20,
  },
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
  addressRow: {
    flexDirection: 'row',
    marginHorizontal: -5,
    marginBottom: -10,
  },
  addressCity: {
    flex: 3,
    paddingHorizontal: 5,
  },
  addressState: {
    flex: 3,
    paddingHorizontal: 5,
  },
  addressZip: {
    flex: 2,
    paddingHorizontal: 5,
  },
  stayRow: {
    flexDirection: 'row',
    marginHorizontal: -5,
    marginBottom: -10,
    alignItems: 'flex-start',
  },
  stayDuration: {
    flex: 2,
    paddingHorizontal: 5,
  },
  stayType: {
    flex: 3,
    paddingHorizontal: 5,
  },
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
  label: {
    fontSize: 16,
    fontFamily: 'Roboto-Medium',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 2,
  },
  disabledInput: {
    opacity: 0.5,
  },
});

// Helper function to map rental type values to labels
const mapRentalTypeToLabel = (typeValue: string): string => {
  switch (typeValue?.toLowerCase()) {
    case 'house':
      return 'House';
    case 'apartment':
      return 'Apartment';
    case 'kost':
      return 'Kost';
    case 'kontrakan':
      return 'Kontrakan';
    default:
      return typeValue || '';
  }
};

export default RentalsUpdateScreen;

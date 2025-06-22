import React, {useState} from 'react';
import {
  Alert,
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import {CustomIcon} from '../../common/CustomPhosporIcon';
import COLORS from '../../../constants/colors';
import {useForumReplyMutation} from '../../../hooks/useForumQuery';
import {Controller, useForm} from 'react-hook-form';
import {ForumReplyPayload} from '../../../types/forum';
import {ActivityIndicator} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import ErrorLabel from '../../common/ErrorLabel';

interface Props {
  forumId?: string;
}

// Define a local image object type that matches the API expectations
type ImageObject = {
  uri: string;
  type: string;
  name: string;
};

// Define a local type for our form
interface FormData {
  reply_content: string;
  localImages: ImageObject[];
}

const ForumReplyInput = (props: Props) => {
  const mutation = useForumReplyMutation();
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: {errors},
  } = useForm<FormData>({
    defaultValues: {
      reply_content: '',
      localImages: [],
    },
  });

  const [imageUploading, setImageUploading] = useState(false);
  const selectedImages = watch('localImages') || [];

  const handleSelectImages = async () => {
    setImageUploading(true);
    try {
      const response = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 3, // Limit to 3 images max
        quality: 0.8,
      });

      if (response.didCancel) {
        console.log('User cancelled image picker');
        return;
      }

      if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
        Alert.alert('Error', 'Failed to pick image');
        return;
      }

      if (response.assets && response.assets.length > 0) {
        const newImages = response.assets.map(asset => ({
          uri: asset.uri || '',
          type: asset.type || 'image/jpeg',
          name: asset.fileName || `image-${Date.now()}.jpg`,
        }));

        // Combine with existing images, respecting the limit of 3
        const currentImages = selectedImages || [];
        const combinedImages = [...currentImages, ...newImages];

        // Limit to maximum 3 images
        if (combinedImages.length > 3) {
          Alert.alert('Maximum 3 images allowed');
          setValue('localImages', combinedImages.slice(0, 3));
        } else {
          setValue('localImages', combinedImages);
        }
      }
    } catch (error) {
      console.error('Error selecting images:', error);
      Alert.alert('Error', 'Failed to select images');
    } finally {
      setImageUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const updatedImages = [...selectedImages];
    updatedImages.splice(index, 1);
    setValue('localImages', updatedImages);
  };

  const onSubmit = async (data: FormData) => {
    if (!props.forumId) {
      Alert.alert('Forum ID tidak ditemukan');
      return;
    }

    try {
      // Create the payload
      const payload: ForumReplyPayload = {
        id_forum: props.forumId,
        reply_content: data.reply_content,
      };

      // Only add images if there are any
      if (data.localImages.length > 0) {
        payload.images = data.localImages.map(image => ({
          uri: image.uri,
          type: image.type,
          name: image.name,
        }));
      }

      await mutation.mutateAsync(payload);

      // Reset the form
      reset({
        reply_content: '',
        localImages: [],
      });
    } catch (error) {
      console.error('Error sending reply:', error);
      Alert.alert('Gagal mengirim balasan', 'Silakan coba lagi nanti.');
    }
  };

  return (
    <View style={{marginBottom: 30}}>
      <View style={styles.container}>
        <View>
          <CustomIcon
            name="UserCircle"
            size={36}
            type="fill"
            color={COLORS.greyMedium}
          />
        </View>
        <View style={styles.inputContainer}>
          <View style={styles.inputTextContainer}>
            <Controller
              control={control}
              name="reply_content"
              rules={{
                required: 'Balasan tidak boleh kosong',
              }}
              render={({field: {onChange, onBlur, value}}) => (
                <>
                  <TextInput
                    style={styles.input}
                    cursorColor={COLORS.primary}
                    placeholder="Tulis balasan..."
                    placeholderTextColor={COLORS.greyMedium}
                    multiline
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                  />
                </>
              )}
            />
            <TouchableOpacity
              onPress={handleSelectImages}
              disabled={imageUploading}>
              {imageUploading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <CustomIcon
                  name="Images"
                  size={25}
                  color={
                    selectedImages.length > 0 ? COLORS.primary : COLORS.greyDark
                  }
                />
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleSubmit(onSubmit)}
            disabled={mutation.isPending}
            style={{
              borderRadius: 100,
              backgroundColor: COLORS.primary,
              padding: 8,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {mutation.isPending ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <CustomIcon
                name="PaperPlaneRight"
                size={20}
                color={COLORS.white}
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ErrorLabel error={errors.reply_content?.message} />

      {/* Image Preview Section */}
      {selectedImages.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.imagePreviewContainer}
          contentContainerStyle={styles.imagePreviewContent}>
          {selectedImages.map((image, index) => (
            <View key={index} style={styles.imagePreviewWrapper}>
              <Image
                source={{uri: image.uri}}
                style={styles.imagePreview}
                resizeMode="cover"
              />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => removeImage(index)}>
                <CustomIcon name="X" size={14} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    gap: 10,
  },
  inputTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    borderRadius: 4,
    paddingHorizontal: 10,
    backgroundColor: COLORS.greyLight,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
  },
  imagePreviewContainer: {
    height: 70,
    maxHeight: 70,
  },
  imagePreviewContent: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 8,
  },
  imagePreviewWrapper: {
    width: 60,
    height: 60,
    borderRadius: 4,
    position: 'relative',
    overflow: 'visible',
  },
  imagePreview: {
    width: 60,
    height: 60,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.greyMedium,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 1},
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
      },
      android: {
        elevation: 3,
      },
    }),
  },
});

export default ForumReplyInput;

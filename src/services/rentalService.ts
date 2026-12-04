import axios, {AxiosResponse} from 'axios';
import {
  RENTAL_CATEGORIES_ENDPOINT,
  RENTAL_ENDPOINT,
  DEFAULT_RENTAL_LIMIT,
  RENTAL_ADMIN_CREATE_ENDPOINT,
  RENTAL_ADMIN_ENDPOINT,
  RENTAL_ADMIN_UPDATE_ENDPOINT,
  RENTAL_ADMIN_DRAFT_ENDPOINT,
  RENTAL_ADMIN_PUBLISH_ENDPOINT,
} from '../constants/api';
import type {
  CreateRentalFormData,
  RentalCategoriesApiResponse,
  RentalCategory,
  RentalDetailApiResponse,
  RentalFilterParams,
  RentalItemApi,
  RentalListApiResponse,
  UpdateRentalFormData,
} from '../types/rental';
import apiClient from './authService';
import {
  MY_RENTAL_CATEGORY,
  RECOMMENDATION_CATEGORY,
} from '../hooks/useRentalQuery';
import {useAuthStore} from '../store/useAuthStore';
import {qss} from '../utils/helpers';

export const fetchRentalCategoriesApi = async (): Promise<RentalCategory[]> => {
  try {
    const response = await apiClient.get<RentalCategoriesApiResponse>(
      RENTAL_CATEGORIES_ENDPOINT,
    );
    if (
      response.data &&
      response.data.status === 200 &&
      Array.isArray(response.data.data)
    ) {
      return response.data.data;
    } else {
      throw new Error(
        response.data.message || 'Failed to fetch rental categories',
      );
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to fetch categories',
      );
    }
    throw new Error('Network error or failed to connect');
  }
};

export const fetchRentalItemsApi = async (
  {pageParam = 1},
  filter: RentalFilterParams,
): Promise<RentalListApiResponse> => {
  const isLoggedIn = useAuthStore.getState().isLoggedIn;

  let endpoint = RENTAL_ENDPOINT;

  const params: Record<string, string | number> = {
    page: pageParam,
    limit: DEFAULT_RENTAL_LIMIT,
    search: filter.search || '',
  };

  if (filter.category === MY_RENTAL_CATEGORY.value && isLoggedIn) {
    endpoint = RENTAL_ADMIN_ENDPOINT;
  }

  console.log('Fetching rental items with filter:', filter);
  console.log(filter.category);
  console.log(RECOMMENDATION_CATEGORY.value !== filter.category);
  console.log(MY_RENTAL_CATEGORY.value !== filter.category);

  if (
    filter.category &&
    filter.category !== RECOMMENDATION_CATEGORY.value &&
    filter.category !== MY_RENTAL_CATEGORY.value
  ) {
    params.category = filter.category;
  }

  try {
    console.log(params);
    const response = await apiClient.get<RentalListApiResponse>(endpoint, {
      params,
    });

    if (!response.data?.data) {
      throw new Error('No data found');
    }

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      console.error('Error fetching rental items:', error.response.data);
      throw new Error(error.response.data?.message || 'Failed to fetch data');
    }

    console.log('Error fetching rental items:', error);
    throw new Error('Network error or failed to connect');
  }
};

export const formatPrice = (price: string | number, type: string): string[] => {
  const num = typeof price === 'string' ? parseFloat(price) : price;
  if (isNaN(num)) {
    return [
      '$0 ',
      type.toLowerCase() === 'day'
        ? '/ day'
        : type.toLowerCase() === 'month'
        ? '/ month'
        : type.toLowerCase() === 'year'
        ? '/ year'
        : '',
    ];
  }

  let formattedNum = `$${num}`;
  // Format angka dengan koma sebagai pemisah ribuan
  formattedNum = formattedNum.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  // berikan default dua 0 dibelakang koma jika angka tidak memiliki desimal
  if (!formattedNum.includes('.')) {
    formattedNum += '.00';
  } else {
    const parts = formattedNum.split('.');
    if (parts[1].length < 2) {
      formattedNum += '0'; // Tambahkan nol jika hanya ada satu digit desimal
    }
  }

  let priceType = '';
  switch (type.toUpperCase()) {
    case 'DAY':
      priceType = '/ day';
      break;
    case 'MONTH':
      priceType = '/ month';
      break;
    case 'YEAR':
      priceType = '/ year';
      break;
    default:
      priceType = '/ ' + type.toLowerCase();
  }
  return [formattedNum, priceType];
};

export const mapRentalTypeToLabel = (typeValue: string): string => {
  switch (typeValue) {
    case 'SHARED-ROOM':
      return 'Shared Room';
    case 'ROOM':
      return 'Room';
    case 'UNIT':
      return 'Unit';
    case 'APARTMENT':
      return 'Apartment';
    case 'HOUSE':
      return 'House';
    case 'OFFICE-SPACE':
      return 'Office Space';
    case 'WAREHOUSE':
      return 'Warehouse';
    default:
      return typeValue;
  }
};

export const fetchRentalDetailApi = async (
  rentalId: string,
): Promise<RentalItemApi> => {
  const isLoggedIn = useAuthStore.getState().isLoggedIn;

  let endpoint = RENTAL_ENDPOINT;

  if (isLoggedIn) {
    endpoint = RENTAL_ADMIN_ENDPOINT; // Gunakan endpoint admin jika login
  }

  try {
    // Kirim ID sebagai query parameter
    const response = await apiClient.get<RentalDetailApiResponse>(endpoint, {
      params: {id: rentalId},
    });

    if (response.data && response.data.data) {
      return response.data.data;
    } else {
      throw new Error(
        response.data.message || `Failed to fetch rental detail: ${rentalId}`,
      );
    }
  } catch (error) {
    console.error('Error fetching rental detail:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to fetch rental detail',
      );
    }
    throw new Error('Network error or failed to connect');
  }
};

// @ts-ignore
export const descExpandable = (desc: string, imgLenght): boolean => {
  if (!desc) {
    return false; // Tidak ada deskripsi, tidak perlu expandable
  }
  const descLength = desc.length;
  return descLength > 150 || imgLenght - 1 > 0;
};

/**
 * Membuat FormData untuk create rental.
 * Memastikan format key array (kt_details, images) sesuai Postman.
 */
const buildRentalFormData = (data: CreateRentalFormData): FormData => {
  const formData = new FormData();

  // Append fields standar
  formData.append('title', data.title);
  formData.append('status_paid', data.status_paid);
  formData.append('type', data.type);
  formData.append('address', data.address);
  if (data.address2) {
    formData.append('address2', data.address2);
  }
  formData.append('city', data.city);
  formData.append('state', data.state);
  formData.append('zip', data.zip);
  formData.append('description', data.description);
  formData.append('availability', data.availability); // Format YYYY-MM-DD
  formData.append('price', data.price);
  formData.append('stay_min', data.stay_min);
  formData.append('stay_max', data.stay_max);
  formData.append('stay_type', data.stay_type);

  // Append kt_details array
  data.kt_details.forEach((detail, index) => {
    formData.append(`kt_details[${index}][type_details]`, detail.type_details);
    formData.append(
      `kt_details[${index}][nama_details1]`,
      detail.nama_details1,
    );
    formData.append(
      `kt_details[${index}][nama_details2]`,
      detail.nama_details2,
    );
    formData.append(`kt_details[${index}][desc]`, detail.desc);
  });

  // Append images array
  if (data.images && data.images.length > 0 && Array.isArray(data.images)) {
    data.images.forEach(asset => {
      if (asset.uri) {
        formData.append('images[]', {
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          name: asset.name || `rental_image_${Date.now()}.jpg`,
        } as any);
      }
    });
  }

  console.log('Constructed FormData:', formData); // Debugging
  return formData;
};

/**
 * Mengirim data rental baru ke API.
 */
export const createRental = async (
  formDataPayload: CreateRentalFormData,
): Promise<AxiosResponse> => {
  const formData = buildRentalFormData(formDataPayload);

  const response = await apiClient.post(
    RENTAL_ADMIN_CREATE_ENDPOINT,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return response.data;
};

export const deleteRental = (eventId: string): Promise<AxiosResponse> => {
  const data = qss.stringify({id: eventId});

  return apiClient.request({
    method: 'DELETE',
    url: RENTAL_ADMIN_ENDPOINT,
    data,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
};

const buildUpdateRentalFormData = (data: UpdateRentalFormData): FormData => {
  const formData = new FormData();

  // Append fields standar (semua kecuali kt_details & images)
  Object.entries(data).forEach(([key, value]) => {
    if (key !== 'kt_details' && value !== undefined && value !== null) {
      formData.append(key, value as string);
    }
  });

  // Append kt_details array
  data.kt_details.forEach((detail, index) => {
    formData.append(`kt_details[${index}][type_details]`, detail.type_details);
    formData.append(
      `kt_details[${index}][nama_details1]`,
      detail.nama_details1 ?? '',
    ); // Kirim string kosong jika null
    formData.append(
      `kt_details[${index}][nama_details2]`,
      detail.nama_details2 ?? '',
    ); // Kirim string kosong jika null
    formData.append(`kt_details[${index}][desc]`, detail.desc ?? ''); // Kirim string kosong jika null
  });

  // Append gambar baru
  data.images?.forEach(asset => {
    if (asset.uri) {
      formData.append('images[]', {
        // Sesuaikan nama field jika beda
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: asset.name || `new_rental_image_${Date.now()}.jpg`,
      } as any);
    }
  });

  //// Append ID gambar yang akan dihapus
  //imagesToDelete.forEach(imageId => {
  //  formData.append('images_to_delete[]', imageId); // Sesuaikan nama field jika beda
  //});

  console.log('Constructed Update FormData:', formData); // Debugging
  return formData;
};

// Fungsi update rental (BARU)
export const updateRental = async (
  formDataPayload: UpdateRentalFormData,
): Promise<any> => {
  // Ganti any dengan tipe sukses API
  const formData = buildUpdateRentalFormData(formDataPayload);

  // Gunakan POST dengan _method=PUT atau langsung PUT jika API support
  const response = await apiClient.post(
    RENTAL_ADMIN_UPDATE_ENDPOINT,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );
  return response.data;
};

export const toggleRentalDraft = async ({
  rentalId,
  isDraft,
}: {
  rentalId: string;
  isDraft: boolean;
}): Promise<AxiosResponse> => {
  let endpoint = RENTAL_ADMIN_DRAFT_ENDPOINT;

  if (!isDraft) {
    endpoint = RENTAL_ADMIN_PUBLISH_ENDPOINT; // Gunakan endpoint update jika ingin publish
  }

  return apiClient.post(endpoint, {
    id: rentalId,
  });
};

export const getImageRentalThumbnail = (item: RentalItemApi): string | null => {
  // check if image_feature is not null
  if (item.image_feature) {
    return item.image_feature.img_url;
  }

  if (item.image_lists && item.image_lists.length > 0) {
    const image = item.image_lists[0];

    if (typeof image === 'object' && image.img_url) {
      return image.img_url;
    }
  }

  return null;
};

export const getIsMineRental = (item: RentalItemApi): boolean => {
  const {isLoggedIn, userSession} = useAuthStore.getState();
  if (!isLoggedIn) {
    return false; // Tidak bisa jadi milik jika tidak login
  }

  if (!isLoggedIn || !userSession?.id) {
    return false; // Tidak bisa jadi milik jika tidak login atau user ID tidak ada
  }

  // check if role is SUPERADMIN
  if (userSession.role === 'SUPERADMIN') {
    return true; // SUPERADMIN bisa mengelola semua rental
  }

  // check if user_id is the same as item.user_id
  return item.id_users === userSession.id;
};
